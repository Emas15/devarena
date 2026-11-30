/**
 * "Most Popular" — shared types.
 *
 * Everything under src/lib/popular/ is plain TypeScript with relative `.ts`
 * imports and no `next/*` or `@/` imports, so the same code runs inside Next
 * and directly under `node` (see scripts/check-popular-live.mjs).
 */

/** alltime = most popular ever · trending = last ~7 days · rising = last ~90 days. */
export type PopularWindow = "alltime" | "trending" | "rising";

export type PopularSource =
  | "hackernews"
  | "devto"
  | "reddit"
  | "youtube"
  | "github";

export type PopularTab = "content" | "resources";

/**
 * content   → article | news | discussion | video | post
 * resources → repo (tool/library) | list (learning repo) | guide | course
 */
export type PopularKind =
  | "article"
  | "news"
  | "discussion"
  | "video"
  | "post"
  | "repo"
  | "list"
  | "guide"
  | "course";

export type PopularMetricKey =
  | "points"
  | "comments"
  | "reactions"
  | "upvotes"
  | "views"
  | "likes"
  | "stars"
  | "starsPerDay"
  | "forks";

export interface PopularMetric {
  key: PopularMetricKey;
  value: number;
}

export interface PopularItem {
  /** `${source}:${externalId}` — stable across refreshes. */
  id: string;
  source: PopularSource;
  kind: PopularKind;
  /** Interest slug this item was found for. */
  interest: string;
  title: string;
  url: string;
  /** Where the popularity was measured, when different from `url` (HN thread). */
  discussionUrl?: string;
  description?: string;
  author?: string;
  thumbnail?: string;
  publishedAt?: string;
  /** Repos: last push — shows whether the project is still alive. */
  updatedAt?: string;
  durationMinutes?: number;
  readingMinutes?: number;
  /** Link domain for Hacker News stories. */
  host?: string;
  /** An X/Twitter post that got traction on Hacker News. */
  onX?: boolean;
  /** Real, source-reported numbers. First entry is the one we rank by. */
  metrics: PopularMetric[];
  /** Cross-source rank score (≈0–1.4). Derived; never shown as a "fact". */
  score: number;
}

export interface SourceResult {
  items: PopularItem[];
  /** Sub-request failures (one string per failed call). */
  errors: string[];
  /** Honest caveat to show the user (e.g. fallback data path). */
  note?: string;
}

/** One cached ranking: a source's popular items for one interest and window. */
export interface PopularUnit {
  source: PopularSource;
  interest: string;
  window: PopularWindow;
  items: PopularItem[];
  /** When this ranking was actually fetched from the source; null = no data. */
  fetchedAt: string | null;
  error?: string;
  note?: string;
}

export interface RefreshOutcome {
  /** Entries old enough to refetch — the next read fetches them live. */
  expired: number;
  /** Entries left alone because they were fetched too recently. */
  fresh: number;
  /** Entries that had no data (errors) and will simply be retried. */
  retried: number;
  /** Seconds until the youngest "fresh" entry becomes refreshable. */
  nextEligibleInSeconds: number | null;
}

export interface PopularEnv {
  youtubeApiKey?: string;
  githubToken?: string;
  redditClientId?: string;
  redditClientSecret?: string;
  redditUserAgent?: string;
}

export interface FetchContext {
  env: PopularEnv;
  /** Injectable for tests. */
  now?: number;
}

export const POPULAR_WINDOWS: readonly PopularWindow[] = [
  "alltime",
  "trending",
  "rising",
];

export const POPULAR_SOURCES: readonly PopularSource[] = [
  "hackernews",
  "devto",
  "reddit",
  "youtube",
  "github",
];

const RESOURCE_KINDS: ReadonlySet<PopularKind> = new Set([
  "repo",
  "list",
  "guide",
  "course",
]);

export function tabOfKind(kind: PopularKind): PopularTab {
  return RESOURCE_KINDS.has(kind) ? "resources" : "content";
}
