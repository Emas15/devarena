/**
 * Offline tests for the "Most Popular" ranking rules (no network).
 * Imports the real TypeScript modules — Node strips the types.
 * Run: node scripts/test-popular.mjs
 *
 * Most cases are real titles that came back from the live APIs and were
 * misclassified or mis-ranked at some point while building this.
 */
import assert from "node:assert/strict";
import { INTEREST_CATEGORIES } from "../src/lib/constants.ts";
import { INTEREST_SOURCES, sourcesForInterest } from "../src/lib/popular/catalog.ts";
import {
  classifyLink,
  compileMatcher,
  decodeEntities,
  dedupeItems,
  diversify,
  isExamCram,
  isLearningRepo,
  isPromo,
  looksLikeShort,
  isoDurationMinutes,
  looksInflated,
  mostlyLatin,
  namesOtherLanguage,
  popularityScore,
  relevance,
  usefulness,
  videoSummary,
} from "../src/lib/popular/quality.ts";
import { REDDIT_UNAVAILABLE_NOTE, fetchReddit } from "../src/lib/popular/sources/reddit.ts";
import { tabOfKind } from "../src/lib/popular/types.ts";

// --- matcher: whole words, optional prefix, hyphen/space tolerant
{
  const m = compileMatcher(["react", "scal*", "rest api", "ai"]);
  assert.ok(m.test("Build Your Own React"));
  assert.ok(!m.test("A chain reaction in the lab"), "react must not match reaction");
  assert.ok(m.test("Scalability lessons from Discord"));
  assert.ok(m.test("Designing a REST-API that lasts"));
  assert.ok(m.test("AI agents in production"));
  assert.ok(!m.test("She said it was plain"), "ai must not match inside words");
  assert.equal(relevance("Build Your Own React", undefined, m), 1);
  assert.equal(relevance("Weekly notes", "all about react hooks", m), 0.8);
  assert.equal(relevance("Weekly notes", "gardening", m), 0);
}

// --- classification of link posts
const kind = (title, url, selfPost = false) => classifyLink({ title, url, selfPost });
assert.equal(
  kind(
    "Google Kubernetes Engine's third consecutive day of service disruption",
    "https://status.cloud.google.com/incident/container-engine/18005",
  ),
  "news",
);
assert.equal(
  kind("Why is Kubernetes getting so popular?", "https://stackoverflow.blog/2020/05/29/x/"),
  "article",
);
assert.equal(
  kind("The System Design Primer", "https://github.com/donnemartin/system-design-primer"),
  "list",
);
assert.equal(
  kind("React Native is now open source", "https://github.com/facebook/react-native"),
  "repo",
);
assert.equal(
  kind(
    "A senior engineer's guide to the system design interview",
    "https://interviewing.io/guides/system-design-interview",
  ),
  "guide",
);
assert.equal(kind("A Modern JavaScript Tutorial", "https://javascript.info/"), "guide");
assert.equal(kind("Learn CSS", "https://web.dev/learn/css/"), "guide");
assert.equal(kind("Some thread", "https://x.com/karpathy/status/1"), "post");
assert.equal(kind("A talk", "https://www.youtube.com/watch?v=abc"), "video");
assert.equal(
  kind("Ask HN: How do you learn system design?", "https://news.ycombinator.com/item?id=1", true),
  "discussion",
);
assert.equal(
  kind(
    "Removing User Interface Complexity, or Why React is Awesome",
    "https://jlongster.com/Removing-User-Interface-Complexity",
  ),
  "article",
  '"awesome" as an adjective is not a resource list',
);
assert.equal(
  kind("DigitalOcean acquires CSS-tricks", "https://css-tricks.com/css-tricks-is-joining-digitalocean/"),
  "news",
);
assert.equal(
  kind("Of course Kubernetes is hard", "https://example.com/post"),
  "article",
  '"of course" is not a course',
);
assert.equal(
  kind("Docker Hub Hacked – 190k accounts, GitHub tokens revoked", "https://news.ycombinator.com/item?id=2", true),
  "news",
  "self-posts can be news too",
);
assert.equal(tabOfKind("guide"), "resources");
assert.equal(tabOfKind("news"), "content");
// "machine learning" is a topic, not a sign of an explainer.
assert.equal(
  kind(
    "Apple's director of machine learning resigns due to return to office work",
    "https://www.theverge.com/x",
  ),
  "news",
);
assert.equal(kind("Lessons learned from 10 years of Rust", "https://example.com/a"), "article");
assert.equal(
  kind("Michael Nielsen took down his book on neural nets", "https://example.com/b"),
  "news",
  "news about a resource is not the resource",
);

