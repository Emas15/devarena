import { INTEREST_YOUTUBE_CHANNELS } from "../../constants.ts";
import type { InterestSources } from "../catalog.ts";
import {
  compileMatcher,
  decodeEntities,
  isCourseTitle,
  isExamCram,
  isoDurationMinutes,
  looksLikeShort,
  mostlyLatin,
  namesOtherLanguage,
  popularityScore,
  relevance,
  usefulness,
  videoSummary,
} from "../quality.ts";
import type {
  FetchContext,
  PopularItem,
  PopularKind,
  PopularWindow,
  SourceResult,
} from "../types.ts";
import { HttpError, errorMessage, getJson, getText } from "./http.ts";

interface SearchResponse {
  items?: Array<{ id?: { videoId?: string } }>;
}

interface VideoResource {
  id?: string;
  snippet?: {
    title?: string;
    description?: string;
    channelTitle?: string;
    publishedAt?: string;
    defaultAudioLanguage?: string;
    defaultLanguage?: string;
    liveBroadcastContent?: string;
    thumbnails?: {
      medium?: { url?: string };
      high?: { url?: string };
      default?: { url?: string };
    };
  };
  statistics?: { viewCount?: string; likeCount?: string };
  contentDetails?: { duration?: string };
}

const DAY_MS = 86_400_000;

const WINDOW: Record<PopularWindow, { minViews: number; maxAgeDays?: number }> = {
  alltime: { minViews: 100_000 },
  rising: { minViews: 10_000, maxAgeDays: 90 },
  // YouTube needs longer than a week for view counts to mean anything.
  trending: { minViews: 3_000, maxAgeDays: 14 },
};

/** A long video that presents itself as a course belongs under Resources. */
const COURSE_MIN_MINUTES = 50;
/** Below this it's a Short; they rank high on views but teach little. */
const MIN_MINUTES = 1.5;
/** Organic tech videos sit around 1–5% likes per view. */
const MIN_LIKE_RATIO = 0.002;

const API = "https://www.googleapis.com/youtube/v3";

function likeFactor(views: number, likes: number | undefined): number {
  if (!likes || views <= 0) return 1;
  const ratio = likes / views;
  if (ratio >= 0.02) return 1.05;
  if (ratio < 0.007) return 0.85;
  return 1;
}

function buildItem(input: {
  slug: string;
  window: PopularWindow;
  cfg: InterestSources;
  videoId: string;
  title: string;
  description?: string;
  channel?: string;
  publishedAt?: string;
  thumbnail?: string;
  views: number;
  likes?: number;
  durationMinutes?: number;
}): PopularItem {
  const { title, views, likes, durationMinutes, window, cfg } = input;
  const isCourse =
    durationMinutes !== undefined
      ? durationMinutes >= COURSE_MIN_MINUTES && isCourseTitle(title)
      : /\b(full course|course|bootcamp)\b/i.test(title);
  const kind: PopularKind = isCourse ? "course" : "video";
  const metrics: PopularItem["metrics"] = [{ key: "views", value: views }];
  if (likes !== undefined) metrics.push({ key: "likes", value: likes });
  return {
    id: `youtube:${input.videoId}`,
    source: "youtube",
    kind,
    interest: input.slug,
    title,
    url: `https://www.youtube.com/watch?v=${input.videoId}`,
    description: videoSummary(input.description),
    author: input.channel,
    thumbnail: input.thumbnail,
    publishedAt: input.publishedAt,
    durationMinutes,
    metrics,
    score:
      popularityScore("youtube", window, views) *
      likeFactor(views, likes) *
      usefulness({ kind, title, window, keepNews: cfg.keepNews }),
  };
}

/** Keep both shelves stocked: best videos and best courses. */
function topOfEach(items: PopularItem[]): PopularItem[] {
  const sorted = [...items].sort((a, b) => b.score - a.score);
  return [
    ...sorted.filter((i) => i.kind === "video").slice(0, 18),
    ...sorted.filter((i) => i.kind === "course").slice(0, 10),
  ].sort((a, b) => b.score - a.score);
}

