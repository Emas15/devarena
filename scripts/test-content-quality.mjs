/**
 * Lightweight assertions for Phase 1 content-quality helpers.
 * Run: node scripts/test-content-quality.mjs
 */
import assert from "node:assert/strict";

function canonicalUrl(raw) {
  try {
    const u = new URL(raw.trim());
    u.hash = "";
    u.hostname = u.hostname.replace(/^www\./i, "").toLowerCase();
    for (const key of [...u.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid|mc_|ref$|si$)/i.test(key)) {
        u.searchParams.delete(key);
      }
    }
    const path = u.pathname.replace(/\/+$/, "") || "/";
    return `${u.protocol}//${u.hostname}${path}${u.search}`.toLowerCase();
  } catch {
    return raw.trim().toLowerCase().replace(/\/+$/, "");
  }
}

function normalizeTitle(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function contentDedupeKey(item) {
  const url = canonicalUrl(item.originalUrl || "");
  if (url) return `url:${item.source}:${url}`;
  return `ta:${item.source}:${normalizeTitle(item.title)}|${(item.authorName || "").toLowerCase().trim()}`;
}

function dedupeByCanonical(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const key = contentDedupeKey(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function readingMinutesFromText(text) {
  if (!text) return null;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words < 120) return null;
  return Math.max(1, Math.ceil(words / 200));
}

function formatFeedDate(date, now = Date.now()) {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  const diff = now - d.getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function keepYouTubeByAge(publishedAt, title, now = Date.now()) {
  if (!publishedAt) return true;
  const age = now - new Date(publishedAt).getTime();
  if (age <= 365.25 * 86_400_000) return true;
  return /\b(roadmap|guide|tutorial|career|beginner|fundamentals|complete course)\b/i.test(
    title,
  );
}

// --- tests ---
assert.equal(
  canonicalUrl("https://www.Example.com/post/?utm_source=x&id=1"),
  "https://example.com/post?id=1",
);

const duped = dedupeByCanonical([
  {
    source: "medium",
    originalUrl: "https://example.com/a?utm_campaign=1",
    title: "Hello",
    authorName: "A",
  },
  {
    source: "medium",
    originalUrl: "https://www.example.com/a/",
    title: "Hello again",
    authorName: "B",
  },
  {
    source: "devto",
    originalUrl: "https://example.com/b",
    title: "Other",
    authorName: "C",
  },
]);
assert.equal(duped.length, 2);

assert.equal(readingMinutesFromText("short"), null);
assert.equal(
  readingMinutesFromText(Array(200).fill("word").join(" ")),
  1,
);

const now = Date.parse("2026-11-30T12:00:00Z");
assert.equal(formatFeedDate("2026-11-29T12:00:00Z", now), "1d ago");
assert.match(formatFeedDate("2026-10-01T12:00:00Z", now), /Oct/);

assert.equal(
  keepYouTubeByAge("2020-01-01T00:00:00Z", "Funny fail compilation", now),
  false,
);
assert.equal(
  keepYouTubeByAge("2020-01-01T00:00:00Z", "Complete React roadmap 2020", now),
  true,
);
assert.equal(
  keepYouTubeByAge("2026-06-01T00:00:00Z", "Random vlog", now),
  true,
);

function scoreFreshness(item, now = Date.now()) {
  const MS_DAY = 86_400_000;
  let publish = 0.2;
  if (item.published_at) {
    const ageDays = Math.max(0, (now - new Date(item.published_at).getTime()) / MS_DAY);
    publish = Math.max(0, Math.min(1, Math.exp(-ageDays / 43)));
  }
  let retrieved = 0;
  if (item.retrieved_at) {
    const ageHours = Math.max(0, (now - new Date(item.retrieved_at).getTime()) / 3_600_000);
    retrieved = Math.max(0, Math.min(1, Math.exp(-ageHours / 20)));
  }
  return Math.max(0, Math.min(1, publish * 0.35 + retrieved * 0.65));
}

const nowFresh = Date.parse("2026-11-30T12:00:00Z");
const freshSynced = scoreFreshness(
  {
    published_at: "2025-01-01T00:00:00Z",
    retrieved_at: "2026-11-30T11:30:00Z",
  },
  nowFresh,
);
const staleSynced = scoreFreshness(
  {
    published_at: "2025-01-01T00:00:00Z",
    retrieved_at: "2026-10-01T00:00:00Z",
  },
  nowFresh,
);
assert.ok(freshSynced > staleSynced, "just-synced items outrank stale retrieves");

console.log("content-quality tests: ok");