// --- YouTube noise: Shorts and single-university exam cramming
assert.ok(looksLikeShort("AWS Just Made AWS Free (No Account Needed) #aws #devtools", 2.4));
assert.ok(looksLikeShort("Anything at all", 0.6));
assert.ok(!looksLikeShort("Kubernetes in 100 Seconds", 2.1, "2026-01-01T00:00:00Z"));
assert.ok(!looksLikeShort("C# in 100 Seconds", 2.4), "C# is a language, not a hashtag");
assert.ok(!looksLikeShort("Docker Crash Course #docker", 58));
assert.ok(
  looksLikeShort("Why Docker Made Such Big Changes?", 2.1, "2026-11-25T00:00:00Z"),
  "since Shorts grew to 3 minutes, a 2-minute upload is assumed to be one",
);
assert.ok(!looksLikeShort("What is a REST API?", 2.5, "2020-10-23T00:00:00Z"));
assert.ok(isExamCram("Machine Learning Module 3 – Important Numericals | SVM, Perceptron"));
assert.ok(isExamCram("Machine Learning Unit 6 ONE SHOT | SPPU ENDSEM EXAM | BE Computer"));
assert.ok(!isExamCram("AWS Certified Cloud Practitioner – Full Exam Course"));

// --- usefulness: durable beats newsy in the all-time view only
{
  const news = usefulness({ kind: "news", title: "X acquires Y", window: "alltime" });
  const essay = usefulness({ kind: "article", title: "How we scaled Postgres", window: "alltime" });
  assert.ok(news < 0.5 && essay > 1);
  assert.equal(usefulness({ kind: "news", title: "X acquires Y", window: "trending" }), 1);
  assert.ok(
    usefulness({ kind: "news", title: "X breached", window: "alltime", keepNews: true }) > news,
    "security/SRE interests keep incident write-ups",
  );
  assert.ok(
    usefulness({ kind: "video", title: "you need to learn MCP RIGHT NOW!!", window: "alltime" }) < 1,
  );
}

// --- cross-source scale: a 900-point HN essay and a 10M-view video are peers
{
  const hn = popularityScore("hackernews", "alltime", 900);
  const yt = popularityScore("youtube", "alltime", 10_000_000);
  assert.ok(Math.abs(hn - yt) < 0.25, `hn=${hn} yt=${yt}`);
  assert.ok(popularityScore("github", "alltime", 500) < popularityScore("github", "alltime", 50_000));
  assert.ok(popularityScore("youtube", "alltime", 1e12) <= 1.25);
  assert.equal(popularityScore("devto", "trending", 0), 0);
}

// --- star-farming guard (numbers from real "new repos" search results)
assert.ok(looksInflated({ stars: 136, forks: 1, ageDays: 17, text: "TwinFix tool" }));
assert.ok(looksInflated({ stars: 68, forks: 0, ageDays: 10, text: "devops sim" }));
assert.ok(!looksInflated({ stars: 23_500, forks: 834, ageDays: 345, text: "witr" }));
assert.ok(!looksInflated({ stars: 123, forks: 4, ageDays: 17, text: "db branch" }));
assert.ok(!looksInflated({ stars: 5000, forks: 20, ageDays: 3000, text: "old lib" }), "only young repos are judged");
assert.ok(looksInflated({ stars: 9000, forks: 900, ageDays: 20, text: "free download cracked activator" }));
assert.ok(!looksInflated({ stars: 46_700, forks: 6700, ageDays: 3000, text: "awesome cheatsheets" }));

