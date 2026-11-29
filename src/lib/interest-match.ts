import { INTEREST_KEYWORDS, INTEREST_SUBREDDITS } from "@/lib/constants";
import type { ContentItem } from "@/lib/types";

function itemHaystack(item: ContentItem): string {
  return [
    item.title,
    item.description,
    item.body_preview,
    ...(item.topics ?? []),
    ...(item.tags ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

/** Score how well one interest slug fits an item (strict — for chip filters). */
export function scoreInterestChip(item: ContentItem, topic: string): number {
  const slug = topic.toLowerCase().trim();
  if (!slug) return 0;

  const hay = itemHaystack(item);
  let score = 0;

  if ((item.topics ?? []).some((t) => t.toLowerCase() === slug)) {
    score += 4;
  }

  const phrase = slug.replace(/-/g, " ");
  if (phrase.length > 3 && hay.includes(phrase)) {
    score += 3;
  }

  const keywords = INTEREST_KEYWORDS[slug] ?? [];
  for (const kw of keywords) {
    const k = kw.toLowerCase();
    // Skip ultra-generic single tokens (ai, api, ml) that collide across tags.
    if (!k.includes(" ") && k.length < 4) continue;
    if (!k.includes(" ") && k.length < 7) {
      // Prefer exact topic/tag hits for short tokens over bare substring.
      const exactTag = (item.tags ?? []).some((t) => t.toLowerCase() === k);
      const exactTopic = (item.topics ?? []).some((t) => t.toLowerCase() === k);
      if (exactTag || exactTopic) score += 1.6;
      continue;
    }
    if (hay.includes(k)) score += k.includes(" ") ? 2.5 : 1.4;
  }

  const subs = INTEREST_SUBREDDITS[slug] ?? [];
  for (const sub of subs) {
    const s = sub.toLowerCase();
    if (
      hay.includes(`r/${s}`) ||
      (item.tags ?? []).some((t) => {
        const tag = t.toLowerCase();
        return tag === s || tag === `r/${s}` || tag.endsWith(`/${s}`);
      })
    ) {
      score += 2.5;
    }
  }

  // Bare subreddit chip (netsec, AskNetsec) — exact-ish tag match only.
  if (!INTEREST_KEYWORDS[slug] && !slug.includes("-")) {
    if (
      (item.tags ?? []).some((t) => {
        const tag = t.toLowerCase();
        return tag === slug.toLowerCase() || tag === `r/${slug.toLowerCase()}`;
      })
    ) {
      score += 3;
    }
  }

  return score;
}

/**
 * Filter + rank by a single topic chip.
 * Uses a score floor so neighboring tags (appsec vs cybersecurity) don't mirror.
 */
export function filterItemsByTopic(
  items: ContentItem[],
  topic: string | null,
): ContentItem[] {
  if (!topic) return items;

  const scored = items
    .map((item) => ({ item, score: scoreInterestChip(item, topic) }))
    .filter((row) => row.score >= 1.4)
    .sort((a, b) => b.score - a.score);

  // Keep only items close to the best match for this tag (distinct lists).
  if (scored.length === 0) return [];
  const best = scored[0]!.score;
  const floor = Math.max(1.4, best * 0.45);
  return scored.filter((row) => row.score >= floor).map((row) => row.item);
}

/** Best interest score across the user's selected interests (for feed ranking). */
export function bestInterestScore(item: ContentItem, interests: string[]): number {
  if (!interests.length) return 0;
  let best = 0;
  for (const slug of interests) {
    best = Math.max(best, scoreInterestChip(item, slug));
  }
  return best;
}
