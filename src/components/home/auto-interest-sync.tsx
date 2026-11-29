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
const START_DELAY_MS = 1800;

/**
 * Best-effort background sync — never leaves a stuck "Updating feeds…" banner.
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

      const preferred = (prioritizeKey
        ? (prioritizeKey.split(",") as Source[])
        : []
      ).filter(Boolean);
      const rest = DEFAULT_SOURCES.filter((s) => !preferred.includes(s));
      const sources: Source[] = thinFeed
        ? [...preferred, ...rest].slice(0, Math.max(preferred.length, 3))
        : [...preferred, ...rest].slice(0, 4);

      let upserted = 0;
      try {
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

        upserted = results.reduce((sum, r) => {
          if (r.status === "fulfilled") return sum + r.value;
          return sum;
        }, 0);
      } finally {
        // Always clear the banner — even if this effect was cleaned up mid-flight,
        // the next paint after remount starts with note=null.
        if (!cancelled) {
          if (upserted > 0) {
            setNote(`Added ${upserted} fresh items`);
            router.refresh();
            dismissTimer = window.setTimeout(() => setNote(null), 2800);
          } else if (thinFeed) {
            setNote("Still catching up — try Refresh feed");
            dismissTimer = window.setTimeout(() => setNote(null), 3500);
          } else {
            setNote(null);
          }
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
    <div className="rounded-xl border border-[color:var(--accent)]/30 bg-[color:var(--card)]/90 px-4 py-2.5 text-sm text-[color:var(--foreground)] shadow-sm backdrop-blur-sm">
      {note}
    </div>
  );
}
