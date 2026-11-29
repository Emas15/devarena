import { INTEREST_KEYWORDS, INTEREST_SUBREDDITS } from "@/lib/constants";
import type { ContentItem } from "@/lib/types";

/** Score how well one interest slug fits an item (strict — for chip filters). */
export function scoreInterestChip(item: ContentItem, topic: string): number {
  const slug = topic.toLowerCase().trim();
  if (!slug) return 0;

  const hay = [
    item.title,
    item.description,
    item.body_preview,
    ...(item.topics ?? []),
    ...(item.tags ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  let score = 0;

  if ((item.topics ?? []).some((t) => t.toLowerCase() === slug)) {
    score += 3;
  }

  const phrase = slug.replace(/-/g, " ");
  if (phrase.length > 2 && hay.includes(phrase)) {
    score += 2.5;
  }

  const keywords = INTEREST_KEYWORDS[slug] ?? [];
  for (const kw of keywords) {
    const k = kw.toLowerCase();
    // Skip ultra-generic single tokens that collide across every security tag.
    if (!k.includes(" ") && k.length < 6) continue;
    if (hay.includes(k)) score += k.includes(" ") ? 2 : 1.2;
  }

  const subs = INTEREST_SUBREDDITS[slug] ?? [];
  for (const sub of subs) {
    const s = sub.toLowerCase();
    if (
      hay.includes(`r/${s}`) ||
      (item.tags ?? []).some((t) => t.toLowerCase().includes(s))
    ) {
      score += 2;
    }
  }

  // Bare subreddit chip (netsec, AskNetsec)
  if (!INTEREST_KEYWORDS[slug] && !slug.includes("-") && hay.includes(slug)) {
    score += 2;
  }

  return score;
}

export function filterItemsByTopic(
  items: ContentItem[],
  topic: string | null,
): ContentItem[] {
  if (!topic) return items;

  return items
    .map((item) => ({ item, score: scoreInterestChip(item, topic) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((row) => row.item);
}
