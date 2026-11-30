import type { InterestSources } from "../catalog.ts";
import {
  clip,
  compileMatcher,
  decodeEntities,
  isPromo,
  popularityScore,
  relevance,
  usefulness,
} from "../quality.ts";
import type {
  FetchContext,
  PopularEnv,
  PopularItem,
  PopularWindow,
  SourceResult,
} from "../types.ts";
import { HttpError, errorMessage, getJson } from "./http.ts";

interface RedditPost {
  id?: string;
  title?: string;
  selftext?: string;
  author?: string;
  permalink?: string;
  created_utc?: number;
  score?: number;
  num_comments?: number;
  over_18?: boolean;
  stickied?: boolean;
  subreddit?: string;
}

interface RedditListing {
  data?: { children?: Array<{ data?: RedditPost }> };
}

const WINDOW: Record<PopularWindow, { t: string; minScore: number }> = {
  alltime: { t: "all", minScore: 300 },
  rising: { t: "month", minScore: 80 },
  trending: { t: "week", minScore: 30 },
};

export const REDDIT_BLOCKED_MESSAGE =
  "Reddit refuses requests from this server without API credentials (set REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET)";

let cachedToken: { value: string; expiresAt: number } | null = null;

function userAgent(env: PopularEnv): string {
  return env.redditUserAgent?.trim() || "web:devarena.most-popular:v1.0";
}

async function accessToken(env: PopularEnv): Promise<string | null> {
  const id = env.redditClientId?.trim();
  const secret = env.redditClientSecret?.trim();
  if (!id || !secret) return null;
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.value;
  }
  const json = await getJson<{ access_token?: string; expires_in?: number }>(
    "https://www.reddit.com/api/v1/access_token",
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": userAgent(env),
      },
      body: "grant_type=client_credentials",
    },
  );
  if (!json.access_token) throw new Error("Reddit OAuth returned no token");
  cachedToken = {
    value: json.access_token,
    expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000,
  };
  return json.access_token;
}

async function fetchTop(
  subreddit: string,
  t: string,
  token: string | null,
  env: PopularEnv,
): Promise<RedditPost[]> {
  const path = `/r/${encodeURIComponent(subreddit)}/top`;
  const qs = `t=${t}&limit=30&raw_json=1`;
  const listing = token
    ? await getJson<RedditListing>(`https://oauth.reddit.com${path}?${qs}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "User-Agent": userAgent(env),
        },
        timeoutMs: 7000,
      })
    : await getJson<RedditListing>(`https://www.reddit.com${path}.json?${qs}`, {
        headers: { "User-Agent": userAgent(env) },
        timeoutMs: 5000,
      });
  return (listing.data?.children ?? [])
    .map((c) => c.data)
    .filter((p): p is RedditPost => Boolean(p));
}

export async function fetchReddit(
  slug: string,
  window: PopularWindow,
  cfg: InterestSources,
  ctx: FetchContext,
): Promise<SourceResult> {
  const subs = cfg.reddit.slice(0, 3);
  if (!subs.length) return { items: [], errors: [] };

  const { t, minScore } = WINDOW[window];
  const matcher = compileMatcher(cfg.match);

  let token: string | null = null;
  try {
    token = await accessToken(ctx.env);
  } catch (e) {
    return { items: [], errors: [`Reddit sign-in failed: ${errorMessage(e)}`] };
  }

  const settled = await Promise.allSettled(
    subs.map((sub) => fetchTop(sub, t, token, ctx.env)),
  );

  const errors: string[] = [];
  const byId = new Map<string, PopularItem>();
  let blocked = 0;

  settled.forEach((outcome, i) => {
    if (outcome.status === "rejected") {
      const status =
        outcome.reason instanceof HttpError ? outcome.reason.status : 0;
      // Without OAuth, Reddit answers datacenter IPs with 403/429.
      if (!token && (status === 403 || status === 429)) blocked += 1;
      // A subreddit that doesn't exist (404) is our catalog's problem, not an outage.
      else if (status !== 404) {
        errors.push(`r/${subs[i]}: ${errorMessage(outcome.reason)}`);
      }
      return;
    }
    for (const post of outcome.value) {
      const title = post.title ? decodeEntities(post.title).trim() : "";
      const score = post.score ?? 0;
      if (!post.id || !title || !post.permalink || byId.has(post.id)) continue;
      if (post.over_18 || post.stickied || score < minScore) continue;
      if (cfg.exclude?.test(title) || isPromo(title)) continue;

      // Topic subreddits are on-topic by construction; title match ranks higher.
      const rel = Math.max(0.85, relevance(title, post.selftext, matcher));
      const kind = "discussion" as const;
      byId.set(post.id, {
        id: `reddit:${post.id}`,
        source: "reddit",
        kind,
        interest: slug,
        title,
        url: `https://www.reddit.com${post.permalink}`,
        description: clip(post.selftext, 220),
        author: post.subreddit ? `r/${post.subreddit}` : undefined,
        publishedAt: post.created_utc
          ? new Date(post.created_utc * 1000).toISOString()
          : undefined,
        metrics: [
          { key: "upvotes", value: score },
          { key: "comments", value: post.num_comments ?? 0 },
        ],
        score:
          popularityScore("reddit", window, score) *
          rel *
          usefulness({ kind, title, window, keepNews: cfg.keepNews }),
      });
    }
  });

  if (blocked > 0 && byId.size === 0) errors.unshift(REDDIT_BLOCKED_MESSAGE);

  const items = [...byId.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);
  return { items, errors };
}
