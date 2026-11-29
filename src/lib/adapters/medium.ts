import Parser from "rss-parser";
import { INTEREST_KEYWORDS } from "@/lib/constants";
import type { NormalizedContent } from "@/lib/types";
import {
  type ContentAdapter,
  inferTopics,
  keepInterestMatched,
  parseFeedList,
  stripHtml,
  tagsFromInterestKeywords,
  withDefaults,
} from "@/lib/adapters/base";
import {
  adviceBlogTags,
  stampAdviceLane,
} from "@/lib/adapters/lanes/advice";

type MediumItem = {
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

const parser = new Parser<Record<string, unknown>, MediumItem>({
  timeout: 15_000,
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

function mapItem(item: MediumItem, slugs: string[]): NormalizedContent | null {
  const title = item.title?.trim();
  const originalUrl = item.link?.trim();
  if (!title || !originalUrl) return null;

  // RSS snippet/preview only — never scrape Medium paywalls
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
    source: "medium",
    authorName: item.creator || item["dc:creator"] || item.author || undefined,
    originalUrl,
    thumbnailUrl: item.enclosure?.url,
    publishedAt: published ? new Date(published).toISOString() : undefined,
    accessStatus: "preview",
    topics: inferTopics([title, rawPreview, tags.join(" ")], slugs),
    tags,
  });
}

export const mediumAdapter: ContentAdapter = {
  key: "medium",

  async fetch(interestSlugs, ctx) {
    const advice = ctx?.lane === "advice";
    const slugs = resolveSlugs(interestSlugs);
    const envFeeds = advice
      ? []
      : parseFeedList(process.env.MEDIUM_TAG_FEEDS);
    // Advice: fewer RSS feeds in parallel = much faster refresh + still rich.
    const tagList = advice
      ? adviceBlogTags(slugs, ctx?.careers, 5)
      : tagsFromInterestKeywords(slugs).slice(0, 8);
    const interestFeeds = tagList.map(
      (tag) => `https://medium.com/feed/tag/${encodeURIComponent(tag)}`,
    );
    const feeds = [...envFeeds, ...interestFeeds]
      .filter((url, i, arr) => arr.indexOf(url) === i)
      .slice(0, advice ? 5 : 10);

    if (feeds.length === 0) {
      return {
        items: [],
        error:
          "MEDIUM_TAG_FEEDS is not configured. Set comma-separated Medium tag RSS URLs.",
      };
    }

    const items: NormalizedContent[] = [];
    const errors: string[] = [];
    const seen = new Set<string>();

    const settled = await Promise.allSettled(
      feeds.map(async (feedUrl) => {
        const feed = await parser.parseURL(feedUrl);
        return { feedUrl, entries: feed.items ?? [] };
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
      for (const entry of outcome.value.entries) {
        const mapped = mapItem(entry, slugs);
        if (!mapped) continue;
        if (!advice && !keepInterestMatched(mapped, slugs)) continue;
        if (seen.has(mapped.originalUrl)) continue;
        seen.add(mapped.originalUrl);
        items.push(mapped);
      }
    }

    if (advice) {
      const stamped = stampAdviceLane(items, {
        trustSource: true,
        interestSlugs: slugs,
      });
      return {
        items: stamped,
        error:
          stamped.length === 0
            ? errors.length
              ? errors.slice(0, 3).join("; ")
              : "No advice Medium posts matched"
            : errors.length
              ? errors.slice(0, 3).join("; ")
              : undefined,
      };
    }

    return {
      items,
      error: errors.length ? errors.slice(0, 3).join("; ") : undefined,
    };
  },
};
