import { FeedSkeleton } from "@/components/content/feed-skeleton";
import { TechNewsClientFilters } from "@/components/content/tech-news-filters";
import { AutoInterestSync } from "@/components/home/auto-interest-sync";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireUser } from "@/lib/auth/session";
import { getBookmarkedContentItemIds } from "@/lib/bookmarks";
import { getTechNewsItems, techNewsOutletTopics } from "@/lib/tech-news";
import { Newspaper } from "lucide-react";
import { Suspense } from "react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tech News" };

async function TechNewsFeed({ userId }: { userId: string }) {
  const [items, bookmarkedIds] = await Promise.all([
    getTechNewsItems({ limit: 100 }),
    getBookmarkedContentItemIds(userId),
  ]);

  const thinFeed = items.length < 8;
  const outlets = techNewsOutletTopics(items);

  return (
    <>
      <AutoInterestSync
        thinFeed={thinFeed}
        prioritize={["tech_news", "hackernews"]}
      />
      {items.length ? (
        <TechNewsClientFilters
          items={items}
          outlets={outlets}
          bookmarkedIds={bookmarkedIds}
        />
      ) : (
        <EmptyState
          icon={Newspaper}
          title="No tech news yet"
          description="Hit Refresh to pull the latest industry headlines."
          action={<RefreshFeedButton sources={["tech_news", "hackernews"]} />}
        />
      )}
    </>
  );
}

export default async function TechNewsPage() {
  const { user } = await requireUser();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
            Tech News
          </h1>
          <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">
            Deals, launches, and industry headlines from across the web — not
            tutorials.
          </p>
        </div>
        <RefreshFeedButton sources={["tech_news", "hackernews"]} />
      </div>
      <Suspense fallback={<FeedSkeleton rows={8} />}>
        <TechNewsFeed userId={user.id} />
      </Suspense>
    </div>
  );
}
