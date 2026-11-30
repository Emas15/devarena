"use client";

import { FeedList } from "@/components/content/feed-actions";
import { TopicChip } from "@/components/content/topic-chip";
import { EmptyState } from "@/components/ui/empty-state";
import { filterItemsByTopic, scoreInterestChip } from "@/lib/interest-match";
import { PAGE_SEARCH_EVENT, type PageSearchDetail } from "@/lib/page-search";
import type { ContentItem, ContentLane } from "@/lib/types";
import { BookOpen, MessageSquare, Search, Video } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

const EMPTY_ICONS = {
  video: Video,
  book: BookOpen,
  message: MessageSquare,
  search: Search,
} as const;

export type EmptyIconName = keyof typeof EMPTY_ICONS;

const ADVICE_SYNC_SOURCES = ["devto", "medium"] as const;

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

function normalizeChipKey(slug: string) {
  return slug
    .toLowerCase()
    .replace(/^r\//, "")
    .replace(/[^a-z0-9]+/g, "");
}

/** Merge interest + community chips; drop near-duplicates (r/cloud vs cloud-computing). */
function mergeFilterTopics(interests: string[], communities: string[]) {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const slug of [...interests, ...communities]) {
    const key = normalizeChipKey(slug);
    if (!key || seen.has(key)) continue;
    // Also skip if a shorter prefix already covers this (cloud vs cloudcomputing).
    let covered = false;
    for (const existing of seen) {
      if (key.startsWith(existing) || existing.startsWith(key)) {
        covered = true;
        break;
      }
    }
    if (covered) continue;
    seen.add(key);
    out.push(slug);
  }
  return out;
}

function ChipRow({
  topics,
  activeTopic,
  counts,
  onSelect,
}: {
  topics: string[];
  activeTopic: string | null;
  counts: Map<string, number>;
  onSelect: (slug: string | null) => void;
}) {
  if (!topics.length) return null;
  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <TopicChip
        label="All"
        active={!activeTopic}
        onClick={() => onSelect(null)}
      />
      {topics.map((slug) => {
        const count = counts.get(slug) ?? 0;
        if (count === 0 && activeTopic !== slug) return null;
        const disabled = count === 0;
        return (
          <TopicChip
            key={slug}
            label={`${slug.replace(/^r\//i, "").replace(/-/g, " ")} (${count})`}
            active={activeTopic === slug}
            className={
              disabled
                ? "pointer-events-none opacity-40"
                : "shrink-0 whitespace-nowrap"
            }
            onClick={() => {
              if (!disabled) onSelect(slug);
            }}
          />
        );
      })}
    </div>
  );
}

