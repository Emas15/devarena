/**
 * Relevance, classification and scoring for "Most Popular".
 *
 * Popularity alone is not usefulness: Hacker News' most-upvoted "kubernetes"
 * story is a 2018 outage notice. These helpers keep the raw numbers honest
 * (they are shown as-is) while ranking by popularity × relevance × durability.
 */
import { canonicalUrl, isClickbaitTitle } from "../content-quality.ts";
import type {
  PopularItem,
  PopularKind,
  PopularSource,
  PopularWindow,
} from "./types.ts";

// ---------------------------------------------------------------- relevance

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Whole-word matcher. `scal*` matches any ending; plain words also match a
 * simple plural. Spaces in a keyword match spaces or hyphens.
 */
export function compileMatcher(keywords: string[]): RegExp {
  const parts = keywords
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean)
    .map((k) => {
      const prefix = k.endsWith("*");
      const body = escapeRe(prefix ? k.slice(0, -1) : k).replace(
        /\s+/g,
        "[\\s-]+",
      );
      return prefix ? `${body}[a-z0-9-]*` : `${body}(?:s|es)?`;
    });
  if (!parts.length) return /$^/;
  return new RegExp(`(?<![a-z0-9])(?:${parts.join("|")})(?![a-z0-9])`, "i");
}

/** 1 = on-topic title · 0.8 = only the description/tags mention it · 0 = off-topic. */
export function relevance(
  title: string,
  extra: string | undefined,
  matcher: RegExp,
): number {
  if (matcher.test(title)) return 1;
  if (extra && matcher.test(extra)) return 0.8;
  return 0;
}

// ----------------------------------------------------------- classification

