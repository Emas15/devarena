/**
 * Offline checks for the built-in Substack newsletter list (no network).
 * Run: node scripts/test-substack-feeds.mjs
 * Live check (are the feeds still alive?): node --use-system-ca scripts/check-substack-feeds.mjs
 */
import assert from "node:assert/strict";
import { INTEREST_CATEGORIES } from "../src/lib/constants.ts";
import {
  SUBSTACK_FEED_CATALOG,
  feedKey,
  resolveSubstackFeeds,
  substackFeedsFor,
} from "../src/lib/adapters/substack-feeds.ts";

const slugs = INTEREST_CATEGORIES.flatMap((c) => c.interests.map((i) => i.slug));
const known = new Set(slugs);

// --- every entry is well formed and only names real interests
{
  const seen = new Set();
  for (const feed of SUBSTACK_FEED_CATALOG) {
    assert.match(feed.url, /^https:\/\/[^/]+\/feed$/, `bad feed URL: ${feed.url}`);
    assert.ok(feed.name.trim(), `missing name: ${feed.url}`);
    assert.ok(!seen.has(feedKey(feed.url)), `duplicate feed: ${feed.url}`);
    seen.add(feedKey(feed.url));

    assert.ok(feed.topics.length >= 1, `${feed.name} needs at least one topic`);
    assert.ok(feed.topics.length <= 3, `${feed.name} has too many fixed topics`);
    for (const slug of [...feed.topics, ...(feed.also ?? [])]) {
      assert.ok(known.has(slug), `${feed.name}: unknown interest "${slug}"`);
    }
    for (const slug of feed.also ?? []) {
      assert.ok(!feed.topics.includes(slug), `${feed.name}: "${slug}" is in both lists`);
    }
  }
}

// --- whatever a user picks at onboarding, there is something to fetch
{
  // Azure has no healthy dedicated Substack; it is served by general cloud feeds.
  const noDedicatedFeed = new Set(["azure"]);
  for (const slug of slugs) {
    const feeds = substackFeedsFor([slug]);
    assert.ok(feeds.length >= 1, `no newsletter is fetched for ${slug}`);
    if (noDedicatedFeed.has(slug)) continue;
    assert.ok(
      feeds.some((feed) => feed.topics.includes(slug)),
      `no newsletter is dedicated to ${slug}`,
    );
  }
}

// --- selection follows the interests
{
  assert.deepEqual(substackFeedsFor([]), [], "no interests → no built-in feeds");
  assert.deepEqual(substackFeedsFor(["not-a-real-interest"]), []);

  const blockchain = substackFeedsFor(["blockchain"]);
  assert.ok(blockchain.length >= 2);
  assert.ok(
    blockchain.every((feed) => feed.topics.includes("blockchain")),
    "a blockchain-only user must not pull unrelated newsletters",
  );

  const one = substackFeedsFor(["data-engineering"]).length;
  const two = substackFeedsFor(["data-engineering", "cybersecurity"]).length;
  assert.ok(two > one, "more interests → more newsletters");
  assert.ok(
    substackFeedsFor(slugs).length === SUBSTACK_FEED_CATALOG.length,
    "all interests → the whole catalog (no orphan feeds)",
  );
}

// --- extra feeds from SUBSTACK_FEEDS
{
  const pragmatic = "https://newsletter.pragmaticengineer.com/feed";
  const custom = "https://example.substack.com/feed";

  // already picked for this interest → not fetched twice, even written differently
  const backend = resolveSubstackFeeds(["backend-development"], [
    pragmatic.toUpperCase() + "/",
    custom,
    custom,
  ]);
  const keys = backend.map((feed) => feedKey(feed.url));
  assert.equal(new Set(keys).size, keys.length, "feeds must be unique");
  assert.equal(keys.filter((key) => key === feedKey(pragmatic)).length, 1);

  // unknown feed → kept, no fixed topics (tagged by keywords in the adapter)
  const extra = backend.find((feed) => feed.url === custom);
  assert.ok(extra, "custom feed must be kept");
  assert.deepEqual(extra.topics, []);

  // a built-in feed listed by hand is fetched even for other interests,
  // and keeps its topics
  const forced = resolveSubstackFeeds(["blockchain"], [pragmatic]);
  const forcedEntry = forced.find((feed) => feedKey(feed.url) === feedKey(pragmatic));
  assert.ok(forcedEntry, "hand-listed built-in feed must be fetched");
  assert.ok(forcedEntry.topics.includes("backend-development"));

  assert.deepEqual(resolveSubstackFeeds([], []), []);
}

console.log(
  `substack feeds: ${SUBSTACK_FEED_CATALOG.length} newsletters cover ${slugs.length} interests — all checks passed`,
);
