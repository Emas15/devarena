"use client";

import { FeedList } from "@/components/content/feed-actions";
import { TopicChip } from "@/components/content/topic-chip";
import { EmptyState } from "@/components/ui/empty-state";
import { filterItemsByTopic, scoreInterestChip } from "@/lib/interest-match";
import { PAGE_SEARCH_EVENT, type PageSearchDetail } from "@/lib/page-search";
import type { ContentItem } from "@/lib/types";
import { BookOpen, MessageSquare, Search, Video } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition, type ReactNode } from "react";

const EMPTY_ICONS = {
  video: Video,
  book: BookOpen,
  message: MessageSquare,
  search: Search,
} as const;

export type EmptyIconName = keyof typeof EMPTY_ICONS;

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

function ChipRow({
  label,
  topics,
  activeTopic,
  counts,
  onSelect,
}: {
  label?: string;
  topics: string[];
  activeTopic: string | null;
  counts: Map<string, number>;
  onSelect: (slug: string | null) => void;
}) {
  if (!topics.length) return null;
  return (
    <div className="space-y-2">
      {label ? (
        <p className="text-xs font-medium uppercase tracking-wide text-[color:var(--muted-foreground)]">
          {label}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {!label ? (
          <TopicChip
            label="All"
            active={!activeTopic}
            onClick={() => onSelect(null)}
          />
        ) : null}
        {topics.map((slug) => {
          const count = counts.get(slug) ?? 0;
          return (
            <TopicChip
              key={slug}
              label={`${slug.replace(/-/g, " ")}${count ? ` (${count})` : ""}`}
              active={activeTopic === slug}
              className={count === 0 ? "opacity-45" : undefined}
              onClick={() => onSelect(slug)}
            />
          );
        })}
      </div>
    </div>
  );
}

export function FeedExplorer({
  items,
  topics,
  communityTopics,
  initialTopic,
  emptyIcon = "search",
  emptyTitle,
  emptyDescription,
  emptyAction,
  bookmarkedIds,
}: {
  items: ContentItem[];
  topics: string[];
  /** Optional second chip row (e.g. Reddit communities). */
  communityTopics?: string[];
  initialTopic?: string | null;
  emptyIcon?: EmptyIconName;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
  bookmarkedIds?: string[];
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlTopic = searchParams.get("topic");
  const [topic, setTopic] = useState<string | null>(
    urlTopic || initialTopic || null,
  );
  const [q, setQ] = useState("");
  const [isPending, startTransition] = useTransition();
  const EmptyIcon = EMPTY_ICONS[emptyIcon] ?? Search;

  useEffect(() => {
    const next = urlTopic || initialTopic || null;
    setTopic(next);
  }, [urlTopic, initialTopic]);

  useEffect(() => {
    function onPageSearch(event: Event) {
      const detail = (event as CustomEvent<PageSearchDetail>).detail;
      const next = detail?.query ?? "";
      startTransition(() => setQ(next));
    }
    window.addEventListener(PAGE_SEARCH_EVENT, onPageSearch);
    return () => window.removeEventListener(PAGE_SEARCH_EVENT, onPageSearch);
  }, []);

  const interestTopics = [...new Set(topics)].slice(0, 12);
  const communityList = [...new Set(communityTopics ?? [])].slice(0, 12);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const slug of [...interestTopics, ...communityList]) {
      map.set(
        slug,
        items.filter((item) => scoreInterestChip(item, slug) >= 1.4).length,
      );
    }
    return map;
  }, [items, interestTopics, communityList]);

  function selectTopic(next: string | null) {
    startTransition(() => setTopic(next));
    // Update the URL without a server round-trip — chips filter client-side.
    const params = new URLSearchParams(searchParams.toString());
    if (next) params.set("topic", next);
    else params.delete("topic");
    const qs = params.toString();
    const href = qs ? `${pathname}?${qs}` : pathname;
    window.history.replaceState(window.history.state, "", href);
  }

  const filtered = useMemo(() => {
    const byTopic = filterItemsByTopic(items, topic);
    return byTopic.filter((item) => matchesQuery(item, q));
  }, [items, topic, q]);

  return (
    <div className="space-y-4">
      {communityList.length ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <TopicChip
              label="All"
              active={!topic}
              onClick={() => selectTopic(null)}
            />
          </div>
          <ChipRow
            label="Interests"
            topics={interestTopics}
            activeTopic={topic}
            counts={counts}
            onSelect={selectTopic}
          />
          <ChipRow
            label="Communities"
            topics={communityList}
            activeTopic={topic}
            counts={counts}
            onSelect={selectTopic}
          />
        </div>
      ) : (
        <ChipRow
          topics={interestTopics}
          activeTopic={topic}
          counts={counts}
          onSelect={selectTopic}
        />
      )}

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
                : "No items for this tag — try All, or Refresh feed for more."
            }
            action={emptyAction}
          />
        )}
      </div>
    </div>
  );
}
