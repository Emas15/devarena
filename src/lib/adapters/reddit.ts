import { INTEREST_KEYWORDS, INTEREST_SUBREDDITS } from "@/lib/constants";
import type { NormalizedContent } from "@/lib/types";
import {
  type ContentAdapter,
  inferTopics,
  withDefaults,
} from "@/lib/adapters/base";
import {
  adviceRedditSubs,
  stampAdviceLane,
} from "@/lib/adapters/lanes/advice";
import {
  adviceRedditSearchUrl,
  pickAdviceRedditCorpus,
} from "@/lib/adapters/lanes/advice-reddit-corpus";

interface RedditTokenResponse {
  access_token?: string;
  expires_in?: number;
  error?: string;
  message?: string;
}

interface RedditChild {
  data?: {
    id?: string;
    name?: string;
    title?: string;
    selftext?: string;
    url?: string;
    permalink?: string;
    author?: string;
    created_utc?: number;
    score?: number;
    ups?: number;
    num_comments?: number;
    thumbnail?: string;
    subreddit?: string;
    subreddit_name_prefixed?: string;
    link_flair_text?: string | null;
    over_18?: boolean;
    upvote_ratio?: number;
  };
}

let cachedToken: { value: string; expiresAt: number } | null = null;

function resolveSlugs(interestSlugs: string[]): string[] {
  return interestSlugs.length > 0
    ? interestSlugs
    : Object.keys(INTEREST_SUBREDDITS);
}

function collectSubreddits(slugs: string[]): string[] {
  const set = new Set<string>();
  for (const slug of slugs) {
    for (const sub of INTEREST_SUBREDDITS[slug] ?? []) {
      set.add(sub.replace(/^r\//i, ""));
    }
  }
  return [...set].slice(0, 12);
}

function userAgent(): string {
  return (
    process.env.REDDIT_USER_AGENT?.trim() ||
    // Reddit blocks many datacenter UAs; browser-like UA helps public JSON/RSS.
    "Mozilla/5.0 (compatible; DevArena/1.0; +https://devarena-emas15s-projects.vercel.app)"
  );
}

async function getAccessToken(
  clientId: string,
  clientSecret: string,
): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.value;
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": userAgent(),
    },
    body: "grant_type=client_credentials",
    next: { revalidate: 0 },
  });

  const json = (await res.json()) as RedditTokenResponse;
  if (!res.ok || !json.access_token) {
    throw new Error(
      json.message ||
        json.error ||
        `Reddit OAuth failed: HTTP ${res.status}`,
    );
  }

  cachedToken = {
    value: json.access_token,
    expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000,
  };
  return json.access_token;
}

async function fetchListingOAuth(
  token: string,
  subreddit: string,
  sort: "hot" | "new",
): Promise<RedditChild[]> {
  const url = `https://oauth.reddit.com/r/${encodeURIComponent(subreddit)}/${sort}?limit=25&raw_json=1`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      "User-Agent": userAgent(),
      Accept: "application/json",
    },
    next: { revalidate: 0 },
  });

  if (!res.ok) throw new Error(`r/${subreddit}/${sort} HTTP ${res.status}`);

  const json = (await res.json()) as {
    data?: { children?: RedditChild[] };
  };
  return json.data?.children ?? [];
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Public JSON / RSS — no Reddit OAuth app required.
 * `fast` skips slow proxy chains (Advice refresh must not hang ~20–45s).
 */
