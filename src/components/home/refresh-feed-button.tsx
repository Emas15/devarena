"use client";

import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Source =
  | "youtube"
  | "hackernews"
  | "medium"
  | "devto"
  | "reddit"
  | "hashnode";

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
  lane = "skills",
}: {
  sources?: Source[];
  lane?: "skills" | "advice";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function refresh() {
    setLoading(true);
    setMessage(
      lane === "advice"
        ? "Pulling career & getting-started picks…"
        : "Pulling fresh content for your interests…",
    );

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45_000);

    const adviceDefaults: Source[] = ["reddit", "youtube", "medium", "devto"];
    const bodySources =
      lane === "advice"
        ? (() => {
            const overlap = sources.filter((s) => adviceDefaults.includes(s));
            return overlap.length ? overlap : adviceDefaults;
          })()
        : sources;

    try {
      // One server round-trip: all platforms in parallel, batched DB writes.
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "fast",
          sources: bodySources,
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

      const upserted = Number(data.upserted ?? 0);
      const results = (data.results ?? []) as Array<{
        source?: string;
        upserted?: number;
        error?: string;
      }>;

      const notes = results
        .map((r) => {
          const src = r.source || "src";
          if ((r.upserted ?? 0) > 0) return `${src}+${r.upserted}`;
          if (r.error) {
            const lower = r.error.toLowerCase();
            if (lower.includes("403") || lower.includes("blocked")) {
              return `${src}: blocked`;
            }
            if (lower.includes("quota")) return `${src}: quota`;
            if (lower.includes("key")) return `${src}: needs key`;
            return `${src}: retry`;
          }
          return `${src}+0`;
        })
        .slice(0, 4);

      if (upserted > 0) {
        setMessage(`Added ${upserted} relevant items · ${notes.join(" · ")}`);
      } else {
        setMessage(
          `Caught up — no brand-new matches · ${notes.join(" · ") || "ok"}`,
        );
      }

      startTransition(() => router.refresh());
    } catch (e) {
      const aborted =
        e instanceof DOMException && e.name === "AbortError";
      setMessage(
        aborted
          ? "Still running on server — refresh the page in a moment"
          : e instanceof Error
            ? e.message
            : "Sync failed",
      );
      // Soft refresh anyway in case partial writes landed.
      startTransition(() => router.refresh());
    } finally {
      clearTimeout(timer);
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
        <span className="max-w-md text-xs font-medium text-[color:var(--muted-foreground)]">
          {message}
        </span>
      ) : null}
    </div>
  );
}
