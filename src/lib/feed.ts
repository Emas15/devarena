import {
  getUserInterestSlugs,
  getUserLearningPreferenceSlugs,
} from "@/lib/auth/session";
import { CONTENT_FEED_COLUMNS } from "@/lib/feed-columns";
import { rankContent } from "@/lib/recommendations/rank";
import { createClient } from "@/lib/supabase/server";
import type { ContentItem, ContentType } from "@/lib/types";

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
  // Fetch a modest pool — large selects with body_html were freezing pages.
  const pool = Math.min(Math.max(limit * 3, limit + 10), 60);

  let query = supabase
    .from("content_items")
    .select(CONTENT_FEED_COLUMNS)
    .eq("is_active", true)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(pool);

  if (options.contentType) {
    const types = Array.isArray(options.contentType)
      ? options.contentType
      : [options.contentType];
    query = query.in("content_type", types);
  }

  if (options.topic) {
    query = query.contains("topics", [options.topic]);
  }

  // Latest path: skip preference/history joins — biggest win for YouTube/Reddit pages.
  if (sort === "latest") {
    const { data, error } = await query;
    if (error) throw error;
    return ((data ?? []) as ContentItem[]).slice(0, limit);
  }

  const interests = await getUserInterestSlugs(options.userId);
  const prefs = await getUserLearningPreferenceSlugs(options.userId);

  const [{ data, error }, { data: history }, { data: feedback }, { data: sources }] =
    await Promise.all([
      query,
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

  if (error) throw error;

  const items = (data ?? []) as ContentItem[];

  const recentIds = new Set(
    (history ?? []).map((h) => h.content_item_id).filter(Boolean)
  );
  const hiddenSources = new Set(
    (feedback ?? [])
      .filter((f) => f.feedback_type === "hide_source" && f.source_key)
      .map((f) => f.source_key as string)
  );
  const notInterested = new Set(
    (feedback ?? [])
      .filter((f) => f.feedback_type === "not_interested")
      .map((f) => f.content_item_id)
      .filter(Boolean)
  );
  const showMoreIds = new Set(
    (feedback ?? [])
      .filter((f) => f.feedback_type === "show_more")
      .map((f) => f.content_item_id)
      .filter(Boolean)
  );
  const showFewerIds = new Set(
    (feedback ?? [])
      .filter((f) => f.feedback_type === "show_fewer")
      .map((f) => f.content_item_id)
      .filter(Boolean)
  );

  const quality = Object.fromEntries(
    (sources ?? []).map((s) => [s.key, Number(s.quality_score) || 0.7])
  );

  const filtered = items.filter(
    (item) => !hiddenSources.has(item.source) && !notInterested.has(item.id)
  );

  if (sort === "upvoted") {
    return [...filtered]
      .sort(
        (a, b) =>
          Number(b.engagement?.score ?? b.engagement?.ups ?? 0) -
          Number(a.engagement?.score ?? a.engagement?.ups ?? 0)
      )
      .slice(0, limit);
  }

  if (sort === "discussed") {
    return [...filtered]
      .sort(
        (a, b) =>
          Number(b.engagement?.num_comments ?? b.engagement?.comments ?? 0) -
          Number(a.engagement?.num_comments ?? a.engagement?.comments ?? 0)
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
    interestSlugs: interests,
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
