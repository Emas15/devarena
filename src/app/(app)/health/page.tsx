import { requireUser } from "@/lib/auth/session";
import { SOURCE_LABELS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export const metadata = { title: "Source health" };

export default async function HealthPage() {
  await requireUser();
  const supabase = await createClient();

  const { data: sources } = await supabase
    .from("content_sources")
    .select(
      "key, name, last_synced_at, last_sync_status, last_sync_error, enabled",
    )
    .order("key");

  const keys = (sources ?? []).map((s) => s.key as string);
  const counts = await Promise.all(
    keys.map(async (key) => {
      const { count } = await supabase
        .from("content_items")
        .select("id", { count: "exact", head: true })
        .eq("source", key)
        .eq("is_active", true);
      return [key, count ?? 0] as const;
    }),
  );
  const bySource = new Map(counts);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
          Source health
        </h1>
        <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">
          Last sync status and active item counts per source.
        </p>
        <p className="mt-1 text-xs text-[color:var(--muted-foreground)]">
          <Link href="/settings" className="underline-offset-2 hover:underline">
            Back to settings
          </Link>
        </p>
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-panel)] border border-[color:var(--border)]">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[color:var(--muted)]/40 text-xs uppercase tracking-wide text-[color:var(--muted-foreground)]">
            <tr>
              <th className="px-3 py-2 font-semibold">Source</th>
              <th className="px-3 py-2 font-semibold">Status</th>
              <th className="px-3 py-2 font-semibold">Items</th>
              <th className="px-3 py-2 font-semibold">Last sync</th>
              <th className="px-3 py-2 font-semibold">Error</th>
            </tr>
          </thead>
          <tbody>
            {(sources ?? []).map((s) => {
              const status = s.last_sync_status || "never";
              const label = SOURCE_LABELS[s.key] || s.name || s.key;
              return (
                <tr
                  key={s.key}
                  className="border-t border-[color:var(--border)]"
                >
                  <td className="px-3 py-2.5 font-medium">
                    {label}
                    {!s.enabled ? (
                      <span className="ml-2 text-xs text-[color:var(--muted-foreground)]">
                        (off)
                      </span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={
                        status === "ok"
                          ? "text-[color:var(--success)]"
                          : status === "error"
                            ? "text-[color:var(--danger)]"
                            : "text-[color:var(--muted-foreground)]"
                      }
                    >
                      {status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 tabular-nums">
                    {bySource.get(s.key) ?? 0}
                  </td>
                  <td className="px-3 py-2.5 text-[color:var(--muted-foreground)]">
                    {s.last_synced_at
                      ? new Date(s.last_synced_at).toLocaleString()
                      : "—"}
                  </td>
                  <td className="max-w-[14rem] truncate px-3 py-2.5 text-xs text-[color:var(--muted-foreground)]">
                    {s.last_sync_error || "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
