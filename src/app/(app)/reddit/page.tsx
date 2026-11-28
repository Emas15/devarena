import { FeedExplorer } from "@/components/content/feed-explorer";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { INTEREST_SUBREDDITS } from "@/lib/constants";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { getPersonalizedFeed } from "@/lib/feed";
import { createClient } from "@/lib/supabase/server";
import { MessageSquare } from "lucide-react";

export const metadata = { title: "Reddit" };

export default async function RedditPage() {
  const { user } = await requireUser();
  const interests = await getUserInterestSlugs(user.id);

  const items = await getPersonalizedFeed({
    userId: user.id,
    contentType: "reddit",
    sort: "latest",
    limit: 48,
  });

  const recommended = [
    ...new Set(interests.flatMap((slug) => INTEREST_SUBREDDITS[slug] ?? []).slice(0, 12)),
  ];

  const supabase = await createClient();
  const { data: followed } = await supabase
    .from("followed_communities")
    .select("community_name")
    .eq("user_id", user.id);

  // Treat subreddit names as quick filters via tags in FeedExplorer topics list.
  const topics = [
    ...interests.slice(0, 6),
    ...recommended.map((sub) => sub),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Reddit discussions</h1>
          <p className="mt-2 text-[color:var(--muted-foreground)]">
            Communities matched to your interests. Search filters this page only.
          </p>
        </div>
        <RefreshFeedButton sources={["reddit", "hackernews"]} />
      </div>

      {(followed ?? []).length ? (
        <p className="text-xs text-[color:var(--muted-foreground)]">
          Following: {(followed ?? []).map((f) => f.community_name).join(", ")}
        </p>
      ) : null}

      <FeedExplorer
        items={items}
        topics={topics}
        searchPlaceholder="Search Reddit posts on DevArena…"
        emptyIcon={MessageSquare}
        emptyTitle="No discussions matched"
        emptyDescription="Try another keyword, or wait for the next Reddit seed/sync."
      />
    </div>
  );
}
