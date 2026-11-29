export default function RoadmapsLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-40 rounded-[1.35rem] bg-[color:var(--muted)]" />
      <div className="h-10 max-w-md rounded-xl bg-[color:var(--muted)]" />
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-7 w-24 rounded-full bg-[color:var(--muted)]"
          />
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-56 rounded-[1.25rem] bg-[color:var(--muted)]"
          />
        ))}
      </div>
    </div>
  );
}