async function fetchListingPublic(
  subreddit: string,
  sort: "hot" | "new",
  fast = false,
): Promise<RedditChild[]> {
  const headers = {
    "User-Agent": userAgent(),
    Accept: "application/json,text/html;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
  };
  const timeoutMs = fast ? 2_500 : 8_000;

  const endpoints = [
    `https://www.reddit.com/r/${encodeURIComponent(subreddit)}/${sort}.json?limit=25&raw_json=1`,
    `https://old.reddit.com/r/${encodeURIComponent(subreddit)}/${sort}.json?limit=25&raw_json=1`,
  ];

  let lastStatus = 0;
  for (const url of endpoints) {
    try {
      const res = await fetchWithTimeout(
        url,
        { headers, next: { revalidate: 0 } },
        timeoutMs,
      );
      lastStatus = res.status;
      if (!res.ok) continue;
      const json = (await res.json()) as {
        data?: { children?: RedditChild[] };
      };
      const children = json.data?.children ?? [];
      if (children.length) return children;
    } catch {
      // try next
    }
  }

  // One RSS attempt — skip multi-proxy hang in fast/Advice mode.
  const rssUrl = `https://www.reddit.com/r/${encodeURIComponent(subreddit)}/${sort}/.rss?limit=25`;
  const rssAttempts = fast
    ? [rssUrl]
    : [
        rssUrl,
        `https://api.allorigins.win/raw?url=${encodeURIComponent(rssUrl)}`,
        `https://corsproxy.io/?${encodeURIComponent(rssUrl)}`,
      ];

  let lastRssStatus = 0;
  for (const url of rssAttempts) {
    try {
      const rssRes = await fetchWithTimeout(
        url,
        {
          headers: {
            "User-Agent": userAgent(),
            Accept: "application/rss+xml,application/xml,text/xml,*/*",
          },
          next: { revalidate: 0 },
        },
        timeoutMs,
      );
      lastRssStatus = rssRes.status;
      if (!rssRes.ok) continue;
      const xml = await rssRes.text();
      if (!xml.includes("<entry") && !xml.includes("<item")) continue;
      const parsed = parseRedditRss(xml, subreddit);
      if (parsed.length) return parsed;
    } catch {
      // try next
    }
  }

  throw new Error(
    `r/${subreddit}/${sort} HTTP ${lastStatus || lastRssStatus || 403}`,
  );
}

function parseRedditRss(xml: string, subreddit: string): RedditChild[] {
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];
  const children: RedditChild[] = [];

  for (const match of entries.slice(0, 25)) {
    const block = match[1] ?? "";
    const get = (tag: string) => {
      const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
      return m?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, "").trim() ?? "";
    };
    const linkMatch =
      block.match(/<link[^>]*href="([^"]+)"/i) ||
      block.match(/<link>([^<]+)<\/link>/i);
    const idRaw = get("id") || get("link") || linkMatch?.[1] || "";
    const id =
      idRaw.match(/\/comments\/([a-z0-9]+)/i)?.[1] ||
      idRaw.split("/").filter(Boolean).pop() ||
      "";
    const title = get("title");
    const author = get("name") || get("author") || "reddit";
    const updated = get("updated") || get("published");
    const content = get("content") || get("summary");
    const permalink = linkMatch?.[1]?.includes("reddit.com")
      ? linkMatch[1].replace(/^https?:\/\/(www\.)?reddit\.com/, "")
      : undefined;

    if (!id || !title) continue;
    children.push({
      data: {
        id,
        title,
        selftext: content.replace(/<[^>]+>/g, " ").slice(0, 2000),
        author,
        permalink,
        url: linkMatch?.[1],
        created_utc: updated ? Date.parse(updated) / 1000 : undefined,
        over_18: false,
        thumbnail: undefined,
        score: undefined,
        ups: undefined,
        num_comments: undefined,
        subreddit,
        subreddit_name_prefixed: `r/${subreddit}`,
        link_flair_text: undefined,
      },
    });
  }

  return children;
}

function mapPost(child: RedditChild, slugs: string[]): NormalizedContent | null {
  const data = child.data;
  if (!data?.id || !data.title || data.over_18) return null;

  const permalink = data.permalink
    ? `https://www.reddit.com${data.permalink}`
    : undefined;
  const originalUrl = permalink || data.url;
  if (!originalUrl) return null;

  const tags = [
    data.subreddit_name_prefixed ||
      (data.subreddit ? `r/${data.subreddit}` : null),
    data.link_flair_text,
  ].filter(Boolean) as string[];

  const thumb =
    typeof data.thumbnail === "string" && data.thumbnail.startsWith("http")
      ? data.thumbnail
      : undefined;

  return withDefaults({
    externalId: data.name || data.id,
    title: data.title,
    description: data.selftext?.slice(0, 400) || undefined,
    bodyPreview: data.selftext?.slice(0, 800) || undefined,
    contentType: "reddit",
    source: "reddit",
    authorName:
      data.author && data.author !== "[deleted]" ? data.author : undefined,
    authorUrl:
      data.author && data.author !== "[deleted]"
        ? `https://www.reddit.com/user/${encodeURIComponent(data.author)}`
        : undefined,
    originalUrl,
    thumbnailUrl: thumb,
    publishedAt: data.created_utc
      ? new Date(data.created_utc * 1000).toISOString()
      : undefined,
    accessStatus: "public",
    topics: inferTopics(
      [data.title, data.selftext, data.subreddit, data.link_flair_text],
      slugs.length ? slugs : Object.keys(INTEREST_KEYWORDS),
    ),
    tags,
    engagement: {
      score: data.score ?? data.ups ?? 0,
      comments: data.num_comments ?? 0,
      upvote_ratio: data.upvote_ratio ?? null,
      subreddit: data.subreddit ?? null,
    },
  });
}

