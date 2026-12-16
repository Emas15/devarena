#!/usr/bin/env node
/**
 * Exercise /api/popular against a running server.
 *
 *   node scripts/check-popular-api.mjs cache [baseUrl] [window] [source,source]
 *       cold load, cached load, refresh (POST) and the load after it
 *   node scripts/check-popular-api.mjs list  [baseUrl] [window] [count]
 *       the merged ranking exactly as the page builds it, per tab
 *
 * Needs a session cookie unless the server runs in demo mode.
 */
import { dedupeItems, diversify } from "../src/lib/popular/quality.ts";
import { POPULAR_SOURCES, tabOfKind } from "../src/lib/popular/types.ts";

const mode = process.argv[2] || "cache";
const base = process.argv[3] || "http://localhost:3000";
const window = process.argv[4] || "trending";

async function call(method, source) {
  const started = Date.now();
  const res =
    method === "GET"
      ? await fetch(`${base}/api/popular?source=${source}&window=${window}`)
      : await fetch(`${base}/api/popular`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ source, window }),
        });
  const body = await res.json().catch(() => ({}));
  return { ms: Date.now() - started, status: res.status, body };
}

function describe(units = []) {
  return units
    .map(
      (u) =>
        `${u.interest}=${u.items.length}` +
        (u.fetchedAt ? `@${u.fetchedAt.slice(11, 19)}` : "") +
        (u.error ? ` !${u.error.slice(0, 40)}` : "") +
        (u.note ? ` ~${u.note.slice(0, 40)}` : ""),
    )
    .join("  ");
}

if (mode === "cache") {
  const sources = (process.argv[5] || POPULAR_SOURCES.join(",")).split(",");
  for (const source of sources) {
    console.log(`\n== ${source} · ${window}`);
    const cold = await call("GET", source);
    console.log(`GET #1  ${cold.status} ${cold.ms}ms  ${describe(cold.body.units)}`);
    const warm = await call("GET", source);
    console.log(`GET #2  ${warm.status} ${warm.ms}ms  ${describe(warm.body.units)}`);
    const post = await call("POST", source);
    const { expired, fresh, retried, nextEligibleInSeconds } = post.body;
    console.log(
      `POST    ${post.status} ${post.ms}ms  expired=${expired} fresh=${fresh} retried=${retried} next=${nextEligibleInSeconds}s`,
    );
    const after = await call("GET", source);
    console.log(`GET #3  ${after.status} ${after.ms}ms  ${describe(after.body.units)}`);
  }
} else {
  const count = Number(process.argv[5]) || 25;
  const results = await Promise.all(POPULAR_SOURCES.map((s) => call("GET", s)));
  const items = dedupeItems(
    results.flatMap((r) => (r.body.units ?? []).flatMap((u) => u.items)),
  );
  for (const tab of ["content", "resources"]) {
    const ranked = diversify(items.filter((i) => tabOfKind(i.kind) === tab), 150);
    console.log(`\n== ${tab} · ${window} · ${ranked.length} items`);
    ranked.slice(0, count).forEach((item, i) => {
      const metrics = item.metrics.map((m) => `${m.key}=${m.value}`).join(" ");
      console.log(
        `${String(i + 1).padStart(2)} ${item.score.toFixed(2)} ${item.source.padEnd(10)} ${item.kind.padEnd(10)} ${item.interest.padEnd(20)} ${(item.publishedAt ?? "").slice(0, 10)} ${metrics}\n      ${item.title.slice(0, 110)}`,
      );
    });
  }
}
