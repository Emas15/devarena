import { CAREER_ROLES, INTEREST_KEYWORDS } from "@/lib/constants";
import type { ExperienceLevel, NormalizedContent } from "@/lib/types";

/** Core intent lexicon — used for query building and post-fetch classification. */
export const ADVICE_INTENT_PHRASES = [
  "career",
  "career path",
  "career advice",
  "getting started",
  "get started",
  "how to become",
  "how to start",
  "should i become",
  "should you become",
  "why you should",
  "is it worth",
  "salary",
  "compensation",
  "junior",
  "beginner",
  "for beginners",
  "from scratch",
  "intermediate",
  "roadmap",
  "learning path",
  "learn to",
  "learning",
  "first job",
  "land a job",
  "break into",
  "switch careers",
  "career change",
  "imposter syndrome",
  "impostor syndrome",
  "motivation",
  "day in the life",
  "what does a",
  "ai replacing",
  "will ai replace",
  "future of",
  "job market",
  "interview",
  "resume",
  "cv ",
  "portfolio",
  "how to get good at",
  "how to learn",
  "how i learned",
  "tips for",
  "tips to",
  "advice for",
  " mentorship",
  "soft skills",
  "growth",
  "promotion",
  "self taught",
  "self-taught",
  "bootcamp",
  "study plan",
  "what to learn",
  "skills you need",
  "mistakes",
  "lessons learned",
  "my journey",
  "from zero",
  "no experience",
  "entry level",
  "entry-level",
  "guide for",
  "complete guide",
  "ultimate guide",
  "2024",
  "2025",
  "2026",
] as const;

/** Pure tooling noise — reject unless advice intent also matches. */
const TOOLING_ONLY_HINTS = [
  "kubectl apply",
  "dockerfile",
  "npm install",
  "api reference",
  "changelog",
  "release notes",
  "benchmark results",
  "stack trace",
];

export const ADVICE_SUBREDDITS = [
  "cscareerquestions",
  "careerguidance",
  "learnprogramming",
  "ExperiencedDevs",
  "cscareerquestionsEU",
  "ITCareerQuestions",
  "AskProgramming",
  "developersIndia",
  "csMajors",
] as const;

/** High-yield DEV/Medium tags for tips / roadmaps / careers. */
/** Generic career tags — always useful, but never alone without interest tags. */
export const ADVICE_BLOG_TAGS = [
  "career",
  "beginners",
  "career-advice",
  "programming-careers",
  "interview",
  "junior-developer",
  "learning",
  "roadmap",
  "selftaught",
  "coding",
  "tips",
] as const;

/** Drop pure life/motivation spam that isn't tech-career advice. */
const LIFE_SPAM_HINTS = [
  "grief",
  "gunung",
  "hobby when nothing",
  "nice to you has good intentions",
  "fitness",
  "relationships",
  "put effort into my life",
  "science stream",
  "almost 30 and feel",
  "burnout kok",
];

const TECH_CAREER_HINTS = [
  "developer",
  "engineer",
  "engineering",
  "programming",
  "programmer",
  "software",
  "coding",
  "coder",
  "tech ",
  " tech",
  "cs ",
  "computer science",
  "devops",
  "frontend",
  "backend",
  "full stack",
  "fullstack",
  "data engineer",
  "data science",
  "machine learning",
  "cybersecurity",
  "junior",
  "senior",
  "internship",
  "interview",
  "leetcode",
  "roadmap",
  "bootcamp",
  "github",
  "portfolio",
  "salary",
  "faang",
  "startup",
  "webdev",
  "javascript",
  "python",
  "react",
  "sql",
  "cloud",
  "aws",
  "kubernetes",
];

/** Friendly labels for interest/career slugs used in search queries. */
const ROLE_QUERY_LABELS: Record<string, string> = {
  "frontend-engineer": "frontend engineer",
  "backend-engineer": "backend engineer",
  "full-stack-engineer": "full stack engineer",
  "software-engineer": "software engineer",
  "data-engineer": "data engineer",
  "data-engineering": "data engineering",
  "ai-engineer": "AI engineer",
  "machine-learning-engineer": "machine learning engineer",
  "devops-engineer": "devops engineer",
  "cloud-engineer": "cloud engineer",
  "cybersecurity-engineer": "cybersecurity engineer",
  "frontend-development": "frontend developer",
  "backend-development": "backend developer",
  "mobile-development": "mobile developer",
  devops: "devops engineer",
  "cloud-computing": "cloud engineer",
  "machine-learning": "machine learning engineer",
  "artificial-intelligence": "AI engineer",
  cybersecurity: "cybersecurity",
  "system-design": "system design career",
  algorithms: "coding interview",
  databases: "database engineer",
  "web-development": "web developer",
};