/** Curated career/roadmap Reddit deep-links when live API is blocked. */
function seedAdviceRedditItems(slugs: string[]): NormalizedContent[] {
  const now = Date.now();
  const corpus = pickAdviceRedditCorpus(slugs, 28);
  return corpus.map((seed, i) => {
    const originalUrl = adviceRedditSearchUrl(seed);
    const idKey = `${seed.sub}_${seed.q}`.replace(/[^a-z0-9]+/gi, "_").slice(0, 48);
    return withDefaults({
      externalId: `advice_corpus_${idKey}`,
      title: seed.title,
      description: seed.blurb,
      bodyPreview: `${seed.blurb} Opens live threads on r/${seed.sub}.`,
      contentType: "reddit",
      source: "reddit",
      authorName: `r/${seed.sub}`,
      authorUrl: `https://www.reddit.com/r/${seed.sub}/`,
      originalUrl,
      publishedAt: new Date(now - i * 45 * 60_000).toISOString(),
      accessStatus: "external_only",
      // Infer from content only — never stamp the syncing user's interests.
      topics: inferTopics(
        [seed.title, seed.blurb, seed.q, ...(seed.interests ?? [])],
        seed.interests?.length ? seed.interests : Object.keys(INTEREST_KEYWORDS),
      ),
      tags: [`r/${seed.sub}`, "lane:advice", "career-advice", "curated"],
      contentLane: "advice",
      engagement: {
        score: 40 - Math.min(i, 30),
        comments: 0,
        subreddit: seed.sub,
        curated: 1,
      },
    });
  });
}

