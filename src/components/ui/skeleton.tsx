import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-xl bg-gradient-to-r from-[color:var(--muted)] via-[color:var(--accent-soft)] to-[color:var(--muted)] bg-[length:200%_100%] animate-shimmer",
        className,
      )}
    />
  );
}

export function FeedSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card-surface flex gap-4 p-4">
          <Skeleton className="h-24 w-36 shrink-0" />
          <div className="flex-1 space-y-3 py-1">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
