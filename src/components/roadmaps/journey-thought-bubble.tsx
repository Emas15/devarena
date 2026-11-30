"use client";

import type { JourneyThought } from "@/lib/roadmaps/journey-thoughts";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";

export type PrerequisiteItem = { title: string; description: string };

export function JourneyThoughtBubble({
  thought,
  prerequisites,
  compact = false,
}: {
  thought: JourneyThought;
  prerequisites: PrerequisiteItem[];
  compact?: boolean;
}) {
  const [open, setOpen] = useState(thought.kind === "prereq");

  useEffect(() => {
    setOpen(thought.kind === "prereq");
  }, [thought.kind, thought.line]);

  const showPrereq =
    (thought.kind === "prereq" || thought.kind === "start") &&
    prerequisites.length > 0;

  return (
    <div
      className={`pointer-events-auto select-none ${compact ? "w-full" : "w-[13.5rem] sm:w-[15rem]"}`}
    >
      <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--card)] px-3 py-2.5 shadow-[0_8px_20px_rgba(16,12,10,0.16)]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[color:var(--accent-2)]">
          Thought
        </p>
        <p className="mt-1 text-sm leading-snug text-[color:var(--foreground)]">
          {thought.line}
        </p>
        {thought.hint ? (
          <p className="mt-1 text-xs leading-snug text-[color:var(--muted-foreground)]">
            {thought.hint}
          </p>
        ) : null}

        {showPrereq ? (
          <div className="mt-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen((v) => !v);
              }}
              aria-expanded={open}
              className="inline-flex w-full items-center justify-between gap-1 rounded-lg border border-[color:var(--border)] bg-[color:var(--muted)]/70 px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-[color:var(--foreground)]"
            >
              Prerequisites
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
              />
            </button>
            {open ? (
              <ul className="mt-2 space-y-2 rounded-lg border border-[color:var(--border)] bg-[color:var(--background)] p-2.5">
                {prerequisites.map((p) => (
                  <li key={p.title}>
                    <p className="text-xs font-semibold leading-tight">
                      {p.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-[color:var(--muted-foreground)]">
                      {p.description}
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        {thought.kind === "project" ? (
          <p className="mt-2 text-xs font-medium text-[color:var(--accent-2)]">
            Tip: Build for ROI below
          </p>
        ) : null}
      </div>
    </div>
  );
}
