export default function AppLoading() {
  return (
    <div className="space-y-4 py-2" aria-busy="true" aria-label="Loading">
      <div className="h-7 w-40 max-w-[50%] rounded-md bg-[color:var(--muted)] animate-pulse" />
      <div className="h-4 w-64 max-w-[80%] rounded bg-[color:var(--muted)] animate-pulse" />
      <div className="mt-6 space-y-3">
        <div className="h-24 rounded-xl bg-[color:var(--muted)]/80 animate-pulse" />
        <div className="h-24 rounded-xl bg-[color:var(--muted)]/60 animate-pulse" />
      </div>
    </div>
  );
}
