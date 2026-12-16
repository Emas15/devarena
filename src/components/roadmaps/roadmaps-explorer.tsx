"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { roadmapCoverSrc } from "@/lib/roadmaps/cover-art";
import { Compass, Map, Route } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";

export type RoadmapListItem = {
  id: string;
  slug: string;
  title: string;
  role_name: string;
  category: string;
  summary: string;
  estimated_months: number | null;
  difficulty: string | null;
};

const DEFAULT_FLAGSHIP = [
  "frontend-engineer",
  "backend-engineer",
  "data-engineer",
  "ai-engineer",
];

/** Map onboarding career slugs → journey slugs when they differ. */
const CAREER_TO_JOURNEY: Record<string, string> = {
  "ai-engineer": "ai-engineer",
  "data-engineer": "data-engineer",
  "frontend-engineer": "frontend-engineer",
  "backend-engineer": "backend-engineer",
  "devops-engineer": "devops-engineer",
  "cloud-engineer": "cloud-engineer",
  "full-stack-engineer": "full-stack-engineer",
  "software-engineer": "software-engineer",
  "machine-learning-engineer": "machine-learning-engineer",
  "cybersecurity-engineer": "cybersecurity-engineer",
  "ml-engineer": "machine-learning-engineer",
  "security-engineer": "cybersecurity-engineer",
};

export function RoadmapsExplorer({
  roadmaps,
  initialQuery = "",
  initialCategory = "",
  preferredCareerSlug = null,
}: {
  roadmaps: RoadmapListItem[];
  initialQuery?: string;
  initialCategory?: string;
  /** User's primary career from onboarding — becomes the flagship journey. */
  preferredCareerSlug?: string | null;
}) {
  const categories = useMemo(
    () => [...new Set(roadmaps.map((r) => r.category))].sort(),
    [roadmaps],
  );

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = roadmaps.filter((r) => {
      if (category && r.category !== category) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.role_name.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q)
      );
    });
    const preferred =
      (preferredCareerSlug &&
        (CAREER_TO_JOURNEY[preferredCareerSlug] || preferredCareerSlug)) ||
      null;

    return [...rows].sort((a, b) => {
      if (preferred) {
        if (a.slug === preferred && b.slug !== preferred) return -1;
        if (b.slug === preferred && a.slug !== preferred) return 1;
      }
      const af = DEFAULT_FLAGSHIP.includes(a.slug) ? 0 : 1;
      const bf = DEFAULT_FLAGSHIP.includes(b.slug) ? 0 : 1;
      if (af !== bf) return af - bf;
      return a.role_name.localeCompare(b.role_name);
    });
  }, [roadmaps, query, category, preferredCareerSlug]);

  function pickCategory(next: string) {
    startTransition(() => setCategory(next));
  }

  return (
    <div className="space-y-6">
      <div className="max-w-md">
        <Input
          value={query}
          onChange={(e) => {
            const value = e.target.value;
            startTransition(() => setQuery(value));
          }}
          placeholder="Search journeys…"
          aria-label="Search journeys"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => pickCategory("")}
          aria-pressed={!category}
          className={`rounded-full border px-3 py-1 text-xs transition-colors ${
            !category
              ? "border-[color:var(--accent)] text-[color:var(--accent)]"
              : "border-[color:var(--border)] hover:border-[color:var(--ink)]"
          }`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => pickCategory(c)}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
              category === c
                ? "border-[color:var(--accent)] text-[color:var(--accent)]"
                : "border-[color:var(--border)] hover:border-[color:var(--ink)]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length ? (
        <div className="relative z-10 grid gap-5 md:grid-cols-2">
          {filtered.map((roadmap, index) => {
            const preferredSlug =
              (preferredCareerSlug &&
                (CAREER_TO_JOURNEY[preferredCareerSlug] ||
                  preferredCareerSlug)) ||
              null;
            const isFlagship = preferredSlug
              ? roadmap.slug === preferredSlug
              : DEFAULT_FLAGSHIP.includes(roadmap.slug);
            const cover = roadmapCoverSrc(roadmap.slug);
            return (
              <Link
                key={roadmap.id}
                href={`/roadmaps/${encodeURIComponent(roadmap.slug)}`}
                prefetch
                className="group relative overflow-hidden rounded-[1.25rem] border border-[color:var(--border)] bg-[color:var(--card)] transition-all hover:border-[color:var(--ink)]"
              >
                <div className="relative h-28 w-full overflow-hidden bg-[linear-gradient(135deg,#d9cbb8_0%,#c4a574_45%,#8b6b3f_100%)] dark:bg-[linear-gradient(135deg,#3a2e22_0%,#2a2218_50%,#1a140e_100%)]">
                  {cover ? (
                    <Image
                      src={cover}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                      priority={index < 2}
                    />
                  ) : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/10" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-5 pb-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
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
                    <span className="font-display text-4xl font-bold text-white/30 transition-transform group-hover:translate-x-1">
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
                  <p className="line-clamp-3 text-sm text-[color:var(--muted-foreground)]">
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
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Map}
          title="No journeys found"
          description="Try another category or clear the search."
        />
      )}
    </div>
  );
}
