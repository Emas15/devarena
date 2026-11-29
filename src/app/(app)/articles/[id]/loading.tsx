export default function ArticleLoading() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 py-2" aria-busy="true" aria-label="Loading article">
      <div className="h-4 w-40 rounded bg-[color:var(--muted)] animate-pulse" />
      <div className="h-10 w-[90%] rounded-md bg-[color:var(--muted)] animate-pulse" />
      <div className="h-4 w-48 rounded bg-[color:var(--muted)]/80 animate-pulse" />
      <div className="mt-8 space-y-3">
        <div className="h-4 w-full rounded bg-[color:var(--muted)]/70 animate-pulse" />
        <div className="h-4 w-[95%] rounded bg-[color:var(--muted)]/60 animate-pulse" />
        <div className="h-4 w-[88%] rounded bg-[color:var(--muted)]/50 animate-pulse" />
      </div>
    </div>
  );
}
