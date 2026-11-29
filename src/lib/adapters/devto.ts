import { INTEREST_KEYWORDS } from "@/lib/constants";
import type { NormalizedContent } from "@/lib/types";
import {
  type ContentAdapter,
  inferTopics,
  tagsFromInterestKeywords,
  withDefaults,
} from "@/lib/adapters/base";
import {
  adviceBlogTags,
  stampAdviceLane,
} from "@/lib/adapters/lanes/advice";

interface DevToArticle {
  id: number;
  title: string;
  description: string;
  url: string;
  canonical_url?: string;
  published_at: string;
  tag_list?: string[] | string;
  cover_image: string | null;
  social_image?: string | null;
  reading_time_minutes?: number;
  public_reactions_count?: number;
  comments_count?: number;
  user?: {
    name?: string;
    username?: string;
    profile_image?: string;
    website_url?: string | null;
  };
}

function resolveSlugs(interestSlugs: string[]): string[] {
  return interestSlugs.length > 0 ? interestSlugs : Object.keys(INTEREST_KEYWORDS);
}

function parseTags(article: DevToArticle): string[] {
  if (Array.isArray(article.tag_list)) return article.tag_list.map(String);
  if (typeof article.tag_list === "string" && article.tag_list.trim()) {
    return article.tag_list.split(",").map((t) => t.trim()).filter(Boolean);
  }
  return [];
}

function mapArticle(article: DevToArticle, slugs: string[]): NormalizedContent {
  const tags = parseTags(article);
  return withDefaults({
    externalId: String(article.id),
    title: article.title,
    description: article.description || undefined,
    bodyPreview: article.description || undefined,
    contentType: "article",
    source: "devto",
    authorName: article.user?.name || article.user?.username,
    authorUrl: article.user?.username
      ? `https://dev.to/${article.user.username}`
      : article.user?.website_url || undefined,
    authorAvatarUrl: article.user?.profile_image,
    originalUrl: article.url || article.canonical_url || "",
    thumbnailUrl: article.cover_image || article.social_image || undefined,
    publishedAt: article.published_at
      ? new Date(article.published_at).toISOString()
      : undefined,
    accessStatus: "public",
    topics: inferTopics(
      [article.title, article.description, tags.join(" ")],
      slugs,
    ),
    tags,
    readingTimeMinutes: article.reading_time_minutes,
    engagement: {
      reactions: article.public_reactions_count ?? 0,
      comments: article.comments_count ?? 0,
    },
  });
}

async function fetchTag(tag: string, perPage = 20): Promise<DevToArticle[]> {
  const res = await fetch(
    `https://dev.to/api/articles?per_page=${perPage}&tag=${encodeURIComponent(tag)}`,
    { headers: { Accept: "application/json" }, next: { revalidate: 0 } },
  );
  if (!res.ok) throw new Error(`devto:${tag} HTTP ${res.status}`);
  const articles = (await res.json()) as DevToArticle[];
  return Array.isArray(articles) ? articles : [];
}

export const devtoAdapter: ContentAdapter = {
  key: "devto",

  async fetch(interestSlugs, ctx) {
    const advice = ctx?.lane === "advice";
    const slugs = resolveSlugs(interestSlugs);
    // Advice: high-yield career/roadmap tags, one parallel wave.
    const tags = advice
      ? adviceBlogTags(slugs, ctx?.careers, 6)
      : tagsFromInterestKeywords(slugs).slice(0, 6);
    const items: NormalizedContent[] = [];
    const errors: string[] = [];
    const seen = new Set<number>();
    const perPage = advice ? 30 : 20;

    const batchSize = advice ? tags.length : 3;
    for (let i = 0; i < tags.length; i += batchSize) {
      const batch = tags.slice(i, i + batchSize);
      const settled = await Promise.allSettled(
        batch.map((tag) => fetchTag(tag, perPage)),
      );
      for (let j = 0; j < settled.length; j += 1) {
        const outcome = settled[j]!;
        const tag = batch[j]!;
        if (outcome.status === "rejected") {
          errors.push(
            outcome.reason instanceof Error
              ? outcome.reason.message
              : `devto:${tag} failed`,
          );
          continue;
        }
        for (const article of outcome.value) {
          if (!article?.id || !article.title || !(article.url || article.canonical_url)) {
            continue;
          }
          if (seen.has(article.id)) continue;
          seen.add(article.id);
          items.push(mapArticle(article, slugs));
        }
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
              : "No advice DEV posts matched"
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