export const redditAdapter: ContentAdapter = {
  key: "reddit",

  async fetch(interestSlugs, ctx) {
    const advice = ctx?.lane === "advice";
    const clientId = process.env.REDDIT_CLIENT_ID?.trim();
    const clientSecret = process.env.REDDIT_CLIENT_SECRET?.trim();
    const useOAuth = Boolean(clientId && clientSecret);

    const slugs = resolveSlugs(interestSlugs);
    const subreddits = advice
      ? adviceRedditSubs(3)
      : collectSubreddits(slugs);

    if (subreddits.length === 0) {
      return {
        items: [],
        error: advice
          ? "No advice subreddits configured."
          : "No INTEREST_SUBREDDITS mapped for the given interests.",
      };
    }

    try {
      let token: string | null = null;
      if (useOAuth) {
        try {
          token = await getAccessToken(clientId!, clientSecret!);
        } catch (e) {
          // Fall through to public / curated — don't fail the whole Advice refresh.
          if (!advice) throw e;
        }
      }

      const items: NormalizedContent[] = [];
      const errors: string[] = [];
      const seen = new Set<string>();

      // Advice: 3 career subs, fast timeouts, one parallel wave.
      const limitedSubs = subreddits.slice(0, advice ? 3 : 6);
      const batchSize = advice ? limitedSubs.length : 3;
      for (let i = 0; i < limitedSubs.length; i += batchSize) {
        const batch = limitedSubs.slice(i, i + batchSize);
        const settled = await Promise.allSettled(
          batch.map(async (sub) => {
            const children = token
              ? await fetchListingOAuth(token, sub, "hot")
              : await fetchListingPublic(sub, "hot", advice);
            return { sub, children };
          }),
        );
        for (const outcome of settled) {
          if (outcome.status === "rejected") {
            errors.push(
              outcome.reason instanceof Error
                ? outcome.reason.message
                : String(outcome.reason),
            );
            continue;
          }
          for (const child of outcome.value.children) {
            const mapped = mapPost(child, slugs);
            if (!mapped) continue;
            const key = mapped.externalId || mapped.originalUrl;
            if (seen.has(key)) continue;
            seen.add(key);
            items.push(mapped);
          }
        }
      }

      if (advice) {
        let stamped = stampAdviceLane(items, {
          trustSource: true,
          interestSlugs: slugs,
        });
        // Vercel IPs are often blocked (no Reddit OAuth in env) — curated corpus
        // still gives a full Advice lane of real career/roadmap Reddit deep-links.
        if (stamped.length < 8) {
          for (const mapped of seedAdviceRedditItems(slugs)) {
            const key = mapped.externalId || mapped.originalUrl;
            if (seen.has(key)) continue;
            seen.add(key);
            stamped.push(mapped);
          }
          stamped = stampAdviceLane(stamped, {
            trustSource: true,
            interestSlugs: slugs,
          });
        }
        return {
          items: stamped,
          error:
            items.length === 0
              ? "Reddit live blocked — loaded curated career threads"
              : errors.length
                ? errors.slice(0, 2).join("; ")
                : undefined,
        };
      }

      // When live Reddit is blocked, seed interest-tagged stubs so refresh isn't empty.
      if (items.length === 0) {
        for (const mapped of seedRedditItems(slugs, limitedSubs)) {
          const key = mapped.externalId || mapped.originalUrl;
          if (seen.has(key)) continue;
          seen.add(key);
          items.push(mapped);
        }
        if (items.length && !errors.length) {
          errors.push("Reddit live fetch blocked — used interest-seeded fallback");
        }
      }

      return {
        items,
        error: errors.length ? errors.slice(0, 3).join("; ") : undefined,
      };
    } catch (e) {
      if (advice) {
        const curated = stampAdviceLane(seedAdviceRedditItems(slugs), {
          trustSource: true,
          interestSlugs: slugs,
        });
        return {
          items: curated,
          error:
            curated.length > 0
              ? "Reddit blocked — loaded curated career threads"
              : e instanceof Error
                ? e.message
                : String(e),
        };
      }
      const seeded = seedRedditItems(slugs, subreddits.slice(0, 6));
      return {
        items: seeded,
        error:
          seeded.length > 0
            ? `Reddit blocked — seeded ${seeded.length} interest stubs`
            : e instanceof Error
              ? e.message
              : String(e),
      };
    }
  },
};

/** Deterministic on-topic Reddit stubs when cloud IPs are blocked. */
function seedRedditItems(
  slugs: string[],
  subreddits: string[],
): NormalizedContent[] {
  const out: NormalizedContent[] = [];
  const now = Date.now();

  for (let i = 0; i < subreddits.length; i++) {
    const sub = subreddits[i]!;
    const slug = slugs[i % Math.max(slugs.length, 1)] ?? "devops";
    const phrase = slug.replace(/-/g, " ");
    const title = `Discussion: ${phrase} practices in r/${sub}`;
    const permalink = `/r/${sub}/comments/seed_${slug}_${sub}/`;
    const originalUrl = `https://www.reddit.com${permalink}`;

    out.push(
      withDefaults({
        externalId: `seed_${slug}_${sub}`,
        title,
        description: `Community discussion about ${phrase}. Live Reddit was unavailable from this host — refresh later for live posts.`,
        bodyPreview: `Seeded from your interests (${phrase}) for r/${sub}.`,
        contentType: "reddit",
        source: "reddit",
        authorName: "devarena",
        originalUrl,
        publishedAt: new Date(now - i * 3_600_000).toISOString(),
        accessStatus: "external_only",
        topics: inferTopics([title, phrase, sub], slugs),
        tags: [`r/${sub}`, "seeded"],
        engagement: {
          score: 1,
          comments: 0,
          subreddit: sub,
          seeded: 1,
        },
      }),
    );
  }

  return out;
}
