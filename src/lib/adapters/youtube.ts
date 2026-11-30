import Parser from "rss-parser";
import {
  INTEREST_KEYWORDS,
  INTEREST_YOUTUBE_CHANNELS,
  INTEREST_YOUTUBE_QUERIES,
} from "@/lib/constants";
import type { NormalizedContent } from "@/lib/types";
import {
  type ContentAdapter,
  inferTopics,
  keepInterestMatched,
  withDefaults,
} from "@/lib/adapters/base";
import {
  ADVICE_YOUTUBE_CHANNELS,
  buildAdviceSearchQueries,
  stampAdviceLane,
} from "@/lib/adapters/lanes/advice";
import { keepYouTubeByAge } from "@/lib/content-quality";

interface YouTubeSearchItem {
  id?: { videoId?: string };
  snippet?: {
    publishedAt?: string;
    channelId?: string;
    title?: string;
    description?: string;
    channelTitle?: string;
    thumbnails?: {
      high?: { url?: string };
      medium?: { url?: string };
      default?: { url?: string };
    };
  };
}

interface YouTubeSearchResponse {
  items?: YouTubeSearchItem[];
  error?: { message?: string };
}

type YtRssItem = {
  id?: string;
  title?: string;
  link?: string;
  pubDate?: string;
  author?: string;
  contentSnippet?: string;
  media?: { thumbnail?: { $?: { url?: string } }[] };
};

const parser = new Parser({
  customFields: {
    item: [["media:group", "media", { keepArray: false }]],
  },
});

function resolveSlugs(interestSlugs: string[]): string[] {
  return interestSlugs.length > 0
    ? interestSlugs
    : Object.keys(INTEREST_YOUTUBE_QUERIES);
}

function collectQueries(slugs: string[]): Array<{ query: string; slug: string }> {
  const out: Array<{ query: string; slug: string }> = [];
  const seen = new Set<string>();

  for (const slug of slugs) {
    for (const q of INTEREST_YOUTUBE_QUERIES[slug] ?? []) {
      const key = q.toLowerCase().trim();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push({ query: q, slug });
    }
  }

  if (out.length === 0) {
    for (const slug of slugs) {
      const q = `${slug.replace(/-/g, " ")} programming tutorial`;
      if (!seen.has(q)) {
        seen.add(q);
        out.push({ query: q, slug });
      }
    }
  }

  return out.slice(0, 6);
}

function collectChannelIds(slugs: string[]): string[] {
  const set = new Set<string>();
  for (const slug of slugs) {
    for (const id of INTEREST_YOUTUBE_CHANNELS[slug] ?? []) {
      set.add(id);
    }
  }
  if (set.size === 0) {
    set.add("UC8butISFwT-Wl7EV0hUK0BQ");
    set.add("UCsBjURrPoezykLs9EqgamOA");
  }
  return [...set].slice(0, 10);
}

function mapVideo(
  item: YouTubeSearchItem,
  slugs: string[],
  query: string,
  querySlug?: string,
): NormalizedContent | null {
  const videoId = item.id?.videoId;
  const snippet = item.snippet;
  if (!videoId || !snippet?.title) return null;
  if (!keepYouTubeByAge(snippet.publishedAt, snippet.title)) return null;

  const inferred = inferTopics(
    [snippet.title, snippet.description, snippet.channelTitle, query],
    slugs.length ? slugs : Object.keys(INTEREST_KEYWORDS),
  );
  const topics = querySlug
    ? [querySlug, ...inferred.filter((t) => t !== querySlug)].slice(0, 5)
    : inferred;

  const mapped = withDefaults({
    externalId: videoId,
    title: snippet.title,
    description: snippet.description || undefined,
    bodyPreview: snippet.description || undefined,
    contentType: "youtube",
    source: "youtube",
    authorName: snippet.channelTitle || undefined,
    authorUrl: snippet.channelId
      ? `https://www.youtube.com/channel/${snippet.channelId}`
      : undefined,
    originalUrl: `https://www.youtube.com/watch?v=${videoId}`,
    thumbnailUrl:
      snippet.thumbnails?.high?.url ||
      snippet.thumbnails?.medium?.url ||
      snippet.thumbnails?.default?.url,
    publishedAt: snippet.publishedAt
      ? new Date(snippet.publishedAt).toISOString()
      : undefined,
    accessStatus: "public",
    topics,
    tags: [query],
  });
  mapped.readingTimeMinutes = undefined;
  return mapped;
}

