"use client";

import { useState } from "react";

export function SourceLagBanner({ sources }: { sources: string[] }) {
  const [dismissed, setDismissed] = useState(false);
  if (!sources.length || dismissed) return null;

  return (
    <div className="flex items-start justify-between gap-3 border-2 border-[color:var(--warning)]/50 bg-[color:var(--ember)]/10 px-4 py-3 text-sm">
      <p className="font-medium leading-snug">
        Some sources are catching up (
        {sources.join(", ")}). Showing the latest we already have — hit Refresh
        when you want another pull.
      </p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="shrink-0 text-xs font-bold uppercase tracking-wide text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)]"
        aria-label="Dismiss source status"
      >
        Dismiss
      </button>
    </div>
  );
}
