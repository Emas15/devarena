import Parser from "rss-parser";
import { INTEREST_KEYWORDS } from "@/lib/constants";
import type { NormalizedContent } from "@/lib/types";
import {
  type ContentAdapter,
  inferTopics,
  mapLimited,
  parseFeedList,
  stripHtml,
  withDefaults,
} from "@/lib/adapters/base";
import {
  type SubstackFeed,
  resolveSubstackFeeds,
} from "@/lib/adapters/substack-feeds";

/** Newest posts kept per newsletter, so one sync cannot flood the feed. */
const MAX_ITEMS_PER_FEED = 10;
/** Feeds fetched at the same time. */
const FEED_CONCURRENCY = 8;

type SubstackItem = {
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
  enclosure?: { url?: string };
};

const parser = new Parser<Record<string, unknown>, SubstackItem>({
  timeout: 10_000,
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

/**
 * Built-in newsletters carry their own topics, plus any of their `also`
 * interests the post mentions — the same tags no matter who triggers the sync.
 * Feeds added through SUBSTACK_FEEDS have no known topics: keywords only.
 */
function topicsFor(feed: SubstackFeed, text: string[], slugs: string[]): string[] {
  if (feed.topics.length === 0) return inferTopics(text, slugs);
  const mentioned = feed.also?.length ? inferTopics(text, feed.also) : [];
  return [...new Set([...feed.topics, ...mentioned])];
}

function mapItem(
  item: SubstackItem,
  feed: SubstackFeed,
  slugs: string[],
): NormalizedContent | null {
  const title = item.title?.trim();
  const originalUrl = item.link?.trim();
  if (!title || !originalUrl) return null;

  const html = item["content:encoded"] || item.content || item.summary || "";
  const rawPreview =
    item.contentSnippet || stripHtml(html) || item.summary || "";
  const tags = (item.categories ?? []).map(String).filter(Boolean);
  const published = item.isoDate || item.pubDate;

  return withDefaults({
    externalId: item.guid || originalUrl,
    title,
    description: rawPreview || undefined,
    bodyPreview: rawPreview || undefined,
    contentType: "newsletter",
    source: "substack",
    authorName: item.creator || item["dc:creator"] || undefined,
    originalUrl,
    thumbnailUrl: item.enclosure?.url,
    publishedAt: published ? new Date(published).toISOString() : undefined,
    accessStatus: "public",
    topics: topicsFor(feed, [title, rawPreview, tags.join(" ")], slugs),
    tags,
  });
}

export const substackAdapter: ContentAdapter = {
  key: "substack",

  async fetch(interestSlugs) {
    const slugs = resolveSlugs(interestSlugs);
    // Built-in newsletters for these interests + anything extra in SUBSTACK_FEEDS.
    const feeds = resolveSubstackFeeds(
      slugs,
      parseFeedList(process.env.SUBSTACK_FEEDS),
    );

    const items: NormalizedContent[] = [];
    const errors: string[] = [];
    const seen = new Set<string>();

    const fetched = await mapLimited(feeds, FEED_CONCURRENCY, async (feed) => {
      try {
        const parsed = await parser.parseURL(feed.url);
        return { feed, entries: parsed.items ?? [] };
      } catch (e) {
        errors.push(`${feed.name}: ${e instanceof Error ? e.message : String(e)}`);
        return { feed, entries: [] as SubstackItem[] };
      }
    });

    for (const { feed, entries } of fetched) {
      for (const entry of entries.slice(0, MAX_ITEMS_PER_FEED)) {
        const mapped = mapItem(entry, feed, slugs);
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
