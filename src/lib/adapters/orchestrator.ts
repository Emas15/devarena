import { INTEREST_KEYWORDS } from "@/lib/constants";
import {
  emptyResult,
  toUpsertRow,
  type AdapterFetchContext,
} from "@/lib/adapters/base";
import { adapters, getAdapter } from "@/lib/adapters/index";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient as createServerClient } from "@/lib/supabase/server";
import type { ContentLane, NormalizedContent, SyncResult } from "@/lib/types";

type DbClient = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  from: (table: string) => any;
};

export type SyncOptions = {
  /** Cap interest slugs for faster refresh while staying user-relevant. */
  maxInterests?: number;
  /** Run these adapter keys only (parallel). */
  sources?: string[];
  /** Parallel adapter runs (default true). */
  parallel?: boolean;
  /** Skills (default) vs Advice corpus ingest. */
  lane?: ContentLane;
  careers?: string[];
  experienceLevel?: string | null;
};

const ADVICE_SOURCES = ["reddit", "youtube", "medium", "devto"] as const;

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

function rowKey(row: Record<string, unknown>) {
  return `${String(row.source)}:${String(row.content_hash)}`;
}

async function loadExistingKeys(
  db: DbClient,
  rows: Record<string, unknown>[],
): Promise<Set<string>> {
  const hashes = [
    ...new Set(rows.map((r) => String(r.content_hash)).filter(Boolean)),
  ];
  if (!hashes.length) return new Set();

  const existing = new Set<string>();
  // Chunk hash lookups to stay under URL/body limits.
  for (let i = 0; i < hashes.length; i += 100) {
    const slice = hashes.slice(i, i + 100);
    const { data, error } = await db
      .from("content_items")
      .select("source, content_hash")
      .in("content_hash", slice);
    if (error || !data) continue;
    for (const row of data as Array<{ source: string; content_hash: string }>) {
      existing.add(`${row.source}:${row.content_hash}`);
    }
  }
  return existing;
}

/**
 * Insert new rows with fresh retrieved_at; update existing WITHOUT bumping
 * retrieved_at so refresh doesn't fake "everything is new".
 */
async function upsertItems(
  db: DbClient,
  items: NormalizedContent[],
): Promise<{
  upserted: number;
  inserted: number;
  updated: number;
  skipped: number;
  error?: string;
}> {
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
    return { upserted: 0, inserted: 0, updated: 0, skipped };
  }

  const existingKeys = await loadExistingKeys(db, rows);
  const novel: Record<string, unknown>[] = [];
  const known: Record<string, unknown>[] = [];

  for (const row of rows) {
    if (existingKeys.has(rowKey(row))) {
      // Preserve original retrieved_at — omit so ON CONFLICT UPDATE leaves it.
      const { retrieved_at: _drop, ...rest } = row;
      known.push(rest);
    } else {
      novel.push(row);
    }
  }

  let inserted = 0;
  let updated = 0;
  const errors: string[] = [];

  async function writeChunk(
    chunk: Record<string, unknown>[],
    kind: "insert" | "update",
  ) {
    if (!chunk.length) return;
    for (let i = 0; i < chunk.length; i += UPSERT_CHUNK) {
      const slice = chunk.slice(i, i + UPSERT_CHUNK);
      const { error } = await db.from("content_items").upsert(slice, {
        onConflict: "source,content_hash",
        ignoreDuplicates: false,
      });
      if (error) {
        for (const row of slice) {
          const one = await db.from("content_items").upsert(row, {
            onConflict: "source,content_hash",
            ignoreDuplicates: false,
          });
          if (one.error) {
            skipped += 1;
            if (errors.length < 3) errors.push(one.error.message);
          } else if (kind === "insert") {
            inserted += 1;
          } else {
            updated += 1;
          }
        }
      } else if (kind === "insert") {
        inserted += slice.length;
      } else {
        updated += slice.length;
      }
    }
  }

  await writeChunk(novel, "insert");
  await writeChunk(known, "update");

  return {
    upserted: inserted + updated,
    inserted,
    updated,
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
  ctx: AdapterFetchContext,
): Promise<SyncResult> {
  const adapter = getAdapter(key);
  if (!adapter) return emptyResult(key, "Unknown adapter");

  if (
    ctx.lane === "advice" &&
    !ADVICE_SOURCES.includes(key as (typeof ADVICE_SOURCES)[number])
  ) {
    return emptyResult(key, "Skipped — not an Advice-lane source");
  }

  try {
    const fetched = await adapter.fetch(slugs, ctx);
    const write = await upsertItems(db, fetched.items);

    const combinedError = [fetched.error, write.error]
      .filter(Boolean)
      .join("; ");

    const status: "ok" | "error" | "partial" =
      combinedError && write.inserted === 0 && fetched.items.length === 0
        ? "error"
        : combinedError
          ? "partial"
          : "ok";

    await updateSourceStatus(db, key, status, combinedError || undefined);

    return {
      source: key,
      fetched: fetched.items.length,
      upserted: write.upserted,
      inserted: write.inserted,
      updated: write.updated,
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
  const lane: ContentLane =
    options.lane === "advice" ? "advice" : "skills";
  const ctx: AdapterFetchContext = {
    lane,
    careers: options.careers,
    experienceLevel: options.experienceLevel,
  };

  if (sourceKey) {
    return [await runOne(db, sourceKey, slugs, ctx)];
  }

  const defaultSources =
    lane === "advice"
      ? [...ADVICE_SOURCES]
      : adapters.map((a) => a.key);

  const keys = options.sources?.length
    ? options.sources.filter((k) => getAdapter(k))
    : defaultSources;

  const parallel = options.parallel !== false;
  if (parallel) {
    return Promise.all(keys.map((key) => runOne(db, key, slugs, ctx)));
  }

  const results: SyncResult[] = [];
  for (const key of keys) {
    results.push(await runOne(db, key, slugs, ctx));
  }
  return results;
}
