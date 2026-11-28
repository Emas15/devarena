import { FeedExplorer } from "@/components/content/feed-explorer";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { getPersonalizedFeed } from "@/lib/feed";
import { createClient } from "@/lib/supabase/server";
import { BookOpen } from "lucide-react";

export const metadata = { title: "Blogs & Articles" };

export default async function ArticlesPage() {
  const { user } = await requireUser();
  const interests = await getUserInterestSlugs(user.id);

  const [items, bookmarksRes] = await Promise.all([
    getPersonalizedFeed({
      userId: user.id,
      contentType: ["article", "newsletter", "blog"],
      sort: "latest",
      limit: 48,
    }),
    createClient().then((supabase) =>
      supabase.from("bookmarks").select("content_item_id").eq("user_id", user.id)
    ),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Blogs & Articles</h1>
          <p className="mt-2 text-[color:var(--muted-foreground)]">
            DEV, Hashnode, HN, Medium, Substack, and DevArena writers — search this page only.
          </p>
        </div>
        <RefreshFeedButton sources={["hackernews", "medium", "devto", "hashnode"]} />
      </div>

      <FeedExplorer
        items={items}
        topics={interests}
        searchPlaceholder="Search articles on DevArena…"
        emptyIcon={BookOpen}
        emptyTitle="No articles matched"
        emptyDescription="Try another keyword, or refresh the feed."
        bookmarkedIds={
          (bookmarksRes.data ?? [])
            .map((b) => b.content_item_id)
            .filter(Boolean) as string[]
        }
      />
    </div>
  );
}