// --- learning repo vs tool
assert.ok(isLearningRepo("90DaysOfDevOps devops learning"));
assert.ok(isLearningRepo("awesome-react react"));
assert.ok(isLearningRepo("devops-exercises"));
assert.ok(isLearningRepo("system-design-primer"));
assert.ok(isLearningRepo("free-thing", "A curated list of free things"));
assert.ok(
  !isLearningRepo("storybook react ui", "Storybook is the industry standard workshop for building UI"),
  "a product calling itself a workshop is not a course",
);
assert.ok(!isLearningRepo("kubernetes containers", "Production-Grade Container Scheduling and Management"));
assert.ok(
  !isLearningRepo(
    "tensorflow deep-learning machine-learning neural-network python",
    "An Open Source Machine Learning Framework for Everyone",
  ),
  "a field named '…-learning' in the topics does not make a library a course",
);
assert.ok(isLearningRepo("ML-For-Beginners machine-learning education"));
assert.ok(
  !isLearningRepo(
    "memos docker markdown note-taking notes self-hosted",
    "Memos is an open-source, self-hosted note-taking app",
  ),
  "a notes app is a tool",
);
assert.ok(!isLearningRepo("RuView esp32 iot self-learning wifi", "turns WiFi signals into spatial intelligence"));
assert.ok(isLearningRepo("cs229-lecture-notes"));

// --- misc helpers
assert.ok(mostlyLatin("Production-Grade Container Scheduling"));
assert.ok(!mostlyLatin("这里是GitHub的草场，也是戈戈圈爱好者的交流地"));
assert.ok(namesOtherLanguage("What is DevOps? DevOps Explained | Simplest Explanation in Hindi"));
assert.ok(namesOtherLanguage("Curso de Docker en Español"));
assert.ok(!namesOtherLanguage("Germany's Deutsche Bahn moves to Kubernetes"));
assert.ok(!namesOtherLanguage("Chinese room argument explained"));
assert.ok(
  namesOtherLanguage("De 6 horas para 40 segundos: como um índice de banco de dados salvou um job"),
);
assert.ok(namesOtherLanguage("Trocar de provedor não deveria ser uma dor de cabeça"));
assert.ok(!namesOtherLanguage("The de facto standard for API design, and why it is wrong"));
assert.ok(!namesOtherLanguage("Dockerizing Django with Postgres, Gunicorn, and Nginx"));
assert.ok(
  INTEREST_SOURCES["system-design"].exclude.test("Europe is scaling back GDPR and relaxing AI laws"),
);
assert.ok(INTEREST_SOURCES["system-design"].exclude.test("Guide to scaling engineering organizations"));
assert.ok(!INTEREST_SOURCES["system-design"].exclude.test("Scaling to 100k Users"));
assert.equal(
  videoSummary(
    "💰 Mentorship to six figure software engineer - https://calcur.tech/mentorship\n⚙️ Mind Map - https://calcur.tech/mindmap\n\nIn this video we build a REST API with FastAPI and explain every design decision.",
  ),
  "In this video we build a REST API with FastAPI and explain every design decision.",
);
assert.equal(videoSummary("Subscribe! https://x.y\nMerch: https://z"), undefined);
assert.equal(isoDurationMinutes("PT3H36M55S"), 216.9);
assert.equal(isoDurationMinutes("PT2M7S"), 2.1);
assert.equal(isoDurationMinutes(undefined), undefined);
assert.equal(decodeEntities("Docker &amp; Kubernetes: What&#39;s new"), "Docker & Kubernetes: What's new");
assert.ok(isPromo("Join the Algolia Agent Studio Challenge: $3,000 in Prizes!"));
assert.ok(!isPromo("The challenge of scaling Postgres"));

