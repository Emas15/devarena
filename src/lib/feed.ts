import {
  getUserInterestSlugs,
  getUserLearningPreferenceSlugs,
} from "@/lib/auth/session";
import { CONTENT_FEED_COLUMNS } from "@/lib/feed-columns";
import { bestInterestScore } from "@/lib/interest-match";
import { rankContent, scoreTopicOverlap } from "@/lib/recommendations/rank";
import { createClient } from "@/lib/supabase/server";
import type { ContentItem, ContentType } from "@/lib/types";
import { canonicalizeUrl } from "@/lib/utils";

const MATCH_STRICT = 0.3;
const MATCH_RELAXED = 0.15;
const CHIP_FLOOR = 1.2;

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
    .sort((a, b) => b.score - a.score || b.hard - a.hard);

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

function isSeededPlaceholder(item: ContentItem): boolean {
  if (item.external_id?.startsWith("seed_")) return true;
  if (item.tags?.includes("seeded")) return true;
  const engagement = item.engagement as Record<string, unknown> | null;
  if (engagement && Number(engagement.seeded) === 1) return true;
  const text = `${item.description ?? ""} ${item.body_preview ?? ""}`;
  return /live reddit was unavailable/i.test(text);
}

/** Collapse URL/title variants that slipped past ingest (e.g. Medium tracking params). */
function dedupeFeedItems(items: ContentItem[]): ContentItem[] {
  const seen = new Set<string>();
  const out: ContentItem[] = [];
  for (const item of items) {
    const urlKey = canonicalizeUrl(item.original_url || "");
    const titleKey = (item.title || "").trim().toLowerCase();
    const key = `${item.source}:${urlKey || titleKey}|${titleKey}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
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
}) {
  const supabase = await createClient();
  const limit = options.limit ?? 40;
  const sort = options.sort ?? "relevant";
  // Keep the SQL pool tight — ranking happens in memory on interest match.
  const pool = Math.min(Math.max(limit * 2, 48), 96);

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
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(pool),
    options.contentType,
  );

  if (options.topic) {
    overlapQuery = overlapQuery.contains("topics", [options.topic]);
  } else if (interests.length > 0) {
    overlapQuery = overlapQuery.overlaps("topics", interests);
  }

  const needsRankingSignals =
    sort === "relevant" ||
    sort === "trending" ||
    sort === "upvoted" ||
    sort === "discussed";

  const [{ data: overlapRows, error: overlapError }, prefs, historyRes, feedbackRes] =
    await Promise.all([
      overlapQuery,
      sort === "relevant"
        ? getUserLearningPreferenceSlugs(options.userId)
        : Promise.resolve([] as string[]),
      needsRankingSignals
        ? supabase
            .from("reading_history")
            .select("content_item_id")
            .eq("user_id", options.userId)
            .order("last_read_at", { ascending: false })
            .limit(24)
        : Promise.resolve({ data: [] as Array<{ content_item_id: string | null }> }),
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

  let poolItems = mergeById(overlapRows as ContentItem[] | null);

  // Thin overlap → one recent fallback (not three parallel heavy pools).
  if (poolItems.length < Math.min(limit, 12)) {
    let recentQuery = applyContentTypeFilter(
      supabase
        .from("content_items")
        .select(CONTENT_FEED_COLUMNS)
        .eq("is_active", true)
        .order("published_at", { ascending: false, nullsFirst: false })
        .limit(pool),
      options.contentType,
    );
    if (options.topic) {
      recentQuery = recentQuery.contains("topics", [options.topic]);
    }
    const { data: recentRows } = await recentQuery;
    poolItems = mergeById(poolItems, recentRows as ContentItem[] | null);
  }

  // Drop seeded stubs + collapse URL variants before ranking.
  poolItems = dedupeFeedItems(poolItems.filter((item) => !isSeededPlaceholder(item)));

  let candidates = filterByInterests(poolItems, focusInterests, pool);
  if (options.topic) {
    candidates = candidates.filter(
      (item) =>
        item.topics?.includes(options.topic!) ||
        bestInterestScore(item, [options.topic!]) >= CHIP_FLOOR ||
        scoreTopicOverlap(item, [options.topic!]) >= MATCH_RELAXED,
    );
  }

  if (sort === "latest") {
    return dedupeFeedItems([...candidates].sort(byPublishedDesc)).slice(0, limit);
  }

  const history = historyRes.data ?? [];
  const feedbackRows = (feedbackRes.data ?? []) as Array<{
    feedback_type: string;
    source_key: string | null;
    content_item_id: string | null;
  }>;

  const recentIds = new Set<string>(
    (history as Array<{ content_item_id: string | null }>)
      .map((h) => h.content_item_id)
      .filter((id): id is string => Boolean(id)),
  );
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

  const filtered = dedupeFeedItems(
    candidates.filter(
      (item) => !hiddenSources.has(item.source) && !notInterested.has(item.id),
    ),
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
  return rankContent(filtered, {
    interestSlugs: focusInterests,
    learningPreferenceSlugs: prefs,
    recentIds,
    showMoreIds,
    showFewerIds,
  }).slice(0, limit);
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
