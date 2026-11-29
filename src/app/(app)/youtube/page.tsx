import { FeedExplorer } from "@/components/content/feed-explorer";
import { FeedSkeleton } from "@/components/content/feed-skeleton";
import { AutoInterestSync } from "@/components/home/auto-interest-sync";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { getPersonalizedFeed } from "@/lib/feed";
import type { ContentLane } from "@/lib/types";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = { title: "YouTube" };

function parseLane(raw?: string): ContentLane {
  return raw === "advice" ? "advice" : "skills";
}

function YouTubeHeader({ lane }: { lane: ContentLane }) {
  return (
    <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight sm:text-4xl">
          YouTube
        </h1>
        <p className="mt-2 text-sm text-[color:var(--muted-foreground)] sm:text-base">
          {lane === "advice"
            ? "Career paths, motivation, and getting-started videos for your role."
            : "Educational videos matched to your interests. Clicking opens YouTube."}
        </p>
      </div>
      <RefreshFeedButton lane={lane} sources={["youtube"]} />
    </div>
  );
}

async function YouTubeFeed({
  userId,
  topic,
  lane,
}: {
  userId: string;
  topic?: string;
  lane: ContentLane;
}) {
  const interests = await getUserInterestSlugs(userId);
  const items = await getPersonalizedFeed({
    userId,
    interests,
    contentType: "youtube",
    sort: "relevant",
    limit: lane === "advice" ? 40 : 24,
    lite: true,
    lane,
  });

  const thinFeed = items.length < (lane === "advice" ? 8 : 3);

  return (
    <>
      <AutoInterestSync
        thinFeed={thinFeed}
        lane={lane}
        prioritize={["youtube"]}
      />
      <FeedExplorer
        items={items}
        topics={interests}
        initialTopic={topic ?? null}
        initialLane={lane}
        syncSources={["youtube"]}
        emptyIcon="video"
        emptyTitle={lane === "advice" ? "No advice videos yet" : "No videos matched"}
        emptyDescription={
          lane === "advice"
            ? "Refreshing career picks for your interests…"
            : "Try Refresh feed, or update interests in Settings."
        }
        emptyAction={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <RefreshFeedButton lane={lane} sources={["youtube"]} />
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
  searchParams: Promise<{ topic?: string; lane?: string }>;
}) {
  const params = await searchParams;
  const topic = params.topic;
  const lane = parseLane(params.lane);
  const { user } = await requireUser();

  return (
    <div className="space-y-6">
      <YouTubeHeader lane={lane} />
      <Suspense fallback={<FeedSkeleton rows={6} />}>
        <YouTubeFeed userId={user.id} topic={topic} lane={lane} />
      </Suspense>
    </div>
  );
}
