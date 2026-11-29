"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const SOURCES = ["youtube", "reddit", "devto", "hackernews", "medium", "hashnode"] as const;
const SESSION_KEY = "da:auto-sync-v1";
const COOLDOWN_MS = 1000 * 60 * 45; // once per ~45m in this tab

/**
 * Best-effort background sync so feeds fill with interest-matched content
 * without waiting for the user to discover Refresh.
 */
export function AutoInterestSync({
  thinFeed = false,
}: {
  thinFeed?: boolean;
}) {
  const router = useRouter();
  const ran = useRef(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (raw) {
        const last = Number(raw);
        if (Number.isFinite(last) && Date.now() - last < COOLDOWN_MS && !thinFeed) {
          return;
        }
      }
    } catch {
      // ignore
    }

    let cancelled = false;

    async function run() {
      setNote(thinFeed ? "Fetching content for your interests…" : "Updating feeds…");
      try {
        sessionStorage.setItem(SESSION_KEY, String(Date.now()));
      } catch {
        // ignore
      }

      const results = await Promise.allSettled(
        SOURCES.map(async (source) => {
          const controller = new AbortController();
          const timer = setTimeout(
            () => controller.abort(),
            source === "youtube" ? 50_000 : 28_000,
          );
          try {
            const res = await fetch("/api/sync", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ source }),
              signal: controller.signal,
            });
            const data = await res.json().catch(() => ({}));
            return Number(data.upserted ?? 0);
          } finally {
            clearTimeout(timer);
          }
        }),
      );

      if (cancelled) return;

      const upserted = results.reduce((sum, r) => {
        if (r.status === "fulfilled") return sum + r.value;
        return sum;
      }, 0);

      setNote(upserted > 0 ? `Added ${upserted} fresh items` : null);
      router.refresh();
      if (upserted > 0) {
        window.setTimeout(() => {
          if (!cancelled) setNote(null);
        }, 4000);
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [router, thinFeed]);

  if (!note) return null;

  return (
    <div className="rounded-xl border border-[color:var(--accent)]/30 bg-[color:var(--accent-soft)]/40 px-4 py-2.5 text-sm text-[color:var(--foreground)]">
      {note}
    </div>
  );
}
