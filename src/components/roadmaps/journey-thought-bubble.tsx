"use client";

import type { JourneyThought } from "@/lib/roadmaps/journey-thoughts";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

export type PrerequisiteItem = { title: string; description: string };

export function JourneyThoughtBubble({
  thought,
  prerequisites,
}: {
  thought: JourneyThought;
  prerequisites: PrerequisiteItem[];
}) {
  const [open, setOpen] = useState(thought.kind === "prereq");

  return (
    <div className="pointer-events-auto relative w-[11.5rem] select-none sm:w-[13rem]">
      <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--card)] px-3 py-2 shadow-[0_8px_24px_rgba(16,12,10,0.18)]">
        <p className="text-[11px] leading-snug text-[color:var(--foreground)] sm:text-xs">
          {thought.line}
        </p>
        {thought.hint ? (
          <p className="mt-1 text-[10px] leading-snug text-[color:var(--muted-foreground)]">
            {thought.hint}
          </p>
        ) : null}

        {thought.kind === "prereq" && prerequisites.length > 0 ? (
          <div className="mt-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen((v) => !v);
              }}
              className="inline-flex w-full items-center justify-between gap-1 rounded-lg border border-[color:var(--border)] bg-[color:var(--muted)]/70 px-2 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[color:var(--foreground)]"
            >
              See prerequisites
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
              />
            </button>
            {open ? (
              <ul className="mt-2 max-h-28 space-y-1.5 overflow-y-auto rounded-lg border border-[color:var(--border)] bg-[color:var(--background)] p-2">
                {prerequisites.map((p) => (
                  <li key={p.title}>
                    <p className="text-[10px] font-semibold leading-tight">
                      {p.title}
                    </p>
                    <p className="text-[9px] leading-snug text-[color:var(--muted-foreground)]">
                      {p.description}
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        {thought.kind === "project" ? (
          <p className="mt-2 text-[10px] font-medium text-[color:var(--accent-2)]">
            Scroll the camp panel → Build for ROI
          </p>
        ) : null}
      </div>
      {/* Cloud stem */}
      <div className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-[color:var(--border)] bg-[color:var(--card)]" />
    </div>
  );
}
