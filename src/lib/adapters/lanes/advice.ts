import { CAREER_ROLES, INTEREST_KEYWORDS } from "@/lib/constants";
import type { ExperienceLevel, NormalizedContent } from "@/lib/types";

/** Core intent lexicon — used for query building and post-fetch classification. */
export const ADVICE_INTENT_PHRASES = [
  "career",
  "career path",
  "career advice",
  "getting started",
  "how to become",
  "should i become",
  "should you become",
  "why you should",
  "is it worth",
  "salary",
  "compensation",
  "junior",
  "beginner",
  "for beginners",
  "intermediate",
  "roadmap",
  "learning path",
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
  "portfolio",
  "how to get good at",
  "how to learn",
  "tips for",
  "advice for",
  " mentorship",
  "soft skills",
  "growth",
  "promotion",
] as const;

/** Pure tooling noise — reject unless advice intent also matches strongly. */
const TOOLING_ONLY_HINTS = [
  "install",
  "setup guide",
  "configuration",
  "deploy to",
  "dockerfile",
  "kubectl apply",
  "npm install",
  "api reference",
  "changelog",
  "release notes",
  "vs code extension",
  "benchmark results",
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

export const ADVICE_BLOG_TAGS = [
  "career",
  "beginners",
  "career-advice",
  "programming-careers",
  "motivation",
  "interview",
  "junior-developer",
  "learning",
  "productivity",
] as const;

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
 * Build personalized Advice search queries from interests + careers + level.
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
  ].slice(0, 8);

  const seeds =
    roles.length > 0
      ? roles.map(labelForSlug)
      : ["software engineer", "developer"];

  const beginnerIntents = [
    "career path for beginners",
    "how to get started",
    "should I become a",
    "salary and job outlook",
    "roadmap for beginners",
    "first job tips",
    "day in the life",
    "will AI replace",
  ];
  const intermediateIntents = [
    "career growth mid level",
    "how to get promoted",
    "salary negotiation",
    "imposter syndrome",
    "switching careers into",
    "interview preparation",
    "how to get better at",
    "future of the role",
  ];
  const intents = level === "beginner" ? beginnerIntents : intermediateIntents;

  const queries: string[] = [];
  for (const role of seeds) {
    for (const intent of intents) {
      if (intent.includes("should I become") || intent.includes("become a")) {
        queries.push(`${intent} ${role}`);
      } else if (intent.includes("how to get better")) {
        const skillHint =
          INTEREST_KEYWORDS[
            options.interests?.find((s) => INTEREST_KEYWORDS[s]) ?? ""
          ]?.[0] ?? role;
        queries.push(`how to get good at ${skillHint} for ${role}`);
      } else {
        queries.push(`${role} ${intent}`);
      }
    }
  }

  // Always include a few evergreen advice queries.
  queries.push(
    "software engineer career advice beginners",
    "junior developer motivation and growth",
    "tech career roadmap 2025 2026",
  );

  return uniqueQueries(queries, options.limit ?? 10);
}

export function adviceRedditSubs(limit = 8): string[] {
  return [...ADVICE_SUBREDDITS].slice(0, limit);
}

export function adviceBlogTags(
  interests: string[] = [],
  careers: string[] = [],
  limit = 8,
): string[] {
  const tags = new Set<string>(ADVICE_BLOG_TAGS);
  const seeds = [...interests, ...careers].slice(0, 6);
  for (const slug of seeds) {
    tags.add("beginners");
    tags.add(slug.replace(/-/g, ""));
    const kw = INTEREST_KEYWORDS[slug]?.[0];
    if (kw) {
      tags.add(
        kw
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      );
    }
  }
  return [...tags].slice(0, limit);
}

/** YouTube channel IDs useful as Advice RSS fallback (education / career-adjacent). */
export const ADVICE_YOUTUBE_CHANNELS = [
  "UC8butISFwT-Wl7EV0hUK0BQ", // freeCodeCamp
  "UC29ju8bIPH5as8OGnQzwJyA", // Traversy Media
  "UCsBjURrPoezykLs9EqgamOA", // Fireship
  "UC9-y-6csu5WGm3I8ynTs6RA", // Computerphile / CS education-adjacent from catalog
  "UCSHZKyawb77ixDdsGog4iWA", // Two Minute Papers / AI outlook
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

  const raw = hits / 6;
  if (toolingHits >= 2 && hits < 2) return 0;
  return Math.max(0, Math.min(1, raw - toolingHits * 0.08));
}

/** Keep only items that clearly match Advice intent. */
export function keepAdviceMatched(
  item: Pick<
    NormalizedContent,
    "title" | "description" | "bodyPreview" | "tags" | "topics"
  >,
  minScore = 0.2,
): boolean {
  return scoreAdviceIntent(item) >= minScore;
}

/** Stamp lane + advice tag onto normalized items. */
export function stampAdviceLane(
  items: NormalizedContent[],
): NormalizedContent[] {
  return items
    .filter((item) => keepAdviceMatched(item))
    .map((item) => ({
      ...item,
      contentLane: "advice" as const,
      tags: Array.from(
        new Set([...(item.tags ?? []), "lane:advice", "career-advice"]),
      ),
    }));
}
