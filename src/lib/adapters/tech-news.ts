import Parser from "rss-parser";
import type { NormalizedContent } from "@/lib/types";
import {
  type ContentAdapter,
  mapLimited,
  parseFeedList,
  stripHtml,
  withDefaults,
} from "@/lib/adapters/base";

/** Newest headlines kept per outlet so one sync cannot flood Home. */
const MAX_ITEMS_PER_FEED = 12;
const FEED_CONCURRENCY = 6;

/** Built-in wire / industry tech news RSS feeds (not blogs or tutorials). */
const DEFAULT_TECH_NEWS_FEEDS: Array<{ url: string; name: string }> = [
  { url: "https://techcrunch.com/feed/", name: "TechCrunch" },
  { url: "https://www.theverge.com/rss/index.xml", name: "The Verge" },
  { url: "https://feeds.arstechnica.com/arstechnica/index", name: "Ars Technica" },
  { url: "https://www.wired.com/feed/rss", name: "WIRED" },
  { url: "https://www.engadget.com/rss.xml", name: "Engadget" },
];

type NewsItem = {
  title?: string;
  link?: string;
  guid?: string;
  creator?: string;
  "dc:creator"?: string;
  pubDate?: string;
  isoDate?: string;
  content?: string;
  "content:encoded"?: string;
  contentSnippet?: string;
  summary?: string;
  categories?: string[];
};

const parser = new Parser<Record<string, unknown>, NewsItem>({
  timeout: 12_000,
  headers: {
    "User-Agent": "DevArena/1.0 (+https://devarena.app)",
    Accept: "application/rss+xml, application/xml, text/xml, */*",
  },
  customFields: {
    item: [["content:encoded", "content:encoded"]],
  },
});

function resolveFeeds() {
  const extra = parseFeedList(process.env.TECH_NEWS_FEEDS).map((url) => ({
    url,
    name: url,
  }));
  const seen = new Set<string>();
  const out: Array<{ url: string; name: string }> = [];
  for (const feed of [...DEFAULT_TECH_NEWS_FEEDS, ...extra]) {
    const key = feed.url.trim().toLowerCase().replace(/\/+$/, "");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(feed);
  }
  return out;
}

function mapItem(
  item: NewsItem,
  outlet: string,
): NormalizedContent | null {
  const title = item.title?.trim();
  const originalUrl = item.link?.trim();
  if (!title || !originalUrl) return null;

  const html = item["content:encoded"] || item.content || item.summary || "";
  const rawPreview =
    item.contentSnippet || stripHtml(html) || item.summary || "";
  const published = item.isoDate || item.pubDate;

  return withDefaults({
    externalId: item.guid || originalUrl,
    title,
    description: rawPreview || undefined,
    bodyPreview: rawPreview || undefined,
    contentType: "article",
    source: "tech_news",
    authorName: item.creator || item["dc:creator"] || outlet,
    originalUrl,
    publishedAt: published ? new Date(published).toISOString() : undefined,
    accessStatus: "external_only",
    topics: ["emerging-technologies"],
    tags: ["news", outlet.toLowerCase().replace(/\s+/g, "-")],
  });
}

export const techNewsAdapter: ContentAdapter = {
  key: "tech_news",

  async fetch(_interestSlugs) {
    // Global wire news — not interest-filtered.
    const feeds = resolveFeeds();
    const items: NormalizedContent[] = [];
    const errors: string[] = [];
    const seen = new Set<string>();

    const fetched = await mapLimited(feeds, FEED_CONCURRENCY, async (feed) => {
      try {
        const parsed = await parser.parseURL(feed.url);
        return { feed, entries: parsed.items ?? [] };
      } catch (e) {
        errors.push(
          `${feed.name}: ${e instanceof Error ? e.message : String(e)}`,
        );
        return { feed, entries: [] as NewsItem[] };
      }
    });

    for (const { feed, entries } of fetched) {
      for (const entry of entries.slice(0, MAX_ITEMS_PER_FEED)) {
        const mapped = mapItem(entry, feed.name);
        if (!mapped) continue;
        if (seen.has(mapped.originalUrl)) continue;
        seen.add(mapped.originalUrl);
        items.push(mapped);
      }
    }

    return {
      items,
      error: errors.length ? errors.slice(0, 3).join("; ") : undefined,
    };
  },
};
