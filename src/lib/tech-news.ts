import { CONTENT_FEED_COLUMNS } from "@/lib/feed-columns";
import { classifyLink } from "@/lib/popular/quality";
import { createClient } from "@/lib/supabase/server";
import type { ContentItem } from "@/lib/types";

const LOOKBACK_DAYS = 30;

/**
 * Global tech wire: RSS tech_news rows + HN titles that classify as news.
 * Not interest-filtered — same headlines for everyone.
 */
export async function getTechNewsItems(
  options: { limit?: number } = {},
): Promise<ContentItem[]> {
  const limit = options.limit ?? 8;
  const supabase = await createClient();
  const since = new Date(
    Date.now() - LOOKBACK_DAYS * 86_400_000,
  ).toISOString();

  const [{ data: wireRows }, { data: hnRows }] = await Promise.all([
    supabase
      .from("content_items")
      .select(CONTENT_FEED_COLUMNS)
      .eq("is_active", true)
      .eq("source", "tech_news")
      .gte("published_at", since)
      .order("published_at", { ascending: false })
      .limit(Math.max(limit, 100)),
    supabase
      .from("content_items")
      .select(CONTENT_FEED_COLUMNS)
      .eq("is_active", true)
      .eq("source", "hackernews")
      .gte("published_at", since)
      .order("published_at", { ascending: false })
      .limit(Math.max(limit * 2, 80)),
  ]);

  const out: ContentItem[] = [];
  const seen = new Set<string>();

  for (const item of (wireRows ?? []) as ContentItem[]) {
    const url = item.original_url;
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(item);
  }

  for (const item of (hnRows ?? []) as ContentItem[]) {
    if (out.length >= limit) break;
    const url = item.original_url;
    if (!url || seen.has(url)) continue;
    const kind = classifyLink({
      title: item.title,
      url,
      selfPost: /news\.ycombinator\.com\/item/i.test(url),
    });
    if (kind !== "news") continue;
    seen.add(url);
    out.push(item);
  }

  out.sort((a, b) => {
    const ta = a.published_at ? new Date(a.published_at).getTime() : 0;
    const tb = b.published_at ? new Date(b.published_at).getTime() : 0;
    return tb - ta;
  });

  return out.slice(0, limit);
}

/** Outlet labels for filter chips (from tech_news tags). */
export function techNewsOutletTopics(items: ContentItem[]): string[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    if (item.source === "hackernews") {
      counts.set("hacker-news", (counts.get("hacker-news") ?? 0) + 1);
      continue;
    }
    for (const tag of item.tags ?? []) {
      if (tag === "news") continue;
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([slug]) => slug);
}
