export function FeedSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading feed">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-[4.5rem] rounded-xl bg-[color:var(--muted)]/70 animate-pulse"
          style={{ opacity: 1 - i * 0.12 }}
        />
      ))}
    </div>
  );
}
