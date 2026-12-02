import { CONTENT_FEED_COLUMNS } from "@/lib/feed-columns";
import { classifyLink } from "@/lib/popular/quality";
import { createClient } from "@/lib/supabase/server";
import type { ContentItem } from "@/lib/types";

const LOOKBACK_DAYS = 21;
const FETCH_LIMIT = 80;
const RETURN_LIMIT = 8;

/**
 * Global tech wire for Home: RSS tech_news rows + HN titles that classify as news.
 * Not interest-filtered — same headlines for everyone.
 */
export async function getTechNewsItems(): Promise<ContentItem[]> {
  const supabase = await createClient();
  const since = new Date(
    Date.now() - LOOKBACK_DAYS * 86_400_000,
  ).toISOString();

  const { data } = await supabase
    .from("content_items")
    .select(CONTENT_FEED_COLUMNS)
    .eq("is_active", true)
    .in("source", ["tech_news", "hackernews"])
    .gte("published_at", since)
    .order("published_at", { ascending: false })
    .limit(FETCH_LIMIT);

  const rows = (data ?? []) as ContentItem[];
  const out: ContentItem[] = [];
  const seen = new Set<string>();

  for (const item of rows) {
    const url = item.original_url;
    if (!url || seen.has(url)) continue;

    if (item.source === "tech_news") {
      seen.add(url);
      out.push(item);
      continue;
    }

    // Hacker News: keep only deal / launch / industry headlines.
    const kind = classifyLink({
      title: item.title,
      url,
      selfPost: /news\.ycombinator\.com\/item/i.test(url),
    });
    if (kind !== "news") continue;
    seen.add(url);
    out.push(item);
  }

  return out.slice(0, RETURN_LIMIT);
}
