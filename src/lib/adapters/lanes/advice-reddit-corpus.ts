import { INTEREST_KEYWORDS } from "@/lib/constants";

/**
 * Curated Advice Reddit corpus used when live Reddit is blocked from cloud IPs.
 * Links open real Reddit search/hot pages (not fake stub posts).
 */

export type AdviceRedditSeed = {
  sub: string;
  title: string;
  blurb: string;
  /** Query fragment for /search — keeps the click landing on real threads. */
  q: string;
  /** Optional interest slugs this thread is most relevant for. */
  interests?: string[];
};

export const ADVICE_REDDIT_CORPUS: AdviceRedditSeed[] = [
  {
    sub: "cscareerquestions",
    title: "How do I actually break into tech with no experience?",
    blurb: "Getting-started paths, portfolio tips, and first-job strategies from people who made the jump.",
    q: "break into tech no experience",
  },
  {
    sub: "cscareerquestions",
    title: "Software engineer roadmap for beginners in 2025–2026",
    blurb: "What to learn first, what to skip, and how to stay motivated through the early grind.",
    q: "roadmap for beginners 2025",
  },
  {
    sub: "cscareerquestions",
    title: "Is a CS degree still worth it, or should I go self-taught?",
    blurb: "Honest takes on degrees vs bootcamps vs self-taught for landing a first role.",
    q: "is CS degree worth it self taught",
  },
  {
    sub: "cscareerquestions",
    title: "Junior developer salary expectations and negotiation tips",
    blurb: "What juniors are actually getting offered and how people negotiate without burning the offer.",
    q: "junior developer salary negotiation",
  },
  {
    sub: "cscareerquestions",
    title: "Will AI replace junior software engineers?",
    blurb: "Career outlook threads on AI fear, skill shifts, and how beginners should adapt.",
    q: "will AI replace junior engineers",
  },
  {
    sub: "cscareerquestions",
    title: "How I went from junior to mid — mistakes and habits that mattered",
    blurb: "Growth stories: code review, ownership, communication, and shipping under pressure.",
    q: "junior to mid level tips",
  },
  {
    sub: "cscareerquestions",
    title: "Interview prep roadmap that actually worked",
    blurb: "DSA vs system design vs behavioral — what people focused on and what they skipped.",
    q: "interview prep roadmap that worked",
  },
  {
    sub: "cscareerquestions",
    title: "Should I become a frontend, backend, or full-stack engineer?",
    blurb: "Role comparison threads for people choosing a first specialization.",
    q: "frontend vs backend vs fullstack career",
    interests: [
      "frontend-development",
      "backend-development",
      "full-stack-development",
      "web-development",
    ],
  },
  {
    sub: "cscareerquestions",
    title: "Day in the life of a software engineer (honest edition)",
    blurb: "Meetings, tickets, on-call, and what the job feels like after the honeymoon.",
    q: "day in the life software engineer honest",
  },
  {
    sub: "careerguidance",
    title: "Career change into tech — where do I even start?",
    blurb: "Practical first steps for career switchers: skills, timeline, and realistic expectations.",
    q: "career change into tech where to start",
  },
  {
    sub: "careerguidance",
    title: "Imposter syndrome as a beginner — how do you deal with it?",
    blurb: "Motivation and mindset advice from people who felt behind and kept going.",
    q: "imposter syndrome beginner tech",
  },
  {
    sub: "careerguidance",
    title: "How to pick a career path when everything looks interesting",
    blurb: "Frameworks for choosing a direction without endless FOMO.",
    q: "how to pick a career path tech",
  },
  {
    sub: "careerguidance",
    title: "First job tips: what I wish I knew in month one",
    blurb: "Soft skills, asking questions, documentation, and not drowning in meetings.",
    q: "first job tips month one",
  },
  {
    sub: "careerguidance",
    title: "Is remote junior work realistic right now?",
    blurb: "Market reality checks and strategies for landing remote or hybrid early-career roles.",
    q: "remote junior job realistic",
  },
  {
    sub: "careerguidance",
    title: "How to explain a messy resume / career gap",
    blurb: "Storytelling and framing tips for interviews when your path wasn’t linear.",
    q: "explain career gap resume interview",
  },
  {
    sub: "learnprogramming",
    title: "Best learning path if I want a developer job in 6–12 months",
    blurb: "Focused study plans: languages, projects, and consistency over tutorial hell.",
    q: "learning path developer job 6 months",
  },
  {
    sub: "learnprogramming",
    title: "How to get good at SQL for data / backend roles",
    blurb: "Practice plans and project ideas that show SQL skill beyond basic SELECT.",
    q: "how to get good at SQL for data engineering",
    interests: [
      "data-engineering",
      "data-science",
      "data-analytics",
      "backend-development",
      "database-systems",
    ],
  },
  {
    sub: "learnprogramming",
    title: "Tutorial hell — how do I start building real projects?",
    blurb: "Exit ramps from endless courses into portfolio projects that hire managers care about.",
    q: "tutorial hell start building projects",
  },
  {
    sub: "learnprogramming",
    title: "What should I learn after HTML/CSS/JS basics?",
    blurb: "Next-step roadmaps for web beginners aiming at junior frontend roles.",
    q: "what to learn after html css javascript",
  },
  {
    sub: "learnprogramming",
    title: "How do I stay consistent learning to code?",
    blurb: "Motivation systems, schedules, and community habits that stick.",
    q: "stay consistent learning to code",
  },
  {
    sub: "learnprogramming",
    title: "Python roadmap for beginners aiming at tech jobs",
    blurb: "From syntax to projects to interview-ready confidence.",
    q: "python roadmap beginners tech jobs",
  },
  {
    sub: "ExperiencedDevs",
    title: "Advice for juniors: what seniors wish you'd ask sooner",
    blurb: "Mentorship-style threads on growth, feedback, and navigating teams.",
    q: "advice for juniors seniors wish",
  },
  {
    sub: "ExperiencedDevs",
    title: "How to grow from mid-level without burning out",
    blurb: "Promotion paths, ownership, and sustainable ambition.",
    q: "grow from mid level without burnout",
  },
  {
    sub: "ExperiencedDevs",
    title: "Soft skills that matter more than another framework",
    blurb: "Communication, estimation, and stakeholder management tips from experienced engineers.",
    q: "soft skills matter more than framework",
  },
  {
    sub: "ExperiencedDevs",
    title: "Switching into data engineering / platform — is it worth it?",
    blurb: "Career switch discussions across specialties with tradeoffs spelled out.",
    q: "switching into data engineering career",
    interests: [
      "data-engineering",
      "platform-engineering",
      "devops",
      "cloud-computing",
    ],
  },
  {
    sub: "ITCareerQuestions",
    title: "Help desk → developer: realistic timeline?",
    blurb: "IT-to-dev transition stories, study plans, and salary step-ups.",
    q: "help desk to developer timeline",
  },
  {
    sub: "ITCareerQuestions",
    title: "Certifications vs projects for getting hired",
    blurb: "When certs help, when they don't, and what hiring managers actually scan for.",
    q: "certifications vs projects getting hired",
  },
  {
    sub: "ITCareerQuestions",
    title: "Cybersecurity beginner roadmap and career advice",
    blurb: "Entry paths into security: skills, labs, and first roles.",
    q: "cybersecurity beginner roadmap career",
    interests: [
      "cybersecurity",
      "application-security",
      "ethical-hacking",
      "penetration-testing",
    ],
  },
  {
    sub: "csMajors",
    title: "What internships / projects look good on a resume?",
    blurb: "Student-focused advice on building a hireable profile before graduation.",
    q: "internships projects resume cs major",
  },
  {
    sub: "csMajors",
    title: "Feeling behind everyone else in my class — advice?",
    blurb: "Perspective and study strategies for students dealing with comparison anxiety.",
    q: "feeling behind everyone else CS class",
  },
  {
    sub: "developersIndia",
    title: "Fresher roadmap for product companies vs service companies",
    blurb: "Regional market advice: interviews, DSA expectations, and first offers.",
    q: "fresher roadmap product vs service company",
  },
  {
    sub: "developersIndia",
    title: "How to prepare for first developer job interviews",
    blurb: "Practical prep plans tailored to common first-job interview loops.",
    q: "prepare first developer job interviews",
  },
  {
    sub: "cscareerquestionsEU",
    title: "Junior roles in Europe — visas, salaries, and how to apply",
    blurb: "EU-focused career threads on markets, relocation, and expectations.",
    q: "junior roles Europe salary visa",
  },
  {
    sub: "AskProgramming",
    title: "How do I know I'm ready to apply for junior jobs?",
    blurb: "Readiness checklists from people who've been on both sides of hiring.",
    q: "ready to apply for junior jobs",
  },
  {
    sub: "AskProgramming",
    title: "Best tips for building a portfolio that gets callbacks",
    blurb: "Project quality over quantity — what makes a portfolio stand out.",
    q: "portfolio tips get callbacks junior",
  },
  {
    sub: "cscareerquestions",
    title: "Data engineer vs data scientist — which path for beginners?",
    blurb: "Role clarity, skill overlap, and how to choose based on strengths.",
    q: "data engineer vs data scientist beginners",
    interests: [
      "data-engineering",
      "data-science",
      "machine-learning",
      "data-analytics",
    ],
  },
  {
    sub: "cscareerquestions",
    title: "Frontend developer roadmap — what actually gets you hired?",
    blurb: "React/JS portfolio advice and what hiring managers scan for in juniors.",
    q: "frontend developer roadmap hired",
    interests: ["frontend-development", "web-development", "full-stack-development"],
  },
  {
    sub: "cscareerquestions",
    title: "DevOps / cloud career path for beginners",
    blurb: "Linux, CI/CD, cloud certs — realistic first-job paths into platform work.",
    q: "devops cloud career path beginners",
    interests: ["devops", "cloud-computing", "aws", "platform-engineering"],
  },
  {
    sub: "cscareerquestions",
    title: "Machine learning engineer — how to start without a PhD",
    blurb: "Practical ML career advice: projects, math depth, and junior titles.",
    q: "machine learning engineer start without PhD",
    interests: [
      "machine-learning",
      "artificial-intelligence",
      "ai-engineering",
      "data-science",
    ],
  },
  {
    sub: "learnprogramming",
    title: "Backend developer learning path (APIs, DBs, system design basics)",
    blurb: "What to learn after a language so you can ship backend services.",
    q: "backend developer learning path APIs databases",
    interests: ["backend-development", "database-systems", "system-design"],
  },
];

