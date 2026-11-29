"use client";

import { FeedList } from "@/components/content/feed-actions";
import { EmptyState } from "@/components/ui/empty-state";
import type { ContentItem } from "@/lib/types";
import type { LucideIcon } from "lucide-react";

export function HomeFeedSection({
  items,
  bookmarkedIds = [],
  emptyIcon: EmptyIcon,
  emptyTitle,
  emptyDescription,
}: {
  items: ContentItem[];
  bookmarkedIds?: string[];
  emptyIcon: LucideIcon;
  emptyTitle: string;
  emptyDescription: string;
}) {
  if (!items.length) {
    return (
      <EmptyState
        icon={EmptyIcon}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return <FeedList items={items} bookmarkedIds={bookmarkedIds} />;
}