const RESOURCE_TITLE =
  /\b(handbook|e-?book|book|textbook|(?<!of )course|curriculum|cheat ?sheets?|roadmap|primer|by example|awesome list|field guide|guide|tutorial|lecture notes|lectures|syllabus|playground|study plan|reading list|crash course|workshop|bootcamp)\b|^(?:show hn: )?(?:awesome|learn) [\w.+#-]+|\bcs\d{2,3}[a-z]?\b/i;

const NEWS_TITLE =
  /\b(outage|downtime|is down|disruption|incident|acquir(?:e|es|ed|ing)|acquisition|raises? \$|series [a-e]|funding|ipo|layoffs?|lays? off|laid off|shut(?:s|ting)? down|sunset(?:s|ting)?|discontinu\w+|announc(?:e|es|ed|ing)|announcement|pricing|price (?:hike|increase|change)s?|fees?|lawsuit|sues?|sued|relicens\w+|licen[cs]e change|is now (?:open source|available|generally available|free)|now available|general availability|releas(?:e|es|ed)|launch(?:es|ed)?|introducing|deprecat\w+|end of life|eol|joins|resigns?|steps down|fired|banned|antitrust|earnings|valuation|merger|rebrand\w*|goes (?:public|open source)|open-?sourc(?:es|ed)|beta|is moving|moving (?:from|to|back)|cannot be|can't be|no longer|(?:is|are) (?:deleting|removing|ending|killing|blocking|dropping)|hacked|revoked|fails in|will (?:stop|start|no longer|now|be)|to (?:acquire|buy|shut|lay off|end|stop|remove|delete|drop)|ends? support|takedown|dmca|leak(?:s|ed)?|breach(?:es|ed)?)\b|\bv\d+(?:\.\d+)*\b|\b\d+\.\d+\.\d+\b/i;

const WITHDRAWN_TITLE =
  /\b(?:took|takes|taken|taking|pull(?:s|ed|ing)?) (?:down|offline)\b|\b(?:retract(?:s|ed)|withdr(?:aws|ew|awn)|unpublish(?:es|ed))\b/i;

const EVERGREEN_TITLE =
  /\b(how (?:to|i|we|it)|why|explain(?:ed|er|ing)?|introduction|intro to|lessons?|learn(?:ed|ings)?|^learning|build(?:ing)? (?:your own|a|an)|from scratch|deep dive|internals|under the hood|architecture|design(?:ing)?|patterns?|best practices|what (?:is|are|every|i)|things (?:i|you|we|every)|mistakes|pitfalls|post-?mortem|case study|notes on|101|fundamentals|basics|the art of|in[- ]depth|myths|fallacies|visual(?:ly|izing|ization)?|illustrated|understanding|anatomy of|a tour of|demystif\w+|tips|principles|considered harmful|you (?:don't|might not|probably don't) need|scaling|migrat\w+|debugging|optimi[sz]\w+|performance|years of|at scale)\b/i;

/** Applied to a repo's name + topics: these words there mean "learning material". */
const LEARNING_REPO_NAME =
  /\b(awesome|roadmaps?|interviews?|courses?|tutorials?|books?|guides?|handbook|cheat ?sheets?|cheatsheets?|checklist|exercises|practice|learn|learning|curriculum|papers|examples|primer|from scratch|\d+ ?days|questions|(?:lecture|study|course|class) notes|resources|best practices?|for beginners|education)\b/i;

/** Applied to a repo's description, where the same words are often incidental. */
const LEARNING_REPO_DESCRIPTION =
  /\b(awesome list|curated (?:list|collection)|a (?:curated )?(?:list|collection) of|roadmap|interview (?:questions|prep\w*)|free (?:courses?|books?|curriculum)|cheat ?sheets?|learn(?:ing)? (?:to|how|path|resources)|curriculum|for beginners|study (?:guide|plan)|step[- ]by[- ]step (?:guide|tutorial)s?|tutorials?)\b/i;

const FIELD_OF_LEARNING =
  /\b(machine|deep|reinforcement|supervised|unsupervised|self supervised|transfer|representation|federated|statistical|meta|active|few shot|zero shot|contrastive|continual|online|imitation|multi task|q)[\s-]+learning\b/gi;

const PROMO_TITLE =
  /\$\s?\d[\d,]*k?\s+in prizes|\bjoin (?:the|our)\b.*\b(?:challenge|hackathon)\b|\bgiveaway\b|\bwebinar\b|\bcoupon\b|\bdiscount code\b|\b\d+% off\b/i;

/** Contest announcements and promotions: popular, but not content. */
export function isPromo(title: string): boolean {
  return PROMO_TITLE.test(title);
}

const COURSE_TITLE =
  /\b(courses?|tutorial|bootcamp|crash course|full|complete|zero to|beginner to|for beginners|hours?|masterclass|workshop|lectures?|certification|one shot|learn)\b/i;

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return "";
  }
}

function isRepoUrl(url: string): boolean {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./i, "").toLowerCase();
    if (!/^(github\.com|gitlab\.com|codeberg\.org)$/.test(host)) return false;
    const segments = u.pathname.split("/").filter(Boolean);
    return segments.length === 2;
  } catch {
    return false;
  }
}

export function isXUrl(url: string): boolean {
  return /^(x\.com|twitter\.com|mobile\.twitter\.com)$/.test(hostOf(url));
}

export function isYouTubeUrl(url: string): boolean {
  return /^(youtube\.com|m\.youtube\.com|youtu\.be)$/.test(hostOf(url));
}

/** Split a repo identifier into words: `90DaysOfDevOps`, `docker_practice`. */
export function repoText(...parts: Array<string | undefined | null>): string {
  return parts
    .filter(Boolean)
    .join(" ")
    .replace(/[_\-/.]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/(\d)([A-Za-z])/g, "$1 $2");
}

/**
 * Learning material (lists, courses, books) vs a tool/library.
 * `identity` = name + topics; `description` is matched more strictly because
 * e.g. Storybook describes itself as a "workshop" and is not a course.
 */
export function isLearningRepo(identity: string, description = ""): boolean {
  // "machine-learning" / "self-learning" topics name a field or a feature,
  // not a course: drop hyphenated "x-learning" before splitting words.
  const words = repoText(identity.replace(/\b[a-z]+-learning\b/gi, " ")).replace(
    FIELD_OF_LEARNING,
    " ",
  );
  return (
    LEARNING_REPO_NAME.test(words) ||
    LEARNING_REPO_DESCRIPTION.test(description.replace(FIELD_OF_LEARNING, " "))
  );
}

