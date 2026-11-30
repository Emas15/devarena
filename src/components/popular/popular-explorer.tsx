"use client";

import { SourceBadge } from "@/components/content/source-badge";
import { TopicChip } from "@/components/content/topic-chip";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RelativeTime } from "@/components/ui/relative-time";
import { SOURCE_LABELS } from "@/lib/constants";
import { dedupeItems, diversify } from "@/lib/popular/quality";
import {
  POPULAR_SOURCES,
  tabOfKind,
  type PopularItem,
  type PopularKind,
  type PopularMetric,
  type PopularSource,
  type PopularTab,
  type PopularUnit,
  type PopularWindow,
  type RefreshOutcome,
} from "@/lib/popular/types";
import { cn } from "@/lib/utils";
import {
  ArrowBigUp,
  Bookmark,
  CircleCheck,
  Clock,
  ExternalLink,
  Eye,
  Flame,
  GitFork,
  Heart,
  Info,
  LoaderCircle,
  MessageCircle,
  MessagesSquare,
  RefreshCw,
  Star,
  ThumbsUp,
  TrendingUp,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Item = PopularItem & { alsoIn?: string[] };

interface SourceState {
  status: "loading" | "ready" | "failed";
  units: PopularUnit[];
  error?: string;
}

type WindowState = Partial<Record<PopularSource, SourceState>>;

export interface InterestOption {
  slug: string;
  label: string;
}

const PAGE = 15;
const EMPTY_WINDOW: WindowState = {};

const TABS: Array<{ value: PopularTab; label: string }> = [
  { value: "content", label: "Blogs & content" },
  { value: "resources", label: "Resources" },
];

const WINDOWS: Array<{ value: PopularWindow; label: string; hint: Record<PopularTab, string> }> = [
  {
    value: "alltime",
    label: "All-time",
    hint: {
      content: "The most upvoted and most watched ever — ranked for lasting value, not headlines.",
      resources: "The most starred repos, most watched courses and best-known guides ever.",
    },
  },
  {
    value: "trending",
    label: "Trending",
    hint: {
      content: "Published in the last 7 days (videos: 14) and already popular.",
      resources: "Repos created in the last 45 days gaining stars fast, plus new courses and guides.",
    },
  },
  {
    value: "rising",
    label: "Rising",
    hint: {
      content: "From the last 90 days — recent work that has built a following.",
      resources: "Repos under a year old ranked by stars per day, plus courses and guides from the last 90 days.",
    },
  },
];

const KIND_LABEL: Record<PopularKind, string> = {
  article: "Article",
  news: "News",
  discussion: "Discussion",
  video: "Video",
  post: "Post",
  repo: "Tool",
  list: "Learning repo",
  guide: "Guide",
  course: "Course",
};

const CONTENT_FILTERS: Array<[string, string]> = [
  ["hackernews", "Hacker News"],
  ["devto", "DEV"],
  ["reddit", "Reddit"],
  ["youtube", "YouTube"],
  ["x", "X"],
];

const RESOURCE_FILTERS: Array<[string, string]> = [
  ["list", "Learning repos"],
  ["repo", "Tools & libraries"],
  ["guide", "Guides"],
  ["course", "Courses"],
];

const METRIC: Record<
  PopularMetric["key"],
  { Icon: LucideIcon; describe: (value: string) => string; suffix?: string }
> = {
  points: { Icon: ArrowBigUp, describe: (v) => `${v} points on Hacker News` },
  upvotes: { Icon: ArrowBigUp, describe: (v) => `${v} upvotes` },
  comments: { Icon: MessageCircle, describe: (v) => `${v} comments` },
  reactions: { Icon: Heart, describe: (v) => `${v} reactions` },
  views: { Icon: Eye, describe: (v) => `${v} views` },
  likes: { Icon: ThumbsUp, describe: (v) => `${v} likes` },
  stars: { Icon: Star, describe: (v) => `${v} stars` },
  starsPerDay: {
    Icon: TrendingUp,
    describe: (v) => `about ${v} stars per day since it was created`,
    suffix: "/day",
  },
  forks: { Icon: GitFork, describe: (v) => `${v} forks` },
};

function compact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
  if (n >= 10_000) return `${Math.round(n / 1000)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function ago(iso: string, now: number): string {
  const mins = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 48) return `${hours} h ago`;
  return `${Math.floor(hours / 24)} days ago`;
}

function inDuration(seconds: number): string {
  if (seconds < 90) return "in about a minute";
  if (seconds < 3600) return `in ${Math.ceil(seconds / 60)} min`;
  if (seconds < 48 * 3600) return `in ${Math.ceil(seconds / 3600)} h`;
  return `in ${Math.ceil(seconds / 86_400)} days`;
}

function durationLabel(minutes: number): string {
  if (minutes >= 60) {
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    return m ? `${h}h ${m}m` : `${h}h`;
  }
  return `${Math.max(1, Math.round(minutes))} min`;
}

function groupOf(item: Item, tab: PopularTab): string {
  if (tab === "resources") return item.kind;
  return item.onX ? "x" : item.source;
}

async function fetchUnits(source: PopularSource, window: PopularWindow): Promise<PopularUnit[]> {
  const res = await fetch(`/api/popular?source=${source}&window=${window}`, {
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as {
    units?: PopularUnit[];
    error?: string;
  };
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data.units ?? [];
}

/**
 * After a refresh, a source that failed must not wipe what was on screen:
 * keep the previous ranking for that interest and carry the error along.
 */
function keepOnFailure(previous: PopularUnit[], next: PopularUnit[]): PopularUnit[] {
  return next.map((unit) => {
    if (unit.items.length || !unit.error) return unit;
    const old = previous.find((p) => p.interest === unit.interest);
    return old?.items.length ? { ...old, error: unit.error } : unit;
  });
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ value: T; label: string; count?: number }>;
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex max-w-full rounded-lg border border-[color:var(--border)] bg-[color:var(--card)] p-0.5"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-h-9 whitespace-nowrap rounded-md px-3 py-1.5 text-xs sm:text-sm",
              active
                ? "bg-[color:var(--foreground)] font-semibold text-[color:var(--background)]"
                : "font-medium text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)]",
            )}
          >
            {option.label}
            {option.count !== undefined ? (
              <span className="ml-1.5 font-mono text-[11px] opacity-70">{option.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

function Metric({ metric }: { metric: PopularMetric }) {
  const { Icon, describe, suffix } = METRIC[metric.key];
  const exact = metric.value.toLocaleString("en-US");
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1 font-mono text-[12px]"
      title={describe(exact)}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      <span>
        {metric.key === "starsPerDay" ? "+" : ""}
        {compact(metric.value)}
        {suffix ?? ""}
      </span>
      <span className="sr-only">{describe(exact)}</span>
    </span>
  );
}

function PopularCard({
  item,
  rank,
  isNew,
  interestLabel,
  bookmarked,
  onBookmark,
}: {
  item: Item;
  rank: number;
  isNew: boolean;
  interestLabel?: string;
  bookmarked: boolean;
  onBookmark: () => void;
}) {
  const primary = item.metrics[0];
  // Forks only matter as a sanity check next to stars; keep cards to 3 numbers.
  const metrics = item.metrics.slice(0, 3);
  const dateLabel = item.source === "github" ? "created" : null;

  return (
    <article className="group relative border-b border-[color:var(--border)] transition-colors last:border-b-0 hover:bg-[color:var(--muted)]/40">
      <div className="flex gap-2.5 px-2.5 pb-1.5 pt-3.5 sm:gap-4 sm:px-4 sm:pt-4">
        <div
          className="w-6 shrink-0 pt-0.5 text-right font-display text-base font-bold tabular-nums text-[color:var(--muted-foreground)] sm:w-8 sm:text-xl"
          aria-label={`Rank ${rank}`}
        >
          {rank}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[color:var(--muted-foreground)]">
            <SourceBadge source={item.onX ? "x" : item.source} />
            <span className="font-semibold uppercase tracking-wide">
              {item.onX ? "via Hacker News" : KIND_LABEL[item.kind]}
            </span>
            {isNew ? (
              <span className="rounded bg-[color:var(--accent)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[color:var(--accent-foreground)]">
                New
              </span>
            ) : null}
            {item.publishedAt ? (
              <span>
                {dateLabel ? `${dateLabel} ` : ""}
                <RelativeTime date={item.publishedAt} />
              </span>
            ) : null}
            {item.source === "github" && item.updatedAt ? (
              <span>
                updated <RelativeTime date={item.updatedAt} />
              </span>
            ) : null}
            {item.durationMinutes ? <span>{durationLabel(item.durationMinutes)}</span> : null}
            {item.readingMinutes ? <span>{item.readingMinutes} min read</span> : null}
            {item.host && !item.onX ? <span className="truncate">{item.host}</span> : null}
          </div>

          <div className="mt-1.5 flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block focus-ring"
              >
                <h3 className="font-display text-[0.95rem] font-bold leading-snug tracking-tight [overflow-wrap:anywhere] group-hover:text-[color:var(--accent-2)] sm:text-lg dark:group-hover:text-[color:var(--accent)]">
                  {item.title}
                  <ExternalLink
                    className="ml-1.5 inline h-3.5 w-3.5 align-baseline text-[color:var(--muted-foreground)]"
                    aria-label="(opens in a new tab)"
                  />
                </h3>
              </a>
              {item.description ? (
                <p className="mt-1 line-clamp-2 text-sm text-[color:var(--muted-foreground)] [overflow-wrap:anywhere]">
                  {item.description}
                </p>
              ) : null}
            </div>
            {item.thumbnail && item.source === "youtube" ? (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={-1}
                aria-hidden
                className="relative block aspect-video w-24 shrink-0 overflow-hidden rounded-md bg-[color:var(--muted)] sm:w-40"
              >
                <Image
                  src={item.thumbnail}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 96px, 160px"
                  className="object-cover"
                  unoptimized
                />
              </a>
            ) : null}
            {item.thumbnail && item.source === "github" ? (
              <Image
                src={item.thumbnail}
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 rounded-md bg-[color:var(--muted)]"
                unoptimized
              />
            ) : null}
          </div>

          <div className="mt-1 flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 text-[color:var(--muted-foreground)]">
            {metrics.map((metric) =>
              // On Hacker News the comment count is the way into the thread.
              metric.key === "comments" && item.discussionUrl ? (
                <a
                  key={metric.key}
                  href={item.discussionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="-mx-1.5 inline-flex min-h-11 items-center gap-1 rounded-md px-1.5 text-[12px] font-semibold underline decoration-dotted underline-offset-4 hover:bg-[color:var(--muted)] hover:text-[color:var(--foreground)] focus-ring"
                  aria-label={`${metric.value.toLocaleString("en-US")} comments — open the Hacker News discussion in a new tab`}
                >
                  <MessagesSquare className="h-3.5 w-3.5" aria-hidden />
                  <span className="font-mono">{compact(metric.value)}</span> comments
                </a>
              ) : (
                <span
                  key={metric.key}
                  className={metric === primary ? "text-[color:var(--foreground)]" : undefined}
                >
                  <Metric metric={metric} />
                </span>
              ),
            )}
            {item.author && item.source !== "hackernews" ? (
              <span className="max-w-[9rem] truncate text-[12px]">{item.author}</span>
            ) : null}
            {interestLabel ? (
              <span className="rounded border border-[color:var(--border)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                {interestLabel}
              </span>
            ) : null}
            <Button
              variant="ghost"
              size="icon"
              className="ml-auto h-11 w-11 shrink-0"
              aria-label={bookmarked ? "Remove bookmark" : "Bookmark"}
              title={bookmarked ? "Remove bookmark" : "Bookmark"}
              onClick={onBookmark}
            >
              <Bookmark
                className={cn(
                  "h-4 w-4",
                  bookmarked && "fill-current text-[color:var(--accent-2)]",
                )}
              />
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3 p-3" aria-busy="true" aria-label="Loading rankings">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-[5.5rem] animate-pulse rounded-xl bg-[color:var(--muted)]/70"
          style={{ opacity: 1 - i * 0.13 }}
        />
      ))}
    </div>
  );
}

function SourceStatus({ state, source, now }: { state?: SourceState; source: PopularSource; now: number }) {
  const label = SOURCE_LABELS[source] ?? source;
  let Icon: LucideIcon = CircleCheck;
  let tone = "text-emerald-700 dark:text-emerald-400";
  let detail: string;

  if (!state || state.status === "loading") {
    Icon = LoaderCircle;
    tone = "text-[color:var(--muted-foreground)]";
    detail = "loading…";
  } else if (state.status === "failed") {
    Icon = TriangleAlert;
    tone = "text-[color:var(--danger)]";
    detail = `couldn't load (${state.error ?? "unknown error"})`;
  } else {
    const count = state.units.reduce((sum, u) => sum + u.items.length, 0);
    const error = state.units.find((u) => u.error)?.error;
    const note = state.units.find((u) => u.note)?.note;
    const stamps = state.units
      .map((u) => u.fetchedAt)
      .filter((s): s is string => Boolean(s))
      .sort();
    const oldest = stamps[0];
    const checked = oldest ? `checked ${ago(oldest, now)}` : null;
    if (count === 0 && error) {
      Icon = TriangleAlert;
      tone = "text-[color:var(--danger)]";
      detail = error;
    } else if (count === 0 && note) {
      // The source is simply not on offer (Reddit): a fact, not a fault.
      Icon = Info;
      tone = "text-[color:var(--muted-foreground)]";
      detail = note;
    } else if (error || note) {
      Icon = TriangleAlert;
      tone = "text-amber-700 dark:text-amber-400";
      detail = [`${count} ranked`, checked, error ?? note].filter(Boolean).join(" · ");
    } else if (count === 0) {
      tone = "text-[color:var(--muted-foreground)]";
      detail = ["nothing cleared the popularity bar", checked].filter(Boolean).join(" · ");
    } else {
      detail = [`${count} ranked`, checked].filter(Boolean).join(" · ");
    }
  }

  return (
    <li className="flex items-start gap-2 text-xs">
      <Icon
        className={cn(
          "mt-0.5 h-3.5 w-3.5 shrink-0",
          tone,
          (!state || state.status === "loading") && "animate-spin",
        )}
        aria-hidden
      />
      <span className="min-w-0">
        <span className="font-semibold">{label}</span>{" "}
        <span className="text-[color:var(--muted-foreground)]">— {detail}</span>
      </span>
    </li>
  );
}

