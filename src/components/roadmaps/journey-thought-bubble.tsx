"use client";

import type { JourneyThought } from "@/lib/roadmaps/journey-thoughts";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";

export type PrerequisiteItem = { title: string; description: string };

export function JourneyThoughtBubble({
  thought,
  prerequisites,
  align = "center",
}: {
  thought: JourneyThought;
  prerequisites: PrerequisiteItem[];
  align?: "left" | "center" | "right";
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
      className={`pointer-events-auto relative w-[13.5rem] select-none sm:w-[15rem] ${
        align === "left"
          ? "origin-bottom-left"
          : align === "right"
            ? "origin-bottom-right"
            : "origin-bottom"
      }`}
    >
      <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--card)] px-3.5 py-2.5 shadow-[0_10px_28px_rgba(16,12,10,0.2)]">
        <p className="text-xs leading-snug text-[color:var(--foreground)]">
          {thought.line}
        </p>
        {thought.hint ? (
          <p className="mt-1 text-[10px] leading-snug text-[color:var(--muted-foreground)]">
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
              className="inline-flex w-full items-center justify-between gap-1 rounded-lg border border-[color:var(--border)] bg-[color:var(--muted)]/70 px-2 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[color:var(--foreground)]"
            >
              See prerequisites
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
              />
            </button>
            {open ? (
              <ul className="mt-2 max-h-32 space-y-1.5 overflow-y-auto rounded-lg border border-[color:var(--border)] bg-[color:var(--background)] p-2">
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
            Tip: open Build for ROI in the camp below
          </p>
        ) : null}
      </div>
      <div
        className={`absolute -bottom-1.5 h-3 w-3 rotate-45 border-b border-r border-[color:var(--border)] bg-[color:var(--card)] ${
          align === "left"
            ? "left-6"
            : align === "right"
              ? "right-6"
              : "left-1/2 -translate-x-1/2"
        }`}
      />
    </div>
  );
}
