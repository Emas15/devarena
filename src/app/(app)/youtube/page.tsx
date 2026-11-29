import { FeedExplorer } from "@/components/content/feed-explorer";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { getPersonalizedFeed } from "@/lib/feed";
export const metadata = { title: "YouTube" };

export default async function YouTubePage() {
  const { user } = await requireUser();
  const interests = await getUserInterestSlugs(user.id);

  const items = await getPersonalizedFeed({
    userId: user.id,
    contentType: "youtube",
    sort: "relevant",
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
        emptyIcon="video"
        emptyTitle="No videos matched"
        emptyDescription="No videos for your interests yet — tap Refresh feed, or update interests in Settings."
      />
    </div>
  );
}
