export default function RedditPostLoading() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 py-2" aria-busy="true" aria-label="Loading post">
      <div className="h-4 w-36 rounded bg-[color:var(--muted)] animate-pulse" />
      <div className="h-9 w-[85%] rounded-md bg-[color:var(--muted)] animate-pulse" />
      <div className="h-4 w-56 rounded bg-[color:var(--muted)]/70 animate-pulse" />
      <div className="mt-6 space-y-3">
        <div className="h-4 w-full rounded bg-[color:var(--muted)]/60 animate-pulse" />
        <div className="h-4 w-[92%] rounded bg-[color:var(--muted)]/50 animate-pulse" />
      </div>
    </div>
  );
}