// --- merging
{
  const item = (id, source, interest, score, url) => ({
    id,
    source,
    kind: "article",
    interest,
    title: id,
    url: url ?? `https://example.com/${id}`,
    metrics: [],
    score,
  });
  const merged = dedupeItems([
    item("a", "hackernews", "devops", 0.7, "https://example.com/same?utm_source=x"),
    item("b", "devto", "cloud-computing", 0.9, "https://www.example.com/same/"),
    item("c", "devto", "devops", 0.5),
  ]);
  assert.equal(merged.length, 2);
  const same = merged.find((m) => m.id === "b");
  assert.ok(same, "higher score wins");
  assert.deepEqual(same.alsoIn, ["devops"], "the other interest is remembered");

  const many = [
    ...Array.from({ length: 6 }, (_, i) => item(`y${i}`, "youtube", "devops", 1.2 - i * 0.01)),
    ...Array.from({ length: 6 }, (_, i) => item(`h${i}`, "hackernews", "aws", 1.0 - i * 0.01)),
  ];
  const ordered = diversify(many);
  assert.equal(ordered.length, many.length, "diversify re-orders, never drops");
  assert.equal(ordered[0].id, "y0", "best item still leads");
  const firstSix = ordered.slice(0, 6).map((i) => i.source);
  assert.ok(firstSix.includes("hackernews"), `one source must not own the top: ${firstSix}`);
}

// --- catalog covers every interest the app offers, within API budgets
for (const category of INTEREST_CATEGORIES) {
  for (const { slug } of category.interests) {
    const cfg = INTEREST_SOURCES[slug];
    assert.ok(cfg, `catalog entry missing for ${slug}`);
    assert.ok(cfg.hn.length >= 1 && cfg.hn.length <= 5, `${slug}: 1–5 HN queries`);
    assert.ok(cfg.devto.length >= 1 && cfg.devto.length <= 3, `${slug}: 1–3 DEV tags`);
    assert.ok(cfg.github.length >= 1, `${slug}: GitHub topic`);
    assert.ok(cfg.reddit.length <= 3, `${slug}: ≤3 subreddits`);
    assert.ok(cfg.youtube.trim(), `${slug}: YouTube query`);
    assert.ok(cfg.match.length >= 5, `${slug}: relevance vocabulary`);
    const matcher = compileMatcher(cfg.match);
    for (const term of cfg.hn) {
      assert.ok(
        matcher.test(term.replace(/"/g, "")),
        `${slug}: HN query ${term} is not covered by its own match list`,
      );
    }
  }
}
assert.ok(INTEREST_SOURCES.devops.exclude.test("How To Terraform Venus (Quickly)"));
assert.ok(INTEREST_SOURCES.devops.exclude.test("We have TREES Now! - Plan B: Terraform #4"));
assert.ok(!INTEREST_SOURCES.devops.exclude.test("Complete Terraform Course - From BEGINNER to PRO!"));
assert.ok(INTEREST_SOURCES["frontend-development"].exclude.test("Kids React to the first iPhone"));
assert.ok(!INTEREST_SOURCES["frontend-development"].exclude.test("Build Your Own React"));
assert.ok(
  INTEREST_SOURCES["algorithms-and-data-structures"].exclude.test("How TikTok's algorithm figures you out"),
);
assert.ok(
  INTEREST_SOURCES["machine-learning"].exclude.test(
    "Two parallel neural ectoderm progenitors contribute to the developing brain",
  ),
);
assert.ok(!INTEREST_SOURCES["machine-learning"].exclude.test("Neural networks are clean"));
assert.equal(sourcesForInterest("rust-programming").hn[0], '"rust programming"');

// --- Reddit without credentials: a calm note, and no request at all
{
  const realFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    throw new Error("network must not be used");
  };
  try {
    const result = await fetchReddit("devops", "alltime", sourcesForInterest("devops"), {
      env: {},
    });
    assert.deepEqual(result, { items: [], errors: [], note: REDDIT_UNAVAILABLE_NOTE });
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = realFetch;
  }
}

console.log("popular tests: ok");
