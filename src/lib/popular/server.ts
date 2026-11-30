/**
 * Server-side cache for "Most Popular".
 *
 * One cache entry per (source, interest, window), shared by every user with
 * that interest. Entries revalidate on a timer and can be expired early by a
 * manual refresh — but never more often than MIN_REFRESH_AGE, which is what
 * protects the YouTube quota (100 units per search, 10,000 per day) and the
 * GitHub search limit.
 */
import { revalidateTag, unstable_cache } from "next/cache";
import { fetchPopularUnit } from "./index.ts";
import { GITHUB_RATE_LIMIT_MESSAGE } from "./sources/github.ts";
import { REDDIT_BLOCKED_MESSAGE } from "./sources/reddit.ts";
import type {
  PopularEnv,
  PopularSource,
  PopularUnit,
  PopularWindow,
  RefreshOutcome,
  SourceResult,
} from "./types.ts";

/** Each extra interest costs a YouTube search per window, so this is capped. */
export const MAX_POPULAR_INTERESTS = 8;

const HOUR = 3600;
const DAY = 24 * HOUR;

/**
 * Seconds before an entry is revalidated in the background.
 *
 * YouTube is the scarce one: every (interest, window) is one search, and
 * searches have their own small per-day limit on an API key ("Search
 * Queries per day"), shared with the feed sync. With these numbers 8
 * interests cost about 11 searches a day once the cache is warm.
 */
const TTL: Record<PopularSource, Record<PopularWindow, number>> = {
  hackernews: { trending: HOUR / 2, rising: 3 * HOUR, alltime: DAY },
  devto: { trending: HOUR, rising: 6 * HOUR, alltime: DAY },
  reddit: { trending: HOUR, rising: 6 * HOUR, alltime: DAY },
  youtube: { trending: DAY, rising: 3 * DAY, alltime: 14 * DAY },
  github: { trending: 6 * HOUR, rising: 12 * HOUR, alltime: 2 * DAY },
};

/** A manual refresh will not refetch an entry younger than this (seconds). */
export const MIN_REFRESH_AGE: Record<PopularSource, Record<PopularWindow, number>> = {
  hackernews: { trending: 5 * 60, rising: 10 * 60, alltime: HOUR },
  devto: { trending: 10 * 60, rising: 30 * 60, alltime: 2 * HOUR },
  reddit: { trending: 10 * 60, rising: 30 * 60, alltime: 2 * HOUR },
  youtube: { trending: 12 * HOUR, rising: DAY, alltime: 7 * DAY },
  github: { trending: HOUR, rising: 3 * HOUR, alltime: 12 * HOUR },
};

/** How many interests of one source load at once (cold cache only). */
const CONCURRENCY: Record<PopularSource, number> = {
  hackernews: 4,
  devto: 2,
  reddit: 3,
  youtube: 3,
  github: 2,
};

/**
 * Bump a source's version to orphan its cached rankings after changing how
 * that source is filtered, classified or scored. Per source, because
 * refetching YouTube costs scarce search quota.
 */
const CACHE_VERSION: Record<PopularSource, string> = {
  hackernews: "v4",
  devto: "v4",
  reddit: "v4",
  youtube: "v3",
  github: "v4",
};

function unitTag(source: PopularSource, slug: string, window: PopularWindow): string {
  return `popular:${source}:${slug}:${window}`;
}

function readEnv(): PopularEnv {
  return {
    youtubeApiKey: process.env.YOUTUBE_API_KEY,
    githubToken: process.env.GITHUB_TOKEN,
    redditClientId: process.env.REDDIT_CLIENT_ID,
    redditClientSecret: process.env.REDDIT_CLIENT_SECRET,
    redditUserAgent: process.env.REDDIT_USER_AGENT,
  };
}

/**
 * When a source is refusing us outright (Reddit without credentials, GitHub
 * rate limit) stop asking for a while instead of failing N more requests.
 * Per server instance — good enough to avoid hammering.
 */
const breakers = new Map<PopularSource, { until: number; error: string }>();

function tripBreaker(source: PopularSource, error: string) {
  if (error === REDDIT_BLOCKED_MESSAGE) {
    breakers.set(source, { until: Date.now() + 10 * 60_000, error });
  } else if (error === GITHUB_RATE_LIMIT_MESSAGE) {
    breakers.set(source, { until: Date.now() + 60_000, error });
  }
}

