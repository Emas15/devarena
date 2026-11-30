/**
 * Live check of the "Most Popular" fetchers against the real APIs.
 * Prints what a user would see, so ranking quality can be judged by eye.
 *
 *   node scripts/check-popular-live.mjs [interest-slug] [window] [source,source]
 *   node scripts/check-popular-live.mjs devops alltime hackernews,github
 *
 * Needs network. Reads optional keys from .env.local (never prints them).
 * Behind a TLS-inspecting antivirus/proxy, run with: node --use-system-ca …
 */
import { fetchPopularUnit, POPULAR_SOURCES } from "../src/lib/popular/index.ts";

try {
  process.loadEnvFile(".env.local");
} catch {
  // no local env file — public sources still work
}

const slug = process.argv[2] || "devops";
const window = process.argv[3] || "alltime";
const sources = process.argv[4] ? process.argv[4].split(",") : POPULAR_SOURCES;

const env = {
  youtubeApiKey: process.env.YOUTUBE_API_KEY,
  githubToken: process.env.GITHUB_TOKEN,
  redditClientId: process.env.REDDIT_CLIENT_ID,
  redditClientSecret: process.env.REDDIT_CLIENT_SECRET,
  redditUserAgent: process.env.REDDIT_USER_AGENT,
};

const fmt = (n) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(n);

let failures = 0;
for (const source of sources) {
  const started = Date.now();
  const res = await fetchPopularUnit(source, slug, window, { env });
  console.log(
    `\n=== ${source} · ${slug} · ${window} — ${res.items.length} items in ${Date.now() - started}ms`,
  );
  if (res.note) console.log(`    note: ${res.note}`);
  for (const err of res.errors) {
    console.log(`    error: ${err}`);
    failures += 1;
  }
  for (const item of res.items.slice(0, 14)) {
    const metrics = item.metrics.map((m) => `${fmt(m.value)} ${m.key}`).join(" · ");
    const date = item.publishedAt ? item.publishedAt.slice(0, 10) : "          ";
    console.log(
      `    ${item.score.toFixed(2)} [${item.kind.padEnd(10)}] ${date} | ${metrics} | ${item.title.slice(0, 92)}`,
    );
  }
}
console.log(failures ? `\n${failures} error(s) reported above.` : "\nAll requested sources answered.");
