/**
 * Roadmap tech logos — intentional, not greedy.
 *
 * Show a logo only when the text names a real language, tool, or brand.
 * Skip abstract concepts (interviews, architecture, security principles, etc.).
 */

export type TechIcon = {
  label: string;
  slug: string;
};

type BrandRule = {
  /** Word/phrase to find (case-insensitive unless `caseSensitive`) */
  match: RegExp;
  label: string;
  slug: string;
};

/**
 * Strict brand/language/tool detectors for stage + topic titles.
 * Ordered longest/most-specific first. No short ambiguous tokens (js, ts, go alone
 * via loose matching, rest, http→mozilla, oauth→auth0, etc.).
 */
const TITLE_BRANDS: BrandRule[] = [
  { match: /\bnext\.?js\b/i, label: "Next.js", slug: "nextdotjs" },
  { match: /\bnode\.?js\b|\bnodejs\b/i, label: "Node.js", slug: "nodedotjs" },
  { match: /\btypescript\b/i, label: "TypeScript", slug: "typescript" },
  { match: /\bjavascript\b/i, label: "JavaScript", slug: "javascript" },
  { match: /\breact\b/i, label: "React", slug: "react" },
  { match: /\bvue\.?js\b/i, label: "Vue", slug: "vuedotjs" },
  { match: /\bangular\b/i, label: "Angular", slug: "angular" },
  { match: /\bsvelte\b/i, label: "Svelte", slug: "svelte" },
  { match: /\bhtml5?\b|\bhtml\b/i, label: "HTML", slug: "html5" },
  { match: /\bcss3?\b|\bcss\b/i, label: "CSS", slug: "css" },
  { match: /\btailwind\b/i, label: "Tailwind", slug: "tailwindcss" },
  { match: /\bpython\b/i, label: "Python", slug: "python" },
  { match: /\bgolang\b/i, label: "Go", slug: "go" },
  // Capital Go as a language token in lists: "Node, Go, Java" / "(Node, Go,"
  { match: /(?:^|[\s(,/])Go(?=[\s),/]|$)/, label: "Go", slug: "go" },
  { match: /\bjava\b(?!\s*script)/i, label: "Java", slug: "openjdk" },
  { match: /\bc#\b|\bcsharp\b/i, label: "C#", slug: "csharp" },
  { match: /\brust\b/i, label: "Rust", slug: "rust" },
  { match: /\bkotlin\b/i, label: "Kotlin", slug: "kotlin" },
  { match: /\bswift\b/i, label: "Swift", slug: "swift" },
  { match: /\bphp\b/i, label: "PHP", slug: "php" },
  { match: /\bruby\b/i, label: "Ruby", slug: "ruby" },
  { match: /\bbash\b/i, label: "Bash", slug: "gnubash" },
  { match: /\bpostgresql\b|\bpostgres\b/i, label: "PostgreSQL", slug: "postgresql" },
  { match: /\bmysql\b/i, label: "MySQL", slug: "mysql" },
  { match: /\bmongodb\b/i, label: "MongoDB", slug: "mongodb" },
  { match: /\bredis\b/i, label: "Redis", slug: "redis" },
  { match: /\bsqlite\b/i, label: "SQLite", slug: "sqlite" },
  { match: /\bsql\b/i, label: "SQL", slug: "postgresql" },
  { match: /\bgraphql\b/i, label: "GraphQL", slug: "graphql" },
  { match: /\bprisma\b/i, label: "Prisma", slug: "prisma" },
  { match: /\bsupabase\b/i, label: "Supabase", slug: "supabase" },
  { match: /\bdocker\b/i, label: "Docker", slug: "docker" },
  { match: /\bkubernetes\b|\bk8s\b/i, label: "Kubernetes", slug: "kubernetes" },
  // "Containers" in roadmap titles means Docker-style packaging
  { match: /\bcontainers?\b/i, label: "Docker", slug: "docker" },
  { match: /\bterraform\b/i, label: "Terraform", slug: "terraform" },
  {
    match: /\binfrastructure as code\b|\biac\b/i,
    label: "Terraform",
    slug: "terraform",
  },
  { match: /\bansible\b/i, label: "Ansible", slug: "ansible" },
  { match: /\blinux\b/i, label: "Linux", slug: "linux" },
  { match: /\bwindows\b/i, label: "Windows", slug: "windows" },
  { match: /\bgit\b(?!\s*hub)/i, label: "Git", slug: "git" },
  { match: /\bgithub\b/i, label: "GitHub", slug: "github" },
  { match: /\bgitlab\b/i, label: "GitLab", slug: "gitlab" },
  { match: /\baws\b/i, label: "AWS", slug: "amazonaws" },
  { match: /\bazure\b/i, label: "Azure", slug: "microsoftazure" },
  { match: /\bgcp\b|\bgoogle cloud\b/i, label: "GCP", slug: "googlecloud" },
  { match: /\bvercel\b/i, label: "Vercel", slug: "vercel" },
  { match: /\bplaywright\b/i, label: "Playwright", slug: "playwright" },
  { match: /\bjest\b/i, label: "Jest", slug: "jest" },
  { match: /\bstorybook\b/i, label: "Storybook", slug: "storybook" },
  { match: /\bfastapi\b/i, label: "FastAPI", slug: "fastapi" },
  { match: /\bfastify\b/i, label: "Fastify", slug: "fastify" },
  { match: /\bexpress\b/i, label: "Express", slug: "express" },
  { match: /\bdjango\b/i, label: "Django", slug: "django" },
  { match: /\bflask\b/i, label: "Flask", slug: "flask" },
  { match: /\bapache\s+spark\b|\bspark\b/i, label: "Spark", slug: "apachespark" },
  { match: /\bkafka\b/i, label: "Kafka", slug: "apachekafka" },
  { match: /\bairflow\b/i, label: "Airflow", slug: "apacheairflow" },
  { match: /\bprefect\b/i, label: "Prefect", slug: "prefect" },
  { match: /\bdbt\b/i, label: "dbt", slug: "dbt" },
  { match: /\btensorflow\b/i, label: "TensorFlow", slug: "tensorflow" },
  { match: /\bpytorch\b/i, label: "PyTorch", slug: "pytorch" },
  { match: /\bhuggingface\b|\bhugging face\b/i, label: "Hugging Face", slug: "huggingface" },
  { match: /\bopenai\b/i, label: "OpenAI", slug: "openai" },
  { match: /\bllm\b/i, label: "OpenAI", slug: "openai" },
  { match: /\blangchain\b/i, label: "LangChain", slug: "langchain" },
  { match: /\bprometheus\b/i, label: "Prometheus", slug: "prometheus" },
  { match: /\bgrafana\b/i, label: "Grafana", slug: "grafana" },
  { match: /\bsentry\b/i, label: "Sentry", slug: "sentry" },
  { match: /\bowasp\b/i, label: "OWASP", slug: "owasp" },
  { match: /\bci\/cd\b/i, label: "CI/CD", slug: "githubactions" },
  {
    match: /\bcontinuous integration\b|\bcontinuous delivery\b/i,
    label: "CI/CD",
    slug: "githubactions",
  },
  { match: /\bpulumi\b/i, label: "Pulumi", slug: "pulumi" },
];

/**
 * Fundamental-skill chips — explicit only.
 * Abstract skills intentionally map to [] (text chip, no fake brand).
 */
const SKILL_CHIPS: Record<string, TechIcon[]> = {
  // Frontend
  "html/css": [
    { label: "HTML", slug: "html5" },
    { label: "CSS", slug: "css" },
  ],
  "javascript/typescript": [
    { label: "JavaScript", slug: "javascript" },
    { label: "TypeScript", slug: "typescript" },
  ],
  "react + next.js": [
    { label: "React", slug: "react" },
    { label: "Next.js", slug: "nextdotjs" },
  ],
  accessibility: [],
  "web performance": [],
  testing: [],
  "design systems": [],
  "browser apis": [],

  // Backend
  "a backend language (node, go, java, python)": [
    { label: "Node.js", slug: "nodedotjs" },
    { label: "Go", slug: "go" },
    { label: "Java", slug: "openjdk" },
    { label: "Python", slug: "python" },
  ],
  "http and rest/graphql": [{ label: "GraphQL", slug: "graphql" }],
  "sql databases": [{ label: "SQL", slug: "postgresql" }],
  caching: [{ label: "Redis", slug: "redis" }],
  "auth and security": [],
  observability: [],
  "system design": [],

  // Data
  python: [{ label: "Python", slug: "python" }],
  sql: [{ label: "SQL", slug: "postgresql" }],
  "data modeling": [],
  "etl/elt": [],
  "distributed processing": [{ label: "Spark", slug: "apachespark" }],
  "cloud data services": [
    { label: "AWS", slug: "amazonaws" },
    { label: "GCP", slug: "googlecloud" },
  ],
  orchestration: [{ label: "Airflow", slug: "apacheairflow" }],
  "data quality": [],

  // AI
  "llm apis": [{ label: "OpenAI", slug: "openai" }],
  "prompt engineering": [],
  rag: [],
  "embeddings & vector search": [{ label: "Hugging Face", slug: "huggingface" }],
  evaluation: [],
  "agents/tools": [],
  "production backend skills": [{ label: "Python", slug: "python" }],

  // ML
  statistics: [],
  "classical ml": [],
  "deep learning basics": [{ label: "PyTorch", slug: "pytorch" }],
  "feature engineering": [],
  "experiment tracking": [],
  "model serving": [],
  mlops: [],

  // Cyber
  networking: [],
  "operating systems": [
    { label: "Linux", slug: "linux" },
    { label: "Windows", slug: "windows" },
  ],
  "identity & access": [],
  "application security": [{ label: "OWASP", slug: "owasp" }],
  "cloud security": [
    { label: "AWS", slug: "amazonaws" },
    { label: "Azure", slug: "microsoftazure" },
  ],
  "threat detection": [],
  "incident response": [],
  scripting: [
    { label: "Python", slug: "python" },
    { label: "Bash", slug: "gnubash" },
  ],

  // Software
  programming: [],
  "data structures & algorithms": [],
  "software design": [],
  "version control": [{ label: "Git", slug: "git" }],
  debugging: [],
  communication: [],
  "system fundamentals": [],

  // Full-stack
  "html/css/js": [
    { label: "HTML", slug: "html5" },
    { label: "CSS", slug: "css" },
    { label: "JavaScript", slug: "javascript" },
  ],
  "a frontend framework": [{ label: "React", slug: "react" }],
  "backend apis": [{ label: "Node.js", slug: "nodedotjs" }],
  authentication: [],
  deployment: [{ label: "Docker", slug: "docker" }],
  "product sense": [],

  // Cloud
  "cloud networking": [],
  iam: [],
  "compute & storage": [],
  "infrastructure as code": [{ label: "Terraform", slug: "terraform" }],
  containers: [{ label: "Docker", slug: "docker" }],
  "cost management": [],
  "security baselines": [],

  // DevOps
  linux: [{ label: "Linux", slug: "linux" }],
  "ci/cd": [{ label: "GitHub Actions", slug: "githubactions" }],
  "kubernetes basics": [{ label: "Kubernetes", slug: "kubernetes" }],
  "cloud platforms": [
    { label: "AWS", slug: "amazonaws" },
    { label: "Azure", slug: "microsoftazure" },
    { label: "GCP", slug: "googlecloud" },
  ],
  monitoring: [
    { label: "Prometheus", slug: "prometheus" },
    { label: "Grafana", slug: "grafana" },
  ],
};

/** Known learning platforms for resource meta row only. */
const PLATFORMS: Record<string, TechIcon> = {
  mdn: { label: "MDN", slug: "mdnwebdocs" },
  "mdn web docs": { label: "MDN", slug: "mdnwebdocs" },
  "web.dev": { label: "web.dev", slug: "googlechrome" },
  udemy: { label: "Udemy", slug: "udemy" },
  youtube: { label: "YouTube", slug: "youtube" },
  github: { label: "GitHub", slug: "github" },
  "github docs": { label: "GitHub", slug: "github" },
  vercel: { label: "Vercel", slug: "vercel" },
  supabase: { label: "Supabase", slug: "supabase" },
  freecodecamp: { label: "freeCodeCamp", slug: "freecodecamp" },
  coursera: { label: "Coursera", slug: "coursera" },
  educative: { label: "Educative", slug: "educative" },
  "frontend masters": { label: "Frontend Masters", slug: "frontendmasters" },
  "deeplearning.ai": { label: "DeepLearning.AI", slug: "deeplearningai" },
  aws: { label: "AWS", slug: "amazonaws" },
  "aws docs": { label: "AWS", slug: "amazonaws" },
  "google cloud": { label: "GCP", slug: "googlecloud" },
  "microsoft learn": { label: "Azure", slug: "microsoftazure" },
  docker: { label: "Docker", slug: "docker" },
  kubernetes: { label: "Kubernetes", slug: "kubernetes" },
  "kubernetes.io": { label: "Kubernetes", slug: "kubernetes" },
  hashicorp: { label: "HashiCorp", slug: "hashicorp" },
  owasp: { label: "OWASP", slug: "owasp" },
  prometheus: { label: "Prometheus", slug: "prometheus" },
  grafana: { label: "Grafana", slug: "grafana" },
  "docs.python.org": { label: "Python", slug: "python" },
  python: { label: "Python", slug: "python" },
  "josh comeau": { label: "CSS", slug: "css" },
  "epic react": { label: "React", slug: "react" },
  "total typescript": { label: "TypeScript", slug: "typescript" },
  "testing javascript": { label: "JavaScript", slug: "javascript" },
  greatfrontend: { label: "JavaScript", slug: "javascript" },
  algoexpert: { label: "JavaScript", slug: "javascript" },
  oreilly: { label: "O'Reilly", slug: "oreilly" },
  "o'reilly": { label: "O'Reilly", slug: "oreilly" },
  edx: { label: "edX", slug: "edx" },
  maven: { label: "Maven", slug: "apachemaven" },
  pulumi: { label: "Pulumi", slug: "pulumi" },
  gitlab: { label: "GitLab", slug: "gitlab" },
  "zero to mastery": { label: "JavaScript", slug: "javascript" },
  scrimba: { label: "Scrimba", slug: "scrimba" },
  datacamp: { label: "DataCamp", slug: "datacamp" },
};

export function techIconUrl(slug: string, size = 16): string {
  return `https://cdn.simpleicons.org/${slug}?viewbox=auto&size=${size}`;
}

/** Fundamental skill chip — curated map only (no greedy scan). */
export function iconsForSkill(skill: string): TechIcon[] {
  const key = skill.trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(SKILL_CHIPS, key)) {
    return SKILL_CHIPS[key];
  }
  // Unknown skill string: only attach logos if it clearly names brands.
  return iconsForRoadmapTitle(skill, 3);
}

