import type { ContentItem, NormalizedContent } from "@/lib/types";

/** Canonicalize URL for dedupe (strip tracking params, trailing slash, www). */
export function canonicalUrl(raw: string): string {
  try {
    const u = new URL(raw.trim());
    u.hash = "";
    u.hostname = u.hostname.replace(/^www\./i, "").toLowerCase();
    // Drop common trackers
    for (const key of [...u.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid|mc_|ref$|si$)/i.test(key)) {
        u.searchParams.delete(key);
      }
    }
    let path = u.pathname.replace(/\/+$/, "") || "/";
    return `${u.protocol}//${u.hostname}${path}${u.search}`.toLowerCase();
  } catch {
    return raw.trim().toLowerCase().replace(/\/+$/, "");
  }
}

export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Dedupe key: canonical URL first, then title+author. */
export function contentDedupeKey(
  item: Pick<NormalizedContent, "originalUrl" | "title" | "authorName" | "source">,
): string {
  const url = canonicalUrl(item.originalUrl || "");
  if (url) return `url:${item.source}:${url}`;
  return `ta:${item.source}:${normalizeTitle(item.title)}|${(item.authorName || "").toLowerCase().trim()}`;
}

export function dedupeByCanonical<
  T extends Pick<
    NormalizedContent,
    "originalUrl" | "title" | "authorName" | "source"
  >,
>(items: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const key = contentDedupeKey(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

/** Also dedupe feed rows already in the DB (id-bearing). */
export function dedupeFeedItems(items: ContentItem[]): ContentItem[] {
  const seen = new Set<string>();
  const out: ContentItem[] = [];
  for (const item of items) {
    const urlKey = `url:${item.source}:${canonicalUrl(item.original_url || "")}`;
    const titleKey = `ta:${item.source}:${normalizeTitle(item.title)}|${(item.author_name || "").toLowerCase()}`;
    if (seen.has(urlKey) || seen.has(titleKey)) continue;
    seen.add(urlKey);
    seen.add(titleKey);
    out.push(item);
  }
  return out;
}

const CLICKBAIT =
  /\b(you won'?t believe|shocking|gone wrong|one weird trick|must see|unbelievable|this will change)\b/i;

export function isClickbaitTitle(title: string): boolean {
  return CLICKBAIT.test(title);
}

const MS_YEAR = 365.25 * 86_400_000;

/** Drop YouTube older than 12 months unless title looks evergreen (roadmap/guide/career). */
export function keepYouTubeByAge(
  publishedAt: string | undefined,
  title: string,
): boolean {
  if (!publishedAt) return true;
  const age = Date.now() - new Date(publishedAt).getTime();
  if (age <= MS_YEAR) return true;
  return /\b(roadmap|guide|tutorial|career|beginner|fundamentals|complete course)\b/i.test(
    title,
  );
}

/** Reading time only when we have enough real text; else null (UI hides). */
export function readingMinutesFromText(
  text: string | null | undefined,
): number | null {
  if (!text) return null;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words < 120) return null;
  return Math.max(1, Math.ceil(words / 200));
}

/** Relative under 7 days; absolute date after. */
export function formatFeedDate(date: string | Date | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  const diff = Date.now() - d.getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
