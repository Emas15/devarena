"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function FollowRoadmapButton({
  roadmapId,
  following,
}: {
  roadmapId: string;
  following: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [isFollowing, setIsFollowing] = useState(following);

  async function toggle() {
    setBusy(true);
    const next = !isFollowing;
    setIsFollowing(next);
    try {
      await fetch("/api/roadmaps/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roadmapId, follow: next }),
      });
      router.refresh();
    } catch {
      setIsFollowing(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      onClick={toggle}
      disabled={busy}
      variant={isFollowing ? "secondary" : "primary"}
      size="lg"
      className="min-w-[10rem]"
    >
      {isFollowing ? "On this journey" : "Start journey"}
    </Button>
  );
}

export function TopicStatusControls({
  topicId,
  status,
  onChanged,
}: {
  topicId: string;
  status: string;
  onChanged?: (status: string) => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [current, setCurrent] = useState(status);
  const [, startTransition] = useTransition();

  async function setStatus(next: string) {
    setBusy(true);
    const prev = current;
    setCurrent(next);
    onChanged?.(next);
    try {
      const res = await fetch("/api/roadmaps/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicId, status: next }),
      });
      if (!res.ok) throw new Error("failed");
      // Parent handles optimistic UI; skip full refresh to avoid jank/scroll.
      if (!onChanged) {
        startTransition(() => router.refresh());
      }
    } catch {
      setCurrent(prev);
      onChanged?.(prev);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {(
        [
          ["learning", "Learning"],
          ["completed", "Done"],
          ["skipped", "Skip"],
        ] as const
      ).map(([value, label]) => (
        <Button
          key={value}
          size="sm"
          variant={current === value ? "primary" : "outline"}
          disabled={busy}
          onClick={() => setStatus(value)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
