"use client";

import { FeedList } from "@/components/content/feed-actions";
import { TopicChip } from "@/components/content/topic-chip";
import { EmptyState } from "@/components/ui/empty-state";
import { INTEREST_KEYWORDS, INTEREST_SUBREDDITS } from "@/lib/constants";
import { PAGE_SEARCH_EVENT, type PageSearchDetail } from "@/lib/page-search";
import type { ContentItem } from "@/lib/types";
import { BookOpen, MessageSquare, Search, Video } from "lucide-react";
import { useEffect, useMemo, useState, useTransition } from "react";

const EMPTY_ICONS = {
  video: Video,
  book: BookOpen,
  message: MessageSquare,
  search: Search,
} as const;

export type EmptyIconName = keyof typeof EMPTY_ICONS;

function matchesTopic(item: ContentItem, topic: string) {
  const slug = topic.toLowerCase();
  const words = slug.replace(/-/g, " ");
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

  if (item.topics?.some((t) => t.toLowerCase() === slug)) return true;
  if (hay.includes(words) || hay.includes(slug)) return true;

  const keywords = INTEREST_KEYWORDS[slug] ?? [];
  if (keywords.some((kw) => hay.includes(kw.toLowerCase()))) return true;

  const subs = INTEREST_SUBREDDITS[slug] ?? [];
  if (
    subs.some((sub) => {
      const s = sub.toLowerCase();
      return (
        hay.includes(s) ||
        hay.includes(`r/${s}`) ||
        item.tags?.some((t) => t.toLowerCase().includes(s))
      );
    })
  ) {
    return true;
  }

  // Subreddit chip like "netsec" / "AskNetsec"
  if (!slug.includes("-") && hay.includes(slug)) return true;

  // Any single meaningful token (skip tiny words)
  const parts = words.split(" ").filter((p) => p.length > 3);
  if (parts.length && parts.some((p) => hay.includes(p))) return true;

  return false;
}

function matchesQuery(item: ContentItem, q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  const hay = [
    item.title,
    item.description,
    item.body_preview,
    item.author_name,
    ...(item.tags ?? []),
    ...(item.topics ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return needle.split(/\s+/).every((part) => hay.includes(part));
}

export function FeedExplorer({
  items,
  topics,
  emptyIcon = "search",
  emptyTitle,
  emptyDescription,
  bookmarkedIds,
}: {
  items: ContentItem[];
  topics: string[];
  emptyIcon?: EmptyIconName;
  emptyTitle: string;
  emptyDescription: string;
  bookmarkedIds?: string[];
}) {
  const [topic, setTopic] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [isPending, startTransition] = useTransition();
  const EmptyIcon = EMPTY_ICONS[emptyIcon] ?? Search;

  useEffect(() => {
    function onPageSearch(event: Event) {
      const detail = (event as CustomEvent<PageSearchDetail>).detail;
      const next = detail?.query ?? "";
      startTransition(() => setQ(next));
    }
    window.addEventListener(PAGE_SEARCH_EVENT, onPageSearch);
    return () => window.removeEventListener(PAGE_SEARCH_EVENT, onPageSearch);
  }, []);

  // Dedupe chips (reddit page mixes interests + subreddits).
  const visibleTopics = [...new Set(topics)].slice(0, 12);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (topic && !matchesTopic(item, topic)) return false;
      if (!matchesQuery(item, q)) return false;
      return true;
    });
  }, [items, topic, q]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <TopicChip
          label="All"
          active={!topic}
          onClick={() => startTransition(() => setTopic(null))}
        />
        {visibleTopics.map((slug) => (
          <TopicChip
            key={slug}
            label={slug.replace(/-/g, " ")}
            active={topic === slug}
            onClick={() => startTransition(() => setTopic(slug))}
          />
        ))}
      </div>

      <p className="text-xs text-[color:var(--muted-foreground)]">
        Showing {filtered.length} of {items.length}
        {topic ? ` · ${topic.replace(/-/g, " ")}` : ""}
        {q.trim() ? ` for “${q.trim()}”` : ""}
      </p>

      <div className={isPending ? "opacity-70 transition-opacity" : undefined}>
        {filtered.length ? (
          <FeedList items={filtered} bookmarkedIds={bookmarkedIds} />
        ) : (
          <EmptyState
            icon={EmptyIcon}
            title={emptyTitle}
            description={
              items.length === 0
                ? emptyDescription
                : "No items for this tag — try All, or Refresh feed."
            }
          />
        )}
      </div>
    </div>
  );
}
