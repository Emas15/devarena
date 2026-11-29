import { FeedExplorer } from "@/components/content/feed-explorer";
import { FeedSkeleton } from "@/components/content/feed-skeleton";
import { AutoInterestSync } from "@/components/home/auto-interest-sync";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { getPersonalizedFeed } from "@/lib/feed";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = { title: "YouTube" };

function YouTubeHeader() {
  return (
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
  );
}

async function YouTubeFeed({
  userId,
  interests,
  topic,
}: {
  userId: string;
  interests: string[];
  topic?: string;
}) {
  const items = await getPersonalizedFeed({
    userId,
    interests,
    contentType: "youtube",
    sort: "relevant",
    limit: 40,
  });

  const thinFeed = items.length < 4;

  return (
    <>
      <AutoInterestSync thinFeed={thinFeed} prioritize={["youtube"]} />
      <FeedExplorer
        items={items}
        topics={interests}
        initialTopic={topic ?? null}
        emptyIcon="video"
        emptyTitle="No videos matched"
        emptyDescription="Try Refresh feed, or update interests in Settings."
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
    </>
  );
}

export default async function YouTubePage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  const { user } = await requireUser();
  const interests = await getUserInterestSlugs(user.id);

  return (
    <div className="space-y-6">
      <YouTubeHeader />
      <Suspense fallback={<FeedSkeleton rows={6} />}>
        <YouTubeFeed userId={user.id} interests={interests} topic={topic} />
      </Suspense>
    </div>
  );
}
