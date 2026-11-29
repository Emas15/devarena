import { FeedExplorer } from "@/components/content/feed-explorer";
import { AutoInterestSync } from "@/components/home/auto-interest-sync";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { getPersonalizedFeed } from "@/lib/feed";
import Link from "next/link";

export const metadata = { title: "YouTube" };

export default async function YouTubePage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  const { user } = await requireUser();
  const interests = await getUserInterestSlugs(user.id);

  const items = await getPersonalizedFeed({
    userId: user.id,
    contentType: "youtube",
    topic: topic || undefined,
    sort: "relevant",
    limit: 48,
  });

  const thinFeed = items.length < 4;

  return (
    <div className="space-y-6">
      <AutoInterestSync thinFeed={thinFeed} prioritize={["youtube"]} />

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight sm:text-4xl">
            YouTube
          </h1>
          <p className="mt-2 text-[color:var(--muted-foreground)]">
            Educational videos matched to your interests. Clicking opens YouTube.
          </p>
        </div>
        <RefreshFeedButton sources={["youtube"]} />
      </div>

      <FeedExplorer
        items={items}
        topics={interests}
        initialTopic={topic ?? null}
        emptyIcon="video"
        emptyTitle="No videos matched"
        emptyDescription="No videos for your interests yet — tap Refresh feed, or update interests in Settings."
        emptyAction={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <RefreshFeedButton sources={["youtube"]} />
            <Link
              href="/settings?edit=interests"
              className="text-sm text-[color:var(--accent)] underline-offset-4 hover:underline"
            >
              Edit interests
            </Link>
          </div>
        }
      />
    </div>
  );
}