export function isCourseTitle(title: string): boolean {
  return COURSE_TITLE.test(title);
}

/** Classify a link post (Hacker News story, DEV article, Reddit thread). */
export function classifyLink(input: {
  title: string;
  url: string;
  selfPost?: boolean;
}): PopularKind {
  const { title, url } = input;
  if (isXUrl(url)) return "post";
  if (isYouTubeUrl(url)) return "video";
  if (isRepoUrl(url)) {
    let path = "";
    try {
      path = new URL(url).pathname;
    } catch {
      // unreachable: isRepoUrl parsed it
    }
    return isLearningRepo(path, title) || RESOURCE_TITLE.test(title) ? "list" : "repo";
  }
  // "X took down his book" is news about a resource, not the resource.
  if (WITHDRAWN_TITLE.test(title)) return "news";
  if (!input.selfPost && RESOURCE_TITLE.test(title)) return "guide";
  if (NEWS_TITLE.test(title) && !EVERGREEN_TITLE.test(title)) return "news";
  return input.selfPost ? "discussion" : "article";
}

// ------------------------------------------------------------------ scoring

/**
 * What "very popular" means per source and window, in that source's own
 * unit. Scores are log-scaled against these so 10M YouTube views don't bury
 * a 900-point Hacker News essay.
 */
const REFERENCE: Record<PopularSource, Record<PopularWindow, number>> = {
  hackernews: { alltime: 1000, rising: 400, trending: 200 }, // points
  devto: { alltime: 600, rising: 300, trending: 150 }, // reactions
  reddit: { alltime: 5000, rising: 1500, trending: 600 }, // upvotes
  youtube: { alltime: 3_000_000, rising: 300_000, trending: 80_000 }, // views
  github: { alltime: 80_000, rising: 60, trending: 150 }, // stars · stars/day
};

export function popularityScore(
  source: PopularSource,
  window: PopularWindow,
  raw: number,
): number {
  const ref = REFERENCE[source][window];
  return Math.min(1.25, Math.log1p(Math.max(0, raw)) / Math.log1p(ref));
}

/**
 * Durability multiplier. In the all-time view yesterday's announcement is
 * worth far less than an explainer; in trending, news is the point.
 */
export function usefulness(input: {
  kind: PopularKind;
  title: string;
  window: PopularWindow;
  keepNews?: boolean;
}): number {
  const { kind, title, window } = input;
  let m = 1;
  if (kind === "news") {
    if (window === "alltime") m *= input.keepNews ? 0.9 : 0.45;
    else if (window === "rising") m *= 0.9;
  } else if (EVERGREEN_TITLE.test(title)) {
    m *= 1.12;
  }
  if (kind === "guide" || kind === "list" || kind === "course") m *= 1.08;
  if (window === "alltime" && /^show hn\b/i.test(title) && kind === "article") {
    m *= 0.85;
  }
  if (isClickbaitTitle(title) || /!{2,}/.test(title) || hashtagCount(title) >= 2) {
    m *= 0.7;
  }
  return m;
}