function videoIdFromRss(item: YtRssItem): string | null {
  if (item.id?.includes("yt:video:")) {
    return item.id.split("yt:video:")[1] || null;
  }
  const link = item.link || "";
  const m = link.match(/[?&]v=([^&]+)/);
  return m?.[1] || null;
}

function mapRssItem(
  item: YtRssItem,
  slugs: string[],
  channelId: string,
): NormalizedContent | null {
  const videoId = videoIdFromRss(item);
  if (!videoId || !item.title) return null;
  const publishedAt = item.pubDate
    ? new Date(item.pubDate).toISOString()
    : undefined;
  if (!keepYouTubeByAge(publishedAt, item.title)) return null;

  const thumb =
    item.media?.thumbnail?.[0]?.$?.url ||
    `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

  const inferred = inferTopics(
    [item.title, item.contentSnippet, item.author],
    slugs.length ? slugs : Object.keys(INTEREST_KEYWORDS),
  );
  // Prefer user interest when channel was mapped for those interests.
  const topics =
    inferred.length > 0
      ? inferred
      : slugs.slice(0, 2);

  const mapped = withDefaults({
    externalId: videoId,
    title: item.title,
    description: item.contentSnippet || undefined,
    bodyPreview: item.contentSnippet || undefined,
    contentType: "youtube",
    source: "youtube",
    authorName: item.author || undefined,
    authorUrl: `https://www.youtube.com/channel/${channelId}`,
    originalUrl: item.link || `https://www.youtube.com/watch?v=${videoId}`,
    thumbnailUrl: thumb,
    publishedAt,
    accessStatus: "public",
    topics,
    tags: ["channel-rss"],
  });
  mapped.readingTimeMinutes = undefined;
  return mapped;
}

