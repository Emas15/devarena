import { FeedExplorer } from "@/components/content/feed-explorer";
import { FeedSkeleton } from "@/components/content/feed-skeleton";
import { AutoInterestSync } from "@/components/home/auto-interest-sync";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { getPersonalizedFeed } from "@/lib/feed";
import { createClient } from "@/lib/supabase/server";
import type { ContentLane } from "@/lib/types";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = { title: "Blogs & Articles" };

function parseLane(raw?: string): ContentLane {
  return raw === "advice" ? "advice" : "skills";
}

function ArticlesHeader({ lane }: { lane: ContentLane }) {
  return (
    <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight sm:text-4xl">
          Articles
        </h1>
        <p className="mt-2 text-sm text-[color:var(--muted-foreground)] sm:text-base">
          {lane === "advice"
            ? "Career guidance, getting started, and motivation for your path."
            : "DEV, Hashnode, HN, Medium, Substack, and DevArena writers — search this page only."}
        </p>
      </div>
      <RefreshFeedButton
        lane={lane}
        sources={
          lane === "advice"
            ? ["devto", "medium"]
            : ["hackernews", "medium", "devto", "hashnode"]
        }
      />
    </div>
  );
}

async function ArticlesFeed({
  userId,
  topic,
  lane,
}: {
  userId: string;
  topic?: string;
  lane: ContentLane;
}) {
  const interests = await getUserInterestSlugs(userId);
  const [items, bookmarksRes] = await Promise.all([
    getPersonalizedFeed({
      userId,
      interests,
      contentType: ["article", "newsletter", "blog"],
      sort: "relevant",
      limit: lane === "advice" ? 40 : 24,
      lite: true,
      lane,
    }),
    createClient().then((supabase) =>
      supabase.from("bookmarks").select("content_item_id").eq("user_id", userId),
    ),
  ]);

  const thinFeed = items.length < 8;
  // Advice articles only come from blog adapters — don't wait on Reddit/YouTube.
  const refreshSources =
    lane === "advice"
      ? (["devto", "medium"] as const)
      : (["hackernews", "medium", "devto", "hashnode"] as const);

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
        initialTopic={topic ?? null}
        initialLane={lane}
        syncSources={[...refreshSources]}
        emptyIcon="book"
        emptyTitle={lane === "advice" ? "No advice matched" : "No articles matched"}
        emptyDescription={
          lane === "advice"
            ? "Refreshing career picks for your interests…"
            : "Try Refresh feed, or update interests in Settings."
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
        bookmarkedIds={
          (bookmarksRes.data ?? [])
            .map((b: { content_item_id: string | null }) => b.content_item_id)
            .filter(Boolean) as string[]
        }
      />
    </>
  );
}

export default async function ArticlesPage({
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
      <ArticlesHeader lane={lane} />
      <Suspense fallback={<FeedSkeleton rows={6} />}>
        <ArticlesFeed userId={user.id} topic={topic} lane={lane} />
      </Suspense>
    </div>
  );
}
