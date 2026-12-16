import {
  getUserInterestSlugs,
  getUserLearningPreferenceSlugs,
} from "@/lib/auth/session";
import { dedupeFeedItems } from "@/lib/content-quality";
import { CONTENT_FEED_COLUMNS } from "@/lib/feed-columns";
import { bestInterestScore } from "@/lib/interest-match";
import { rankContent, scoreTopicOverlap } from "@/lib/recommendations/rank";
import { createClient } from "@/lib/supabase/server";
import type { ContentItem, ContentLane, ContentType } from "@/lib/types";

const MATCH_STRICT = 0.4;
const MATCH_RELAXED = 0.22;
const CHIP_FLOOR = 1.5;

function applyContentTypeFilter(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  query: any,
  contentType?: ContentType | ContentType[],
) {
  if (!contentType) return query;
  const types = Array.isArray(contentType) ? contentType : [contentType];
  return query.in("content_type", types);
}

function byPublishedDesc(a: ContentItem, b: ContentItem) {
  const ta = a.published_at ? new Date(a.published_at).getTime() : 0;
  const tb = b.published_at ? new Date(b.published_at).getTime() : 0;
  return tb - ta;
}

/** Prefer just-synced rows so a refresh puts new content first. */
function byFreshDesc(a: ContentItem, b: ContentItem) {
  const ra = a.retrieved_at ? new Date(a.retrieved_at).getTime() : 0;
  const rb = b.retrieved_at ? new Date(b.retrieved_at).getTime() : 0;
  if (rb !== ra) return rb - ra;
  return byPublishedDesc(a, b);
}

function retrievedMs(item: ContentItem) {
  return item.retrieved_at ? new Date(item.retrieved_at).getTime() : 0;
}

/**
 * Float truly new inserts (retrieved_at bumped only on insert) to the front.
 * Window is short so a refresh doesn't reshuffle the whole catalog.
 */
function preferFreshlyRetrieved(items: ContentItem[]): ContentItem[] {
  const cutoff = Date.now() - 45 * 60_000;
  const fresh: ContentItem[] = [];
  const older: ContentItem[] = [];
  for (const item of items) {
    if (retrievedMs(item) >= cutoff) fresh.push(item);
    else older.push(item);
  }
  fresh.sort(byFreshDesc);
  return [...fresh, ...older];
}

function demoteSeen(items: ContentItem[], recentIds: Set<string>): ContentItem[] {
  if (!recentIds.size) return items;
  const unseen: ContentItem[] = [];
  const seen: ContentItem[] = [];
  for (const item of items) {
    if (recentIds.has(item.id)) seen.push(item);
    else unseen.push(item);
  }
  return [...unseen, ...seen];
}