async function viaApi(
  slug: string,
  window: PopularWindow,
  cfg: InterestSources,
  apiKey: string,
  now: number,
): Promise<PopularItem[]> {
  const { minViews, maxAgeDays } = WINDOW[window];
  const search = new URLSearchParams({
    part: "id",
    type: "video",
    maxResults: "50",
    order: "viewCount",
    q: cfg.youtube,
    relevanceLanguage: "en",
    safeSearch: "moderate",
    key: apiKey,
  });
  if (maxAgeDays) {
    search.set("publishedAfter", new Date(now - maxAgeDays * DAY_MS).toISOString());
  }
  const found = await getJson<SearchResponse>(`${API}/search?${search.toString()}`);
  const ids = (found.items ?? [])
    .map((i) => i.id?.videoId)
    .filter((id): id is string => Boolean(id));
  if (!ids.length) return [];

  const details = await getJson<{ items?: VideoResource[] }>(
    `${API}/videos?part=snippet,statistics,contentDetails&id=${ids.join(",")}&key=${apiKey}`,
  );

  const matcher = compileMatcher(cfg.match);
  const out: PopularItem[] = [];
  for (const video of details.items ?? []) {
    const snippet = video.snippet;
    const title = snippet?.title ? decodeEntities(snippet.title).trim() : "";
    if (!video.id || !title) continue;
    if (snippet?.liveBroadcastContent && snippet.liveBroadcastContent !== "none") continue;

    const lang = (snippet?.defaultAudioLanguage || snippet?.defaultLanguage || "")
      .toLowerCase()
      .slice(0, 2);
    if (lang && lang !== "en") continue;
    if (!mostlyLatin(title) || namesOtherLanguage(title)) continue;
    if (isExamCram(title)) continue;
    if (cfg.exclude?.test(title)) continue;

    const durationMinutes = isoDurationMinutes(video.contentDetails?.duration);
    if (durationMinutes !== undefined && durationMinutes < MIN_MINUTES) continue;
    if (looksLikeShort(title, durationMinutes, snippet?.publishedAt)) continue;

    // The search API's `publishedAfter` is loose (re-uploads, premieres):
    // enforce the window on the video's own date.
    if (maxAgeDays && snippet?.publishedAt) {
      const age = now - Date.parse(snippet.publishedAt);
      if (age > (maxAgeDays + 1) * DAY_MS) continue;
    }

    // View-count ordering surfaces viral videos that merely mention the
    // topic — the title itself has to be about it.
    if (relevance(title, undefined, matcher) < 1) continue;

    const views = Number(video.statistics?.viewCount ?? 0);
    if (!Number.isFinite(views) || views < minViews) continue;
    const likesRaw = video.statistics?.likeCount;
    // Views with almost no likes are bought (ads), not earned.
    if (likesRaw !== undefined && Number(likesRaw) / views < MIN_LIKE_RATIO) continue;

    out.push(
      buildItem({
        slug,
        window,
        cfg,
        videoId: video.id,
        title,
        description: snippet?.description,
        channel: snippet?.channelTitle,
        publishedAt: snippet?.publishedAt,
        thumbnail:
          snippet?.thumbnails?.medium?.url ||
          snippet?.thumbnails?.high?.url ||
          snippet?.thumbnails?.default?.url,
        views,
        likes: likesRaw !== undefined ? Number(likesRaw) : undefined,
        durationMinutes,
      }),
    );
  }
  return out;
}

/**
 * No-quota path: public channel feeds carry view counts for each channel's
 * latest uploads. Covers only a few curated channels, so it is a fallback
 * for the two recent windows and is labelled as such.
 */
