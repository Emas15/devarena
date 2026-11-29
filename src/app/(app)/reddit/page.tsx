import { FeedExplorer } from "@/components/content/feed-explorer";
import { FeedSkeleton } from "@/components/content/feed-skeleton";
import { AutoInterestSync } from "@/components/home/auto-interest-sync";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { INTEREST_SUBREDDITS } from "@/lib/constants";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { getPersonalizedFeed } from "@/lib/feed";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = { title: "Reddit" };

function RedditHeader() {
  return (
    <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight sm:text-4xl">
          Reddit
        </h1>
        <p className="mt-2 text-sm text-[color:var(--muted-foreground)] sm:text-base">
          Communities matched to your interests. Search filters this page only.
        </p>
      </div>
      <RefreshFeedButton sources={["reddit", "hackernews"]} />
    </div>
  );
}

async function RedditFeed({
  userId,
  topic,
}: {
  userId: string;
  topic?: string;
}) {
  const interests = await getUserInterestSlugs(userId);
  const communities = [
    ...new Set(interests.flatMap((slug) => INTEREST_SUBREDDITS[slug] ?? []).slice(0, 12)),
  ];

  const items = await getPersonalizedFeed({
    userId,
    interests,
    contentType: "reddit",
    sort: "relevant",
    limit: 24,
    lite: true,
  });

  const thinFeed = items.length < 3;

  return (
    <>
      <AutoInterestSync thinFeed={thinFeed} prioritize={["reddit", "hackernews"]} />
      <FeedExplorer
        items={items}
        topics={interests}
        communityTopics={communities}
        initialTopic={topic ?? null}
        emptyIcon="message"
        emptyTitle="No discussions matched"
        emptyDescription="No posts for your interests yet — tap Refresh feed, or update interests in Settings."
        emptyAction={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <RefreshFeedButton sources={["reddit", "hackernews"]} />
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

export default async function RedditPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  const { user } = await requireUser();

  return (
    <div className="space-y-6">
      <RedditHeader />
      <Suspense fallback={<FeedSkeleton rows={6} />}>
        <RedditFeed userId={user.id} topic={topic} />
      </Suspense>
    </div>
  );
}
