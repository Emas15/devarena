import { FeedSkeleton } from "@/components/content/feed-skeleton";

export default function AppLoading() {
  return (
    <div className="space-y-6 py-2" aria-busy="true" aria-label="Loading">
      <div className="space-y-3">
        <div className="h-9 w-44 max-w-[55%] rounded-md bg-[color:var(--muted)] animate-pulse" />
        <div className="h-4 w-72 max-w-[85%] rounded bg-[color:var(--muted)]/80 animate-pulse" />
      </div>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-8 w-20 rounded-full bg-[color:var(--muted)]/70 animate-pulse"
          />
        ))}
      </div>
      <FeedSkeleton rows={5} />
    </div>
  );
}
