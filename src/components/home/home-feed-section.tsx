"use client";

import { FeedList } from "@/components/content/feed-actions";
import { EmptyState } from "@/components/ui/empty-state";
import type { ContentItem } from "@/lib/types";
import { BookOpen, Inbox, Search, Video } from "lucide-react";

const ICONS = {
  book: BookOpen,
  inbox: Inbox,
  video: Video,
  search: Search,
} as const;

export type HomeEmptyIcon = keyof typeof ICONS;

export function HomeFeedSection({
  items,
  bookmarkedIds = [],
  emptyIcon = "search",
  emptyTitle,
  emptyDescription,
}: {
  items: ContentItem[];
  bookmarkedIds?: string[];
  emptyIcon?: HomeEmptyIcon;
  emptyTitle: string;
  emptyDescription: string;
}) {
  const Icon = ICONS[emptyIcon] ?? Search;

  if (!items.length) {
    return (
      <EmptyState
        icon={Icon}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="animate-fade-up">
      <FeedList items={items} bookmarkedIds={bookmarkedIds} />
    </div>
  );
}
