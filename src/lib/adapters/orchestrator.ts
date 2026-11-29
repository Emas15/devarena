import { INTEREST_KEYWORDS } from "@/lib/constants";
import { emptyResult, toUpsertRow } from "@/lib/adapters/base";
import { adapters, getAdapter } from "@/lib/adapters/index";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient as createServerClient } from "@/lib/supabase/server";
import type { NormalizedContent, SyncResult } from "@/lib/types";

type DbClient = {
  from: (table: string) => {
    upsert: (
      row: Record<string, unknown> | Record<string, unknown>[],
      opts?: Record<string, unknown>,
    ) => PromiseLike<{ error: { message: string } | null }>;
    update: (row: Record<string, unknown>) => {
      eq: (
        column: string,
        value: string,
      ) => PromiseLike<{ error: { message: string } | null }>;
    };
  };
};

export type SyncOptions = {
  /** Cap interest slugs for faster refresh while staying user-relevant. */
  maxInterests?: number;
  /** Run these adapter keys only (parallel). */
  sources?: string[];
  /** Parallel adapter runs (default true). */
  parallel?: boolean;
};

function resolveInterestSlugs(
  interestSlugs?: string[],
  maxInterests = 0,
): string[] {
  const base =
    interestSlugs && interestSlugs.length > 0
      ? interestSlugs
      : Object.keys(INTEREST_KEYWORDS);
  if (maxInterests > 0 && base.length > maxInterests) {
    return base.slice(0, maxInterests);
  }
  return base;
}

async function getSyncClient(): Promise<DbClient> {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return createAdminClient() as unknown as DbClient;
  }
  return (await createServerClient()) as unknown as DbClient;
}

const UPSERT_CHUNK = 80;

async function upsertItems(
  db: DbClient,
  items: NormalizedContent[],
): Promise<{ upserted: number; skipped: number; error?: string }> {
  const rows: Record<string, unknown>[] = [];
  let skipped = 0;

  for (const item of items) {
    if (!item.title?.trim() || !item.originalUrl?.trim()) {
      skipped += 1;
      continue;
    }
    rows.push(toUpsertRow(item));
  }

  if (!rows.length) {
    return { upserted: 0, skipped };
  }

  let upserted = 0;
  const errors: string[] = [];

  for (let i = 0; i < rows.length; i += UPSERT_CHUNK) {
    const chunk = rows.slice(i, i + UPSERT_CHUNK);
    const { error } = await db.from("content_items").upsert(chunk, {
      onConflict: "source,content_hash",
      ignoreDuplicates: false,
    });
    if (error) {
      // Fallback: try smaller batches so one bad row doesn't drop the whole wave.
      for (const row of chunk) {
        const one = await db.from("content_items").upsert(row, {
          onConflict: "source,content_hash",
          ignoreDuplicates: false,
        });
        if (one.error) {
          skipped += 1;
          if (errors.length < 3) errors.push(one.error.message);
        } else {
          upserted += 1;
        }
      }
    } else {
      upserted += chunk.length;
    }
  }

  return {
    upserted,
    skipped,
    error: errors.length ? errors.join("; ") : undefined,
  };
}

async function updateSourceStatus(
  db: DbClient,
  key: string,
  status: "ok" | "error" | "partial",
  errorMessage?: string,
): Promise<void> {
  await db
    .from("content_sources")
    .update({
      last_synced_at: new Date().toISOString(),
      last_sync_status: status,
      last_sync_error: errorMessage ?? null,
    })
    .eq("key", key);
}

async function runOne(
  db: DbClient,
  key: string,
  slugs: string[],
): Promise<SyncResult> {
  const adapter = getAdapter(key);
  if (!adapter) return emptyResult(key, "Unknown adapter");

  try {
    const fetched = await adapter.fetch(slugs);
    const write = await upsertItems(db, fetched.items);

    const combinedError = [fetched.error, write.error]
      .filter(Boolean)
      .join("; ");

    const status: "ok" | "error" | "partial" =
      combinedError && write.upserted === 0 && fetched.items.length === 0
        ? "error"
        : combinedError
          ? "partial"
          : "ok";

    await updateSourceStatus(db, key, status, combinedError || undefined);

    return {
      source: key,
      fetched: fetched.items.length,
      upserted: write.upserted,
      skipped: write.skipped,
      error: combinedError || undefined,
    };
  } catch (e) {
    const message = e instanceof Error ? e.message : "sync failed";
    try {
      await updateSourceStatus(db, key, "error", message);
    } catch {
      // ignore
    }
    return emptyResult(key, message);
  }
}

export async function syncContent(
  interestSlugs?: string[],
  sourceKey?: string,
  options: SyncOptions = {},
): Promise<SyncResult[]> {
  const slugs = resolveInterestSlugs(
    interestSlugs,
    options.maxInterests ?? 0,
  );
  const db = await getSyncClient();

  if (sourceKey) {
    return [await runOne(db, sourceKey, slugs)];
  }

  const keys =
    options.sources?.length
      ? options.sources.filter((k) => getAdapter(k))
      : adapters.map((a) => a.key);

  const parallel = options.parallel !== false;
  if (parallel) {
    return Promise.all(keys.map((key) => runOne(db, key, slugs)));
  }

  const results: SyncResult[] = [];
  for (const key of keys) {
    results.push(await runOne(db, key, slugs));
  }
  return results;
}
