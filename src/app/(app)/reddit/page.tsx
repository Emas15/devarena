import { FeedExplorer } from "@/components/content/feed-explorer";
import { FeedSkeleton } from "@/components/content/feed-skeleton";
import { AutoInterestSync } from "@/components/home/auto-interest-sync";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { INTEREST_SUBREDDITS } from "@/lib/constants";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { getPersonalizedFeed } from "@/lib/feed";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = { title: "Reddit" };

function RedditHeader({ following }: { following: string[] }) {
  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight sm:text-4xl">
            Reddit
          </h1>
          <p className="mt-2 text-[color:var(--muted-foreground)]">
            Communities matched to your interests. Search filters this page only.
          </p>
        </div>
        <RefreshFeedButton sources={["reddit", "hackernews"]} />
      </div>
      {following.length ? (
        <p className="text-xs text-[color:var(--muted-foreground)]">
          Following: {following.join(", ")}
        </p>
      ) : null}
    </>
  );
}

async function RedditFeed({
  userId,
  interests,
  communities,
  topic,
}: {
  userId: string;
  interests: string[];
  communities: string[];
  topic?: string;
}) {
  const items = await getPersonalizedFeed({
    userId,
    interests,
    contentType: "reddit",
    sort: "relevant",
    limit: 40,
  });

  const thinFeed = items.length < 4;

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

  const [interests, followedRes] = await Promise.all([
    getUserInterestSlugs(user.id),
    createClient().then((supabase) =>
      supabase
        .from("followed_communities")
        .select("community_name")
        .eq("user_id", user.id),
    ),
  ]);

  const communities = [
    ...new Set(interests.flatMap((slug) => INTEREST_SUBREDDITS[slug] ?? []).slice(0, 12)),
  ];
  const following = (followedRes.data ?? []).map(
    (f: { community_name: string }) => f.community_name,
  );

  return (
    <div className="space-y-6">
      <RedditHeader following={following} />
      <Suspense fallback={<FeedSkeleton rows={6} />}>
        <RedditFeed
          userId={user.id}
          interests={interests}
          communities={communities}
          topic={topic}
        />
      </Suspense>
    </div>
  );
}
