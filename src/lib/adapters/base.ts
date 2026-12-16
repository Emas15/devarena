import { INTEREST_KEYWORDS } from "@/lib/constants";
import type {
  AccessStatus,
  ContentLane,
  ContentSourceKey,
  ExperienceLevel,
  NormalizedContent,
  SyncResult,
} from "@/lib/types";
import {
  canonicalUrl,
  dedupeByCanonical,
  isClickbaitTitle,
  readingMinutesFromText,
} from "@/lib/content-quality";
import { contentHash, truncate } from "@/lib/utils";

export interface AdapterFetchResult {
  items: NormalizedContent[];
  error?: string;
}

export type AdapterFetchContext = {
  lane?: ContentLane;
  careers?: string[];
  experienceLevel?: ExperienceLevel | string | null;
};

export interface ContentAdapter {
  key: ContentSourceKey;
  fetch(
    interestSlugs: string[],
    ctx?: AdapterFetchContext,
  ): Promise<AdapterFetchResult>;
}

/** Keep markup for article rendering but drop executable / remote code. */
export function sanitizeHtml(html: string | null | undefined): string {
  if (!html) return "";
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[\s\S]*?>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

export function stripHtml(html: string | null | undefined): string {
  if (!html) return "";
  return sanitizeHtml(html)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseFeedList(raw: string | undefined): string[] {
  if (!raw?.trim()) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^https?:\/\//i.test(s));
}

/** Interest slugs → unique keywords for search / relevance filtering */
export function expandInterestKeywords(interestSlugs: string[]): string[] {
  const out = new Set<string>();
  for (const slug of interestSlugs) {
    out.add(slug.replace(/-/g, " "));
    for (const kw of INTEREST_KEYWORDS[slug] ?? []) {
      out.add(kw.toLowerCase());
    }
  }
  return [...out];
}

/**
 * Infer topic interest slugs from title/tags/description via INTEREST_KEYWORDS.
 * Requires a real keyword hit (score ≥ 2) so vague single-letter matches don't spam tags.
 */
export function inferTopics(
  textParts: Array<string | null | undefined>,
  preferredSlugs?: string[],
): string[] {
  const haystack = textParts
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const candidates =
    preferredSlugs && preferredSlugs.length > 0
      ? preferredSlugs
      : Object.keys(INTEREST_KEYWORDS);

  const matched: Array<{ slug: string; score: number }> = [];

  for (const slug of candidates) {
    const keywords = INTEREST_KEYWORDS[slug] ?? [slug.replace(/-/g, " ")];
    let score = 0;
    for (const kw of keywords) {
      const needle = kw.toLowerCase();
      // Skip ultra-short tokens that false-positive inside longer words.
      if (needle.length < 3) continue;
      if (haystack.includes(needle)) score += needle.length >= 6 ? 2 : 1;
    }
    if (haystack.includes(slug.replace(/-/g, " "))) score += 2;
    if (score >= 2) matched.push({ slug, score });
  }

  matched.sort((a, b) => b.score - a.score);
  return matched.slice(0, 3).map((m) => m.slug);
}

/** Dev.to / search-style tags derived from INTEREST_KEYWORDS */
export function tagsFromInterestKeywords(interestSlugs: string[]): string[] {
  const tags = new Set<string>();

  for (const slug of interestSlugs) {
    const keywords = INTEREST_KEYWORDS[slug] ?? [];
    for (const kw of keywords) {
      const compact = kw.toLowerCase().replace(/[^a-z0-9]+/g, "");
      const hyphen = kw
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      if (compact.length >= 2 && compact.length <= 32) tags.add(compact);
      if (hyphen.length >= 2 && hyphen.length <= 32) tags.add(hyphen);
    }
    tags.add(slug.replace(/-/g, ""));
    tags.add(slug);
  }

  return [...tags];
}

export function textMatchesInterests(
  text: string,
  interestSlugs: string[],
): boolean {
  if (interestSlugs.length === 0) return true;
  const haystack = text.toLowerCase();
  return expandInterestKeywords(interestSlugs).some((kw) =>
    haystack.includes(kw.toLowerCase()),
  );
}

/**
 * Keep ingest rows that clearly match the requested interests.
 * Prefer topic overlap; keyword fallback requires a hit in title or tags (not body alone).
 */
export function keepInterestMatched(
  item: Pick<NormalizedContent, "title" | "description" | "bodyPreview" | "topics" | "tags">,
  interestSlugs: string[],
): boolean {
  if (interestSlugs.length === 0) return true;
  if (item.topics?.some((t) => interestSlugs.includes(t))) return true;
  const titleHay = [item.title, ...(item.tags ?? [])].filter(Boolean).join(" ");
  if (textMatchesInterests(titleHay, interestSlugs)) return true;
  const bodyHay = [item.description, item.bodyPreview].filter(Boolean).join(" ");
  // Body-only match: require at least one multi-word / longer keyword.
  const kws = expandInterestKeywords(interestSlugs).filter((k) => k.length >= 5);
  const lower = bodyHay.toLowerCase();
  return kws.some((kw) => lower.includes(kw.toLowerCase()));
}

/** All interest slugs from the onboarding catalog (for cron rotation). */
export function allCatalogInterestSlugs(): string[] {
  return Object.keys(INTEREST_KEYWORDS);
}

export function withDefaults(partial: NormalizedContent): NormalizedContent {
  const merged: NormalizedContent = {
    accessStatus: "public" as AccessStatus,
    topics: [],
    tags: [],
    contentLane: "skills",
    engagement: {},
    ...partial,
  };

  if (merged.readingTimeMinutes == null && merged.contentType !== "youtube") {
    const mins = readingMinutesFromText(
      merged.bodyPreview || merged.description || "",
    );
    if (mins != null) merged.readingTimeMinutes = mins;
  }

  if (merged.description) {
    merged.description = truncate(stripHtml(merged.description), 400);
  }
  if (merged.bodyPreview) {
    merged.bodyPreview = truncate(stripHtml(merged.bodyPreview), 800);
  }

  return merged;
}

/** Map NormalizedContent → content_items upsert row (includes content_hash) */
export function toUpsertRow(item: NormalizedContent) {
  const lane: ContentLane = item.contentLane === "advice" ? "advice" : "skills";
  // Canonical URL collapses tracking-param duplicates across syncs.
  const urlKey = canonicalUrl(item.originalUrl) || item.originalUrl.trim();
  const hashSeed = lane === "advice" ? `${urlKey}|lane:advice` : urlKey;
  return {
    external_id: item.externalId ?? null,
    content_hash: contentHash(hashSeed, item.title),
    title: item.title.trim(),
    description: item.description?.trim() || null,
    body_preview: item.bodyPreview?.trim() || item.description?.trim() || null,
    body_html: item.bodyHtml ?? null,
    content_type: item.contentType,
    source: item.source,
    author_name: item.authorName?.trim() || null,
    author_url: item.authorUrl ?? null,
    author_avatar_url: item.authorAvatarUrl ?? null,
    original_url: item.originalUrl.trim(),
    thumbnail_url: item.thumbnailUrl ?? null,
    published_at: item.publishedAt ?? null,
    retrieved_at: new Date().toISOString(),
    access_status: item.accessStatus ?? "public",
    topics: item.topics ?? [],
    tags: item.tags ?? [],
    content_lane: lane,
    reading_time_minutes:
      item.contentType === "youtube"
        ? null
        : (item.readingTimeMinutes ??
          readingMinutesFromText(
            item.bodyPreview || item.description || "",
          )),
    engagement: item.engagement ?? {},
    is_active: true,
  };
}

/** @deprecated Prefer toUpsertRow — alias for callers expecting normalizedToDbRow */
export const normalizedToDbRow = toUpsertRow;

export function emptyResult(source: string, error?: string): SyncResult {
  return {
    source,
    fetched: 0,
    upserted: 0,
    inserted: 0,
    updated: 0,
    skipped: 0,
    error,
  };
}

export function dedupeNormalized(items: NormalizedContent[]): NormalizedContent[] {
  const cleaned = items.filter(
    (item) =>
      item.title?.trim() &&
      item.originalUrl?.trim() &&
      !isClickbaitTitle(item.title),
  );
  return dedupeByCanonical(cleaned);
}

export async function mapLimited<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += limit) {
    const chunk = items.slice(i, i + limit);
    results.push(...(await Promise.all(chunk.map(fn))));
  }
  return results;
}
