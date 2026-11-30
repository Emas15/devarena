import { RoadmapsExplorer } from "@/components/roadmaps/roadmaps-explorer";
import { getUserCareerSlugs, requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Career Journeys" };

export default async function RoadmapsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const { user } = await requireUser();
  const supabase = await createClient();

  const [{ data: roadmaps }, careers] = await Promise.all([
    supabase
      .from("roadmaps")
      .select(
        "id, slug, title, role_name, category, summary, estimated_months, difficulty",
      )
      .eq("is_published", true)
      .order("role_name"),
    getUserCareerSlugs(user.id),
  ]);

  return (
    <div className="space-y-8">
      <header className="overflow-hidden rounded-[1.35rem] ink-panel">
        <div className="relative px-5 py-7 sm:px-8 sm:py-9">
          <div className="pointer-events-none absolute -right-10 top-0 h-40 w-40 rounded-full bg-[color:var(--accent)]/25 blur-2xl" />
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[color:var(--accent)]">
            Expeditions
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-[color:var(--panel-ink-fg)] sm:text-5xl">
            Career Journeys
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[color:var(--panel-ink-fg)]/70 sm:text-base">
            Pick a path. Walk the map, clear camps, and follow free + paid
            resources with real URLs. Pace is yours — we assume ~8 hrs/week
            when quoting months.
          </p>
        </div>
      </header>

      <RoadmapsExplorer
        roadmaps={(roadmaps ?? []) as Array<{
          id: string;
          slug: string;
          title: string;
          role_name: string;
          category: string;
          summary: string;
          estimated_months: number | null;
          difficulty: string | null;
        }>}
        initialQuery={params.q ?? ""}
        initialCategory={params.category ?? ""}
        preferredCareerSlug={careers[0] ?? null}
      />
    </div>
  );
}
