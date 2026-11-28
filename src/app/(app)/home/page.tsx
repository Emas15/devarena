import { ContentCard } from "@/components/content/content-card";
import { TopicChip } from "@/components/content/topic-chip";
import { RefreshFeedButton } from "@/components/home/refresh-feed-button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  getProfile,
  getUserInterestSlugs,
  requireUser,
} from "@/lib/auth/session";
import { CONTENT_FEED_COLUMNS } from "@/lib/feed-columns";
import { getPersonalizedFeed } from "@/lib/feed";
import { createClient } from "@/lib/supabase/server";
import { BookOpen, Inbox, Map, Video } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Home" };

export default async function HomePage() {
  const { user } = await requireUser();
  const supabase = await createClient();
  const [profile, interests] = await Promise.all([
    getProfile(user.id),
    getUserInterestSlugs(user.id),
  ]);

  // One content query + split locally beats 3× getPersonalizedFeed.
  const [poolRes, roadmaps, stats, sources] = await Promise.all([
    supabase
      .from("content_items")
      .select(CONTENT_FEED_COLUMNS)
      .eq("is_active", true)
      .in("content_type", ["article", "reddit", "youtube"])
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(48),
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
  ]);

  const pool = poolRes.data ?? [];
  const articles = pool.filter((i) => i.content_type === "article").slice(0, 8);
  const reddit = pool.filter((i) => i.content_type === "reddit").slice(0, 5);
  const videos = pool.filter((i) => i.content_type === "youtube").slice(0, 4);

  // Personalized ranking only for the main article rail (async-cheap after slim select).
  let rankedArticles = articles;
  try {
    if (articles.length) {
      rankedArticles = await getPersonalizedFeed({
        userId: user.id,
        contentType: "article",
        limit: 8,
        sort: "relevant",
      });
    }
  } catch {
    rankedArticles = articles;
  }

  const firstName = profile?.full_name?.split(" ")[0] || "there";
  const failedSources = sources.data ?? [];

  return (
    <div className="space-y-10">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Good to see you, {firstName}</h1>
          <p className="mt-2 text-[color:var(--muted-foreground)]">
            Your feed is tuned to {interests.slice(0, 3).join(", ") || "your interests"}
            {interests.length > 3 ? ` and ${interests.length - 3} more` : ""}.
          </p>
        </div>
        <RefreshFeedButton />
      </section>

      {profile?.show_gamification !== false && stats.data ? (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "XP", value: stats.data.xp },
            { label: "Streak", value: `${stats.data.current_streak}d` },
            { label: "Articles read", value: stats.data.articles_read },
            { label: "Topics done", value: stats.data.topics_completed },
          ].map((stat) => (
            <div key={stat.label} className="card-surface px-4 py-3">
              <p className="text-xs uppercase tracking-wide text-[color:var(--muted-foreground)]">
                {stat.label}
              </p>
              <p className="mt-1 text-2xl font-semibold">{stat.value}</p>
            </div>
          ))}
        </section>
      ) : null}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Your topics</h2>
          <Link href="/settings" className="text-sm text-[color:var(--accent)]">
            Edit interests
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {interests.map((slug) => (
            <TopicChip key={slug} label={slug.replace(/-/g, " ")} href={`/articles?topic=${slug}`} />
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
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Blogs & articles for you</h2>
          <Link href="/articles" className="text-sm text-[color:var(--accent)]">
            View all
          </Link>
        </div>
        {rankedArticles.length ? (
          <div className="space-y-3">
            {rankedArticles.map((item) => (
              <ContentCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={BookOpen}
            title="No articles yet"
            description="Hit Refresh feed to pull DEV, Medium, HN, and more."
          />
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Reddit discussions</h2>
            <Link href="/reddit" className="text-sm text-[color:var(--accent)]">
              View all
            </Link>
          </div>
          {reddit.length ? (
            reddit.map((item) => <ContentCard key={item.id} item={item} />)
          ) : (
            <EmptyState icon={Inbox} title="No Reddit posts yet" description="Refresh feed after Reddit sync." />
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Videos</h2>
            <Link href="/youtube" className="text-sm text-[color:var(--accent)]">
              View all
            </Link>
          </div>
          {videos.length ? (
            videos.map((item) => <ContentCard key={item.id} item={item} />)
          ) : (
            <EmptyState icon={Video} title="No videos yet" description="Refresh feed to pull YouTube." />
          )}
        </section>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Career roadmaps</h2>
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
                <Map className="mt-0.5 h-4 w-4 text-[color:var(--accent)]" />
                <div>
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
