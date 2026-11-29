import { FeedExplorer } from "@/components/content/feed-explorer";
import { FeedSkeleton } from "@/components/content/feed-skeleton";
import { AutoInterestSync } from "@/components/home/auto-interest-sync";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { INTEREST_SUBREDDITS } from "@/lib/constants";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { getPersonalizedFeed } from "@/lib/feed";
import type { ContentLane } from "@/lib/types";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = { title: "Reddit" };

function parseLane(raw?: string): ContentLane {
  return raw === "advice" ? "advice" : "skills";
}

function RedditHeader({ lane }: { lane: ContentLane }) {
  return (
    <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight sm:text-4xl">
          Reddit
        </h1>
        <p className="mt-2 text-sm text-[color:var(--muted-foreground)] sm:text-base">
          {lane === "advice"
            ? "Career questions, guidance, and getting-started threads."
            : "Communities matched to your interests. Search filters this page only."}
        </p>
      </div>
      <RefreshFeedButton
        lane={lane}
        sources={lane === "advice" ? ["reddit"] : ["reddit", "hackernews"]}
      />
    </div>
  );
}

async function RedditFeed({
  userId,
  topic,
  lane,
}: {
  userId: string;
  topic?: string;
  lane: ContentLane;
}) {
  const interests = await getUserInterestSlugs(userId);
  const communities = [
    ...new Set(
      interests.flatMap((slug) => INTEREST_SUBREDDITS[slug] ?? []).slice(0, 12),
    ),
  ];

  const items = await getPersonalizedFeed({
    userId,
    interests,
    contentType: "reddit",
    sort: "relevant",
    limit: lane === "advice" ? 40 : 24,
    lite: true,
    lane,
  });

  const thinFeed = items.length < (lane === "advice" ? 8 : 3);
  const refreshSources =
    lane === "advice" ? (["reddit"] as const) : (["reddit", "hackernews"] as const);

  return (
    <>
      <AutoInterestSync
        thinFeed={thinFeed}
        lane={lane}
        prioritize={[...refreshSources]}
      />
      <FeedExplorer
        items={items}
        topics={interests}
        communityTopics={lane === "skills" ? communities : undefined}
        initialTopic={topic ?? null}
        initialLane={lane}
        syncSources={[...refreshSources]}
        emptyIcon="message"
        emptyTitle={
          lane === "advice" ? "No advice threads yet" : "No discussions matched"
        }
        emptyDescription={
          lane === "advice"
            ? "Refreshing career picks for your interests…"
            : "No posts for your interests yet — tap Refresh feed, or update interests in Settings."
        }
        emptyAction={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <RefreshFeedButton lane={lane} sources={[...refreshSources]} />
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
  searchParams: Promise<{ topic?: string; lane?: string }>;
}) {
  const params = await searchParams;
  const topic = params.topic;
  const lane = parseLane(params.lane);
  const { user } = await requireUser();

  return (
    <div className="space-y-6">
      <RedditHeader lane={lane} />
      <Suspense fallback={<FeedSkeleton rows={6} />}>
        <RedditFeed userId={user.id} topic={topic} lane={lane} />
      </Suspense>
    </div>
  );
}