export function adviceRedditSearchUrl(seed: AdviceRedditSeed): string {
  const params = new URLSearchParams({
    q: seed.q,
    restrict_sr: "1",
    sort: "top",
    t: "year",
  });
  return `https://www.reddit.com/r/${seed.sub}/search/?${params.toString()}`;
}

function corpusFit(seed: AdviceRedditSeed, interestSlugs: string[]): number {
  if (!interestSlugs.length) return 1;
  let score = 0;
  const hay = `${seed.title} ${seed.blurb} ${seed.q}`.toLowerCase();
  for (const slug of interestSlugs) {
    if (seed.interests?.includes(slug)) score += 5;
    const phrase = slug.replace(/-/g, " ");
    if (hay.includes(phrase)) score += 3;
    for (const kw of (INTEREST_KEYWORDS[slug] ?? []).slice(0, 4)) {
      if (hay.includes(kw.toLowerCase())) score += 1.5;
    }
  }
  // General career threads still get a baseline so the feed isn't tiny.
  if (!seed.interests?.length) score += 1.2;
  return score;
}

/** Personalize curated Reddit Advice by the user's interests. */
export function pickAdviceRedditCorpus(
  interestSlugs: string[] = [],
  limit = 28,
): AdviceRedditSeed[] {
  // Rotate every ~3h so refresh isn't the exact same curated stack forever.
  const slot = Math.floor(Date.now() / (3 * 3_600_000));

  const ranked = [...ADVICE_REDDIT_CORPUS]
    .map((seed, index) => ({
      seed,
      index,
      score: corpusFit(seed, interestSlugs),
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index);

  const matched = ranked.filter((r) => r.score >= 2.5);
  const general = ranked.filter((r) => r.score < 2.5);
  const picked = [
    ...matched,
    ...general.slice(0, Math.min(4, Math.ceil(limit * 0.15))),
  ].slice(0, limit);

  if (picked.length <= 1) return picked.map((r) => r.seed);

  const offset = slot % picked.length;
  const rotated = [...picked.slice(offset), ...picked.slice(0, offset)];
  return rotated.map((r) => r.seed);
}
