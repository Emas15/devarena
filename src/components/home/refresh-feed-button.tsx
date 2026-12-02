"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

type Source =
  | "youtube"
  | "hackernews"
  | "medium"
  | "devto"
  | "reddit"
  | "hashnode"
  | "tech_news"
  | "substack";

const DEFAULT_SOURCES: Source[] = [
  "youtube",
  "reddit",
  "hackernews",
  "medium",
  "devto",
  "hashnode",
  "tech_news",
];

function formatUpdated(at: number | null) {
  if (!at) return null;
  const mins = Math.max(0, Math.floor((Date.now() - at) / 60_000));
  if (mins < 1) return "Updated just now";
  if (mins === 1) return "Updated 1 min ago";
  if (mins < 60) return `Updated ${mins} min ago`;
  const hours = Math.floor(mins / 60);
  return hours === 1 ? "Updated 1 hr ago" : `Updated ${hours} hr ago`;
}

export function RefreshFeedButton({
  sources = DEFAULT_SOURCES,
  lane = "skills",
  className,
}: {
  sources?: Source[];
  lane?: "skills" | "advice";
  className?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    let startY = 0;
    function onTouchStart(e: TouchEvent) {
      startY = e.touches[0]?.clientY ?? 0;
    }
    function onTouchEnd(e: TouchEvent) {
      const endY = e.changedTouches[0]?.clientY ?? 0;
      if (window.scrollY < 8 && endY - startY > 90 && !loading) {
        void refresh();
      }
    }
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, lane, sources.join(",")]);

  async function refresh() {
    setLoading(true);
    setMessage(
      lane === "advice"
        ? "Pulling career picks…"
        : "Pulling fresh content…",
    );

    const timeoutMs =
      lane === "advice"
        ? sources.length === 1 && sources[0] === "reddit"
          ? 12_000
          : 18_000
        : 45_000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "fast",
          sources,
          lane,
        }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof data.error === "string" ? data.error : "Sync failed",
        );
      }

      const inserted = Number(data.inserted ?? 0);
      const updated = Number(data.updated ?? 0);
      setUpdatedAt(Date.now());
      setMessage(
        inserted > 0
          ? `Added ${inserted} new item${inserted === 1 ? "" : "s"}`
          : updated > 0
            ? "Caught up — no new items (same sources)"
            : "Caught up — no brand-new matches",
      );
      // Bust RSC cache so the feed re-reads retrieved_at / new rows.
      startTransition(() =>
        router.refresh(),
      );
    } catch (e) {
      const aborted = e instanceof DOMException && e.name === "AbortError";
      setMessage(
        aborted
          ? "Still running — refreshing what we have…"
          : e instanceof Error
            ? e.message
            : "Sync failed",
      );
      startTransition(() => router.refresh());
    } finally {
      clearTimeout(timer);
      setLoading(false);
      window.setTimeout(() => setMessage(null), 3200);
    }
  }

  const updatedLabel = formatUpdated(updatedAt);

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <Button
        variant="outline"
        size="icon"
        onClick={refresh}
        disabled={loading}
        aria-label={loading ? "Refreshing feed" : "Refresh feed"}
        title="Refresh feed"
        className="h-11 w-11 shrink-0"
      >
        <RefreshCw className={loading ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
      </Button>
      <div className="min-w-0 text-xs text-[color:var(--muted-foreground)]">
        {message ? (
          <span className="font-medium text-[color:var(--foreground)]">
            {message}
          </span>
        ) : updatedLabel ? (
          <span>{updatedLabel}</span>
        ) : (
          <span className="hidden sm:inline">Pull down to refresh</span>
        )}
      </div>
    </div>
  );
}
