import { sourcesForInterest } from "./catalog.ts";
import { fetchDevTo } from "./sources/devto.ts";
import { fetchGitHub } from "./sources/github.ts";
import { fetchHackerNews } from "./sources/hackernews.ts";
import { fetchReddit } from "./sources/reddit.ts";
import { fetchYouTube } from "./sources/youtube.ts";
import type {
  FetchContext,
  PopularSource,
  PopularWindow,
  SourceResult,
} from "./types.ts";

export * from "./types.ts";
export { INTEREST_SOURCES, interestLabel, sourcesForInterest } from "./catalog.ts";
export { dedupeItems, diversify } from "./quality.ts";

const FETCHERS = {
  hackernews: fetchHackerNews,
  devto: fetchDevTo,
  reddit: fetchReddit,
  youtube: fetchYouTube,
  github: fetchGitHub,
} as const;

/**
 * Fetch one (source, interest, window) unit live. Never throws: failures
 * come back in `errors` so the caller decides what is cacheable.
 */
export async function fetchPopularUnit(
  source: PopularSource,
  slug: string,
  window: PopularWindow,
  ctx: FetchContext,
): Promise<SourceResult> {
  try {
    return await FETCHERS[source](slug, window, sourcesForInterest(slug), ctx);
  } catch (e) {
    return {
      items: [],
      errors: [e instanceof Error ? e.message : String(e)],
    };
  }
}
