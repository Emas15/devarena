"use client";

import { FeedList } from "@/components/content/feed-actions";
import { TopicChip } from "@/components/content/topic-chip";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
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
  const needle = topic.toLowerCase().replace(/-/g, " ");
  const slug = topic.toLowerCase();
  if (item.topics?.some((t) => t.toLowerCase() === slug || t.toLowerCase().includes(needle))) {
    return true;
  }
  if (item.tags?.some((t) => t.toLowerCase().includes(needle) || t.toLowerCase().includes(slug))) {
    return true;
  }
  const hay = `${item.title} ${item.description ?? ""} ${item.body_preview ?? ""}`.toLowerCase();
  return needle.split(" ").filter(Boolean).every((part) => hay.includes(part));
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
  searchPlaceholder,
  emptyIcon = "search",
  emptyTitle,
  emptyDescription,
  bookmarkedIds,
}: {
  items: ContentItem[];
  topics: string[];
  searchPlaceholder: string;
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

  const visibleTopics = topics.slice(0, 10);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (topic && !matchesTopic(item, topic)) return false;
      if (!matchesQuery(item, q)) return false;
      return true;
    });
  }, [items, topic, q]);

  return (
    <div className="space-y-4">
      <form className="relative max-w-xl" onSubmit={(e) => e.preventDefault()}>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--muted-foreground)]" />
        <Input
          value={q}
          onChange={(e) => {
            const value = e.target.value;
            startTransition(() => setQ(value));
          }}
          placeholder={searchPlaceholder}
          className="pl-9"
          aria-label={searchPlaceholder}
        />
      </form>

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
        {q.trim() ? ` for “${q.trim()}”` : ""}
      </p>

      <div className={isPending ? "opacity-70 transition-opacity" : undefined}>
        {filtered.length ? (
          <FeedList items={filtered} bookmarkedIds={bookmarkedIds} />
        ) : (
          <EmptyState
            icon={EmptyIcon}
            title={emptyTitle}
            description={emptyDescription}
          />
        )}
      </div>
    </div>
  );
}
