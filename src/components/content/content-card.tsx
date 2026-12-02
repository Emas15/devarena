"use client";

import { SourceBadge } from "@/components/content/source-badge";
import { Button } from "@/components/ui/button";
import { RelativeTime } from "@/components/ui/relative-time";
import { resolveTechNewsOutlet } from "@/lib/tech-news-outlets";
import type { ContentItem } from "@/lib/types";
import { cn, truncate } from "@/lib/utils";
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
    tint: "from-amber-500/30 via-[color:var(--muted)] to-[color:var(--muted)]",
    Icon: Newspaper,
  },
  medium: {
    tint: "from-[color:var(--accent)]/40 via-[color:var(--muted)] to-[color:var(--muted)]",
    Icon: BookOpen,
  },
  devto: {
    tint: "from-sky-500/25 via-[color:var(--muted)] to-[color:var(--muted)]",
    Icon: BookOpen,
  },
  hashnode: {
    tint: "from-emerald-500/25 via-[color:var(--muted)] to-[color:var(--muted)]",
    Icon: BookOpen,
  },
  reddit: {
    tint: "from-orange-500/30 via-[color:var(--muted)] to-[color:var(--muted)]",
    Icon: MessageCircle,
  },
  youtube: {
    tint: "from-rose-500/30 via-[color:var(--muted)] to-[color:var(--muted)]",
    Icon: Video,
  },
  substack: {
    tint: "from-orange-500/25 via-[color:var(--muted)] to-[color:var(--muted)]",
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

  const isExternal =
    item.content_type === "youtube" || item.access_status === "external_only";
  const upvotes = item.engagement?.score ?? item.engagement?.ups;
  const comments = item.engagement?.num_comments ?? item.engagement?.comments;
  const duration = item.engagement?.duration;
  const outlet =
    item.source === "tech_news" || item.source === "hackernews"
      ? resolveTechNewsOutlet(item)
      : null;
  const badgeSource = outlet?.slug ?? item.source;
  const placeholder = outlet
    ? { tint: outlet.thumbTint, Icon: Newspaper }
    : (THUMB_PLACEHOLDERS[item.source] ?? {
        tint: "from-[color:var(--accent)]/30 via-[color:var(--muted)] to-[color:var(--muted)]",
        Icon: BookOpen,
      });
  const PlaceholderIcon = placeholder.Icon;
  const sourceLabel = outlet?.label ?? item.source.replace(/-/g, " ");
  const cardHref =
    isExternal && !href ? item.original_url : target;

  return (
    <article
      className={cn(
        "group relative overflow-hidden border-b border-[color:var(--border)] bg-transparent transition-colors hover:bg-[color:var(--card)]",
        className,
      )}
    >
      <div className="absolute left-0 top-0 h-full w-1 bg-transparent transition-colors group-hover:bg-[color:var(--accent)]" />
      <div className="flex gap-3 py-3.5 pl-3 pr-2 sm:gap-5 sm:py-5 sm:pl-4 sm:pr-3">
        <CardLink
          href={cardHref}
          external={isExternal}
          className="relative block h-[4.75rem] w-[4.75rem] shrink-0 overflow-hidden rounded-md bg-[color:var(--muted)] sm:h-28 sm:w-40"
        >
          {item.thumbnail_url ? (
            <Image
              src={item.thumbnail_url}
              alt=""
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              sizes="(max-width: 640px) 88px, 160px"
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
              <PlaceholderIcon className="h-5 w-5 text-[color:var(--foreground)]/70 sm:h-6 sm:w-6" />
              <span className="hidden text-[9px] font-bold uppercase tracking-wider text-[color:var(--muted-foreground)] sm:inline">
                {sourceLabel}
              </span>
            </div>
          )}
        </CardLink>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <SourceBadge source={badgeSource} />
            {item.published_at ? (
              <RelativeTime
                date={item.published_at}
                className="text-[12px] text-[color:var(--muted-foreground)]"
              />
            ) : null}
            {item.reading_time_minutes != null &&
            item.reading_time_minutes > 0 ? (
              <span className="text-[12px] text-[color:var(--muted-foreground)]">
                {item.reading_time_minutes}m read
              </span>
            ) : null}
            {duration ? (
              <span className="text-[12px] text-[color:var(--muted-foreground)]">
                {String(duration)}
              </span>
            ) : null}
            {item.access_status === "paywalled" ||
            item.access_status === "preview" ? (
              <span className="rounded border border-[color:var(--border)] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide text-[color:var(--muted-foreground)]">
                Preview
              </span>
            ) : null}
          </div>

          <CardLink href={cardHref} external={isExternal} className="mt-1.5">
            <h3 className="font-display text-[0.95rem] font-bold leading-snug tracking-tight transition-colors group-hover:text-[color:var(--accent-2)] sm:text-xl dark:group-hover:text-[color:var(--accent)]">
              {item.title}
            </h3>
          </CardLink>

          {item.body_preview || item.description ? (
            <p className="mt-1.5 text-sm text-[color:var(--muted-foreground)] line-clamp-2">
              <span className="font-semibold text-[color:var(--foreground)]/70">
                TL;DR —{" "}
              </span>
              {truncate(item.body_preview || item.description || "", 160)}
            </p>
          ) : null}

          <div className="mt-auto flex items-center justify-between gap-2 pt-2">
            <div className="flex min-w-0 items-center gap-2 text-xs text-[color:var(--muted-foreground)]">
              {item.author_name ? (
                <span className="truncate max-w-[8rem] font-medium sm:max-w-[14rem]">
                  {item.author_name}
                </span>
              ) : null}
              {typeof upvotes === "number" ? (
                <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px]">
                  <ThumbsUp className="h-3 w-3" />
                  {upvotes}
                </span>
              ) : null}
              {typeof comments === "number" && comments > 0 ? (
                <span className="inline-flex shrink-0 items-center gap-1 text-[12px]">
                  <MessageCircle className="h-3 w-3" />
                  {comments}
                </span>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-0.5">
              {onBookmark ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11"
                  aria-label={bookmarked ? "Remove bookmark" : "Bookmark"}
                  title={bookmarked ? "Remove bookmark" : "Bookmark"}
                  onClick={(e) => {
                    e.preventDefault();
                    onBookmark();
                  }}
                >
                  <Bookmark
                    className={cn(
                      "h-4 w-4",
                      bookmarked && "fill-current text-[color:var(--accent-2)]",
                    )}
                  />
                </Button>
              ) : null}
              {onHide ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11"
                  aria-label="Hide this item"
                  title="Hide"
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
                className="inline-flex h-11 w-11 items-center justify-center rounded-md hover:bg-[color:var(--muted)]"
                aria-label="Open original"
                title="Open original"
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