async function searchYouTube(
  apiKey: string,
  query: string,
  maxResults = 15,
  opts?: { order?: "relevance" | "date"; publishedAfter?: string },
): Promise<YouTubeSearchItem[]> {
  const params = new URLSearchParams({
    part: "snippet",
    type: "video",
    maxResults: String(maxResults),
    q: query,
    key: apiKey,
    relevanceLanguage: "en",
    safeSearch: "moderate",
    order: opts?.order ?? "relevance",
  });
  if (opts?.publishedAfter) {
    params.set("publishedAfter", opts.publishedAfter);
  }

  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${params.toString()}`,
    { headers: { Accept: "application/json" }, next: { revalidate: 0 } },
  );

  const json = (await res.json()) as YouTubeSearchResponse;
  if (!res.ok || json.error) {
    throw new Error(
      json.error?.message || `YouTube search failed: HTTP ${res.status}`,
    );
  }
  return json.items ?? [];
}

async function fetchChannelRss(
  channelId: string,
  slugs: string[],
): Promise<NormalizedContent[]> {
  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const feed = await parser.parseURL(url);
  const out: NormalizedContent[] = [];
  for (const raw of feed.items.slice(0, 8)) {
    const mapped = mapRssItem(raw as YtRssItem, slugs, channelId);
    if (mapped) out.push(mapped);
  }
  return out;
}

async function fetchViaRss(
  slugs: string[],
  seen: Set<string>,
  items: NormalizedContent[],
  errors: string[],
  channelIds?: string[],
  skipInterestFilter = false,
) {
  const channels = (channelIds ?? collectChannelIds(slugs)).slice(0, 6);
  const settled = await Promise.allSettled(
    channels.map(async (channelId) => ({
      channelId,
      videos: await fetchChannelRss(channelId, slugs),
    })),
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
    for (const mapped of outcome.value.videos) {
      if (!mapped.externalId || seen.has(mapped.externalId)) continue;
      if (!skipInterestFilter) {
        const ok =
          keepInterestMatched(mapped, slugs) ||
          (mapped.topics?.some((t) => slugs.includes(t)) ?? false);
        if (!ok && mapped.topics?.length) continue;
      }
      if (!mapped.topics?.length && slugs[0]) {
        mapped.topics = [slugs[0]!];
      }
      seen.add(mapped.externalId);
      items.push(mapped);
    }
  }
  if (channels.length === 0 && items.length === 0) {
    errors.push("No INTEREST_YOUTUBE_CHANNELS mapped for selected interests.");
  }
}

export const youtubeAdapter: ContentAdapter = {
  key: "youtube",

  async fetch(interestSlugs, ctx) {
    const advice = ctx?.lane === "advice";
    const apiKey = process.env.YOUTUBE_API_KEY?.trim();
    const slugs = resolveSlugs(interestSlugs);
    const items: NormalizedContent[] = [];
    const errors: string[] = [];
    const seen = new Set<string>();

    if (apiKey) {
      // Advice: 3 rich queries in one parallel wave (fast + high volume).
      const queries = advice
        ? buildAdviceSearchQueries({
            interests: slugs,
            careers: ctx?.careers,
            experienceLevel: ctx?.experienceLevel,
            limit: 3,
          }).map((query) => ({
            query,
            slug: slugs[0] ?? "career-advice",
          }))
        : collectQueries(slugs);
      // Rotate query order every ~3h so refresh isn't the same top videos forever.
      const slot = Math.floor(Date.now() / (3 * 3_600_000));
      const rotatedQueries =
        queries.length > 1
          ? [
              ...queries.slice(slot % queries.length),
              ...queries.slice(0, slot % queries.length),
            ]
          : queries;
      const batchSize = advice ? rotatedQueries.length : 3;
      const ytMax = advice ? 25 : 15;
      const publishedAfter = new Date(
        Date.now() - (advice ? 180 : 365) * 86_400_000,
      ).toISOString();
      for (let i = 0; i < rotatedQueries.length; i += batchSize) {
        const batch = rotatedQueries.slice(i, i + batchSize);
        const settled = await Promise.allSettled(
          batch.map(async ({ query, slug }, qi) => {
            // Alternate relevance/date so Advice doesn't freeze on evergreen hits.
            const order =
              advice && (slot + qi) % 2 === 1 ? "date" : "relevance";
            const results = await searchYouTube(apiKey, query, ytMax, {
              order,
              publishedAfter,
            });
            return { query, slug, results };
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
          const { query, slug, results } = outcome.value;
          for (const item of results) {
            // Interest-targeted search — keep results; stamp the query slug.
            const mapped = mapVideo(item, slugs, query, slug);
            if (!mapped?.externalId) continue;
            if (seen.has(mapped.externalId)) continue;
            seen.add(mapped.externalId);
            items.push(mapped);
          }
        }
      }
    }

    // No key, API failures, or empty after filter → RSS fallback.
    if (items.length === 0) {
      if (apiKey && errors.length) {
        errors.push("Falling back to YouTube channel RSS");
      } else if (!apiKey) {
        errors.push("YOUTUBE_API_KEY missing — using channel RSS");
      }
      await fetchViaRss(
        slugs,
        seen,
        items,
        errors,
        advice ? [...ADVICE_YOUTUBE_CHANNELS] : undefined,
        advice,
      );
    }

    if (advice) {
      let stamped = stampAdviceLane(items, {
        trustSource: true,
        interestSlugs: slugs,
      });
      // API may return videos that stamp filters out — refill from advice channels.
      if (stamped.length === 0) {
        await fetchViaRss(
          slugs,
          seen,
          items,
          errors,
          [...ADVICE_YOUTUBE_CHANNELS],
          true,
        );
        stamped = stampAdviceLane(items, {
          trustSource: true,
          interestSlugs: slugs,
        });
      }
      return {
        items: stamped,
        error:
          stamped.length === 0
            ? errors.length
              ? errors.slice(0, 3).join("; ")
              : "No advice YouTube videos matched"
            : undefined,
      };
    }

    return {
      items,
      error:
        items.length === 0 && errors.length
          ? errors.slice(0, 3).join("; ")
          : items.length === 0
            ? "No YouTube videos matched interests"
            : undefined,
    };
  },
};