function filterByInterests(
  items: ContentItem[],
  interests: string[],
  limit: number,
): ContentItem[] {
  if (interests.length === 0) return items.slice(0, limit);

  const scored = items
    .map((item) => {
      const hard = bestInterestScore(item, interests);
      const soft = scoreTopicOverlap(item, interests);
      const score = Math.min(1, hard / 6) * 0.7 + soft * 0.3;
      return { item, score, hard };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.hard - a.hard ||
        retrievedMs(b.item) - retrievedMs(a.item),
    );

  let matched = scored.filter(
    (s) => s.score >= MATCH_STRICT || s.hard >= CHIP_FLOOR,
  );
  if (matched.length < Math.min(8, limit)) {
    matched = scored.filter(
      (s) => s.score >= MATCH_RELAXED || s.hard >= CHIP_FLOOR * 0.7,
    );
  }

  // Prefer accurate empty over unrelated filler — AutoInterestSync / Refresh fill gaps.
  if (matched.length === 0) {
    return [];
  }

  return matched.slice(0, Math.max(limit * 2, matched.length)).map((s) => s.item);
}

function mergeById(...groups: Array<ContentItem[] | null | undefined>) {
  const byId = new Map<string, ContentItem>();
  for (const group of groups) {
    for (const row of group ?? []) {
      if (row?.id) byId.set(row.id, row);
    }
  }
  return [...byId.values()];
}

/**
 * Interest-ranked feed with a lean query plan:
 * one overlap pool (+ recent fallback only when thin), personalization in parallel.
 */
export async function getPersonalizedFeed(options: {
  userId: string;
  contentType?: ContentType | ContentType[];
  topic?: string;
  limit?: number;
  sort?: "relevant" | "latest" | "trending" | "upvoted" | "discussed";
  /** Skip re-fetch when the page already loaded interests. */
  interests?: string[];
  /** Home/preview: skip history/prefs/feedback round-trips. */
  lite?: boolean;
  /** Skills (default) vs Advice career/motivation lane. */
  lane?: ContentLane;
}) {
  const supabase = await createClient();
  const limit = options.limit ?? 40;
  const sort = options.sort ?? "relevant";
  const lite = Boolean(options.lite);
  const lane: ContentLane =
    options.lane === "advice" ? "advice" : "skills";
  // Advice needs a fatter recent pool; Skills stays lean for ranking.
  const pool =
    lane === "advice"
      ? Math.min(Math.max(limit * 3, 72), 120)
      : Math.min(Math.max(limit * 2, lite ? 32 : 48), lite ? 64 : 96);

  const interests =
    options.interests ?? (await getUserInterestSlugs(options.userId));
  const focusInterests = options.topic
    ? [options.topic, ...interests.filter((s) => s !== options.topic)]
    : interests;

  let overlapQuery = applyContentTypeFilter(
    supabase
      .from("content_items")
      .select(CONTENT_FEED_COLUMNS)
      .eq("is_active", true)
      .eq("content_lane", lane)
      .order("retrieved_at", { ascending: false, nullsFirst: false })
      .limit(pool),
    options.contentType,
  );

  if (options.topic) {
    overlapQuery = overlapQuery.contains("topics", [options.topic]);
  } else if (interests.length > 0) {
    // Both lanes: prefer interest-overlapping rows first (Advice used to skip this
    // and every account saw the same recent global pool).
    overlapQuery = overlapQuery.overlaps("topics", interests);
  }

  const needsRankingSignals =
    !lite &&
    (sort === "relevant" ||
      sort === "trending" ||
      sort === "upvoted" ||
      sort === "discussed");

  // Always load recent reads so lite feeds don't keep resurfacing the same cards.
  const [{ data: overlapRows, error: overlapError }, prefsRaw, historyRes, feedbackRes] =
    await Promise.all([
      overlapQuery,
      !lite && sort === "relevant"
        ? getUserLearningPreferenceSlugs(options.userId)
        : Promise.resolve([] as string[]),
      supabase
        .from("reading_history")
        .select("content_item_id")
        .eq("user_id", options.userId)
        .order("last_read_at", { ascending: false })
        .limit(lite ? 40 : 24),
      needsRankingSignals
        ? supabase
            .from("content_feedback")
            .select("feedback_type, source_key, content_item_id")
            .eq("user_id", options.userId)
            .limit(60)
        : Promise.resolve({
            data: [] as Array<{
              feedback_type: string;
              source_key: string | null;
              content_item_id: string | null;
            }>,
          }),
    ]);

  if (overlapError) throw overlapError;

  const prefs =
    lane === "advice"
      ? Array.from(
          new Set([
            ...prefsRaw,
            "career-advice",
            "personal-experiences",
            "industry-trends",
          ]),
        )
      : prefsRaw;

  let poolItems = mergeById(overlapRows as ContentItem[] | null);

  // Thin overlap → one recent fallback (not three parallel heavy pools).
  if (poolItems.length < Math.min(limit, 12)) {
    let recentQuery = applyContentTypeFilter(
      supabase
        .from("content_items")
        .select(CONTENT_FEED_COLUMNS)
        .eq("is_active", true)
        .eq("content_lane", lane)
        .order("retrieved_at", { ascending: false, nullsFirst: false })
        .limit(pool),
      options.contentType,
    );
    if (options.topic) {
      recentQuery = recentQuery.contains("topics", [options.topic]);
    }
    const { data: recentRows } = await recentQuery;
    poolItems = mergeById(poolItems, recentRows as ContentItem[] | null);
  }

  // Advice: personalize hard — different interests must yield different feeds.
  // Skills: keep the strict interest filter.
  let candidates =
    lane === "advice"
      ? (() => {
          if (focusInterests.length === 0) {
            return [...poolItems].sort(byFreshDesc).slice(0, pool);
          }
          const scored = poolItems
            .map((item) => {
              const hard = bestInterestScore(item, focusInterests);
              const soft = scoreTopicOverlap(item, focusInterests);
              const score = hard * 0.75 + soft * 0.25;
              return { item, score, hard };
            })
            .sort(
              (a, b) =>
                b.score - a.score ||
                retrievedMs(b.item) - retrievedMs(a.item) ||
                byPublishedDesc(a.item, b.item),
            );

          const matched = scored.filter(
            (s) => s.score >= 1.5 || s.hard >= CHIP_FLOOR,
          );
          const general = scored.filter(
            (s) => s.score < 1.5 && s.hard < CHIP_FLOOR,
          );
          // Tiny general buffer — off-interest career spam was filling Advice.
          const mixed = [
            ...matched,
            ...general.slice(0, Math.min(3, Math.ceil(limit * 0.1))),
          ];
          return (mixed.length ? mixed : matched.length ? matched : scored)
            .slice(0, pool)
            .map((s) => s.item);
        })()
      : filterByInterests(poolItems, focusInterests, pool);
  if (options.topic) {
    candidates = candidates.filter(
      (item) =>
        item.topics?.includes(options.topic!) ||
        bestInterestScore(item, [options.topic!]) >= CHIP_FLOOR ||
        scoreTopicOverlap(item, [options.topic!]) >= MATCH_RELAXED,
    );
  }

  candidates = dedupeFeedItems(candidates);

  const history = historyRes.data ?? [];
  const recentIds = new Set<string>(
    (history as Array<{ content_item_id: string | null }>)
      .map((h) => h.content_item_id)
      .filter((id): id is string => Boolean(id)),
  );

  if (sort === "latest") {
    return demoteSeen(
      preferFreshlyRetrieved([...candidates].sort(byFreshDesc)),
      recentIds,
    ).slice(0, limit);
  }

  // Lite: new inserts first, then unseen, then previously opened cards.
  if (lite) {
    const ordered =
      lane === "advice"
        ? preferFreshlyRetrieved(candidates)
        : preferFreshlyRetrieved([...candidates].sort(byFreshDesc));
    return demoteSeen(ordered, recentIds).slice(0, limit);
  }

  const feedbackRows = (feedbackRes.data ?? []) as Array<{
    feedback_type: string;
    source_key: string | null;
    content_item_id: string | null;
  }>;
  const hiddenSources = new Set<string>(
    feedbackRows
      .filter((f) => f.feedback_type === "hide_source" && f.source_key)
      .map((f) => f.source_key as string),
  );
  const notInterested = new Set<string>(
    feedbackRows
      .filter((f) => f.feedback_type === "not_interested")
      .map((f) => f.content_item_id)
      .filter((id): id is string => Boolean(id)),
  );
  const showMoreIds = new Set<string>(
    feedbackRows
      .filter((f) => f.feedback_type === "show_more")
      .map((f) => f.content_item_id)
      .filter((id): id is string => Boolean(id)),
  );
  const showFewerIds = new Set<string>(
    feedbackRows
      .filter((f) => f.feedback_type === "show_fewer")
      .map((f) => f.content_item_id)
      .filter((id): id is string => Boolean(id)),
  );

  const filtered = candidates.filter(
    (item) => !hiddenSources.has(item.source) && !notInterested.has(item.id),
  );

  if (sort === "upvoted") {
    return [...filtered]
      .sort(
        (a, b) =>
          Number(b.engagement?.score ?? b.engagement?.ups ?? 0) -
          Number(a.engagement?.score ?? a.engagement?.ups ?? 0),
      )
      .slice(0, limit);
  }

  if (sort === "discussed") {
    return [...filtered]
      .sort(
        (a, b) =>
          Number(b.engagement?.num_comments ?? b.engagement?.comments ?? 0) -
          Number(a.engagement?.num_comments ?? a.engagement?.comments ?? 0),
      )
      .slice(0, limit);
  }

  if (sort === "trending") {
    return [...filtered]
      .sort((a, b) => {
        const scoreA =
          Number(a.engagement?.score ?? a.engagement?.ups ?? 0) +
          Number(a.engagement?.num_comments ?? 0) * 2;
        const scoreB =
          Number(b.engagement?.score ?? b.engagement?.ups ?? 0) +
          Number(b.engagement?.num_comments ?? 0) * 2;
        return scoreB - scoreA;
      })
      .slice(0, limit);
  }

  // Source quality defaults live in rankContent — skip the extra sources query.
  return preferFreshlyRetrieved(
    rankContent(filtered, {
      interestSlugs: focusInterests,
      learningPreferenceSlugs: prefs,
      recentIds,
      showMoreIds,
      showFewerIds,
    }),
  ).slice(0, limit);
}

export async function searchAll(query: string, userId?: string) {
  const supabase = await createClient();
  const q = query.trim();
  if (!q) return { content: [], blogs: [], roadmaps: [] };

  const [contentRes, blogsRes, roadmapsRes] = await Promise.all([
    supabase
      .from("content_items")
      .select(CONTENT_FEED_COLUMNS)
      .eq("is_active", true)
      .or(`title.ilike.%${q}%,description.ilike.%${q}%,author_name.ilike.%${q}%`)
      .order("published_at", { ascending: false })
      .limit(24),
    supabase
      .from("blogs")
      .select("id, title, slug, excerpt, cover_image_url, published_at, profiles(id, full_name, username, avatar_url)")
      .eq("status", "published")
      .or(`title.ilike.%${q}%,excerpt.ilike.%${q}%`)
      .limit(12),
    supabase
      .from("roadmaps")
      .select("id, slug, title, summary, category, role_name, difficulty, estimated_months")
      .eq("is_published", true)
      .or(`title.ilike.%${q}%,role_name.ilike.%${q}%,summary.ilike.%${q}%`)
      .limit(12),
  ]);

  void userId;

  return {
    content: (contentRes.data ?? []) as ContentItem[],
    blogs: blogsRes.data ?? [],
    roadmaps: roadmapsRes.data ?? [],
  };
}