/**
 * Stage / topic titles — brand & language names only.
 * Returns [] for conceptual titles (interviews, architecture, security principles…).
 */
export function iconsForRoadmapTitle(text: string, limit = 3): TechIcon[] {
  const found: TechIcon[] = [];
  const seen = new Set<string>();

  for (const entry of TITLE_BRANDS) {
    if (found.length >= limit) break;
    if (!entry.match.test(text)) continue;
    if (seen.has(entry.slug)) continue;
    seen.add(entry.slug);
    found.push({ label: entry.label, slug: entry.slug });
  }

  return found;
}

/** @deprecated use iconsForRoadmapTitle — kept for any stray imports */
export function extractTechIcons(text: string, limit = 4): TechIcon[] {
  return iconsForRoadmapTitle(text, limit);
}

/** Resource platform meta — exact-ish platform map, no title scanning. */
export function iconForPlatform(
  platform: string | null | undefined,
): TechIcon | null {
  if (!platform) return null;
  const p = platform.trim().toLowerCase();
  if (PLATFORMS[p]) return PLATFORMS[p];

  // Soft contains for "AWS Docs", "GitHub Docs", etc.
  for (const [key, icon] of Object.entries(PLATFORMS)) {
    if (p.includes(key)) return icon;
  }
  return null;
}
