import { FeedExplorer } from "@/components/content/feed-explorer";
import { AutoInterestSync } from "@/components/home/auto-interest-sync";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { getPersonalizedFeed } from "@/lib/feed";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export const metadata = { title: "Blogs & Articles" };

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  const { user } = await requireUser();
  const interests = await getUserInterestSlugs(user.id);

  const [items, bookmarksRes] = await Promise.all([
    getPersonalizedFeed({
      userId: user.id,
      contentType: ["article", "newsletter", "blog"],
      topic: topic || undefined,
      sort: "relevant",
      limit: 48,
    }),
    createClient().then((supabase) =>
      supabase.from("bookmarks").select("content_item_id").eq("user_id", user.id),
    ),
  ]);

  const thinFeed = items.length < 6;

  return (
    <div className="space-y-6">
      <AutoInterestSync
        thinFeed={thinFeed}
        prioritize={["devto", "hackernews", "medium", "hashnode"]}
      />

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight sm:text-4xl">
            Articles
          </h1>
          <p className="mt-2 text-[color:var(--muted-foreground)]">
            DEV, Hashnode, HN, Medium, Substack, and DevArena writers — search this page only.
          </p>
        </div>
        <RefreshFeedButton sources={["hackernews", "medium", "devto", "hashnode"]} />
      </div>

      <FeedExplorer
        items={items}
        topics={interests}
        initialTopic={topic ?? null}
        emptyIcon="book"
        emptyTitle="No articles matched"
        emptyDescription="Try Refresh feed, or update interests in Settings."
        emptyAction={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <RefreshFeedButton sources={["hackernews", "medium", "devto", "hashnode"]} />
            <Link
              href="/settings?edit=interests"
              className="text-sm text-[color:var(--accent)] underline-offset-4 hover:underline"
            >
              Edit interests
            </Link>
          </div>
        }
        bookmarkedIds={
          (bookmarksRes.data ?? [])
            .map((b: { content_item_id: string | null }) => b.content_item_id)
            .filter(Boolean) as string[]
        }
      />
    </div>
  );
}
