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
        ? "Pulling tips, roadmaps & career picks…"
        : "Pulling fresh content for your interests…",
    );

    // Advice must feel snappy — Reddit especially fails fast + curated fill.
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
        setMessage(`Added ${upserted} items · ${notes.join(" · ")}`);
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
          ? "Still running on server — refreshing what we have…"
          : e instanceof Error
            ? e.message
            : "Sync failed",
      );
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
