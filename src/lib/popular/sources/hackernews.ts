import type { InterestSources } from "../catalog.ts";
import {
  classifyLink,
  clip,
  compileMatcher,
  decodeEntities,
  hostOf,
  isPromo,
  isXUrl,
  popularityScore,
  relevance,
  usefulness,
} from "../quality.ts";
import type {
  FetchContext,
  PopularItem,
  PopularWindow,
  SourceResult,
} from "../types.ts";
import { errorMessage, getJson } from "./http.ts";

interface AlgoliaHit {
  objectID: string;
  title?: string;
  url?: string | null;
  author?: string;
  points?: number | null;
  num_comments?: number | null;
  created_at?: string;
  story_text?: string | null;
}

const DAY = 86_400;

/** Minimum points and age limit — below this it isn't "popular" on HN. */
const WINDOW: Record<PopularWindow, { minPoints: number; maxAgeDays?: number }> = {
  alltime: { minPoints: 150 },
  rising: { minPoints: 60, maxAgeDays: 90 },
  trending: { minPoints: 20, maxAgeDays: 7 },
};

function searchUrl(term: string, window: PopularWindow, nowSec: number): string {
  const { minPoints, maxAgeDays } = WINDOW[window];
  const filters = [`points>=${minPoints}`];
  if (maxAgeDays) filters.push(`created_at_i>${nowSec - maxAgeDays * DAY}`);
  const params = new URLSearchParams({
    query: term,
    tags: "story",
    // Title-only, whole words, no typo matching: "react" must not match
    // "reaction", and a story that merely mentions the word is not about it.
    restrictSearchableAttributes: "title",
    typoTolerance: "false",
    queryType: "prefixNone",
    advancedSyntax: "true",
    numericFilters: filters.join(","),
    hitsPerPage: "40",
  });
  return `https://hn.algolia.com/api/v1/search?${params.toString()}`;
}

export async function fetchHackerNews(
  slug: string,
  window: PopularWindow,
  cfg: InterestSources,
  ctx: FetchContext,
): Promise<SourceResult> {
  const nowSec = Math.floor((ctx.now ?? Date.now()) / 1000);
  const terms = cfg.hn.slice(0, 5);
  const matcher = compileMatcher([
    ...cfg.match,
    ...terms.map((t) => t.replace(/"/g, "")),
  ]);

  const settled = await Promise.allSettled(
    terms.map((term) =>
      getJson<{ hits?: AlgoliaHit[] }>(searchUrl(term, window, nowSec)),
    ),
  );

  const errors: string[] = [];
  const byId = new Map<string, PopularItem>();

  settled.forEach((outcome, i) => {
    if (outcome.status === "rejected") {
      errors.push(`Hacker News "${terms[i]}": ${errorMessage(outcome.reason)}`);
      return;
    }
    for (const hit of outcome.value.hits ?? []) {
      const title = hit.title?.trim();
      const points = hit.points ?? 0;
      if (!title || !hit.objectID || byId.has(hit.objectID)) continue;
      if (points < WINDOW[window].minPoints) continue;
      if (cfg.exclude?.test(title) || isPromo(title)) continue;

      const rel = relevance(title, undefined, matcher);
      if (rel === 0) continue;

      const thread = `https://news.ycombinator.com/item?id=${hit.objectID}`;
      const url = hit.url?.trim() || thread;
      const selfPost = !hit.url;
      const kind = classifyLink({ title, url, selfPost });
      const score =
        popularityScore("hackernews", window, points) *
        rel *
        usefulness({ kind, title, window, keepNews: cfg.keepNews });

      byId.set(hit.objectID, {
        id: `hackernews:${hit.objectID}`,
        source: "hackernews",
        kind,
        interest: slug,
        title,
        url,
        discussionUrl: selfPost ? undefined : thread,
        description: selfPost
          ? clip(
              decodeEntities(hit.story_text?.replace(/<[^>]+>/g, " ") ?? ""),
              220,
            )
          : undefined,
        author: hit.author,
        publishedAt: hit.created_at,
        host: selfPost ? undefined : hostOf(url),
        onX: isXUrl(url) || undefined,
        metrics: [
          { key: "points", value: points },
          { key: "comments", value: hit.num_comments ?? 0 },
        ],
        score,
      });
    }
  });

  const items = [...byId.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 30);
  return { items, errors };
}