function hashtagCount(title: string): number {
  // "#1" and "C#" are not hashtags.
  return (title.match(/(?:^|\s)#[a-z][\w-]*/gi) ?? []).length;
}

/** Shorts were capped at 60 s until this date, then at 3 minutes. */
const LONG_SHORTS_SINCE = Date.parse("2024-10-15T00:00:00Z");

/**
 * YouTube Shorts are not marked in the API. Under a minute is always one.
 * Up to 3 minutes: a hashtag in the title gives it away, and for uploads
 * since Shorts grew to 3 minutes we assume so unless the title is the
 * "X in 100 seconds" explainer format. Loses a few real short videos;
 * keeps a flood of Shorts out of the rankings.
 */
export function looksLikeShort(
  title: string,
  durationMinutes?: number,
  publishedAt?: string,
): boolean {
  if (/#shorts?\b/i.test(title)) return true;
  if (durationMinutes === undefined) return false;
  if (durationMinutes < 1) return true;
  if (durationMinutes > 3.05) return false;
  if (hashtagCount(title) >= 1) return true;
  if (/\bin \d+ (?:seconds|minutes?)\b/i.test(title)) return false;
  const published = publishedAt ? Date.parse(publishedAt) : NaN;
  return Number.isFinite(published) && published >= LONG_SHORTS_SINCE;
}

const EXAM_CRAM_TITLE =
  /\b(sppu|aktu|dbatu|vtu|gtu|rgpv|jntu\w*|mumbai university|b\.?tech|endsem|end sem|insem|in sem|semester|pyqs?|most repeated|imp(?:ortant)? (?:questions|numericals)|numericals|(?:unit|module)[- ]?\d+)\b/i;

/** Syllabus-specific exam cramming for one university: popular locally, useless elsewhere. */
export function isExamCram(title: string): boolean {
  return EXAM_CRAM_TITLE.test(title);
}

// ----------------------------------------------------------- GitHub guards

const SPAM_TEXT =
  /\b(crack(?:ed)?|keygen|activator|free download|cheats?(?! ?sheet)|aimbot|hack tool|drainer|airdrop|giveaway|unlocker|licen[cs]e key|premium unlocked|executor|spoofer|undetected)\b/i;

/**
 * Star-farmed repositories (often malware) show up in "new and popular"
 * searches. Genuine fast-growing projects get forked; farmed ones don't.
 * Heuristic, not proof — it only decides whether we list a young repo.
 */
export function looksInflated(repo: {
  stars: number;
  forks: number;
  ageDays: number;
  text: string;
}): boolean {
  if (SPAM_TEXT.test(repo.text)) return true;
  if (repo.ageDays > 400) return false;
  return repo.forks < Math.max(2, repo.stars * 0.02);
}

const OTHER_LANGUAGE_TITLE =
  /\b(hindi|tamil|telugu|urdu|bangla|bengali|malayalam|kannada|marathi|punjabi|gujarati|nepali|sinhala|espa[ñn]ol|portugu[êe]s|fran[çc]ais|deutsch|bahasa)\b|\bin (arabic|spanish|french|german|portuguese|russian|turkish|indonesian|vietnamese|korean|japanese|chinese)\b/i;

const OTHER_STOPWORDS = new Set([
  "de", "para", "como", "um", "uma", "não", "que", "com", "por", "dos", "é",
  "los", "las", "el", "del", "una", "sus", "y",
  "des", "les", "pour", "avec", "et",
  "und", "der", "mit", "für",
  "yang", "untuk", "dengan",
]);

const ENGLISH_STOPWORDS = new Set([
  "the", "a", "an", "to", "of", "and", "in", "for", "is", "are", "with", "how",
  "why", "what", "your", "you", "on", "from", "i", "my", "we", "it", "that",
  "this", "at", "by", "not",
]);

/**
 * True when a Latin-script title is not English: either it says so
 * ("DevOps Explained in Hindi") or it is written in another language
 * (Portuguese and Spanish posts are common on DEV). Sources often leave
 * the language field empty, so the title is the only signal.
 */
export function namesOtherLanguage(title: string): boolean {
  if (OTHER_LANGUAGE_TITLE.test(title)) return true;
  let other = 0;
  let english = 0;
  for (const raw of title.toLowerCase().split(/\s+/)) {
    const word = raw.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
    if (OTHER_STOPWORDS.has(word)) other += 1;
    else if (ENGLISH_STOPWORDS.has(word)) english += 1;
  }
  return other >= 2 && other > english;
}

/** False for text that is mostly non-Latin script (the app is English-first). */
export function mostlyLatin(text: string): boolean {
  const letters = text.match(/\p{L}/gu) ?? [];
  if (letters.length < 8) return true;
  let other = 0;
  for (const ch of letters) {
    if (ch.codePointAt(0)! > 0x024f) other += 1;
  }
  return other / letters.length < 0.3;
}

// --------------------------------------------------------------------- text

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

export function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) =>
      String.fromCodePoint(parseInt(n, 16)),
    )
    .replace(/&([a-z]+);/gi, (m, name: string) => ENTITIES[name.toLowerCase()] ?? m);
}

