import Parser from "rss-parser";
import { INTEREST_KEYWORDS } from "@/lib/constants";
import type { NormalizedContent } from "@/lib/types";
import {
  type ContentAdapter,
  inferTopics,
  keepInterestMatched,
  parseFeedList,
  stripHtml,
  withDefaults,
} from "@/lib/adapters/base";

/**
 * Hashnode's public GraphQL host often returns HTML / schema-breakers from
 * cloud IPs. Publication RSS is the reliable path (same pattern as Medium).
 */
const DEFAULT_HASHNODE_FEEDS = [
  "https://townhall.hashnode.com/rss.xml",
  "https://blog.developerdao.com/rss.xml",
  "https://blog.appsmith.com/rss.xml",
  "https://blog.railway.com/rss.xml",
];

type HashnodeRssItem = {
  title?: string;
  link?: string;
  guid?: string;
  creator?: string;
  "dc:creator"?: string;
  author?: string;
  pubDate?: string;
  isoDate?: string;
  content?: string;
  "content:encoded"?: string;
  contentSnippet?: string;
  summary?: string;
  categories?: string[];
  enclosure?: { url?: string };
};

const parser = new Parser<Record<string, unknown>, HashnodeRssItem>({
  timeout: 12_000,
  headers: {
    "User-Agent": "DevArena/1.0 (+https://devarena.app)",
    Accept: "application/rss+xml, application/xml, text/xml, */*",
  },
  customFields: {
    item: [["content:encoded", "content:encoded"]],
  },
});

function resolveSlugs(interestSlugs: string[]): string[] {
  return interestSlugs.length > 0 ? interestSlugs : Object.keys(INTEREST_KEYWORDS);
}

function mapItem(item: HashnodeRssItem, slugs: string[]): NormalizedContent | null {
  const title = item.title?.trim();
  const originalUrl = item.link?.trim();
  if (!title || !originalUrl) return null;

  const rawPreview =
    item.contentSnippet ||
    item.summary ||
    stripHtml(item["content:encoded"] || item.content || "") ||
    "";

  const tags = (item.categories ?? []).map(String).filter(Boolean);
  const published = item.isoDate || item.pubDate;

  return withDefaults({
    externalId: item.guid || originalUrl,
    title,
    description: rawPreview || undefined,
    bodyPreview: rawPreview || undefined,
    contentType: "article",
    source: "hashnode",
    authorName: item.creator || item["dc:creator"] || item.author || undefined,
    originalUrl,
    thumbnailUrl: item.enclosure?.url,
    publishedAt: published ? new Date(published).toISOString() : undefined,
    accessStatus: "public",
    topics: inferTopics([title, rawPreview, tags.join(" ")], slugs),
    tags,
  });
}

export const hashnodeAdapter: ContentAdapter = {
  key: "hashnode",

  async fetch(interestSlugs) {
    const slugs = resolveSlugs(interestSlugs);
    const feeds = [
      ...parseFeedList(process.env.HASHNODE_FEEDS),
      ...DEFAULT_HASHNODE_FEEDS,
    ].filter((url, i, arr) => arr.indexOf(url) === i);

    const items: NormalizedContent[] = [];
    const errors: string[] = [];
    const seen = new Set<string>();

    const settled = await Promise.allSettled(
      feeds.slice(0, 6).map(async (feedUrl) => {
        const feed = await parser.parseURL(feedUrl);
        return feed.items ?? [];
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
      for (const entry of outcome.value) {
        const mapped = mapItem(entry, slugs);
        if (!mapped) continue;
        if (!keepInterestMatched(mapped, slugs)) continue;
        if (seen.has(mapped.originalUrl)) continue;
        seen.add(mapped.originalUrl);
        items.push(mapped);
      }
    }

    return {
      items,
      error:
        items.length === 0 && errors.length
          ? errors.slice(0, 3).join("; ")
          : undefined,
    };
  },
};
