import type { InterestSources } from "../catalog.ts";
import {
  classifyLink,
  clip,
  compileMatcher,
  isPromo,
  mostlyLatin,
  namesOtherLanguage,
  popularityScore,
  usefulness,
} from "../quality.ts";
import type {
  FetchContext,
  PopularItem,
  PopularWindow,
  SourceResult,
} from "../types.ts";
import { HttpError, errorMessage, getJson, serialQueue, sleep } from "./http.ts";

interface DevToArticle {
  id: number;
  title?: string;
  description?: string;
  url?: string;
  published_at?: string;
  cover_image?: string | null;
  social_image?: string | null;
  reading_time_minutes?: number;
  public_reactions_count?: number;
  comments_count?: number;
  user?: { name?: string; username?: string };
}

/** `top=N` = most-reacted articles published in the last N days. */
const WINDOW: Record<PopularWindow, { topDays: number; minReactions: number }> = {
  alltime: { topDays: 3650, minReactions: 100 },
  rising: { topDays: 90, minReactions: 25 },
  trending: { topDays: 7, minReactions: 5 },
};

// DEV answers bursts with HTTP 429, so all tag requests share one polite line.
const enqueue = serialQueue(220);

async function fetchTag(url: string): Promise<DevToArticle[]> {
  const init = { headers: { "User-Agent": "DevArena/1.0 (most-popular)" } };
  try {
    return await getJson<DevToArticle[]>(url, init);
  } catch (e) {
    if (!(e instanceof HttpError) || e.status !== 429) throw e;
    await sleep(Math.min(4000, (e.retryAfter ?? 1.5) * 1000));
    return getJson<DevToArticle[]>(url, init);
  }
}

export async function fetchDevTo(
  slug: string,
  window: PopularWindow,
  cfg: InterestSources,
  _ctx: FetchContext,
): Promise<SourceResult> {
  const { topDays, minReactions } = WINDOW[window];
  const tags = cfg.devto.slice(0, 3);
  const matcher = compileMatcher(cfg.match);

  const settled = await Promise.allSettled(
    tags.map((tag) =>
      enqueue(() =>
        fetchTag(
          `https://dev.to/api/articles?tag=${encodeURIComponent(tag)}&top=${topDays}&per_page=60`,
        ),
      ),
    ),
  );

  const errors: string[] = [];
  const byId = new Map<number, PopularItem>();

  settled.forEach((outcome, i) => {
    if (outcome.status === "rejected") {
      errors.push(`DEV #${tags[i]}: ${errorMessage(outcome.reason)}`);
      return;
    }
    const list = Array.isArray(outcome.value) ? outcome.value : [];
    for (const article of list) {
      const title = article.title?.trim();
      const reactions = article.public_reactions_count ?? 0;
      if (!article.id || !title || !article.url || byId.has(article.id)) continue;
      if (reactions < minReactions) continue;
      if (cfg.exclude?.test(title) || isPromo(title)) continue;
      if (!mostlyLatin(title) || namesOtherLanguage(title)) continue;

      // DEV tags are applied loosely ("devops" on any post that mentions CI),
      // so the tag alone isn't proof: title match > description match > tag only.
      const rel = matcher.test(title)
        ? 1
        : matcher.test(article.description ?? "")
          ? 0.85
          : 0.6;
      const classified = classifyLink({ title, url: article.url });
      // DEV posts are articles; only genuine guides move to Resources.
      const kind = classified === "guide" ? "guide" : classified === "news" ? "news" : "article";
      const score =
        popularityScore("devto", window, reactions) *
        rel *
        usefulness({ kind, title, window, keepNews: cfg.keepNews });

      byId.set(article.id, {
        id: `devto:${article.id}`,
        source: "devto",
        kind,
        interest: slug,
        title,
        url: article.url,
        description: clip(article.description, 220),
        author: article.user?.name || article.user?.username,
        thumbnail: article.cover_image || article.social_image || undefined,
        publishedAt: article.published_at,
        readingMinutes: article.reading_time_minutes || undefined,
        metrics: [
          { key: "reactions", value: reactions },
          { key: "comments", value: article.comments_count ?? 0 },
        ],
        score,
      });
    }
  });

  const items = [...byId.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);
  return { items, errors };
}
