"use client";

import { SourceBadge } from "@/components/content/source-badge";
import { TopicChip } from "@/components/content/topic-chip";
import { Button } from "@/components/ui/button";
import { RelativeTime } from "@/components/ui/relative-time";
import type { ContentItem } from "@/lib/types";
import { cn, truncate } from "@/lib/utils";
import { SOURCE_LABELS } from "@/lib/constants";
import {
  Bookmark,
  BookOpen,
  ExternalLink,
  EyeOff,
  MessageCircle,
  Newspaper,
  ThumbsUp,
  Video,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

const THUMB_PLACEHOLDERS: Record<string, { tint: string; Icon: typeof BookOpen }> = {
  hackernews: {
    tint: "from-amber-500/25 via-orange-500/10 to-[color:var(--muted)]",
    Icon: Newspaper,
  },
  medium: {
    tint: "from-emerald-500/25 via-teal-500/10 to-[color:var(--muted)]",
    Icon: BookOpen,
  },
  devto: {
    tint: "from-sky-500/25 via-cyan-500/10 to-[color:var(--muted)]",
    Icon: BookOpen,
  },
  hashnode: {
    tint: "from-blue-500/25 via-indigo-500/10 to-[color:var(--muted)]",
    Icon: BookOpen,
  },
  reddit: {
    tint: "from-red-500/25 via-rose-500/10 to-[color:var(--muted)]",
    Icon: MessageCircle,
  },
  youtube: {
    tint: "from-rose-500/30 via-red-500/10 to-[color:var(--muted)]",
    Icon: Video,
  },
  substack: {
    tint: "from-orange-500/25 via-amber-500/10 to-[color:var(--muted)]",
    Icon: Newspaper,
  },
};

function CardLink({
  href,
  external,
  className,
  children,
}: {
  href: string;
  external?: boolean;
  className?: string;
  children: ReactNode;
}) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export function ContentCard({
  item,
  href,
  onBookmark,
  onHide,
  bookmarked,
  className,
}: {
  item: ContentItem;
  href?: string;
  onBookmark?: () => void;
  onHide?: () => void;
  bookmarked?: boolean;
  className?: string;
}) {
  const target =
    href ??
    (item.content_type === "youtube"
      ? item.original_url
      : item.content_type === "reddit"
        ? `/reddit/${item.id}`
        : `/articles/${item.id}`);

  const isExternal = item.content_type === "youtube";
  const upvotes = item.engagement?.score ?? item.engagement?.ups;
  const comments = item.engagement?.num_comments ?? item.engagement?.comments;
  const duration = item.engagement?.duration;
  const placeholder =
    THUMB_PLACEHOLDERS[item.source] ?? {
      tint: "from-[color:var(--accent)]/20 via-[color:var(--muted)] to-[color:var(--muted)]",
      Icon: BookOpen,
    };
  const PlaceholderIcon = placeholder.Icon;
  const sourceLabel = SOURCE_LABELS[item.source] ?? item.source;

  return (
    <article
      className={cn(
        "card-surface group overflow-hidden transition-all hover:border-[color:var(--accent)]/30",
        className,
      )}
    >
      <div className="flex gap-3 p-3 sm:gap-0 sm:p-0">
        <CardLink
          href={target}
          external={isExternal}
          className="relative block h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[color:var(--muted)] sm:h-auto sm:w-44 sm:min-h-[9.5rem] sm:rounded-none"
        >
          {item.thumbnail_url ? (
            <Image
              src={item.thumbnail_url}
              alt=""
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              sizes="(max-width: 640px) 96px, 176px"
              unoptimized
            />
          ) : (
            <div
              className={cn(
                "absolute inset-0 flex flex-col items-center justify-center gap-1 bg-gradient-to-br px-2 text-center",
                placeholder.tint,
              )}
              aria-hidden
            >
              <PlaceholderIcon className="h-5 w-5 text-[color:var(--foreground)]/55 sm:h-7 sm:w-7" />
              <span className="hidden text-[10px] font-medium uppercase tracking-wide text-[color:var(--muted-foreground)] sm:inline">
                {sourceLabel}
              </span>
            </div>
          )}
        </CardLink>

        <div className="flex min-w-0 flex-1 flex-col sm:p-5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <SourceBadge source={item.source} />
            {item.published_at ? (
              <RelativeTime
                date={item.published_at}
                className="text-xs text-[color:var(--muted-foreground)]"
              />
            ) : null}
            {item.reading_time_minutes ? (
              <span className="text-xs text-[color:var(--muted-foreground)]">
                {item.reading_time_minutes} min
              </span>
            ) : null}
            {duration ? (
              <span className="text-xs text-[color:var(--muted-foreground)]">{String(duration)}</span>
            ) : null}
          </div>

          <CardLink href={target} external={isExternal} className="mt-1.5 sm:mt-2">
            <h3 className="font-display text-sm font-semibold leading-snug tracking-tight transition-colors group-hover:text-[color:var(--accent)] sm:text-lg">
              {item.title}
            </h3>
          </CardLink>

          {item.description ? (
            <p className="mt-1 hidden text-sm text-[color:var(--muted-foreground)] line-clamp-2 sm:mt-2 sm:block">
              {truncate(item.description, 180)}
            </p>
          ) : null}

          <div className="mt-auto flex items-center justify-between gap-2 pt-2">
            <div className="flex min-w-0 items-center gap-2 text-xs text-[color:var(--muted-foreground)]">
              {item.author_name ? (
                <span className="truncate max-w-[7rem] sm:max-w-[12rem]">{item.author_name}</span>
              ) : null}
              {typeof upvotes === "number" ? (
                <span className="inline-flex shrink-0 items-center gap-1">
                  <ThumbsUp className="h-3.5 w-3.5" />
                  {upvotes}
                </span>
              ) : null}
              {typeof comments === "number" ? (
                <span className="inline-flex shrink-0 items-center gap-1">
                  <MessageCircle className="h-3.5 w-3.5" />
                  {comments}
                </span>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center">
              {item.topics?.slice(0, 1).map((t) => (
                <TopicChip
                  key={t}
                  label={t}
                  className="pointer-events-none mr-1 hidden sm:inline-flex"
                />
              ))}
              {onBookmark ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  aria-label={bookmarked ? "Remove bookmark" : "Bookmark"}
                  onClick={(e) => {
                    e.preventDefault();
                    onBookmark();
                  }}
                >
                  <Bookmark
                    className={cn(
                      "h-4 w-4",
                      bookmarked && "fill-current text-[color:var(--accent)]",
                    )}
                  />
                </Button>
              ) : null}
              {onHide ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  aria-label="Not interested"
                  onClick={(e) => {
                    e.preventDefault();
                    onHide();
                  }}
                >
                  <EyeOff className="h-4 w-4" />
                </Button>
              ) : null}
              <a
                href={item.original_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[color:var(--muted)]"
                aria-label="Open original"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
