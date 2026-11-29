import { TopicChip } from "@/components/content/topic-chip";
import { HomeFeedSection } from "@/components/home/home-feed-section";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  getProfile,
  getUserInterestSlugs,
  requireUser,
} from "@/lib/auth/session";
import { getPersonalizedFeed } from "@/lib/feed";
import { createClient } from "@/lib/supabase/server";
import { Map } from "lucide-react";
import Link from "next/link";
import { AutoInterestSync } from "@/components/home/auto-interest-sync";

export const metadata = { title: "Home" };

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ fresh?: string }>;
}) {
  const params = await searchParams;
  const { user } = await requireUser();
  const supabase = await createClient();
  const [profile, interests] = await Promise.all([
    getProfile(user.id),
    getUserInterestSlugs(user.id),
  ]);

  const [rankedArticles, reddit, videos, roadmaps, stats, sources, bookmarksRes] =
    await Promise.all([
      getPersonalizedFeed({
        userId: user.id,
        contentType: "article",
        limit: 8,
        sort: "relevant",
      }).catch(() => [] as Awaited<ReturnType<typeof getPersonalizedFeed>>),
      getPersonalizedFeed({
        userId: user.id,
        contentType: "reddit",
        limit: 5,
        sort: "relevant",
      }).catch(() => [] as Awaited<ReturnType<typeof getPersonalizedFeed>>),
      getPersonalizedFeed({
        userId: user.id,
        contentType: "youtube",
        limit: 4,
        sort: "relevant",
      }).catch(() => [] as Awaited<ReturnType<typeof getPersonalizedFeed>>),
      supabase
        .from("roadmaps")
        .select("id, slug, title, summary, category, role_name")
        .eq("is_published", true)
        .limit(4),
      supabase
        .from("user_stats")
        .select("xp, current_streak, articles_read, topics_completed")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("content_sources")
        .select("key, last_sync_status")
        .eq("last_sync_status", "error"),
      supabase.from("bookmarks").select("content_item_id").eq("user_id", user.id),
    ]);

  const bookmarkedIds = (bookmarksRes.data ?? [])
    .map((b) => b.content_item_id)
    .filter(Boolean) as string[];

  const firstName = profile?.full_name?.split(" ")[0] || "there";
  const failedSources = sources.data ?? [];

  const thinFeed =
    params.fresh === "1" ||
    rankedArticles.length < 3 ||
    reddit.length < 2 ||
    videos.length < 2;

  return (
    <div className="space-y-8 sm:space-y-10">
      <AutoInterestSync thinFeed={thinFeed} />

      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="animate-fade-up">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]">
            Signal Arena
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Good to see you,{" "}
            <span className="signal-gradient-text">{firstName}</span>
          </h1>
          <p className="mt-2 text-sm text-[color:var(--muted-foreground)] sm:text-base">
            Your feed is tuned to {interests.slice(0, 3).join(", ") || "your interests"}
            {interests.length > 3 ? ` and ${interests.length - 3} more` : ""}.
          </p>
        </div>
        <RefreshFeedButton />
      </section>

      {profile?.show_gamification !== false && stats.data ? (
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {(
            [
              { label: "XP", value: stats.data.xp, ember: true },
              { label: "Streak", value: `${stats.data.current_streak}d`, ember: false },
              { label: "Articles read", value: stats.data.articles_read, ember: false },
              { label: "Topics done", value: stats.data.topics_completed, ember: false },
            ] as const
          ).map((stat) => (
            <div key={stat.label} className="card-surface px-4 py-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[color:var(--muted-foreground)]">
                {stat.label}
              </p>
              <p
                className={
                  stat.ember
                    ? "mt-1 font-display text-xl font-bold text-[color:var(--ember)] sm:text-2xl"
                    : "mt-1 font-display text-xl font-bold sm:text-2xl"
                }
              >
                {stat.value}
              </p>
            </div>
          ))}
        </section>
      ) : null}

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Your topics</h2>
          <Link href="/settings?edit=onboarding" className="text-sm font-medium text-[color:var(--accent)]">
            Edit interests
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
      </section>

      {failedSources.length ? (
        <div className="rounded-xl border border-[color:var(--warning)]/40 bg-amber-500/5 px-4 py-3 text-sm">
          Some sources could not be updated:{" "}
          {failedSources.map((s) => s.key).join(", ")}. Showing the latest available content.
        </div>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Blogs & articles for you</h2>
          <Link href="/articles" className="text-sm text-[color:var(--accent)]">
            View all
          </Link>
        </div>
        <HomeFeedSection
          items={rankedArticles}
          bookmarkedIds={bookmarkedIds}
          emptyIcon="book"
          emptyTitle="No articles yet"
          emptyDescription="Hit Refresh feed to pull DEV, Medium, HN, and more."
        />
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold">Reddit discussions</h2>
            <Link href="/reddit" className="text-sm text-[color:var(--accent)]">
              View all
            </Link>
          </div>
          <HomeFeedSection
            items={reddit}
            bookmarkedIds={bookmarkedIds}
            emptyIcon="inbox"
            emptyTitle="No Reddit posts yet"
            emptyDescription="Refresh feed after Reddit sync."
          />
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold">Videos</h2>
            <Link href="/youtube" className="text-sm text-[color:var(--accent)]">
              View all
            </Link>
          </div>
          <HomeFeedSection
            items={videos}
            bookmarkedIds={bookmarkedIds}
            emptyIcon="video"
            emptyTitle="No videos yet"
            emptyDescription="Refresh feed to pull YouTube."
          />
        </section>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Career roadmaps</h2>
          <Link href="/roadmaps" className="text-sm text-[color:var(--accent)]">
            Browse all
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {(roadmaps.data ?? []).map((roadmap) => (
            <a
              key={roadmap.id}
              href={`/roadmaps/${encodeURIComponent(String(roadmap.slug))}`}
              className="card-surface block p-5 transition-colors hover:border-[color:var(--accent)]/40"
            >
              <div className="flex items-start gap-3">
                <Map className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--accent)]" />
                <div className="min-w-0">
                  <h3 className="font-semibold">{roadmap.title}</h3>
                  <p className="mt-1 text-sm text-[color:var(--muted-foreground)] line-clamp-2">
                    {roadmap.summary}
                  </p>
                </div>
              </div>
            </a>
          ))}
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
    </div>
  );
}