function levelBucket(
  experienceLevel?: ExperienceLevel | string | null,
): "beginner" | "intermediate" {
  if (
    experienceLevel === "intermediate" ||
    experienceLevel === "advanced" ||
    experienceLevel === "professional"
  ) {
    return "intermediate";
  }
  return "beginner";
}

function labelForSlug(slug: string): string {
  if (ROLE_QUERY_LABELS[slug]) return ROLE_QUERY_LABELS[slug];
  const career = CAREER_ROLES.find((r) => r.slug === slug);
  if (career) return career.name.toLowerCase();
  return slug.replace(/-/g, " ");
}

function uniqueQueries(queries: string[], limit: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const q of queries) {
    const key = q.toLowerCase().trim().replace(/\s+/g, " ");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(key);
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Build personalized Advice search queries — keep small for fast YouTube refresh.
 */
export function buildAdviceSearchQueries(options: {
  interests?: string[];
  careers?: string[];
  experienceLevel?: ExperienceLevel | string | null;
  limit?: number;
}): string[] {
  const level = levelBucket(options.experienceLevel);
  const roles = [
    ...(options.careers ?? []),
    ...(options.interests ?? []),
  ].slice(0, 3);

  const seeds =
    roles.length > 0
      ? roles.map(labelForSlug)
      : ["software engineer", "developer"];

  const intents =
    level === "beginner"
      ? [
          "roadmap for beginners",
          "career path tips",
          "how to get started",
          "learning path",
        ]
      : [
          "career growth tips",
          "interview preparation",
          "roadmap",
          "how to get better",
        ];

  const queries: string[] = [];
  for (const role of seeds.slice(0, 2)) {
    for (const intent of intents.slice(0, 2)) {
      queries.push(`${role} ${intent}`);
    }
  }

  queries.push(
    "developer career roadmap tips",
    "junior developer advice learning path",
    "tech career getting started guide",
  );

  return uniqueQueries(queries, options.limit ?? 4);
}

export function adviceRedditSubs(limit = 5): string[] {
  return [...ADVICE_SUBREDDITS].slice(0, limit);
}

export function adviceBlogTags(
  interests: string[] = [],
  careers: string[] = [],
  limit = 10,
): string[] {
  // Interest/career tags first so different users fetch different corpora.
  const prioritized: string[] = [];
  const seen = new Set<string>();
  const push = (tag: string) => {
    const t = tag.trim().toLowerCase();
    if (!t || seen.has(t)) return;
    seen.add(t);
    prioritized.push(t);
  };

  for (const slug of [...interests, ...careers].slice(0, 6)) {
    push(slug.replace(/-/g, ""));
    push(slug);
    for (const kw of (INTEREST_KEYWORDS[slug] ?? []).slice(0, 3)) {
      push(kw.toLowerCase().replace(/[^a-z0-9]+/g, ""));
      push(
        kw
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      );
    }
    push("career");
    push("roadmap");
    push("beginners");
  }

  for (const tag of ADVICE_BLOG_TAGS) push(tag);
  return prioritized.slice(0, limit);
}

/** YouTube channel IDs useful as Advice RSS fallback. */
export const ADVICE_YOUTUBE_CHANNELS = [
  "UC8butISFwT-Wl7EV0hUK0BQ", // freeCodeCamp
  "UC29ju8bIPH5as8OGnQzwJyA", // Traversy Media
  "UCsBjURrPoezykLs9EqgamOA", // Fireship
  "UC9-y-6csu5WGm3I8ynTs6RA",
  "UCSHZKyawb77ixDdsGog4iWA",
] as const;

/**
 * Score how clearly a piece is Advice/career intent.
 * Returns 0..1.
 */
export function scoreAdviceIntent(
  item: Pick<
    NormalizedContent,
    "title" | "description" | "bodyPreview" | "tags" | "topics"
  >,
): number {
  const hay = [
    item.title,
    item.description,
    item.bodyPreview,
    ...(item.tags ?? []),
    ...(item.topics ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  let hits = 0;
  for (const phrase of ADVICE_INTENT_PHRASES) {
    if (hay.includes(phrase.trim().toLowerCase())) hits += 1;
  }

  let toolingHits = 0;
  for (const t of TOOLING_ONLY_HINTS) {
    if (hay.includes(t)) toolingHits += 1;
  }

  // One lexicon hit is enough to keep (hits/8).
  const raw = hits / 8;
  if (toolingHits >= 2 && hits < 1) return 0;
  return Math.max(0, Math.min(1, raw - toolingHits * 0.05));
}

/** Keep items that match Advice intent (lenient by default). */
export function keepAdviceMatched(
  item: Pick<
    NormalizedContent,
    "title" | "description" | "bodyPreview" | "tags" | "topics"
  >,
  minScore = 0.08,
): boolean {
  return scoreAdviceIntent(item) >= minScore;
}

export type StampAdviceOptions = {
  /** Trust the fetch source (advice sub/tag/query) — only drop hard tooling noise. */
  trustSource?: boolean;
  /**
   * Used to prefer interest-relevant items during THIS user's sync.
   * Never written onto shared content_items.topics (that made every account identical).
   */
  interestSlugs?: string[];
};

function adviceHay(
  item: Pick<
    NormalizedContent,
    "title" | "description" | "bodyPreview" | "tags"
  >,
): string {
  return [
    item.title,
    item.description,
    item.bodyPreview,
    ...(item.tags ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

/** True when content is tech/career — not generic life motivation. */
export function isTechCareerAdvice(
  item: Pick<
    NormalizedContent,
    "title" | "description" | "bodyPreview" | "tags"
  >,
): boolean {
  const hay = adviceHay(item);
  if (LIFE_SPAM_HINTS.some((h) => hay.includes(h))) return false;
  if (TECH_CAREER_HINTS.some((h) => hay.includes(h))) return true;
  // Soft pass: career lexicon + programming-ish tags.
  const tags = (item.tags ?? []).map((t) => t.toLowerCase());
  if (
    tags.some((t) =>
      /career|programming|developer|coding|interview|roadmap|webdev|devops|python|javascript/.test(
        t,
      ),
    )
  ) {
    return true;
  }
  return scoreAdviceIntent(item) >= 0.25;
}

/** How well advice text matches a user's interests (0+). */
export function scoreAdviceInterestFit(
  item: Pick<
    NormalizedContent,
    "title" | "description" | "bodyPreview" | "tags" | "topics"
  >,
  interestSlugs: string[],
): number {
  if (!interestSlugs.length) return 0;
  const hay = adviceHay(item);
  let score = 0;
  for (const slug of interestSlugs) {
    const phrase = slug.replace(/-/g, " ");
    if (phrase.length > 2 && hay.includes(phrase)) score += 3;
    if ((item.topics ?? []).includes(slug)) score += 4;
    for (const kw of INTEREST_KEYWORDS[slug] ?? []) {
      const k = kw.toLowerCase();
      if (k.length < 3) continue;
      if (hay.includes(k)) score += k.includes(" ") ? 2.5 : 1.4;
    }
  }
  return score;
}

/** Stamp lane + advice tag onto normalized items. */
export function stampAdviceLane(
  items: NormalizedContent[],
  options: StampAdviceOptions = {},
): NormalizedContent[] {
  const trust = Boolean(options.trustSource);
  const interestSlugs = (options.interestSlugs ?? []).slice(0, 6);

  const filtered = items.filter((item) => {
    if (!isTechCareerAdvice(item)) return false;
    if (trust) {
      const hay = adviceHay(item);
      const tooling = TOOLING_ONLY_HINTS.filter((t) => hay.includes(t)).length;
      return tooling < 2;
    }
    return keepAdviceMatched(item, 0.08);
  });

  // Prefer interest-fit items when syncing for a user; keep some general career too.
  const ranked =
    interestSlugs.length > 0
      ? [...filtered].sort(
          (a, b) =>
            scoreAdviceInterestFit(b, interestSlugs) -
            scoreAdviceInterestFit(a, interestSlugs),
        )
      : filtered;

  const matched = ranked.filter(
    (item) => scoreAdviceInterestFit(item, interestSlugs) >= 1.2,
  );
  const general = ranked.filter(
    (item) => scoreAdviceInterestFit(item, interestSlugs) < 1.2,
  );
  // Keep personalization visible without emptying the sync for niche interests.
  // Tiny general buffer — large buffers flooded feeds with off-interest career spam.
  const kept =
    interestSlugs.length > 0
      ? [
          ...matched,
          ...general.slice(0, Math.min(3, Math.ceil(matched.length * 0.15))),
        ]
      : ranked;

  return kept.map((item) => {
    // Re-infer topics from CONTENT only — never the syncing user's interests.
    const topics = inferTopicsFromAdvice(item);
    return {
      ...item,
      contentLane: "advice" as const,
      topics,
      tags: Array.from(
        new Set([...(item.tags ?? []), "lane:advice", "career-advice"]),
      ),
    };
  });
}

function inferTopicsFromAdvice(
  item: Pick<
    NormalizedContent,
    "title" | "description" | "bodyPreview" | "tags"
  >,
): string[] {
  // Import cycle avoided: local lightweight match against INTEREST_KEYWORDS.
  const hay = adviceHay(item);
  const matched: Array<{ slug: string; score: number }> = [];
  for (const [slug, keywords] of Object.entries(INTEREST_KEYWORDS)) {
    let score = 0;
    if (hay.includes(slug.replace(/-/g, " "))) score += 2;
    for (const kw of keywords) {
      const k = kw.toLowerCase();
      if (k.length >= 3 && hay.includes(k)) score += 1;
    }
    if (score > 0) matched.push({ slug, score });
  }
  matched.sort((a, b) => b.score - a.score);
  return matched.slice(0, 5).map((m) => m.slug);
}
