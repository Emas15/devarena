import { TopicChip } from "@/components/content/topic-chip";
import { FeedSkeleton } from "@/components/content/feed-skeleton";
import { HomeFeedSection } from "@/components/home/home-feed-section";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  getProfile,
  getUserInterestSlugs,
  requireUser,
} from "@/lib/auth/session";
import { getBookmarkedContentItemIds } from "@/lib/bookmarks";
import { getPersonalizedFeed } from "@/lib/feed";
import { getTechNewsItems } from "@/lib/tech-news";
import { createClient } from "@/lib/supabase/server";
import type { ContentItem } from "@/lib/types";
import { ArrowRight, Flame, Map } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AutoInterestSync } from "@/components/home/auto-interest-sync";
import { SourceLagBanner } from "@/components/home/source-lag-banner";

export const dynamic = "force-dynamic";
export const metadata = { title: "Home" };

function HomeHero({
  firstName,
  interests,
}: {
  firstName: string;
  interests: string[];
  // stats?: { xp: number; current_streak: number; articles_read: number; topics_completed: number } | null;
}) {
  return (
    <section className="animate-arena-in overflow-hidden rounded-[1.25rem] ink-panel">
      <div className="relative px-4 py-6 sm:px-8 sm:py-10">
        <div className="pointer-events-none absolute -right-10 top-0 h-40 w-40 rounded-full bg-[color:var(--accent)]/30 blur-2xl animate-signal-pulse" />
        <div className="relative flex flex-col gap-5 sm:gap-6 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.28em] text-[color:var(--accent)]">
              Live lane
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold uppercase leading-[0.95] tracking-[-0.04em] text-[color:var(--panel-ink-fg)] sm:mt-3 sm:text-5xl md:text-6xl">
              Hey {firstName}
            </h1>
            <p className="mt-3 max-w-xl text-sm text-[color:var(--panel-ink-fg)]/65 sm:mt-4 sm:text-base">
              Tuned to{" "}
              <span className="text-[color:var(--accent)]">
                {interests
                  .slice(0, 3)
                  .map((s) => s.replace(/-/g, " "))
                  .join(" · ") || "your interests"}
              </span>
              {interests.length > 3 ? ` +${interests.length - 3}` : ""}.
            </p>
          </div>
          <div className="shrink-0 self-start md:self-auto">
            <RefreshFeedButton />
          </div>
        </div>

        {/* Progress / XP stats strip — restore with `stats` prop when re-enabling gamification */}
      </div>
    </section>
  );
}

