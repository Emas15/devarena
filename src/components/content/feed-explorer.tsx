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
          // Hide empty chips unless they're the active filter.
          if (count === 0 && activeTopic !== slug) return null;
          return (
            <TopicChip
              key={slug}
              label={`${slug.replace(/-/g, " ")} (${count})`}
              active={activeTopic === slug}
              onClick={() => onSelect(slug)}
            />
          );
        })}
      </div>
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
      aria-label="Content lane"
    >
      {(["skills", "advice"] as const).map((value) => {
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
                ? "rounded-md bg-[color:var(--foreground)] px-3.5 py-1.5 text-sm font-semibold text-[color:var(--background)]"
                : "rounded-md px-3.5 py-1.5 text-sm font-medium text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)]"
            }
          >
            {value === "skills" ? "Skills" : "Advice"}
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
        const upserted = Number(data.upserted ?? 0);
        if (upserted > 0) {
          setSyncNote(`Added ${upserted} advice picks`);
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LaneToggle lane={lane} onChange={selectLane} />
        {syncNote ? (
          <p className="text-xs font-medium text-[color:var(--accent)]">
            {syncNote}
          </p>
        ) : (
          <p className="text-xs text-[color:var(--muted-foreground)]">
            {lane === "advice"
              ? "Career paths, getting started, interviews & motivation"
              : "Tech & tooling matched to your interests"}
          </p>
        )}
      </div>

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
