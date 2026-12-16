import { BookmarksPanel } from "@/components/content/bookmarks-panel";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import type { ContentItem, PopularBookmark } from "@/lib/types";

export const metadata = { title: "Bookmarks" };

export default async function BookmarksPage() {
  const { user } = await requireUser();
  const supabase = await createClient();
  const [{ data }, { data: popularData }] = await Promise.all([
    supabase
      .from("bookmarks")
      .select("*, content_items(*), blogs(id, title, slug, excerpt)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("popular_bookmarks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const contentItems = (data ?? [])
    .map((b: { content_items: ContentItem | null }) => b.content_items)
    .filter(Boolean) as ContentItem[];

  const blogs = (data ?? [])
    .map(
      (b: {
        blogs: {
          id: string;
          title: string;
          slug: string;
          excerpt: string | null;
        } | null;
      }) => b.blogs,
    )
    .filter(Boolean) as Array<{
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
  }>;

  const popular = (popularData ?? []).map(
    (row: Record<string, unknown>): PopularBookmark => ({
      id: String(row.id),
      external_id: String(row.external_id),
      source: String(row.source),
      kind: String(row.kind),
      title: String(row.title),
      url: String(row.url),
      discussion_url: (row.discussion_url as string | null) ?? null,
      description: (row.description as string | null) ?? null,
      author: (row.author as string | null) ?? null,
      thumbnail_url: (row.thumbnail_url as string | null) ?? null,
      interest: (row.interest as string | null) ?? null,
      host: (row.host as string | null) ?? null,
      on_x: Boolean(row.on_x),
      metrics: Array.isArray(row.metrics)
        ? (row.metrics as PopularBookmark["metrics"])
        : [],
      published_at: (row.published_at as string | null) ?? null,
      created_at: String(row.created_at ?? ""),
    }),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
          Bookmarks
        </h1>
        <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">
          Saved for later — Tech News, Most Popular, articles, and more.
        </p>
      </div>

      <BookmarksPanel contentItems={contentItems} blogs={blogs} popular={popular} />
    </div>
  );
}
