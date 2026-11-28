import { FeedExplorer } from "@/components/content/feed-explorer";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { getPersonalizedFeed } from "@/lib/feed";
import { Video } from "lucide-react";

export const metadata = { title: "YouTube" };

export default async function YouTubePage() {
  const { user } = await requireUser();
  const interests = await getUserInterestSlugs(user.id);

  // One slim fetch — topic/search filter client-side (chip clicks stay instant).
  const items = await getPersonalizedFeed({
    userId: user.id,
    contentType: "youtube",
    sort: "latest",
    limit: 48,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">YouTube</h1>
          <p className="mt-2 text-[color:var(--muted-foreground)]">
            Educational videos matched to your interests. Clicking opens YouTube.
          </p>
        </div>
        <RefreshFeedButton sources={["youtube"]} />
      </div>

      <FeedExplorer
        items={items}
        topics={interests}
        searchPlaceholder="Search YouTube videos on DevArena…"
        emptyIcon={Video}
        emptyTitle="No videos matched"
        emptyDescription="Try another keyword, or refresh the YouTube feed."
      />
    </div>
  );
}