export function PopularExplorer({
  interests,
  totalInterests,
  initialTab = "content",
  initialWindow = "alltime",
  initialInterest = null,
  bookmarkedIds = [],
}: {
  interests: InterestOption[];
  /** How many interests the user has in total (we rank the first few). */
  totalInterests: number;
  initialTab?: PopularTab;
  initialWindow?: PopularWindow;
  initialInterest?: string | null;
  bookmarkedIds?: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState(() => new Set(bookmarkedIds));

  useEffect(() => {
    setBookmarks(new Set(bookmarkedIds));
  }, [bookmarkedIds]);

  async function toggleBookmark(item: Item) {
    const removing = bookmarks.has(item.id);
    setBookmarks((prev) => {
      const next = new Set(prev);
      if (removing) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        removing
          ? { popularExternalId: item.id, action: "remove" }
          : {
              action: "add",
              popularItem: {
                id: item.id,
                source: item.source,
                kind: item.kind,
                title: item.title,
                url: item.url,
                discussionUrl: item.discussionUrl,
                description: item.description,
                author: item.author,
                thumbnail: item.thumbnail,
                interest: item.interest,
                host: item.host,
                onX: item.onX,
                metrics: item.metrics,
                publishedAt: item.publishedAt,
              },
            },
      ),
    });
    if (!res.ok) {
      setBookmarks((prev) => {
        const next = new Set(prev);
        if (removing) next.add(item.id);
        else next.delete(item.id);
        return next;
      });
      return;
    }
    router.refresh();
  }

  const [tab, setTab] = useState<PopularTab>(initialTab);
  const [win, setWin] = useState<PopularWindow>(initialWindow);
  const [interest, setInterest] = useState<string | null>(
    initialInterest && interests.some((i) => i.slug === initialInterest)
      ? initialInterest
      : null,
  );
  const [filter, setFilter] = useState("all");
  const [shown, setShown] = useState(PAGE);
  const [data, setData] = useState<Partial<Record<PopularWindow, WindowState>>>({});
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [fresh, setFresh] = useState<{ window: PopularWindow; ids: Set<string> } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const requested = useRef(new Set<string>());

  const labels = useMemo(
    () => new Map(interests.map((i) => [i.slug, i.label])),
    [interests],
  );

  const setSource = useCallback(
    (window: PopularWindow, source: PopularSource, state: SourceState) => {
      setData((prev) => ({
        ...prev,
        [window]: { ...prev[window], [source]: state },
      }));
    },
    [],
  );

  // Each source loads on its own so a slow one (GitHub's rate-limited search)
  // never holds back the others.
  useEffect(() => {
    if (!interests.length) return;
    for (const source of POPULAR_SOURCES) {
      const key = `${win}:${source}`;
      if (requested.current.has(key)) continue;
      requested.current.add(key);
      fetchUnits(source, win).then(
        (units) => {
          setSource(win, source, { status: "ready", units });
          setNow(Date.now());
        },
        (e: unknown) =>
          setSource(win, source, {
            status: "failed",
            units: [],
            error: e instanceof Error ? e.message : "request failed",
          }),
      );
    }
  }, [win, interests.length, setSource]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const windowState = data[win] ?? EMPTY_WINDOW;

  const allItems = useMemo<Item[]>(
    () =>
      dedupeItems(
        POPULAR_SOURCES.flatMap(
          (source) => windowState[source]?.units.flatMap((u) => u.items) ?? [],
        ),
      ),
    [windowState],
  );

  const view = useMemo(() => {
    const inTab = allItems.filter((i) => tabOfKind(i.kind) === tab);
    const perInterest = new Map<string, number>();
    for (const item of inTab) {
      for (const slug of [item.interest, ...(item.alsoIn ?? [])]) {
        perInterest.set(slug, (perInterest.get(slug) ?? 0) + 1);
      }
    }
    const forInterest = interest
      ? inTab.filter((i) => i.interest === interest || i.alsoIn?.includes(interest))
      : inTab;
    const perGroup = new Map<string, number>();
    for (const item of forInterest) {
      const group = groupOf(item, tab);
      perGroup.set(group, (perGroup.get(group) ?? 0) + 1);
    }
    const filtered =
      filter === "all" ? forInterest : forInterest.filter((i) => groupOf(i, tab) === filter);
    return {
      perInterest,
      perGroup,
      total: forInterest.length,
      ordered: diversify(filtered, filtered.length),
    };
  }, [allItems, tab, interest, filter]);

  const tabCounts = useMemo(() => {
    let content = 0;
    let resources = 0;
    for (const item of allItems) {
      if (tabOfKind(item.kind) === "content") content += 1;
      else resources += 1;
    }
    return { content, resources };
  }, [allItems]);

  const loadingSources = POPULAR_SOURCES.filter(
    (s) => !windowState[s] || windowState[s]?.status === "loading",
  );
  const stillLoading = loadingSources.length > 0;

  function writeUrl(next: { tab: PopularTab; win: PopularWindow; interest: string | null }) {
    const params = new URLSearchParams();
    if (next.tab !== "content") params.set("tab", next.tab);
    if (next.win !== "alltime") params.set("window", next.win);
    if (next.interest) params.set("topic", next.interest);
    const qs = params.toString();
    window.history.replaceState(window.history.state, "", qs ? `${pathname}?${qs}` : pathname);
  }

  function selectTab(next: PopularTab) {
    setTab(next);
    setFilter("all");
    setShown(PAGE);
    writeUrl({ tab: next, win, interest });
  }

  function selectWindow(next: PopularWindow) {
    setWin(next);
    setShown(PAGE);
    setMessage(null);
    writeUrl({ tab, win: next, interest });
  }

  function selectInterest(next: string | null) {
    setInterest(next);
    setFilter("all");
    setShown(PAGE);
    writeUrl({ tab, win, interest: next });
  }

  async function refresh() {
    if (refreshing) return;
    const target = win;
    const before = new Set(allItems.map((i) => i.id));
    const previous = data[target] ?? EMPTY_WINDOW;
    setRefreshing(true);
    setMessage("Asking each source for its current rankings…");

    const results = await Promise.all(
      POPULAR_SOURCES.map(async (source) => {
        try {
          const res = await fetch("/api/popular", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ source, window: target }),
          });
          const outcome = (await res.json().catch(() => ({}))) as Partial<RefreshOutcome> & {
            error?: string;
          };
          if (!res.ok) throw new Error(outcome.error || `HTTP ${res.status}`);
          const refetch = (outcome.expired ?? 0) > 0 || (outcome.retried ?? 0) > 0;
          if (!refetch) return { source, outcome, units: null as PopularUnit[] | null };
          const units = keepOnFailure(
            previous[source]?.units ?? [],
            await fetchUnits(source, target),
          );
          setSource(target, source, { status: "ready", units });
          return { source, outcome, units };
        } catch {
          // Keep whatever is on screen; the status list shows what failed.
          return { source, outcome: null, units: null };
        }
      }),
    );

    const refetched = results.filter((r) => r.units);
    const added = new Set<string>();
    for (const result of refetched) {
      for (const unit of result.units ?? []) {
        for (const item of unit.items) {
          if (!before.has(item.id)) added.add(item.id);
        }
      }
    }
    const checkedNames = refetched
      .filter((r) => (r.outcome?.expired ?? 0) > 0)
      .map((r) => SOURCE_LABELS[r.source] ?? r.source);
    const waits = results
      .map((r) => r.outcome?.nextEligibleInSeconds)
      .filter((s): s is number => typeof s === "number");
    const failedCalls = results.filter((r) => !r.outcome).length;

    let text: string;
    if (failedCalls === results.length) {
      text = "Couldn't reach the server — showing the rankings you already had.";
    } else if (added.size > 0) {
      text = `${added.size} new ${added.size === 1 ? "entry" : "entries"} in the rankings (marked New).`;
    } else if (checkedNames.length > 0) {
      text = `Re-checked ${checkedNames.join(", ")} just now — rankings haven't changed.`;
    } else {
      text = waits.length
        ? `Already current — every source was checked recently. Next re-check possible ${inDuration(Math.min(...waits))}.`
        : "Already current — nothing to re-check yet.";
    }

    setFresh(added.size ? { window: target, ids: added } : null);
    setNow(Date.now());
    setMessage(text);
    setRefreshing(false);
  }

  if (!interests.length) {
    return (
      <EmptyState
        icon={Flame}
        title="Pick your interests first"
        description="Most Popular ranks the best-known articles, videos, repos and courses for the topics you follow."
        action={
          <Link
            href="/settings?edit=interests"
            className="text-sm font-semibold text-[color:var(--accent-2)] underline-offset-4 hover:underline dark:text-[color:var(--accent)]"
          >
            Choose interests
          </Link>
        }
      />
    );
  }

  const filters = tab === "content" ? CONTENT_FILTERS : RESOURCE_FILTERS;
  const windowMeta = WINDOWS.find((w) => w.value === win)!;
  const visible = view.ordered.slice(0, shown);
  const newIds = fresh?.window === win ? fresh.ids : null;
  const activeInterestLabel = interest ? labels.get(interest) : null;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
            Most Popular
          </h1>
          <p className="mt-1 text-sm text-[color:var(--muted-foreground)]">
            The best-known reads, videos, repos and courses for your interests — ranked
            by each source&apos;s own numbers.
          </p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={refresh}
          disabled={refreshing || stillLoading}
          aria-label={refreshing ? "Refreshing rankings" : "Refresh rankings"}
          title="Refresh rankings"
          className="h-11 w-11 shrink-0"
        >
          <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
        </Button>
      </div>

      {message ? (
        <p
          role="status"
          className="rounded-md border border-[color:var(--border)] bg-[color:var(--card)] px-3 py-2 text-sm font-medium"
        >
          {message}
        </p>
      ) : null}

      <div className="sticky top-14 z-20 -mx-3 space-y-2 border-b border-[color:var(--border)] bg-[color:var(--background)]/95 px-3 py-2 backdrop-blur-md sm:top-[4.25rem] sm:mx-0 sm:px-0">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Section"
            value={tab}
            onChange={selectTab}
            options={TABS.map((t) => ({
              ...t,
              count: stillLoading && tabCounts[t.value] === 0 ? undefined : tabCounts[t.value],
            }))}
          />
          <Segmented label="Time window" value={win} onChange={selectWindow} options={WINDOWS} />
        </div>
      </div>

      <p className="flex items-start gap-1.5 text-xs text-[color:var(--muted-foreground)]">
        <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
        <span>{windowMeta.hint[tab]}</span>
      </p>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <TopicChip
          label="All interests"
          active={!interest}
          onClick={() => selectInterest(null)}
          className="shrink-0 whitespace-nowrap"
        />
        {interests.map(({ slug, label }) => (
          <TopicChip
            key={slug}
            // No "(0)" while sources are still arriving — it reads as "nothing found".
            label={
              stillLoading && !view.perInterest.get(slug)
                ? label
                : `${label} (${view.perInterest.get(slug) ?? 0})`
            }
            active={interest === slug}
            onClick={() => selectInterest(slug)}
            className="shrink-0 whitespace-nowrap"
          />
        ))}
      </div>

      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[["all", "All"] as [string, string], ...filters].map(([value, label]) => {
          const count = value === "all" ? view.total : (view.perGroup.get(value) ?? 0);
          if (count === 0 && value !== "all" && filter !== value) return null;
          const active = filter === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setFilter(value);
                setShown(PAGE);
              }}
              className={cn(
                "min-h-9 shrink-0 whitespace-nowrap rounded-full border px-3 text-xs font-semibold focus-ring",
                active
                  ? "border-[color:var(--foreground)] bg-[color:var(--foreground)] text-[color:var(--background)]"
                  : "border-[color:var(--border)] text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)]",
              )}
            >
              {label}
              {stillLoading && count === 0 ? null : (
                <span className="ml-1 font-mono opacity-70">{count}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-[var(--radius-panel)] border border-[color:var(--border)] bg-[color:var(--card)]">
        {visible.length ? (
          visible.map((item, index) => (
            <PopularCard
              key={item.id}
              item={item}
              rank={index + 1}
              isNew={Boolean(newIds?.has(item.id))}
              interestLabel={interest ? undefined : labels.get(item.interest)}
              bookmarked={bookmarks.has(item.id)}
              onBookmark={() => toggleBookmark(item)}
            />
          ))
        ) : stillLoading ? (
          <ListSkeleton />
        ) : (
          <EmptyState
            icon={Flame}
            className="border-0"
            title="Nothing cleared the bar"
            description={
              win === "alltime"
                ? `No ${tab === "content" ? "content" : "resources"} matched${activeInterestLabel ? ` for ${activeInterestLabel}` : ""}. Check the source status below, or try another filter.`
                : `Nothing${activeInterestLabel ? ` for ${activeInterestLabel}` : ""} was popular enough in this window. That happens in quiet weeks — try Rising or All-time.`
            }
          />
        )}
        {visible.length > 0 && stillLoading ? (
          <p className="flex items-center gap-2 border-t border-[color:var(--border)] px-4 py-3 text-xs text-[color:var(--muted-foreground)]">
            <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden />
            Still loading{" "}
            {loadingSources.map((s) => SOURCE_LABELS[s] ?? s).join(", ")} — the order will
            settle when they arrive.
          </p>
        ) : null}
      </div>

      {view.ordered.length > shown ? (
        <div className="flex justify-center">
          <Button variant="secondary" onClick={() => setShown((n) => n + PAGE)}>
            Show {Math.min(PAGE, view.ordered.length - shown)} more
            <span className="font-normal opacity-70">
              ({shown} of {view.ordered.length})
            </span>
          </Button>
        </div>
      ) : null}

      <section
        aria-label="Where these rankings come from"
        className="rounded-[var(--radius-panel)] border border-[color:var(--border)] p-3 sm:p-4"
      >
        <h2 className="text-xs font-bold uppercase tracking-wide">Where this comes from</h2>
        <ul className="mt-2 space-y-1.5">
          {POPULAR_SOURCES.map((source) => (
            <SourceStatus key={source} source={source} state={windowState[source]} now={now} />
          ))}
          <li className="flex items-start gap-2 text-xs">
            <TriangleAlert
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[color:var(--muted-foreground)]"
              aria-hidden
            />
            <span className="min-w-0">
              <span className="font-semibold">X</span>{" "}
              <span className="text-[color:var(--muted-foreground)]">
                — has no free API for popular posts, so it isn&apos;t ranked directly. X posts
                show up here only when they take off on Hacker News.
              </span>
            </span>
          </li>
        </ul>
        <p className="mt-3 text-xs text-[color:var(--muted-foreground)]">
          Numbers on each card are the source&apos;s own. The order also weighs how on-topic
          a title is and, in All-time, favours explainers over old announcements.
          {totalInterests > interests.length
            ? ` Ranking your first ${interests.length} of ${totalInterests} interests.`
            : ""}
        </p>
      </section>
    </div>
  );
}
