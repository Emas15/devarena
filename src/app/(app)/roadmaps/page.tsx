import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { Compass, Map, Route } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Career Journeys" };

const FLAGSHIP = new Set([
  "frontend-engineer",
  "backend-engineer",
  "data-engineer",
  "ai-engineer",
]);

export default async function RoadmapsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  await requireUser();
  const supabase = await createClient();

  let query = supabase
    .from("roadmaps")
    .select("*")
    .eq("is_published", true)
    .order("role_name");

  if (params.category) query = query.eq("category", params.category);
  if (params.q) {
    query = query.or(
      `title.ilike.%${params.q}%,role_name.ilike.%${params.q}%,summary.ilike.%${params.q}%`,
    );
  }

  const { data: roadmaps } = await query;

  type RoadmapListItem = {
    id: string;
    slug: string;
    title: string;
    role_name: string;
    category: string;
    summary: string;
    estimated_months: number | null;
    difficulty: string | null;
  };

  const roadmapRows = (roadmaps ?? []) as RoadmapListItem[];
  const categories = [...new Set(roadmapRows.map((r) => r.category))];

  const sorted = [...roadmapRows].sort((a, b) => {
    const af = FLAGSHIP.has(a.slug) ? 0 : 1;
    const bf = FLAGSHIP.has(b.slug) ? 0 : 1;
    if (af !== bf) return af - bf;
    return a.role_name.localeCompare(b.role_name);
  });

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
            Pick a path. Walk the world map. Jump camps, clear stages, and stack
            free + paid resources that actually move careers.
          </p>
        </div>
      </header>

      <form className="max-w-md">
        <Input name="q" defaultValue={params.q} placeholder="Search journeys…" />
      </form>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/roadmaps"
          className={`rounded-full border px-3 py-1 text-xs ${
            !params.category
              ? "border-[color:var(--accent)] text-[color:var(--accent)]"
              : ""
          }`}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c}
            href={`/roadmaps?category=${encodeURIComponent(c)}`}
            className={`rounded-full border px-3 py-1 text-xs ${
              params.category === c
                ? "border-[color:var(--accent)] text-[color:var(--accent)]"
                : ""
            }`}
          >
            {c}
          </Link>
        ))}
      </div>

      {sorted.length ? (
        <div className="relative z-10 grid gap-5 md:grid-cols-2">
          {sorted.map((roadmap, index) => {
            const isFlagship = FLAGSHIP.has(roadmap.slug);
            return (
              <a
                key={roadmap.id}
                href={`/roadmaps/${encodeURIComponent(String(roadmap.slug))}`}
                className="group relative overflow-hidden rounded-[1.25rem] border border-[color:var(--border)] bg-[color:var(--card)] transition-all hover:border-[color:var(--ink)]"
              >
                <div
                  className="h-24 w-full bg-[linear-gradient(135deg,#d9cbb8_0%,#c4a574_45%,#8b6b3f_100%)] dark:bg-[linear-gradient(135deg,#3a2e22_0%,#2a2218_50%,#1a140e_100%)]"
                  style={{
                    backgroundPosition: `${(index * 17) % 100}% 0`,
                  }}
                >
                  <div className="flex h-full items-end justify-between px-5 pb-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                      {isFlagship ? (
                        <>
                          <Compass className="h-3 w-3" /> Flagship journey
                        </>
                      ) : (
                        <>
                          <Route className="h-3 w-3" /> World path
                        </>
                      )}
                    </span>
                    <span className="font-display text-4xl font-bold text-white/25 transition-transform group-hover:translate-x-1">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                </div>
                <div className="space-y-3 p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--accent-2)]">
                    {roadmap.category}
                  </p>
                  <h2 className="font-display text-xl font-bold uppercase tracking-tight group-hover:text-[color:var(--accent-2)]">
                    {roadmap.role_name}
                  </h2>
                  <p className="text-sm text-[color:var(--muted-foreground)] line-clamp-3">
                    {roadmap.summary}
                  </p>
                  <p className="text-xs text-[color:var(--muted-foreground)]">
                    {roadmap.estimated_months
                      ? `~${roadmap.estimated_months} months · `
                      : ""}
                    {roadmap.difficulty}
                    {" · Open map →"}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Map}
          title="No journeys found"
          description="Seed roadmaps via POST /api/admin/seed-roadmaps with Authorization: Bearer $CRON_SECRET"
        />
      )}
    </div>
  );
}
