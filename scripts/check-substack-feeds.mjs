// Live check of Substack feeds: does each one respond, is it really Substack,
// and when was the last post?
//
//   node --use-system-ca scripts/check-substack-feeds.mjs            (built-in catalog)
//   node --use-system-ca scripts/check-substack-feeds.mjs <file>     (one URL per line)
//   node --use-system-ca scripts/check-substack-feeds.mjs <url> ...  (URLs as arguments)
import { readFileSync } from "node:fs";

const STALE_DAYS = 120;
const args = process.argv.slice(2);

async function loadUrls() {
  if (args.length === 0) {
    const { SUBSTACK_FEED_CATALOG } = await import(
      "../src/lib/adapters/substack-feeds.ts"
    );
    return SUBSTACK_FEED_CATALOG.map((feed) => feed.url);
  }
  if (args.length === 1 && !/^https?:\/\//i.test(args[0])) {
    return readFileSync(args[0], "utf8")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => /^https?:\/\//i.test(line));
  }
  return args;
}

function decode(text) {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();
}

async function check(url) {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "DevArena/1.0 (+https://devarena.app)",
        Accept: "application/rss+xml, application/xml, text/xml, */*",
      },
      signal: AbortSignal.timeout(15_000),
    });
    const xml = await res.text();
    if (!res.ok) return { url, ok: false, why: `HTTP ${res.status}` };

    const items = xml.split(/<item>/).slice(1);
    if (items.length === 0) return { url, ok: false, why: "no items (not RSS?)" };

    const substack = /<generator>\s*Substack\s*<\/generator>/i.test(xml);
    const title = decode((xml.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1] ?? "");
    const dates = items
      .map((item) => Date.parse((item.match(/<pubDate>([^<]+)/) ?? [])[1] ?? ""))
      .filter((time) => !Number.isNaN(time));
    const latest = dates.length ? Math.max(...dates) : null;
    const ageDays = latest ? Math.round((Date.now() - latest) / 86_400_000) : null;
    const titles = items
      .slice(0, 3)
      .map((item) => decode((item.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1] ?? ""));

    return { url, ok: true, substack, title, count: items.length, ageDays, titles };
  } catch (error) {
    const cause = error?.cause?.code ?? error?.cause?.message;
    return { url, ok: false, why: `${error.message}${cause ? ` (${cause})` : ""}` };
  }
}

const urls = await loadUrls();
const results = [];
for (let i = 0; i < urls.length; i += 8) {
  results.push(...(await Promise.all(urls.slice(i, i + 8).map(check))));
}

let bad = 0;
for (const r of results) {
  if (!r.ok) {
    bad += 1;
    console.log(`FAIL   ${r.url}\n       ${r.why}`);
    continue;
  }
  const flags = [];
  if (!r.substack) flags.push("NOT-SUBSTACK");
  if (r.ageDays == null || r.ageDays > STALE_DAYS) flags.push("STALE");
  if (flags.length) bad += 1;
  console.log(
    `${flags.length ? "WARN  " : "OK    "} ${r.url}\n       ${r.title} | ${r.count} posts | last ${r.ageDays ?? "?"}d ago${flags.length ? ` | ${flags.join(", ")}` : ""}`,
  );
  for (const title of r.titles) console.log(`         - ${title}`);
}

console.log(`\n${results.length - bad} good, ${bad} need attention (of ${results.length})`);
process.exitCode = bad > 0 && args.length === 0 ? 1 : 0;
