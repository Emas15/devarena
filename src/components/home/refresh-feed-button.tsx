"use client";

import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Source = "youtube" | "hackernews" | "medium" | "devto" | "reddit" | "hashnode";

const DEFAULT_SOURCES: Source[] = [
  "youtube",
  "reddit",
  "hackernews",
  "medium",
  "devto",
  "hashnode",
];

export function RefreshFeedButton({
  sources = DEFAULT_SOURCES,
}: {
  sources?: Source[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    setMessage("Updating…");
    let total = 0;
    const notes: string[] = [];

    try {
      // Parallel, but capped — keeps UI responsive vs one giant sync.
      const results = await Promise.all(
        sources.map(async (source) => {
          const controller = new AbortController();
          // YouTube can need ~30–45s on Hobby; keep under function maxDuration (60s).
          const abortMs = source === "youtube" ? 50_000 : 25_000;
          const timer = setTimeout(() => controller.abort(), abortMs);
          try {
            const res = await fetch("/api/sync", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ source }),
              signal: controller.signal,
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) return { source, upserted: 0, note: `${source}: failed` };
            const upserted = Number(data.upserted ?? 0);
            const err = (data.results as Array<{ error?: string }> | undefined)?.[0]
              ?.error;
            if (upserted > 0) return { source, upserted, note: `${source}+${upserted}` };
            if (err) {
              const lower = err.toLowerCase();
              const label =
                lower.includes("403") || lower.includes("blocked")
                  ? "unavailable"
                  : lower.includes("unavailable")
                    ? "unavailable"
                    : lower.includes("quota") || lower.includes("exceeded")
                      ? "quota"
                      : lower.includes("api_key") || lower.includes("key")
                        ? "needs key"
                        : lower.includes("timeout") || lower.includes("aborted")
                          ? "slow"
                          : lower.includes("rss") || lower.includes("falling back")
                            ? "rss"
                            : "retry";
              return { source, upserted: 0, note: `${source}: ${label}` };
            }
            return { source, upserted: 0, note: `${source}+0` };
          } catch {
            return { source, upserted: 0, note: `${source}: timeout` };
          } finally {
            clearTimeout(timer);
          }
        })
      );

      for (const r of results) {
        total += r.upserted;
        notes.push(r.note);
      }

      if (total > 0) {
        setMessage(`Added ${total} items · ${notes.slice(0, 3).join(" · ")}`);
      } else {
        const unavailable = notes.filter((n) => n.includes("unavailable")).length;
        setMessage(
          unavailable
            ? `Live source unavailable (${unavailable}) — empty beats filler`
            : `No new items · ${notes.slice(0, 3).join(" · ")}`,
        );
      }
      router.refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Sync failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary" onClick={refresh} disabled={loading}>
        <RefreshCw className={loading ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
        {loading ? "Refreshing…" : "Refresh feed"}
      </Button>
      {message ? (
        <span className="max-w-md text-xs text-[color:var(--panel-ink-fg)]/70 dark:text-[color:var(--muted-foreground)]">
          {message}
        </span>
      ) : null}
    </div>
  );
}