/** Thrown inside the cache scope so a failed/fallback result is not stored. */
class UncachedResult extends Error {
  result: SourceResult;

  constructor(result: SourceResult) {
    super(result.errors[0] ?? result.note ?? "uncached result");
    this.name = "UncachedResult";
    this.result = result;
  }
}

async function loadUnit(
  source: PopularSource,
  slug: string,
  window: PopularWindow,
): Promise<PopularUnit> {
  const base = { source, interest: slug, window };

  const cached = unstable_cache(
    async () => {
      // Checked here, not before the cache read: an open breaker must stop
      // new fetches without hiding rankings that are already cached.
      const open = breakers.get(source);
      if (open && open.until > Date.now()) {
        throw new UncachedResult({ items: [], errors: [open.error] });
      }
      const result = await fetchPopularUnit(source, slug, window, { env: readEnv() });
      // Cache only what we would be happy to serve for the whole TTL:
      // no total failures, no rate-limited GitHub halves, no fallback data.
      const failed =
        result.errors.length > 0 && (result.items.length === 0 || source === "github");
      if (failed || result.note) throw new UncachedResult(result);
      return { items: result.items, fetchedAt: new Date().toISOString() };
    },
    ["popular", CACHE_VERSION[source], source, slug, window],
    { tags: [unitTag(source, slug, window)], revalidate: TTL[source][window] },
  );

  try {
    const hit = await cached();
    return { ...base, items: hit.items, fetchedAt: hit.fetchedAt };
  } catch (e) {
    const result = (e as Partial<UncachedResult> | null)?.result;
    if (result) {
      const error = result.errors[0];
      if (error) tripBreaker(source, error);
      return {
        ...base,
        items: result.items,
        fetchedAt: result.items.length ? new Date().toISOString() : null,
        error,
        note: result.note,
      };
    }
    return {
      ...base,
      items: [],
      fetchedAt: null,
      error: e instanceof Error ? e.message : "Fetch failed",
    };
  }
}

async function mapLimit<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next;
      next += 1;
      out[i] = await fn(items[i]!);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

export function capInterests(slugs: string[]): string[] {
  return [...new Set(slugs)].slice(0, MAX_POPULAR_INTERESTS);
}

/** Rankings from one source for each of the given interests. */
export async function loadPopularSource(
  source: PopularSource,
  slugs: string[],
  window: PopularWindow,
): Promise<PopularUnit[]> {
  return mapLimit(capInterests(slugs), CONCURRENCY[source], (slug) =>
    loadUnit(source, slug, window),
  );
}

/**
 * Manual refresh, step 1 of 2: expire entries that are old enough. The
 * caller then reads again (step 2), which fetches the expired ones live.
 */
export async function expirePopularSource(
  source: PopularSource,
  slugs: string[],
  window: PopularWindow,
): Promise<RefreshOutcome> {
  const units = await loadPopularSource(source, slugs, window);
  const minAgeMs = MIN_REFRESH_AGE[source][window] * 1000;
  const now = Date.now();
  const outcome: RefreshOutcome = {
    expired: 0,
    fresh: 0,
    retried: 0,
    nextEligibleInSeconds: null,
  };

  // While the source is refusing us, expiring would trade good cached
  // rankings for an error. Keep them until it is reachable again.
  const open = breakers.get(source);
  const blockedMs = open && open.until > now ? open.until - now : 0;

  for (const unit of units) {
    if (!unit.fetchedAt) {
      outcome.retried += 1;
      continue;
    }
    const age = now - Date.parse(unit.fetchedAt);
    if (blockedMs > 0) {
      outcome.fresh += 1;
      const wait = Math.ceil(blockedMs / 1000);
      outcome.nextEligibleInSeconds =
        outcome.nextEligibleInSeconds === null
          ? wait
          : Math.min(outcome.nextEligibleInSeconds, wait);
    } else if (age >= minAgeMs) {
      // { expire: 0 } → the very next read is a blocking refetch, not stale data.
      revalidateTag(unitTag(source, unit.interest, window), { expire: 0 });
      outcome.expired += 1;
    } else {
      outcome.fresh += 1;
      const wait = Math.ceil((minAgeMs - age) / 1000);
      outcome.nextEligibleInSeconds =
        outcome.nextEligibleInSeconds === null
          ? wait
          : Math.min(outcome.nextEligibleInSeconds, wait);
    }
  }
  return outcome;
}
