"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

const DEFAULT_SOURCES = [
  "youtube",
  "reddit",
  "devto",
  "hackernews",
  "medium",
  "hashnode",
  "tech_news",
] as const;

type Source =
  | (typeof DEFAULT_SOURCES)[number]
  | "tech_news"
  | "substack";

const SESSION_KEY = "da:auto-sync-v2";
const COOLDOWN_MS = 1000 * 60 * 45;
const START_DELAY_MS = 1800;

/**
 * Background sync only — never blanks the page with a hard refresh mid-browse
 * unless the feed was empty and we actually added items.
 */
export function AutoInterestSync({
  thinFeed = false,
  prioritize,
  lane = "skills",
}: {
  thinFeed?: boolean;
  prioritize?: Source[];
  lane?: "skills" | "advice";
}) {
  const router = useRouter();
  const ran = useRef(false);
  const [note, setNote] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const prioritizeKey = prioritize?.join(",") ?? "";
  const sessionKey = lane === "advice" ? `${SESSION_KEY}:advice` : SESSION_KEY;

  useEffect(() => {
    ran.current = false;
  }, [lane]);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    if (!thinFeed) return;

    try {
      const raw = sessionStorage.getItem(sessionKey);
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
      setNote(
        lane === "advice"
          ? "Refreshing career picks for your interests…"
          : "Fetching content for your interests…",
      );
      try {
        sessionStorage.setItem(sessionKey, String(Date.now()));
      } catch {
        // ignore
      }

      const preferred = (prioritizeKey
        ? (prioritizeKey.split(",") as Source[])
        : []
      ).filter(Boolean);
      const rest = DEFAULT_SOURCES.filter((s) => !preferred.includes(s));
      // Prefer page prioritize list; Advice never bloated with wrong sources.
      const sources: Source[] =
        preferred.length > 0
          ? preferred.slice(0, lane === "advice" ? 2 : 4)
          : lane === "advice"
            ? (["devto", "medium"] as Source[])
            : [...preferred, ...rest].slice(0, 4);

      let upserted = 0;
      try {
        const controller = new AbortController();
        const timer = setTimeout(
          () => controller.abort(),
          lane === "advice" ? 18_000 : 35_000,
        );
        try {
          const res = await fetch("/api/sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "fast", sources, lane }),
            signal: controller.signal,
          });
          const data = await res.json().catch(() => ({}));
          upserted = Number(data.inserted ?? data.upserted ?? 0);
        } finally {
          clearTimeout(timer);
        }
      } finally {
        if (cancelled) return;
        if (upserted > 0) {
          setNote(`Added ${upserted} new items`);
          startTransition(() => router.refresh());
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
  }, [router, thinFeed, prioritizeKey, startTransition, lane, sessionKey]);

  if (!note) return null;

  return (
    <div className="rounded-xl border border-[color:var(--accent)]/30 bg-[color:var(--card)]/95 px-4 py-2.5 text-sm text-[color:var(--foreground)] shadow-sm">
      {note}
    </div>
  );
}
