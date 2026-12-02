"use client";

import { FeedList } from "@/components/content/feed-actions";
import { TopicChip } from "@/components/content/topic-chip";
import { TECH_NEWS_OUTLETS } from "@/lib/tech-news-outlets";
import type { ContentItem } from "@/lib/types";
import { useMemo, useState } from "react";

function matchesOutlet(item: ContentItem, outlet: string | null) {
  if (!outlet) return true;
  if (outlet === "hacker-news") return item.source === "hackernews";
  return (item.tags ?? []).includes(outlet);
}

function outletLabel(slug: string) {
  return TECH_NEWS_OUTLETS[slug]?.label ?? slug.replace(/-/g, " ");
}

export function TechNewsClientFilters({
  items,
  outlets,
  bookmarkedIds,
}: {
  items: ContentItem[];
  outlets: string[];
  bookmarkedIds: string[];
}) {
  const [outlet, setOutlet] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((item) => {
      if (!matchesOutlet(item, outlet)) return false;
      if (!needle) return true;
      return [item.title, item.description, item.author_name, item.source]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [items, outlet, q]);

  return (
    <div className="space-y-4">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search headlines…"
        aria-label="Search tech news"
        className="h-11 w-full max-w-md rounded-md border border-[color:var(--border)] bg-[color:var(--card)] px-3 text-sm"
      />
      {outlets.length ? (
        <div className="flex flex-wrap gap-2">
          <TopicChip
            label={`All (${items.length})`}
            active={!outlet}
            onClick={() => setOutlet(null)}
          />
          {outlets.map((slug) => {
            const count = items.filter((i) => matchesOutlet(i, slug)).length;
            return (
              <TopicChip
                key={slug}
                label={`${outletLabel(slug)} (${count})`}
                active={outlet === slug}
                onClick={() => setOutlet(slug)}
              />
            );
          })}
        </div>
      ) : null}
      {filtered.length ? (
        <FeedList items={filtered} bookmarkedIds={bookmarkedIds} />
      ) : (
        <p className="text-sm text-[color:var(--muted-foreground)]">
          No headlines match this filter.
        </p>
      )}
    </div>
  );
}
