"use client";

import { ContentCard } from "@/components/content/content-card";
import { SourceBadge } from "@/components/content/source-badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { ContentItem, PopularBookmark } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Bookmark, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

type BlogBookmark = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
};

type Filter =
  | "all"
  | "news"
  | "article"
  | "reddit"
  | "youtube"
  | "blog"
  | "popular";

function isTechNewsItem(item: ContentItem) {
  if (item.source === "tech_news") return true;
  return (item.tags ?? []).includes("news");
}

function matchesSearch(item: ContentItem, needle: string) {
  if (!needle) return true;
  return [item.title, item.description, item.author_name]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(needle);
}

export function BookmarksPanel({
  contentItems,
  blogs,
  popular: initialPopular,
}: {
  contentItems: ContentItem[];
  blogs: BlogBookmark[];
  popular: PopularBookmark[];
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [items, setItems] = useState(contentItems);
  const [popular, setPopular] = useState(initialPopular);

  const { newsRows, feedRows } = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const active = items.filter((item) => !removed.has(item.id));
    const news = active.filter(
      (item) => isTechNewsItem(item) && matchesSearch(item, needle),
    );
    let feed = active.filter((item) => !isTechNewsItem(item));

    if (filter === "article") {
      feed = feed.filter((i) =>
        ["article", "newsletter", "blog"].includes(i.content_type),
      );
    } else if (filter === "reddit") {
      feed = feed.filter((i) => i.content_type === "reddit");
    } else if (filter === "youtube") {
      feed = feed.filter((i) => i.content_type === "youtube");
    } else if (filter === "blog" || filter === "popular" || filter === "news") {
      feed = [];
    }

    feed = feed.filter((item) => matchesSearch(item, needle));
    return {
      newsRows: filter === "all" || filter === "news" ? news : [],
      feedRows: feed,
    };
  }, [items, removed, filter, q]);

  const blogRows =
    filter === "all" || filter === "blog"
      ? blogs.filter((b) => {
          if (removed.has(`blog:${b.id}`)) return false;
          const needle = q.trim().toLowerCase();
          if (!needle) return true;
          return `${b.title} ${b.excerpt ?? ""}`.toLowerCase().includes(needle);
        })
      : [];

  const popularRows =
    filter === "all" || filter === "popular"
      ? popular.filter((p) => {
          if (removed.has(`popular:${p.external_id}`)) return false;
          const needle = q.trim().toLowerCase();
          if (!needle) return true;
          return `${p.title} ${p.description ?? ""} ${p.author ?? ""} ${p.source}`
            .toLowerCase()
            .includes(needle);
        })
      : [];

  async function removeContent(id: string) {
    setRemoved((prev) => new Set(prev).add(id));
    setItems((prev) => prev.filter((i) => i.id !== id));
    await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contentItemId: id, action: "remove" }),
    });
    startTransition(() => router.refresh());
  }

  async function removePopular(externalId: string) {
    setRemoved((prev) => new Set(prev).add(`popular:${externalId}`));
    setPopular((prev) => prev.filter((p) => p.external_id !== externalId));
    await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ popularExternalId: externalId, action: "remove" }),
    });
    startTransition(() => router.refresh());
  }

  const filters: Array<{ id: Filter; label: string }> = [
    { id: "all", label: "All" },
    { id: "popular", label: "Most Popular" },
    { id: "news", label: "Tech News" },
    { id: "article", label: "Articles" },
    { id: "reddit", label: "Reddit" },
    { id: "youtube", label: "YouTube" },
    { id: "blog", label: "Blogs" },
  ];

  const empty =
    !feedRows.length &&
    !newsRows.length &&
    !blogRows.length &&
    !popularRows.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search bookmarks…"
          aria-label="Search bookmarks"
          className="h-11 w-full max-w-md rounded-md border border-[color:var(--border)] bg-[color:var(--card)] px-3 text-sm"
        />
        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={
                filter === f.id
                  ? "rounded-md bg-[color:var(--foreground)] px-3 py-1.5 text-xs font-semibold text-[color:var(--background)]"
                  : "rounded-md border border-[color:var(--border)] px-3 py-1.5 text-xs font-medium"
              }
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {popularRows.length ? (
        <section className="space-y-3">
          {filter === "all" ? (
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[color:var(--muted-foreground)]">
              Most Popular
            </h2>
          ) : null}
          {popularRows.map((item) => (
            <article
              key={item.external_id}
              className="card-surface flex items-start gap-3 p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-[color:var(--muted-foreground)]">
                  <SourceBadge source={item.on_x ? "x" : item.source} />
                  <span className="font-semibold uppercase tracking-wide">{item.kind}</span>
                  {item.host ? <span className="truncate">{item.host}</span> : null}
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block font-medium focus-ring"
                >
                  {item.title}
                  <ExternalLink
                    className="ml-1.5 inline h-3.5 w-3.5 align-baseline text-[color:var(--muted-foreground)]"
                    aria-hidden
                  />
                </a>
                {item.description ? (
                  <p className="mt-1 line-clamp-2 text-sm text-[color:var(--muted-foreground)]">
                    {item.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-[color:var(--muted)] focus-ring"
                aria-label="Remove bookmark"
                title="Remove bookmark"
                onClick={() => removePopular(item.external_id)}
              >
                <Bookmark
                  className={cn("h-4 w-4 fill-current text-[color:var(--accent-2)]")}
                />
              </button>
            </article>
          ))}
        </section>
      ) : null}

      {newsRows.length ? (
        <section className="space-y-3">
          {filter === "all" ? (
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[color:var(--muted-foreground)]">
              Tech News
            </h2>
          ) : null}
          {newsRows.map((item) => (
            <ContentCard
              key={item.id}
              item={item}
              bookmarked
              onBookmark={() => removeContent(item.id)}
            />
          ))}
        </section>
      ) : null}

      {feedRows.length ? (
        <div className="space-y-3">
          {filter === "all" && (popularRows.length || newsRows.length) ? (
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[color:var(--muted-foreground)]">
              Feed
            </h2>
          ) : null}
          {feedRows.map((item) => (
            <ContentCard
              key={item.id}
              item={item}
              bookmarked
              onBookmark={() => removeContent(item.id)}
            />
          ))}
        </div>
      ) : null}

      {blogRows.length ? (
        <div className="space-y-3">
          {filter === "all" &&
          (popularRows.length || newsRows.length || feedRows.length) ? (
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[color:var(--muted-foreground)]">
              Blogs
            </h2>
          ) : null}
          {blogRows.map((blog) => (
            <Link
              key={blog.id}
              href={`/blogs/view/${blog.slug}`}
              className="card-surface block p-4"
            >
              <p className="font-medium">{blog.title}</p>
              <p className="mt-1 text-sm text-[color:var(--muted-foreground)]">
                {blog.excerpt}
              </p>
            </Link>
          ))}
        </div>
      ) : null}

      {empty ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarks here"
          description="Save Tech News, Most Popular, or feed items — or clear the search filter."
        />
      ) : null}
    </div>
  );
}
