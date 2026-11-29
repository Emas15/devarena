/** Simple Icons slug lookup for roadmap tech / tools / languages. */

export type TechIcon = {
  /** Display label for the matched token */
  label: string;
  /** simpleicons.org slug */
  slug: string;
};

/** Longer aliases first so "next.js" wins over "next", "node.js" over "node". */
const ALIASES: Array<{ match: RegExp; label: string; slug: string }> = [
  { match: /\bnext\.?js\b/i, label: "Next.js", slug: "nextdotjs" },
  { match: /\bnode\.?js\b|\bnodejs\b/i, label: "Node.js", slug: "nodedotjs" },
  { match: /\btypescript\b|\bts\b(?!\w)/i, label: "TypeScript", slug: "typescript" },
  { match: /\bjavascript\b|\bjs\b(?!\w)/i, label: "JavaScript", slug: "javascript" },
  { match: /\breact\b/i, label: "React", slug: "react" },
  { match: /\bvue\.?js\b|\bvue\b/i, label: "Vue", slug: "vuedotjs" },
  { match: /\bangular\b/i, label: "Angular", slug: "angular" },
  { match: /\bsvelte\b/i, label: "Svelte", slug: "svelte" },
  { match: /\bhtml5?\b|\bhtml\b/i, label: "HTML", slug: "html5" },
  { match: /\bcss3?\b|\bcss\b/i, label: "CSS", slug: "css" },
  { match: /\btailwind\b/i, label: "Tailwind", slug: "tailwindcss" },
  { match: /\bpython\b/i, label: "Python", slug: "python" },
  { match: /\bgolang\b|\bgo\b/i, label: "Go", slug: "go" },
  { match: /\bjava\b(?!\s*script)/i, label: "Java", slug: "openjdk" },
  { match: /\bc#\b|\bcsharp\b|\b\.net\b/i, label: "C#", slug: "csharp" },
  { match: /\brust\b/i, label: "Rust", slug: "rust" },
  { match: /\bkotlin\b/i, label: "Kotlin", slug: "kotlin" },
  { match: /\bswift\b/i, label: "Swift", slug: "swift" },
  { match: /\bphp\b/i, label: "PHP", slug: "php" },
  { match: /\bruby\b/i, label: "Ruby", slug: "ruby" },
  { match: /\bpostgresql\b|\bpostgres\b/i, label: "PostgreSQL", slug: "postgresql" },
  { match: /\bmysql\b/i, label: "MySQL", slug: "mysql" },
  { match: /\bmongodb\b|\bmongo\b/i, label: "MongoDB", slug: "mongodb" },
  { match: /\bredis\b/i, label: "Redis", slug: "redis" },
  { match: /\bsqlite\b/i, label: "SQLite", slug: "sqlite" },
  { match: /\bsql\b/i, label: "SQL", slug: "postgresql" },
  { match: /\bgraphql\b/i, label: "GraphQL", slug: "graphql" },
  { match: /\bprisma\b/i, label: "Prisma", slug: "prisma" },
  { match: /\bsupabase\b/i, label: "Supabase", slug: "supabase" },
  { match: /\bdocker\b/i, label: "Docker", slug: "docker" },
  { match: /\bkubernetes\b|\bk8s\b/i, label: "Kubernetes", slug: "kubernetes" },
  { match: /\bterraform\b/i, label: "Terraform", slug: "terraform" },
  { match: /\bansible\b/i, label: "Ansible", slug: "ansible" },
  { match: /\blinux\b/i, label: "Linux", slug: "linux" },
  { match: /\bgit\b(?!\s*hub)/i, label: "Git", slug: "git" },
  { match: /\bgithub\b/i, label: "GitHub", slug: "github" },
  { match: /\bgitlab\b/i, label: "GitLab", slug: "gitlab" },
  { match: /\baws\b|\bamazon web services\b/i, label: "AWS", slug: "amazonaws" },
  { match: /\bazure\b/i, label: "Azure", slug: "microsoftazure" },
  { match: /\bgcp\b|\bgoogle cloud\b/i, label: "GCP", slug: "googlecloud" },
  { match: /\bvercel\b/i, label: "Vercel", slug: "vercel" },
  { match: /\bnetlify\b/i, label: "Netlify", slug: "netlify" },
  { match: /\bjest\b/i, label: "Jest", slug: "jest" },
  { match: /\bplaywright\b/i, label: "Playwright", slug: "playwright" },
  { match: /\bcypress\b/i, label: "Cypress", slug: "cypress" },
  { match: /\bstorybook\b/i, label: "Storybook", slug: "storybook" },
  { match: /\bfastapi\b/i, label: "FastAPI", slug: "fastapi" },
  { match: /\bfastify\b/i, label: "Fastify", slug: "fastify" },
  { match: /\bexpress\b/i, label: "Express", slug: "express" },
  { match: /\bdjango\b/i, label: "Django", slug: "django" },
  { match: /\bflask\b/i, label: "Flask", slug: "flask" },
  { match: /\bspring\b/i, label: "Spring", slug: "spring" },
  { match: /\bkafka\b/i, label: "Kafka", slug: "apachekafka" },
  { match: /\bspark\b/i, label: "Spark", slug: "apachespark" },
  { match: /\bairflow\b/i, label: "Airflow", slug: "apacheairflow" },
  { match: /\bdbt\b/i, label: "dbt", slug: "dbt" },
  { match: /\btensorflow\b/i, label: "TensorFlow", slug: "tensorflow" },
  { match: /\bpytorch\b/i, label: "PyTorch", slug: "pytorch" },
  { match: /\bhuggingface\b|\bhugging face\b/i, label: "Hugging Face", slug: "huggingface" },
  { match: /\bopenai\b/i, label: "OpenAI", slug: "openai" },
  { match: /\blangchain\b/i, label: "LangChain", slug: "langchain" },
  { match: /\bopentelemetry\b|\botel\b/i, label: "OpenTelemetry", slug: "opentelemetry" },
  { match: /\bsentry\b/i, label: "Sentry", slug: "sentry" },
  { match: /\bprometheus\b/i, label: "Prometheus", slug: "prometheus" },
  { match: /\bgrafana\b/i, label: "Grafana", slug: "grafana" },
  { match: /\belasticsearch\b/i, label: "Elasticsearch", slug: "elasticsearch" },
  { match: /\bnginx\b/i, label: "Nginx", slug: "nginx" },
  { match: /\bwebpack\b/i, label: "Webpack", slug: "webpack" },
  { match: /\bvite\b/i, label: "Vite", slug: "vite" },
  { match: /\beslint\b/i, label: "ESLint", slug: "eslint" },
  { match: /\bprettier\b/i, label: "Prettier", slug: "prettier" },
  { match: /\bfigma\b/i, label: "Figma", slug: "figma" },
  { match: /\bradix\b/i, label: "Radix", slug: "radixui" },
  { match: /\btanstack\b/i, label: "TanStack", slug: "reactquery" },
  { match: /\bbullmq\b|\bbull\b/i, label: "BullMQ", slug: "redis" },
  { match: /\bcelery\b/i, label: "Celery", slug: "celery" },
  { match: /\boauth\b/i, label: "OAuth", slug: "auth0" },
  { match: /\bauth\.?js\b|\bnextauth\b/i, label: "Auth.js", slug: "auth0" },
  { match: /\bci\/?cd\b/i, label: "CI/CD", slug: "githubactions" },
  { match: /\bgithub actions\b/i, label: "GitHub Actions", slug: "githubactions" },
  { match: /\brest\b/i, label: "REST", slug: "openapiinitiative" },
  { match: /\bhttp\b/i, label: "HTTP", slug: "mozilla" },
  { match: /\bmdn\b/i, label: "MDN", slug: "mdnwebdocs" },
  { match: /\byoutube\b/i, label: "YouTube", slug: "youtube" },
  { match: /\budemy\b/i, label: "Udemy", slug: "udemy" },
  { match: /\bfreecodecamp\b/i, label: "freeCodeCamp", slug: "freecodecamp" },
  { match: /\bleetcode\b/i, label: "LeetCode", slug: "leetcode" },
];

/** Exact / near-exact skill chip labels → icons (ordered). */
const SKILL_CHIPS: Record<string, TechIcon[]> = {
  "html/css": [
    { label: "HTML", slug: "html5" },
    { label: "CSS", slug: "css" },
  ],
  "html/css/js": [
    { label: "HTML", slug: "html5" },
    { label: "CSS", slug: "css" },
    { label: "JavaScript", slug: "javascript" },
  ],
  "javascript/typescript": [
    { label: "JavaScript", slug: "javascript" },
    { label: "TypeScript", slug: "typescript" },
  ],
  "react + next.js": [
    { label: "React", slug: "react" },
    { label: "Next.js", slug: "nextdotjs" },
  ],
  "a backend language (node, go, java, python)": [
    { label: "Node.js", slug: "nodedotjs" },
    { label: "Go", slug: "go" },
    { label: "Java", slug: "openjdk" },
    { label: "Python", slug: "python" },
  ],
  "http and rest/graphql": [
    { label: "HTTP", slug: "mozilla" },
    { label: "GraphQL", slug: "graphql" },
  ],
  "sql databases": [{ label: "SQL", slug: "postgresql" }],
  "kubernetes basics": [{ label: "Kubernetes", slug: "kubernetes" }],
  containers: [{ label: "Docker", slug: "docker" }],
  linux: [{ label: "Linux", slug: "linux" }],
  python: [{ label: "Python", slug: "python" }],
  sql: [{ label: "SQL", slug: "postgresql" }],
  "ci/cd": [{ label: "CI/CD", slug: "githubactions" }],
  "cloud platforms": [
    { label: "AWS", slug: "amazonaws" },
    { label: "Azure", slug: "microsoftazure" },
    { label: "GCP", slug: "googlecloud" },
  ],
  "cloud data services": [
    { label: "AWS", slug: "amazonaws" },
    { label: "GCP", slug: "googlecloud" },
  ],
  "version control": [{ label: "Git", slug: "git" }],
  "llm apis": [{ label: "OpenAI", slug: "openai" }],
  "embeddings & vector search": [{ label: "Hugging Face", slug: "huggingface" }],
  pytorch: [{ label: "PyTorch", slug: "pytorch" }],
  tensorflow: [{ label: "TensorFlow", slug: "tensorflow" }],
};

export function techIconUrl(slug: string, size = 16): string {
  return `https://cdn.simpleicons.org/${slug}?viewbox=auto&size=${size}`;
}

/** Icons for a fundamental-skill chip label. */
export function iconsForSkill(skill: string): TechIcon[] {
  const key = skill.trim().toLowerCase();
  if (SKILL_CHIPS[key]) return SKILL_CHIPS[key];
  return extractTechIcons(skill);
}

/** Scan free text (topic/stage/resource titles) for known tech logos. */
export function extractTechIcons(text: string, limit = 4): TechIcon[] {
  const found: TechIcon[] = [];
  const seen = new Set<string>();

  for (const entry of ALIASES) {
    if (found.length >= limit) break;
    if (!entry.match.test(text)) continue;
    if (seen.has(entry.slug)) continue;
    seen.add(entry.slug);
    found.push({ label: entry.label, slug: entry.slug });
  }

  return found;
}

/** Platform name → icon for resource rows. */
export function iconForPlatform(platform: string | null | undefined): TechIcon | null {
  if (!platform) return null;
  const icons = extractTechIcons(platform, 1);
  if (icons.length) return icons[0];

  const p = platform.trim().toLowerCase();
  const map: Record<string, TechIcon> = {
    mdn: { label: "MDN", slug: "mdnwebdocs" },
    "web.dev": { label: "web.dev", slug: "googlechrome" },
    udemy: { label: "Udemy", slug: "udemy" },
    youtube: { label: "YouTube", slug: "youtube" },
    github: { label: "GitHub", slug: "github" },
    vercel: { label: "Vercel", slug: "vercel" },
    supabase: { label: "Supabase", slug: "supabase" },
    "josh comeau": { label: "CSS", slug: "css" },
    freecodecamp: { label: "freeCodeCamp", slug: "freecodecamp" },
  };
  return map[p] ?? null;
}