async function HomeFeedBody({
  userId,
  interests,
  forceThin,
}: {
  userId: string;
  interests: string[];
  forceThin: boolean;
}) {
  const supabase = await createClient();

  const [rankedArticles, reddit, videos, techNews, roadmaps, sources, bookmarkedIds] =
    await Promise.all([
      getPersonalizedFeed({
        userId,
        interests,
        contentType: "article",
        limit: 6,
        sort: "relevant",
        lite: true,
      }).catch(() => [] as ContentItem[]),
      getPersonalizedFeed({
        userId,
        interests,
        contentType: "reddit",
        limit: 4,
        sort: "relevant",
        lite: true,
      }).catch(() => [] as ContentItem[]),
      getPersonalizedFeed({
        userId,
        interests,
        contentType: "youtube",
        limit: 3,
        sort: "relevant",
        lite: true,
      }).catch(() => [] as ContentItem[]),
      getTechNewsItems().catch(() => [] as ContentItem[]),
      supabase
        .from("roadmaps")
        .select("id, slug, title, summary, category, role_name")
        .eq("is_published", true)
        .limit(4),
      supabase
        .from("content_sources")
        .select("key, last_sync_status")
        .eq("last_sync_status", "error"),
      getBookmarkedContentItemIds(userId),
    ]);

  const failedSources = sources.data ?? [];
  const thinFeed =
    forceThin ||
    rankedArticles.length < 3 ||
    reddit.length < 2 ||
    videos.length < 2;

  return (
    <>
      <AutoInterestSync thinFeed={thinFeed} />

      <SourceLagBanner
        sources={(failedSources as Array<{ key: string }>).map((s) => s.key)}
      />

      <section className="space-y-1">
        <div className="mb-2 flex items-end justify-between gap-3 border-b-2 border-[color:var(--ink)] pb-3">
          <h2 className="font-display text-lg font-bold uppercase tracking-tight sm:text-2xl">
            Tech News
          </h2>
          <Link
            href="/tech-news"
            className="text-xs font-bold uppercase tracking-wide text-[color:var(--accent-2)] dark:text-[color:var(--accent)]"
          >
            View all
          </Link>
        </div>
        <p className="mb-2 text-sm text-[color:var(--muted-foreground)]">
          Deals, launches, and industry headlines — not tutorials.
        </p>
        <div className="overflow-hidden rounded-[var(--radius-panel)] border border-[color:var(--border)] bg-[color:var(--card)]">
          <HomeFeedSection
            items={techNews}
            bookmarkedIds={bookmarkedIds}
            emptyIcon="book"
            emptyTitle="No tech news yet"
            emptyDescription="Hit Refresh to pull the latest industry headlines."
          />
        </div>
      </section>

      <section className="space-y-1">
        <div className="mb-2 flex items-end justify-between gap-3 border-b-2 border-[color:var(--ink)] pb-3">
          <h2 className="font-display text-lg font-bold uppercase tracking-tight sm:text-2xl">
            Articles
          </h2>
          <Link
            href="/articles"
            className="text-xs font-bold uppercase tracking-wide text-[color:var(--accent-2)] dark:text-[color:var(--accent)]"
          >
            View all
          </Link>
        </div>
        <div className="overflow-hidden rounded-[var(--radius-panel)] border border-[color:var(--border)] bg-[color:var(--card)]">
          <HomeFeedSection
            items={rankedArticles}
            bookmarkedIds={bookmarkedIds}
            emptyIcon="book"
            emptyTitle="No articles yet"
            emptyDescription="Hit Refresh feed to pull DEV, Medium, HN, and more."
          />
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
        <section className="space-y-1">
          <div className="mb-2 flex items-end justify-between gap-3 border-b-2 border-[color:var(--ink)] pb-3">
            <h2 className="font-display text-lg font-bold uppercase tracking-tight sm:text-xl">
              Reddit
            </h2>
            <Link
              href="/reddit"
              className="text-xs font-bold uppercase tracking-wide text-[color:var(--accent-2)] dark:text-[color:var(--accent)]"
            >
              All
            </Link>
          </div>
          <div className="overflow-hidden rounded-[var(--radius-panel)] border border-[color:var(--border)] bg-[color:var(--card)]">
            <HomeFeedSection
              items={reddit}
              bookmarkedIds={bookmarkedIds}
              emptyIcon="inbox"
              emptyTitle="No Reddit posts yet"
              emptyDescription="Refresh feed after Reddit sync."
            />
          </div>
        </section>

        <section className="space-y-1">
          <div className="mb-2 flex items-end justify-between gap-3 border-b-2 border-[color:var(--ink)] pb-3">
            <h2 className="font-display text-lg font-bold uppercase tracking-tight sm:text-xl">
              Videos
            </h2>
            <Link
              href="/youtube"
              className="text-xs font-bold uppercase tracking-wide text-[color:var(--accent-2)] dark:text-[color:var(--accent)]"
            >
              All
            </Link>
          </div>
          <div className="overflow-hidden rounded-[var(--radius-panel)] border border-[color:var(--border)] bg-[color:var(--card)]">
            <HomeFeedSection
              items={videos}
              bookmarkedIds={bookmarkedIds}
              emptyIcon="video"
              emptyTitle="No videos yet"
              emptyDescription="Refresh feed to pull YouTube."
            />
          </div>
        </section>
      </div>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3 border-b-2 border-[color:var(--ink)] pb-3">
          <h2 className="font-display text-lg font-bold uppercase tracking-tight sm:text-2xl">
            Roadmaps
          </h2>
          <Link
            href="/roadmaps"
            className="text-xs font-bold uppercase tracking-wide text-[color:var(--accent-2)] dark:text-[color:var(--accent)]"
          >
            Browse
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {(roadmaps.data ?? []).map(
            (roadmap: {
              id: string;
              slug: string;
              title: string;
              summary: string | null;
            }) => (
              <Link
                key={roadmap.id}
                href={`/roadmaps/${encodeURIComponent(String(roadmap.slug))}`}
                prefetch
                className="group block border-2 border-[color:var(--border)] bg-[color:var(--card)] p-4 transition-all hover:-translate-y-0.5 hover:border-[color:var(--ink)] hover:shadow-lift sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md signal-gradient-bg">
                    <Map className="h-4 w-4 text-[color:var(--accent-foreground)]" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold uppercase tracking-tight">
                      {roadmap.title}
                    </h3>
                    <p className="mt-1 text-sm text-[color:var(--muted-foreground)] line-clamp-2">
                      {roadmap.summary}
                    </p>
                  </div>
                </div>
              </Link>
            ),
          )}
          {!roadmaps.data?.length ? (
            <EmptyState
              icon={Map}
              title="Roadmaps not seeded"
              description="Run POST /api/admin/seed-roadmaps with your service role configured."
              className="sm:col-span-2"
            />
          ) : null}
        </div>
      </section>
    </>
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ fresh?: string }>;
}) {
  const params = await searchParams;
  const { user } = await requireUser();

  // Fast shell first — feeds stream in so Home navigation feels instant.
  // Progress / XP stats fetch — skipped while gamification UI is hidden.
  const [profile, interests] = await Promise.all([
    getProfile(user.id),
    getUserInterestSlugs(user.id),
  ]);

  const firstName = profile?.full_name?.split(" ")[0] || "there";

  return (
    <div className="space-y-8 sm:space-y-14">
      <HomeHero firstName={firstName} interests={interests} />

      <section>
        <div className="mb-3 flex items-end justify-between gap-3 border-b-2 border-[color:var(--ink)] pb-3 sm:mb-4">
          <h2 className="font-display text-lg font-bold uppercase tracking-tight sm:text-2xl">
            Your topics
          </h2>
          <Link
            href="/settings?edit=onboarding"
            className="text-xs font-bold uppercase tracking-wide text-[color:var(--accent-2)] dark:text-[color:var(--accent)]"
          >
            Edit
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {interests.map((slug) => (
            <TopicChip
              key={slug}
              label={slug.replace(/-/g, " ")}
              href={`/articles?topic=${slug}`}
            />
          ))}
        </div>
        {interests.length ? (
          <Link
            href="/popular"
            className="group mt-4 flex items-center gap-3 rounded-[var(--radius-panel)] border-2 border-[color:var(--border)] bg-[color:var(--card)] p-3 transition-colors hover:border-[color:var(--ink)] focus-ring sm:p-4"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md signal-gradient-bg text-[color:var(--accent-foreground)]">
              <Flame className="h-5 w-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-sm font-bold uppercase tracking-tight sm:text-base">
                Most popular in your topics
              </span>
              <span className="block text-xs text-[color:var(--muted-foreground)] sm:text-sm">
                All-time classics, what&apos;s trending this week, and what&apos;s rising —
                articles, videos, repos and courses.
              </span>
            </span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[color:var(--muted-foreground)] transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        ) : null}
      </section>

      <Suspense fallback={<FeedSkeleton rows={5} />}>
        <div className="space-y-8 sm:space-y-14">
          <HomeFeedBody
            userId={user.id}
            interests={interests}
            forceThin={params.fresh === "1"}
          />
        </div>
      </Suspense>
    </div>
  );
}
