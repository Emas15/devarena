import {
  getUserInterestSlugs,
  getUserLearningPreferenceSlugs,
} from "@/lib/auth/session";
import { CONTENT_FEED_COLUMNS } from "@/lib/feed-columns";
import { bestInterestScore } from "@/lib/interest-match";
import { rankContent, scoreTopicOverlap } from "@/lib/recommendations/rank";
import { createClient } from "@/lib/supabase/server";
import type { ContentItem, ContentType } from "@/lib/types";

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

  // Interest-match scores primary; soft topic overlap secondary.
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

export async function getPersonalizedFeed(options: {
  userId: string;
  contentType?: ContentType | ContentType[];
  topic?: string;
  limit?: number;
  sort?: "relevant" | "latest" | "trending" | "upvoted" | "discussed";
}) {
  const supabase = await createClient();
  const limit = options.limit ?? 40;
  const sort = options.sort ?? "relevant";
  const interests = await getUserInterestSlugs(options.userId);
  // Wider pool so niche topics still surface after interest filter.
  const pool = Math.min(Math.max(limit * 6, 120), 280);
  const focusInterests = options.topic
    ? [options.topic, ...interests.filter((s) => s !== options.topic)]
    : interests;

  // Prefer rows already tagged with the user's interest slugs.
  let topicQuery = applyContentTypeFilter(
    supabase
      .from("content_items")
      .select(CONTENT_FEED_COLUMNS)
      .eq("is_active", true)
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(pool),
    options.contentType,
  );

  if (options.topic) {
    topicQuery = topicQuery.contains("topics", [options.topic]);
  } else if (interests.length > 0) {
    topicQuery = topicQuery.overlaps("topics", interests);
  }

  let recentQuery = applyContentTypeFilter(
    supabase
      .from("content_items")
      .select(CONTENT_FEED_COLUMNS)
      .eq("is_active", true)
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(pool),
    options.contentType,
  );

  // Keyword-aware second pool: tag overlap helps Reddit / untagged rows.
  let tagQuery = applyContentTypeFilter(
    supabase
      .from("content_items")
      .select(CONTENT_FEED_COLUMNS)
      .eq("is_active", true)
      .order("retrieved_at", { ascending: false, nullsFirst: false })
      .limit(Math.min(pool, 160)),
    options.contentType,
  );
  if (options.topic) {
    recentQuery = recentQuery.contains("topics", [options.topic]);
    tagQuery = tagQuery.overlaps("topics", [options.topic]);
  }

  const [
    { data: topicRows, error: topicError },
    { data: recentRows, error: recentError },
    { data: tagRows },
  ] = await Promise.all([topicQuery, recentQuery, tagQuery]);

  if (topicError && recentError) throw topicError || recentError;

  const byId = new Map<string, ContentItem>();
  for (const row of [
    ...(topicRows ?? []),
    ...(recentRows ?? []),
    ...(tagRows ?? []),
  ] as ContentItem[]) {
    if (row?.id) byId.set(row.id, row);
  }
  const poolItems = [...byId.values()];

  // Hard interest filter for every sort mode (latest used to skip this).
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
    return [...candidates].sort(byPublishedDesc).slice(0, limit);
  }

  const prefs = await getUserLearningPreferenceSlugs(options.userId);

  const [{ data: history }, { data: feedback }, { data: sources }] = await Promise.all([
    supabase
      .from("reading_history")
      .select("content_item_id")
      .eq("user_id", options.userId)
      .order("last_read_at", { ascending: false })
      .limit(40),
    supabase
      .from("content_feedback")
      .select("feedback_type, source_key, content_item_id")
      .eq("user_id", options.userId)
      .limit(100),
    supabase.from("content_sources").select("key, quality_score"),
  ]);

  const recentIds = new Set<string>(
    ((history ?? []) as Array<{ content_item_id: string | null }>)
      .map((h) => h.content_item_id)
      .filter((id): id is string => Boolean(id)),
  );
  const feedbackRows = (feedback ?? []) as Array<{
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

  const quality = Object.fromEntries(
    (sources ?? []).map((s: { key: string; quality_score: number | null }) => [
      s.key,
      Number(s.quality_score) || 0.7,
    ]),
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

  return rankContent(filtered, {
    interestSlugs: focusInterests,
    learningPreferenceSlugs: prefs,
    recentIds,
    sourceQuality: quality,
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
