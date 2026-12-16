import Parser from "rss-parser";
import type { NormalizedContent } from "@/lib/types";
import {
  type ContentAdapter,
  mapLimited,
  parseFeedList,
  stripHtml,
  withDefaults,
} from "@/lib/adapters/base";
import { outletSlugFromName } from "@/lib/tech-news-outlets";

/** Newest headlines kept per outlet so one sync cannot flood Home. */
const MAX_ITEMS_PER_FEED = 12;
const FEED_CONCURRENCY = 6;

/**
 * Built-in wire + company news RSS.
 * Cerebras has no public blog RSS — Google News + official changelog cover it.
 */
const DEFAULT_TECH_NEWS_FEEDS: Array<{ url: string; name: string }> = [
  // Wire / press
  { url: "https://techcrunch.com/feed/", name: "TechCrunch" },
  { url: "https://www.theverge.com/rss/index.xml", name: "The Verge" },
  { url: "https://feeds.arstechnica.com/arstechnica/index", name: "Ars Technica" },
  { url: "https://www.wired.com/feed/rss", name: "WIRED" },
  { url: "https://www.engadget.com/rss.xml", name: "Engadget" },
  // Company / cloud / AI hardware
  { url: "https://blogs.nvidia.com/feed/", name: "NVIDIA" },
  { url: "https://aws.amazon.com/blogs/aws/feed/", name: "AWS" },
  {
    url: "https://aws.amazon.com/blogs/machine-learning/feed/",
    name: "AWS",
  },
  {
    url: "https://inference-docs.cerebras.ai/support/change-log/rss.xml",
    name: "Cerebras",
  },
  {
    url: "https://news.google.com/rss/search?q=Cerebras%20OR%20%22Cerebras%20Systems%22&hl=en-US&gl=US&ceid=US:en",
    name: "Cerebras",
  },
  {
    url: "https://news.google.com/rss/search?q=NVIDIA%20(AI%20OR%20GPU%20OR%20announces%20OR%20partners)&hl=en-US&gl=US&ceid=US:en",
    name: "NVIDIA",
  },
  {
    url: "https://news.google.com/rss/search?q=AWS%20OR%20%22Amazon%20Web%20Services%22%20(launch%20OR%20announces%20OR%20partners)&hl=en-US&gl=US&ceid=US:en",
    name: "AWS",
  },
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
  source?: string | { _: string };
};

const parser = new Parser<Record<string, unknown>, NewsItem>({
  timeout: 12_000,
  headers: {
    "User-Agent": "DevArena/1.0 (+https://devarena.app)",
    Accept: "application/rss+xml, application/xml, text/xml, */*",
  },
  customFields: {
    item: [
      ["content:encoded", "content:encoded"],
      ["source", "source"],
    ],
  },
});

function resolveFeeds() {
  const extra = parseFeedList(process.env.TECH_NEWS_FEEDS).map((url) => ({
    url,
    name: "Tech News",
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

function googleNewsPublisher(item: NewsItem): string | null {
  const src = item.source;
  if (!src) return null;
  if (typeof src === "string" && src.trim()) return src.trim();
  if (typeof src === "object" && src && "_" in src && typeof src._ === "string") {
    return src._.trim() || null;
  }
  return null;
}

function mapItem(
  item: NewsItem,
  outlet: string,
): NormalizedContent | null {
  const title = item.title?.trim();
  let originalUrl = item.link?.trim();
  if (!title || !originalUrl) return null;

  // Google News wraps the real URL; keep the feed link (still opens the story).
  const html = item["content:encoded"] || item.content || item.summary || "";
  const rawPreview =
    item.contentSnippet || stripHtml(html) || item.summary || "";
  const published = item.isoDate || item.pubDate;
  const outletSlug = outletSlugFromName(outlet);
  const publisher = googleNewsPublisher(item);
  const author =
    item.creator || item["dc:creator"] || publisher || outlet;

  return withDefaults({
    externalId: item.guid || originalUrl,
    title,
    description: rawPreview || undefined,
    bodyPreview: rawPreview || undefined,
    contentType: "article",
    source: "tech_news",
    authorName: author,
    originalUrl,
    publishedAt: published ? new Date(published).toISOString() : undefined,
    accessStatus: "external_only",
    topics: ["emerging-technologies"],
    // First non-news tag drives the badge (techcrunch, nvidia, cerebras, …).
    tags: ["news", outletSlug],
  });
}

export const techNewsAdapter: ContentAdapter = {
  key: "tech_news",

  async fetch(_interestSlugs) {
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
