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
const COOLDOWN_MS = 1000 * 60 * 45; // once per ~45m in this tab
const START_DELAY_MS = 1800; // let the page paint before background sync

/**
 * Best-effort background sync so feeds fill with interest-matched content
 * without blocking first paint or navigation.
 */
export function AutoInterestSync({
  thinFeed = false,
  prioritize,
}: {
  thinFeed?: boolean;
  /** Run these sources first when the feed is thin. */
  prioritize?: Source[];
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
        // Even thin feeds respect cooldown after the first attempt this session.
        if (Number.isFinite(last) && Date.now() - last < COOLDOWN_MS) {
          return;
        }
      }
    } catch {
      // ignore
    }

    let cancelled = false;
    const delay = window.setTimeout(() => {
      void run();
    }, thinFeed ? 600 : START_DELAY_MS);

    async function run() {
      if (cancelled) return;

      setNote(
        thinFeed
          ? "Fetching content for your interests…"
          : "Updating feeds…",
      );
      try {
        sessionStorage.setItem(SESSION_KEY, String(Date.now()));
      } catch {
        // ignore
      }

      const preferred = prioritize?.length ? prioritize : [];
      const rest = DEFAULT_SOURCES.filter((s) => !preferred.includes(s));
      const sources: Source[] = thinFeed
        ? [...preferred, ...rest].slice(0, Math.max(preferred.length, 3))
        : [...preferred, ...rest].slice(0, 4);

      const results = await Promise.allSettled(
        sources.map(async (source) => {
          const controller = new AbortController();
          const timer = setTimeout(
            () => controller.abort(),
            source === "youtube" ? 45_000 : 22_000,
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

      if (upserted > 0) {
        setNote(`Added ${upserted} fresh items`);
        router.refresh();
        window.setTimeout(() => {
          if (!cancelled) setNote(null);
        }, 3500);
      } else {
        setNote(
          thinFeed ? "Still catching up — try Refresh feed" : null,
        );
        if (thinFeed) {
          window.setTimeout(() => {
            if (!cancelled) setNote(null);
          }, 4000);
        }
      }
    }

    return () => {
      cancelled = true;
      window.clearTimeout(delay);
    };
  }, [router, thinFeed, prioritize]);

  if (!note) return null;

  return (
    <div className="rounded-xl border border-[color:var(--accent)]/30 bg-[color:var(--accent-soft)]/40 px-4 py-2.5 text-sm text-[color:var(--foreground)]">
      {note}
    </div>
  );
}