export function clip(text: string | undefined | null, max: number): string | undefined {
  if (!text) return undefined;
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return undefined;
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

const DESCRIPTION_PROMO =
  /https?:\/\/|\bwww\.|\b(subscribe|sponsor(?:ed|s)?|mentorship|patreon|discount|coupon|use code|sign up|join (?:my|our|the)|follow (?:me|us)|check out my|newsletter|affiliate|merch|timestamps?|chapters?:)\b/i;

/**
 * The first lines of a YouTube description are often links and plugs. Keep
 * the first line that actually describes the video, or nothing.
 */
export function videoSummary(description: string | undefined | null, max = 200): string | undefined {
  if (!description) return undefined;
  for (const raw of description.split(/\r?\n/).slice(0, 6)) {
    const line = raw.trim();
    if ((line.match(/\p{L}/gu) ?? []).length < 40) continue;
    if (DESCRIPTION_PROMO.test(line)) continue;
    return clip(line, max);
  }
  return undefined;
}

/** ISO-8601 duration (PT1H2M3S) → minutes. */
export function isoDurationMinutes(iso: string | undefined): number | undefined {
  if (!iso) return undefined;
  const m = iso.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!m) return undefined;
  const [, d, h, min, s] = m;
  const total =
    Number(d ?? 0) * 1440 + Number(h ?? 0) * 60 + Number(min ?? 0) + Number(s ?? 0) / 60;
  return Math.round(total * 10) / 10;
}

// ------------------------------------------------------------------ merging

/**
 * One entry per URL. When the same thing is found for two interests (or by
 * two sources) the higher-scoring copy wins and remembers the other interest.
 */
export function dedupeItems(
  items: PopularItem[],
): Array<PopularItem & { alsoIn?: string[] }> {
  const byKey = new Map<string, PopularItem & { alsoIn?: string[] }>();
  for (const item of items) {
    const key = canonicalUrl(item.url) || item.id;
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, { ...item });
      continue;
    }
    const winner = item.score > existing.score ? { ...item } : existing;
    const loser = winner === existing ? item : existing;
    const also = new Set<string>([
      ...(existing.alsoIn ?? []),
      loser.interest,
      ...((loser as { alsoIn?: string[] }).alsoIn ?? []),
    ]);
    also.delete(winner.interest);
    (winner as { alsoIn?: string[] }).alsoIn = also.size ? [...also] : undefined;
    byKey.set(key, winner);
  }
  return [...byKey.values()];
}

/**
 * Order for display: best first, but no interest or source may monopolise a
 * stretch of the list. Pure re-ordering — nothing is dropped except by `limit`.
 */
export function diversify<T extends PopularItem>(items: T[], limit = 120): T[] {
  const pool = [...items].sort((a, b) => b.score - a.score);
  const out: T[] = [];
  while (pool.length && out.length < limit) {
    const recent = out.slice(-4);
    let bestIdx = 0;
    let bestScore = -Infinity;
    // Only the head of the pool can win; keeps this O(n·k).
    const span = Math.min(pool.length, 40);
    for (let i = 0; i < span; i += 1) {
      const cand = pool[i]!;
      const sameInterest = recent.filter((r) => r.interest === cand.interest).length;
      const sameSource = recent.filter((r) => r.source === cand.source).length;
      const adjusted =
        cand.score * Math.pow(0.88, sameInterest) * Math.pow(0.9, sameSource);
      if (adjusted > bestScore) {
        bestScore = adjusted;
        bestIdx = i;
      }
    }
    out.push(pool.splice(bestIdx, 1)[0]!);
  }
  return out;
}