function LaneToggle({
  lane,
  onChange,
}: {
  lane: ContentLane;
  onChange: (next: ContentLane) => void;
}) {
  return (
    <div
      className="inline-flex rounded-lg border border-[color:var(--border)] bg-[color:var(--card)] p-0.5"
      role="tablist"
      aria-label="Feed focus"
    >
      {(
        [
          { value: "skills" as const, label: "Tech & tools" },
          { value: "advice" as const, label: "Career advice" },
        ] as const
      ).map(({ value, label }) => {
        const active = lane === value;
        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(value)}
            className={
              active
                ? "rounded-md bg-[color:var(--foreground)] px-3 py-1.5 text-xs font-semibold text-[color:var(--background)] sm:text-sm"
                : "rounded-md px-3 py-1.5 text-xs font-medium text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)] sm:text-sm"
            }
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function FeedExplorer({
  items,
  topics,
  communityTopics,
  initialTopic,
  initialLane = "skills",
  emptyIcon = "search",
  emptyTitle,
  emptyDescription,
  emptyAction,
  bookmarkedIds,
  syncSources,
}: {
  items: ContentItem[];
  topics: string[];
  communityTopics?: string[];
  initialTopic?: string | null;
  initialLane?: ContentLane;
  emptyIcon?: EmptyIconName;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
  bookmarkedIds?: string[];
  /** Sources used when Advice thin-pool sync fires. */
  syncSources?: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  // Avoid useSearchParams — it suspends and blanks the feed during client nav.
  const [topic, setTopic] = useState<string | null>(initialTopic || null);
  const [lane, setLane] = useState<ContentLane>(
    initialLane === "advice" ? "advice" : "skills",
  );
  const [q, setQ] = useState("");
  const [syncNote, setSyncNote] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const adviceSynced = useRef(false);
  const EmptyIcon = EMPTY_ICONS[emptyIcon] ?? Search;

  useEffect(() => {
    setTopic(initialTopic || null);
  }, [initialTopic]);

  useEffect(() => {
    setLane(initialLane === "advice" ? "advice" : "skills");
  }, [initialLane]);

  useEffect(() => {
    function onPageSearch(event: Event) {
      const detail = (event as CustomEvent<PageSearchDetail>).detail;
      const next = detail?.query ?? "";
      startTransition(() => setQ(next));
    }
    window.addEventListener(PAGE_SEARCH_EVENT, onPageSearch);
    return () => window.removeEventListener(PAGE_SEARCH_EVENT, onPageSearch);
  }, []);

  // Thin Advice pool → kick a targeted sync once per mount.
  useEffect(() => {
    if (lane !== "advice") return;
    if (items.length >= 4) return;
    if (adviceSynced.current) return;
    adviceSynced.current = true;

    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 18_000);

    setSyncNote("Refreshing tips, roadmaps & career picks…");

    void (async () => {
      try {
        const sources = syncSources?.length
          ? syncSources
          : [...ADVICE_SYNC_SOURCES];
        const res = await fetch("/api/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "fast",
            lane: "advice",
            sources,
          }),
          signal: controller.signal,
        });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        const inserted = Number(data.inserted ?? data.upserted ?? 0);
        if (inserted > 0) {
          setSyncNote(`Added ${inserted} new advice picks`);
          startTransition(() => router.refresh());
        } else {
          setSyncNote("Still gathering advice — try Refresh feed");
          startTransition(() => router.refresh());
        }
      } catch {
        if (!cancelled) {
          setSyncNote("Catching up — refreshing what we have…");
          startTransition(() => router.refresh());
        }
      } finally {
        window.clearTimeout(timer);
        if (!cancelled) {
          window.setTimeout(() => setSyncNote(null), 2800);
        }
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [lane, items.length, syncSources, router]);

  const filterTopics = useMemo(
    () =>
      mergeFilterTopics(
        [...new Set(topics)].slice(0, 12),
        [...new Set(communityTopics ?? [])].slice(0, 12),
      ),
    [topics, communityTopics],
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const slug of filterTopics) {
      map.set(
        slug,
        items.filter((item) => scoreInterestChip(item, slug) >= 1.4).length,
      );
    }
    return map;
  }, [items, filterTopics]);

  function writeUrl(nextTopic: string | null, nextLane: ContentLane) {
    const params = new URLSearchParams();
    if (nextTopic) params.set("topic", nextTopic);
    if (nextLane === "advice") params.set("lane", "advice");
    const qs = params.toString();
    const href = qs ? `${pathname}?${qs}` : pathname;
    window.history.replaceState(window.history.state, "", href);
  }

  function selectTopic(next: string | null) {
    startTransition(() => setTopic(next));
    writeUrl(next, lane);
  }

  function selectLane(next: ContentLane) {
    if (next === lane) return;
    adviceSynced.current = false;
    startTransition(() => setLane(next));
    writeUrl(topic, next);
    // Soft navigation so the server re-reads ?lane=
    startTransition(() => router.replace(buildHref(pathname, topic, next)));
  }

  const filtered = useMemo(() => {
    const byTopic = filterItemsByTopic(items, topic);
    return byTopic.filter((item) => matchesQuery(item, q));
  }, [items, topic, q]);

  const adviceEmpty =
    lane === "advice" && items.length === 0
      ? "Refreshing career picks for your interests…"
      : emptyDescription;

  return (
    <div className="space-y-3">
      <div className="sticky top-14 z-20 -mx-3 space-y-2 border-b border-[color:var(--border)] bg-[color:var(--background)]/95 px-3 py-2 backdrop-blur-md sm:top-[4.25rem] sm:-mx-0 sm:px-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <LaneToggle lane={lane} onChange={selectLane} />
          {syncNote ? (
            <p className="text-xs font-medium text-[color:var(--accent)]">
              {syncNote}
            </p>
          ) : (
            <p className="text-xs text-[color:var(--muted-foreground)]">
              {lane === "advice"
                ? "Interviews, paths, getting started"
                : "Tutorials & tooling for your stack"}
            </p>
          )}
        </div>
        <ChipRow
          topics={filterTopics}
          activeTopic={topic}
          counts={counts}
          onSelect={selectTopic}
        />
      </div>

      <p className="text-xs text-[color:var(--muted-foreground)]">
        Showing {filtered.length} of {items.length}
        {topic ? ` · ${topic.replace(/-/g, " ")}` : ""}
        {q.trim() ? ` for “${q.trim()}”` : ""}
        {lane === "advice" ? " · Advice" : ""}
      </p>

      <div className={isPending ? "opacity-70 transition-opacity" : undefined}>
        {filtered.length ? (
          <FeedList items={filtered} bookmarkedIds={bookmarkedIds} />
        ) : (
          <EmptyState
            icon={EmptyIcon}
            title={
              lane === "advice" && items.length === 0
                ? "Gathering advice"
                : emptyTitle
            }
            description={
              items.length === 0
                ? adviceEmpty
                : "No items for this tag — try All, or Refresh feed for more."
            }
            action={emptyAction}
          />
        )}
      </div>
    </div>
  );
}

function buildHref(
  pathname: string,
  topic: string | null,
  lane: ContentLane,
) {
  const params = new URLSearchParams();
  if (topic) params.set("topic", topic);
  if (lane === "advice") params.set("lane", "advice");
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}
