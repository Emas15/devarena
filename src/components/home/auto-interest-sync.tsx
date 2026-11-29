"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const DEFAULT_SOURCES = [
  "youtube",
  "reddit",
  "devto",
  "hackernews",
  "medium",
  "hashnode",
] as const;

type Source = (typeof DEFAULT_SOURCES)[number];

const SESSION_KEY = "da:auto-sync-v1";
const COOLDOWN_MS = 1000 * 60 * 45;
const START_DELAY_MS = 2500;

/**
 * Background sync only — never blanks the page with a hard refresh mid-browse
 * unless the feed was empty and we actually added items.
 */
export function AutoInterestSync({
  thinFeed = false,
  prioritize,
}: {
  thinFeed?: boolean;
  prioritize?: Source[];
}) {
  const router = useRouter();
  const ran = useRef(false);
  const [note, setNote] = useState<string | null>(null);
  const prioritizeKey = prioritize?.join(",") ?? "";

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    // Non-thin feeds: skip auto-sync entirely (Refresh button is enough).
    if (!thinFeed) return;

    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (raw) {
        const last = Number(raw);
        if (Number.isFinite(last) && Date.now() - last < COOLDOWN_MS) {
          return;
        }
      }
    } catch {
      // ignore
    }

    let cancelled = false;
    let dismissTimer: number | undefined;
    const delay = window.setTimeout(() => {
      void run();
    }, START_DELAY_MS);

    async function run() {
      if (cancelled) return;
      setNote("Fetching content for your interests…");
      try {
        sessionStorage.setItem(SESSION_KEY, String(Date.now()));
      } catch {
        // ignore
      }

      const preferred = (prioritizeKey
        ? (prioritizeKey.split(",") as Source[])
        : []
      ).filter(Boolean);
      const rest = DEFAULT_SOURCES.filter((s) => !preferred.includes(s));
      const sources: Source[] = [...preferred, ...rest].slice(
        0,
        Math.max(preferred.length, 2),
      );

      let upserted = 0;
      try {
        const results = await Promise.allSettled(
          sources.map(async (source) => {
            const controller = new AbortController();
            const timer = setTimeout(
              () => controller.abort(),
              source === "youtube" ? 40_000 : 18_000,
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
        upserted = results.reduce((sum, r) => {
          if (r.status === "fulfilled") return sum + r.value;
          return sum;
        }, 0);
      } finally {
        if (cancelled) return;
        if (upserted > 0) {
          setNote(`Added ${upserted} fresh items`);
          // Soft refresh only after real inserts — avoid blanking on zero.
          router.refresh();
          dismissTimer = window.setTimeout(() => setNote(null), 2500);
        } else {
          setNote("Still catching up — try Refresh feed");
          dismissTimer = window.setTimeout(() => setNote(null), 3500);
        }
      }
    }

    return () => {
      cancelled = true;
      window.clearTimeout(delay);
      if (dismissTimer) window.clearTimeout(dismissTimer);
      setNote(null);
    };
  }, [router, thinFeed, prioritizeKey]);

  if (!note) return null;

  return (
    <div className="rounded-xl border border-[color:var(--accent)]/30 bg-[color:var(--card)]/95 px-4 py-2.5 text-sm text-[color:var(--foreground)] shadow-sm">
      {note}
    </div>
  );
}
