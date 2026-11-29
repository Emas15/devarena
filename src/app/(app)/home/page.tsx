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
        interests,
        contentType: "article",
        limit: 8,
        sort: "relevant",
      }).catch(() => [] as Awaited<ReturnType<typeof getPersonalizedFeed>>),
      getPersonalizedFeed({
        userId: user.id,
        interests,
        contentType: "reddit",
        limit: 5,
        sort: "relevant",
      }).catch(() => [] as Awaited<ReturnType<typeof getPersonalizedFeed>>),
      getPersonalizedFeed({
        userId: user.id,
        interests,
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
    .map((b: { content_item_id: string | null }) => b.content_item_id)
    .filter(Boolean) as string[];

  const firstName = profile?.full_name?.split(" ")[0] || "there";
  const failedSources = sources.data ?? [];

  const thinFeed =
    params.fresh === "1" ||
    rankedArticles.length < 3 ||
    reddit.length < 2 ||
    videos.length < 2;

  return (
    <div className="space-y-10 sm:space-y-14">
      <AutoInterestSync thinFeed={thinFeed} />

      {/* Ink hero band — unmistakably different from old SaaS header */}
      <section className="animate-arena-in overflow-hidden rounded-[1.25rem] ink-panel">
        <div className="relative px-5 py-8 sm:px-8 sm:py-10">
          <div className="pointer-events-none absolute -right-10 top-0 h-40 w-40 rounded-full bg-[color:var(--accent)]/30 blur-2xl animate-signal-pulse" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.28em] text-[color:var(--accent)]">
                Personalized tech-learning dashboard
              </p>
              <h1 className="mt-3 font-display text-4xl font-bold uppercase leading-[0.95] tracking-[-0.04em] text-[color:var(--panel-ink-fg)] sm:text-5xl md:text-6xl">
                Hey {firstName}
              </h1>
              <p className="mt-4 max-w-xl text-sm text-[color:var(--panel-ink-fg)]/65 sm:text-base">
                Feeds and roadmaps tuned to{" "}
                <span className="text-[color:var(--accent)]">
                  {interests.slice(0, 3).map((s) => s.replace(/-/g, " ")).join(" · ") ||
                    "your interests"}
                </span>
                {interests.length > 3 ? ` +${interests.length - 3}` : ""}.
              </p>
            </div>
            <RefreshFeedButton />
          </div>

          {profile?.show_gamification !== false && stats.data ? (
            <div className="relative mt-8 flex flex-wrap gap-x-8 gap-y-4 border-t border-white/10 pt-6">
              {(
                [
                  { label: "XP", value: stats.data.xp },
                  { label: "Streak", value: `${stats.data.current_streak}d` },
                  { label: "Read", value: stats.data.articles_read },
                  { label: "Topics", value: stats.data.topics_completed },
                ] as const
              ).map((stat) => (
                <div key={stat.label}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--accent)]">
                    {stat.label}
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-[color:var(--panel-ink-fg)] sm:text-3xl">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3 border-b-2 border-[color:var(--ink)] pb-3">
          <h2 className="font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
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
      </section>

      {failedSources.length ? (
        <div className="border-2 border-[color:var(--warning)]/50 bg-[color:var(--ember)]/10 px-4 py-3 text-sm font-medium">
          Sources lagging:{" "}
          {(failedSources as Array<{ key: string }>).map((s) => s.key).join(", ")}. Showing
          latest available.
        </div>
      ) : null}

      <section className="space-y-1">
        <div className="mb-2 flex items-end justify-between gap-3 border-b-2 border-[color:var(--ink)] pb-3">
          <h2 className="font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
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

      <div className="grid gap-10 lg:grid-cols-2">
        <section className="space-y-1">
          <div className="mb-2 flex items-end justify-between gap-3 border-b-2 border-[color:var(--ink)] pb-3">
            <h2 className="font-display text-xl font-bold uppercase tracking-tight">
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
            <h2 className="font-display text-xl font-bold uppercase tracking-tight">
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
          <h2 className="font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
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
          {(roadmaps.data ?? []).map((roadmap: {
            id: string;
            slug: string;
            title: string;
            summary: string | null;
          }) => (
            <a
              key={roadmap.id}
              href={`/roadmaps/${encodeURIComponent(String(roadmap.slug))}`}
              className="group block border-2 border-[color:var(--border)] bg-[color:var(--card)] p-5 transition-all hover:-translate-y-0.5 hover:border-[color:var(--ink)] hover:shadow-lift"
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