async function viaChannelFeeds(
  slug: string,
  window: PopularWindow,
  cfg: InterestSources,
  now: number,
): Promise<{ items: PopularItem[]; errors: string[] }> {
  const { minViews, maxAgeDays } = WINDOW[window];
  const channels = (INTEREST_YOUTUBE_CHANNELS[slug] ?? []).slice(0, 4);
  const matcher = compileMatcher(cfg.match);
  const errors: string[] = [];
  const out: PopularItem[] = [];

  const settled = await Promise.allSettled(
    channels.map((id) =>
      getText(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(id)}`),
    ),
  );
  settled.forEach((outcome, i) => {
    if (outcome.status === "rejected") {
      errors.push(`YouTube feed ${channels[i]}: ${errorMessage(outcome.reason)}`);
      return;
    }
    const channel = outcome.value.match(/<author>\s*<name>([^<]+)<\/name>/)?.[1];
    for (const m of outcome.value.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
      const entry = m[1] ?? "";
      const videoId = entry.match(/<yt:videoId>([^<]+)</)?.[1];
      const rawTitle = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1];
      const publishedAt = entry.match(/<published>([^<]+)</)?.[1];
      const views = Number(entry.match(/<media:statistics views="(\d+)"/)?.[1] ?? 0);
      const likes = entry.match(/<media:starRating count="(\d+)"/)?.[1];
      if (!videoId || !rawTitle) continue;
      const title = decodeEntities(rawTitle).trim();
      if (maxAgeDays && publishedAt) {
        if (now - Date.parse(publishedAt) > maxAgeDays * DAY_MS) continue;
      }
      if (views < minViews) continue;
      if (/#shorts?\b/i.test(title) || cfg.exclude?.test(title)) continue;
      if (!mostlyLatin(title) || namesOtherLanguage(title) || isExamCram(title)) continue;
      if (relevance(title, undefined, matcher) < 1) continue;
      out.push(
        buildItem({
          slug,
          window,
          cfg,
          videoId,
          title,
          description: decodeEntities(
            entry.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1] ?? "",
          ),
          channel: channel ? decodeEntities(channel) : undefined,
          publishedAt,
          thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
          views,
          likes: likes !== undefined ? Number(likes) : undefined,
        }),
      );
    }
  });
  return { items: out, errors };
}

export const YOUTUBE_QUOTA_MESSAGE =
  "YouTube's daily search quota for this API key is exhausted (it resets at midnight Pacific time)";

export const YOUTUBE_FALLBACK_NOTE =
  "YouTube search quota unavailable — showing recent uploads from a few curated channels instead of a full ranking";

export async function fetchYouTube(
  slug: string,
  window: PopularWindow,
  cfg: InterestSources,
  ctx: FetchContext,
): Promise<SourceResult> {
  const now = ctx.now ?? Date.now();
  const apiKey = ctx.env.youtubeApiKey?.trim();
  let apiError: string | null = null;

  if (apiKey) {
    try {
      return { items: topOfEach(await viaApi(slug, window, cfg, apiKey, now)), errors: [] };
    } catch (e) {
      // Google reports quota as 403 or 429; its message names the project, so
      // it is replaced rather than passed through.
      const quota =
        e instanceof HttpError &&
        (e.status === 403 || e.status === 429) &&
        /quota|rate ?limit/i.test(e.message);
      apiError = quota
        ? YOUTUBE_QUOTA_MESSAGE
        : e instanceof HttpError && e.status > 0
          ? `YouTube API: HTTP ${e.status}`
          : `YouTube API: ${errorMessage(e)}`;
    }
  } else {
    apiError = "YOUTUBE_API_KEY is not set";
  }

  // All-time rankings cannot be approximated from "latest uploads" feeds.
  if (window === "alltime") return { items: [], errors: [apiError] };

  const fallback = await viaChannelFeeds(slug, window, cfg, now);
  if (!fallback.items.length) {
    return { items: [], errors: [apiError, ...fallback.errors] };
  }
  return {
    items: topOfEach(fallback.items),
    errors: [],
    note: `${YOUTUBE_FALLBACK_NOTE} (${apiError})`,
  };
}
