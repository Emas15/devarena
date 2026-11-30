/**
 * Where to look for popular material, per interest.
 *
 * Hand-curated on purpose: a generic "search the slug everywhere" approach
 * returns noise (e.g. "kafka" the novelist, "the algorithm" as in TikTok).
 * Every term here was chosen to be unambiguous in a *title* search.
 */

export interface InterestSources {
  label: string;
  /**
   * Hacker News title queries (max 5). Quotes = exact phrase.
   * Matching is whole-word and typo-free (see sources/hackernews.ts).
   */
  hn: string[];
  /** DEV tags (max 3). */
  devto: string[];
  /** GitHub topics, most representative first (max 2 are queried). */
  github: string[];
  /** Topic-specific subreddits only — no general ones (max 3). */
  reddit: string[];
  /** One YouTube query; `|` means OR. */
  youtube: string;
  /**
   * Relevance vocabulary. A trailing `*` matches any word ending
   * ("scalab*" → scalable, scalability). Everything else is whole-word.
   */
  match: string[];
  /** Titles matching this are dropped (known false friends). */
  exclude?: RegExp;
  /** For this interest, incidents/breaches ARE the durable content. */
  keepNews?: boolean;
}

export const INTEREST_SOURCES: Record<string, InterestSources> = {
  "backend-development": {
    label: "Backend Development",
    hn: ["backend", "microservices", '"rest api"', "golang", "grpc"],
    devto: ["backend", "api", "node"],
    github: ["backend", "microservices"],
    reddit: ["backend", "node", "golang"],
    youtube: "backend development|microservices|rest api design",
    match: [
      "backend", "back-end", "microservice*", "rest api", "api design", "apis", "api",
      "grpc", "graphql", "node.js", "nodejs", "golang", "spring boot", "django",
      "fastapi", "server-side", "web server", "message queue", "rate limit*",
    ],
  },
  "frontend-development": {
    label: "Frontend Development",
    hn: ["frontend", "react", "css", "javascript", "typescript"],
    devto: ["frontend", "react", "css"],
    github: ["frontend", "react"],
    reddit: ["Frontend", "reactjs", "css"],
    youtube: "frontend development|react tutorial|css tutorial",
    match: [
      "frontend", "front-end", "react", "css", "javascript", "typescript", "vue",
      "svelte", "next.js", "nextjs", "html", "tailwind", "browser*", "dom",
      "web components", "web ui", "ui", "accessibility", "a11y", "angular",
    ],
    // "Kids react to…" / "how X reacts to Y" — the verb, not the library.
    exclude: /\breact(?:s|ed|ing)? to\b|\b(?:kids|teens|elders|adults|parents|youtubers)\s+react\b/i,
  },
  "full-stack-development": {
    label: "Full-Stack Development",
    hn: ['"full stack"', '"web development"', '"web app"', "next.js", "htmx"],
    devto: ["webdev", "fullstack"],
    github: ["fullstack", "web-development"],
    reddit: ["webdev", "nextjs", "FullStack"],
    youtube: "full stack web development|mern stack|next.js full stack",
    match: [
      "full stack", "full-stack", "fullstack", "web development", "web dev",
      "web developer", "web app*", "mern", "next.js", "nextjs", "htmx", "rails",
      "django", "laravel", "remix", "saas", "website*",
    ],
  },
  "mobile-app-development": {
    label: "Mobile App Development",
    hn: ['"react native"', "flutter", "swiftui", "kotlin", '"mobile app"'],
    devto: ["mobile", "android", "flutter"],
    github: ["android", "ios"],
    reddit: ["androiddev", "iOSProgramming", "FlutterDev"],
    youtube: "mobile app development|flutter|react native|android development",
    match: [
      "mobile", "android", "ios", "react native", "flutter", "swiftui", "swift",
      "kotlin", "jetpack compose", "expo", "app store", "play store", "iphone",
      "xcode", "mobile app*",
    ],
    exclude: /\b(?:taylor swift|mobile legends|mobile games?|mobile home|mobile gaming)\b/i,
  },
  "software-architecture": {
    label: "Software Architecture",
    hn: ['"software architecture"', '"design patterns"', '"domain-driven design"', "monolith", '"event sourcing"'],
    devto: ["architecture", "designpatterns"],
    github: ["software-architecture", "design-patterns"],
    reddit: ["softwarearchitecture"],
    youtube: "software architecture|design patterns|clean architecture",
    match: [
      "architecture*", "architect", "design pattern*", "domain-driven", "ddd",
      "monolith*", "microservice*", "clean architecture", "hexagonal",
      "event-driven", "event sourcing", "cqrs", "modular*", "coupling",
      "abstraction*", "solid", "refactor*", "technical debt",
    ],
  },
  "system-design": {
    label: "System Design",
    hn: ['"system design"', "scaling", "scalability", '"rate limiting"', '"load balancing"'],
    devto: ["systemdesign", "architecture"],
    github: ["system-design", "scalability"],
    reddit: ["systemdesign"],
    youtube: "system design|system design interview|scalability",
    match: [
      "system design", "systems design", "scal*", "load balanc*", "rate limit*",
      "high availability", "caching", "cache", "shard*", "distributed",
      "architecture", "capacity", "throughput", "latency", "million*", "billion*",
      "cdn", "message queue", "consistent hashing",
    ],
    // "scaling" as in organisations and policy, not systems.
    exclude:
      /\bscal(?:ing|es?|ed) back\b|\bscaling (?:\w+ )?(?:organi[sz]ations?|teams?|compan(?:y|ies)|startups?|culture|hiring|management)\b/i,
  },
  "data-engineering": {
    label: "Data Engineering",
    hn: ['"data engineering"', "kafka", "airflow", "etl", '"data warehouse"'],
    devto: ["dataengineering", "kafka", "etl"],
    github: ["data-engineering", "etl"],
    reddit: ["dataengineering", "apachespark"],
    youtube: "data engineering|apache kafka|apache airflow|etl pipeline",
    match: [
      "data engineer*", "data pipeline*", "etl", "elt", "kafka", "airflow",
      "spark", "dbt", "data warehouse*", "lakehouse", "data lake*", "snowflake",
      "databricks", "flink", "duckdb", "parquet", "iceberg", "streaming",
      "data platform", "data stack", "orchestrat*", "cdc",
    ],
    exclude: /\b(franz kafka|kafkaesque|metamorphosis)\b/i,
  },
  "data-science": {
    label: "Data Science",
    hn: ['"data science"', "pandas", "jupyter", "statistics", '"data scientist"'],
    devto: ["datascience", "pandas"],
    github: ["data-science", "pandas"],
    reddit: ["datascience", "statistics"],
    youtube: "data science|pandas tutorial|statistics for data science",
    match: [
      "data scien*", "pandas", "numpy", "jupyter", "notebook*", "statistic*",
      "regression", "visuali*", "exploratory", "kaggle", "bayesian", "a/b test*",
      "probability", "causal*", "forecast*", "polars", "matplotlib",
    ],
    exclude: /\b(red|giant) pandas?\b/i,
  },
  "machine-learning": {
    label: "Machine Learning",
    hn: ['"machine learning"', '"deep learning"', "neural", "pytorch", '"gradient descent"'],
    devto: ["machinelearning", "deeplearning"],
    github: ["machine-learning", "deep-learning"],
    reddit: ["MachineLearning", "learnmachinelearning"],
    youtube: "machine learning|deep learning|neural networks",
    match: [
      "machine learning", "ml", "deep learning", "neural*", "pytorch",
      "tensorflow", "scikit*", "gradient*", "backprop*", "transformer*",
      "training", "model*", "reinforcement learning", "xgboost", "embedding*",
      "classifier*", "diffusion", "llm*", "jax", "keras",
    ],
    // "neural" also finds neuroscience papers.
    exclude:
      /\bneural (?:ectoderm|crest|tube|stem|progenitors?|implants?|tissue|interfaces?|correlates|dust|lace|activity|circuits?)\b/i,
  },
  "artificial-intelligence": {
    label: "Artificial Intelligence",
    hn: ["llm", "llms", '"artificial intelligence"', '"language models"', '"generative ai"'],
    devto: ["ai", "llm", "genai"],
    github: ["artificial-intelligence", "llm"],
    reddit: ["artificial", "LocalLLaMA", "OpenAI"],
    youtube: "artificial intelligence|large language models|generative ai explained",
    match: [
      "ai", "a.i.", "artificial intelligence", "llm*", "gpt*", "language model*",
      "transformer*", "generative", "genai", "neural*", "chatgpt", "claude",
      "gemini", "diffusion", "agent*", "openai", "anthropic", "deep learning",
      "machine learning", "agi", "reasoning",
    ],
  },
  "ai-engineering": {
    label: "AI Engineering",
    hn: ["rag", '"ai agents"', '"prompt engineering"', "embeddings", '"vector database"'],
    devto: ["rag", "llm", "agents"],
    github: ["rag", "ai-agents"],
    reddit: ["LocalLLaMA", "LangChain", "Rag"],
    youtube: "ai engineering|rag tutorial|ai agents tutorial|llm application development",
    match: [
      "rag", "retrieval*", "agent*", "agentic", "prompt*", "embedding*",
      "vector*", "llm*", "fine-tun*", "finetun*", "langchain", "llamaindex",
      "mcp", "evals", "inference", "ai engineer*", "context engineering",
      "tool calling", "function calling", "guardrail*", "ai app*",
    ],
  },
  mlops: {
    label: "MLOps",
    hn: ["mlops", '"model serving"', '"ml infrastructure"', '"feature store"', '"machine learning in production"'],
    devto: ["mlops"],
    github: ["mlops", "model-serving"],
    reddit: ["mlops"],
    youtube: "mlops|machine learning model deployment|ml pipelines in production",
    match: [
      "mlops", "ml ops", "model serving", "model deployment", "deploy*",
      "production", "feature store*", "ml pipeline*", "ml platform*",
      "ml infrastructure", "kubeflow", "mlflow", "monitoring", "inference",
      "drift", "training pipeline*", "model registry", "llmops",
    ],
  },
  "data-analytics": {
    label: "Data Analytics",
    hn: ['"data analytics"', '"business intelligence"', "sql", '"data visualization"', "dashboards"],
    devto: ["analytics", "sql", "datavisualization"],
    github: ["analytics", "business-intelligence"],
    reddit: ["analytics", "BusinessIntelligence", "PowerBI"],
    youtube: "data analytics|sql for data analysis|power bi|tableau",
    match: [
      "analytics", "business intelligence", "bi", "sql", "dashboard*",
      "visuali*", "tableau", "power bi", "looker", "excel", "metrics",
      "data analy*", "spreadsheet*", "kpi*", "reporting", "metabase", "superset",
    ],
  },
  "big-data": {
    label: "Big Data",
    hn: ['"big data"', "hadoop", '"apache spark"', "lakehouse", "clickhouse"],
    devto: ["bigdata", "spark"],
    github: ["big-data", "spark"],
    reddit: ["bigdata", "apachespark"],
    youtube: "big data|apache spark|hadoop",
    match: [
      "big data", "hadoop", "spark", "lakehouse", "data lake*", "clickhouse",
      "petabyte*", "terabyte*", "mapreduce", "hive", "presto", "trino", "iceberg",
      "delta lake", "parquet", "flink", "olap", "data warehouse*", "kafka",
    ],
  },
  devops: {
    label: "DevOps",
    hn: ["devops", "kubernetes", "docker", "terraform", "gitops"],
    devto: ["devops", "kubernetes", "docker"],
    github: ["devops", "kubernetes"],
    reddit: ["devops", "kubernetes", "docker"],
    youtube: "devops|kubernetes|docker",
    match: [
      "devops", "kubernetes", "k8s", "docker", "container*", "terraform",
      "ansible", "ci/cd", "cicd", "pipeline*", "gitops", "helm", "observability",
      "infrastructure as code", "iac", "deploy*", "argo*", "jenkins",
      "github actions", "linux",
    ],
    // "Terraforming Mars" videos have 20M+ views and nothing to do with HCL.
    exclude:
      /\bterraform(?:ing|ed)?\s+(?:venus|mars|the moon|earth|planets?|a planet|the solar system|industries|\d)|\bplan b: terraform\b/i,
  },
  "cloud-computing": {
    label: "Cloud Computing",
    hn: ["cloud", "serverless", '"cloud computing"', '"object storage"', '"data center"'],
    devto: ["cloud", "serverless", "cloudcomputing"],
    github: ["cloud", "serverless"],
    reddit: ["cloudcomputing"],
    youtube: "cloud computing|serverless|cloud architecture",
    match: [
      "cloud*", "serverless", "iaas", "paas", "saas", "multi-cloud",
      "hyperscaler*", "data center*", "datacenter*", "on-prem*", "lambda",
      "object storage", "s3", "aws", "azure", "gcp", "bare metal", "vps",
    ],
  },
  aws: {
    label: "AWS",
    hn: ["aws", '"amazon web services"', "s3", "ec2", "dynamodb"],
    devto: ["aws"],
    github: ["aws", "amazon-web-services"],
    reddit: ["aws"],
    youtube: "aws tutorial|aws solutions architect|amazon web services",
    match: [
      "aws", "amazon web services", "s3", "ec2", "lambda", "dynamodb", "eks",
      "ecs", "cloudformation", "cdk", "iam", "rds", "sqs", "bedrock", "fargate",
      "cloudfront", "aurora", "amazon",
    ],
  },
  azure: {
    label: "Azure",
    hn: ["azure", '"microsoft cloud"'],
    devto: ["azure"],
    github: ["azure"],
    reddit: ["AZURE"],
    youtube: "microsoft azure|azure tutorial|az-900",
    match: [
      "azure", "aks", "entra", "az-900", "az-104", "az-204", "microsoft cloud",
      "cosmos db", "bicep",
    ],
  },
  "google-cloud": {
    label: "Google Cloud",
    hn: ["gcp", '"google cloud"', "bigquery", '"cloud run"'],
    devto: ["googlecloud", "gcp"],
    github: ["google-cloud", "gcp"],
    reddit: ["googlecloud"],
    youtube: "google cloud platform|gcp tutorial|bigquery",
    match: [
      "gcp", "google cloud", "bigquery", "gke", "cloud run", "vertex*",
      "firebase", "spanner", "cloud functions", "pub/sub",
    ],
  },
  "platform-engineering": {
    label: "Platform Engineering",
    hn: ['"platform engineering"', '"developer platform"', "backstage", '"developer experience"', '"internal tools"'],
    devto: ["platformengineering", "devex"],
    github: ["platform-engineering", "developer-portal"],
    reddit: ["platformengineering"],
    youtube: "platform engineering|internal developer platform|backstage developer portal",
    match: [
      "platform engineer*", "platform team*", "developer platform*", "idp",
      "backstage", "developer portal*", "developer experience", "devex",
      "golden path*", "self-service", "internal tool*", "paved road*",
      "kubernetes", "crossplane", "platform",
    ],
  },
  "site-reliability-engineering": {
    label: "Site Reliability Engineering",
    hn: ["sre", "postmortem", '"on-call"', "observability", '"site reliability"'],
    devto: ["sre", "observability", "monitoring"],
    github: ["sre", "observability"],
    reddit: ["sre"],
    youtube: "site reliability engineering|sre|observability|incident management",
    match: [
      "sre", "site reliability", "reliability", "postmortem*", "post-mortem*",
      "on-call", "oncall", "observability", "incident*", "slo", "slos", "sli",
      "error budget*", "monitoring", "outage*", "alert*", "pager*", "uptime",
      "chaos engineering", "prometheus", "opentelemetry", "tracing", "grafana",
    ],
    keepNews: true,
  },
  "distributed-systems": {
    label: "Distributed Systems",
    hn: ['"distributed systems"', "raft", "paxos", "crdt", "crdts"],
    devto: ["distributedsystems"],
    github: ["distributed-systems", "raft"],
    reddit: ["distributedsystems"],
    youtube: "distributed systems|raft consensus|distributed systems lecture",
    match: [
      "distributed", "consensus", "raft", "paxos", "crdt*", "replicat*",
      "consistency", "cap theorem", "shard*", "partition*", "linearizab*",
      "eventual*", "gossip", "quorum*", "leader election", "fault toleran*",
      "byzantine", "jepsen", "two-phase commit", "vector clock*",
    ],
    exclude: /\b(white[- ]?water|river|inflatable) raft|\braft(ing)? (trip|guide)\b/i,
  },
  cybersecurity: {
    label: "Cybersecurity",
    hn: ["cybersecurity", "vulnerability", "malware", "ransomware", '"zero-day"'],
    devto: ["cybersecurity", "security", "infosec"],
    github: ["cybersecurity", "security"],
    reddit: ["cybersecurity", "netsec"],
    youtube: "cybersecurity|cyber security full course|network security",
    match: [
      "security", "cybersecurity", "cyber*", "vulnerab*", "malware",
      "ransomware", "zero-day*", "0day", "exploit*", "phishing", "breach*",
      "hack*", "threat*", "infosec", "cve*", "backdoor*", "encrypt*", "attack*",
      "zero trust", "soc", "siem", "forensic*", "password*", "authentication",
    ],
    keepNews: true,
  },
  "application-security": {
    label: "Application Security",
    hn: ["owasp", "xss", '"sql injection"', '"supply chain attack"', '"web security"'],
    devto: ["appsec", "security", "owasp"],
    github: ["application-security", "owasp"],
    reddit: ["netsec", "websecurity"],
    youtube: "application security|owasp top 10|web application security",
    match: [
      "appsec", "application security", "owasp", "xss", "csrf", "injection*",
      "supply chain*", "web security", "secure coding", "vulnerab*",
      "authentication", "authorization", "oauth", "jwt", "cors", "csp", "ssrf",
      "rce", "deserializ*", "sast", "dast", "bug bount*", "security", "exploit*",
      "sandbox*",
    ],
    keepNews: true,
  },
  "ethical-hacking": {
    label: "Ethical Hacking",
    hn: ['"bug bounty"', "hacking", '"reverse engineering"', "exploit", "ctf"],
    devto: ["hacking", "bugbounty", "ctf"],
    github: ["hacking", "bug-bounty"],
    reddit: ["HowToHack", "hacking", "netsec"],
    youtube: "ethical hacking|ethical hacking full course|bug bounty",
    match: [
      "hack*", "bug bount*", "bugbounty", "exploit*", "reverse engineer*", "ctf*",
      "red team*", "kali", "osint", "recon*", "jailbreak*", "pwn*", "oscp",
      "payload*", "vulnerab*", "privilege escalation", "burp", "penetration",
      "pentest*",
    ],
    keepNews: true,
  },
  "penetration-testing": {
    label: "Penetration Testing",
    hn: ["pentest", "pentesting", '"penetration testing"', "metasploit", '"red team"'],
    devto: ["pentesting", "pentest"],
    github: ["pentesting", "penetration-testing"],
    reddit: ["Pentesting", "AskNetsec"],
    youtube: "penetration testing|pentesting tutorial|penetration testing full course",
    match: [
      "pentest*", "penetration test*", "metasploit", "red team*", "nmap", "burp",
      "kali", "exploit*", "privilege escalation", "oscp", "active directory",
      "payload*", "recon*", "offensive security", "hack*", "vulnerab*", "ctf*",
    ],
    keepNews: true,
  },
  devsecops: {
    label: "DevSecOps",
    hn: ["devsecops", '"container security"', '"supply chain security"', "sbom", '"kubernetes security"'],
    devto: ["devsecops", "security"],
    github: ["devsecops", "container-security"],
    reddit: ["devsecops"],
    youtube: "devsecops|devsecops pipeline|container security",
    match: [
      "devsecops", "container security", "supply chain*", "sbom*", "secrets",
      "sast", "dast", "shift left", "security scan*", "kubernetes security",
      "image scan*", "policy as code", "opa", "trivy", "sigstore", "vault",
      "security", "hardening", "ci/cd",
    ],
    keepNews: true,
  },
  "computer-science": {
    label: "Computer Science",
    hn: ['"computer science"', '"operating system"', "compiler", "compilers", '"programming languages"'],
    devto: ["computerscience"],
    github: ["computer-science", "operating-system"],
    reddit: ["computerscience", "compsci"],
    youtube: "computer science|operating systems|how computers work|cs50",
    match: [
      "computer science", "operating system*", "compiler*", "interpreter*",
      "programming language*", "kernel*", "cpu*", "memory", "networking", "tcp",
      "computation*", "turing", "automata", "assembly", "type system*",
      "garbage collect*", "virtual machine*", "algorithm*", "data structure*",
      "cs50", "computer*", "processor*",
    ],
  },
  "algorithms-and-data-structures": {
    label: "Algorithms and Data Structures",
    hn: ["algorithms", '"data structures"', "leetcode", '"dynamic programming"', '"hash table"'],
    devto: ["algorithms", "datastructures", "leetcode"],
    github: ["algorithms", "data-structures"],
    reddit: ["algorithms", "leetcode"],
    youtube: "data structures and algorithms|algorithms course|leetcode patterns",
    match: [
      "algorithm*", "data structure*", "leetcode", "dynamic programming",
      "hash table*", "hash map*", "binary search", "sorting", "sort", "graph*",
      "tree*", "big o", "complexity", "heap*", "trie*", "recursion", "b-tree*",
      "bloom filter*", "dsa", "competitive programming", "coding interview*",
    ],
    exclude:
      /\b(tiktok|youtube|instagram|facebook|twitter|x|spotify|netflix|feed|timeline|recommendation|hiring|pricing)('s)? algorithms?\b|\balgorithmic (bias|trading|feed)/i,
  },
  "database-systems": {
    label: "Database Systems",
    hn: ["postgres", "postgresql", "sqlite", "database", "redis"],
    devto: ["database", "postgres", "sql"],
    github: ["database", "postgresql"],
    reddit: ["Database", "PostgreSQL"],
    youtube: "database systems|postgresql|database internals|sql tutorial",
    match: [
      "database*", "postgres*", "sqlite", "mysql", "redis", "mongodb", "sql",
      "index*", "query", "queries", "transaction*", "acid", "mvcc", "b-tree*",
      "lsm", "storage engine*", "nosql", "orm", "schema*", "replicat*", "shard*",
      "duckdb", "cockroach*", "dynamo*", "db",
    ],
  },
  "open-source": {
    label: "Open Source",
    hn: ['"open source"', "maintainers", "maintainer", "foss", '"open core"'],
    devto: ["opensource", "github"],
    github: ["open-source", "good-first-issue"],
    reddit: ["opensource"],
    youtube: "open source contribution|how to contribute to open source|open source projects",
    match: [
      "open source", "open-source", "opensource", "foss", "oss", "maintainer*",
      "contribut*", "licens*", "gpl", "fork*", "community", "github", "linux",
      "free software", "sponsor*", "hacktoberfest", "self-hosted", "open core",
    ],
  },
  "emerging-technologies": {
    label: "Emerging Technologies",
    hn: ['"quantum computing"', "quantum", "webassembly", "robotics", '"augmented reality"'],
    devto: ["webassembly", "iot", "robotics"],
    github: ["quantum-computing", "webassembly"],
    reddit: ["QuantumComputing", "robotics"],
    youtube: "quantum computing explained|webassembly|robotics|edge computing",
    match: [
      "quantum", "qubit*", "webassembly", "wasm", "edge computing", "iot",
      "internet of things", "robot*", "augmented reality", "virtual reality",
      "spatial computing", "brain-computer", "fusion", "neuromorphic",
      "emerging", "humanoid*", "autonomous", "self-driving", "ar", "vr",
    ],
  },
  blockchain: {
    label: "Blockchain",
    hn: ["blockchain", "ethereum", "bitcoin", '"smart contracts"', "solidity"],
    devto: ["blockchain", "web3", "solidity"],
    github: ["blockchain", "ethereum"],
    reddit: ["ethereum", "ethdev", "CryptoTechnology"],
    youtube: "blockchain development|solidity tutorial|ethereum smart contracts|blockchain explained",
    match: [
      "blockchain*", "ethereum", "bitcoin", "smart contract*", "solidity",
      "web3", "crypto*", "defi", "nft*", "zero-knowledge", "zk", "consensus",
      "proof of work", "proof of stake", "wallet*", "dapp*", "layer 2",
      "rollup*", "solana",
    ],
  },
  "developer-productivity": {
    label: "Developer Productivity",
    hn: ['"developer productivity"', '"developer tools"', "vim", "terminal", '"code review"'],
    devto: ["productivity", "vscode", "tooling"],
    github: ["developer-tools", "cli"],
    reddit: ["vscode", "neovim", "commandline"],
    youtube: "developer productivity|vscode tips|neovim setup|terminal tools for developers",
    match: [
      "productiv*", "developer tool*", "dev tool*", "devtools", "vim", "neovim",
      "vscode", "vs code", "terminal*", "command line", "cli", "shell",
      "code review*", "editor*", "ide", "workflow*", "dotfiles", "tmux", "git",
      "debugg*", "copilot", "cursor", "ai coding", "pair programming",
      "developer experience", "automation",
    ],
  },
};

function titleCase(slug: string): string {
  return slug
    .split("-")
    .map((w) => (w ? w[0]!.toUpperCase() + w.slice(1) : w))
    .join(" ");
}

/** Curated entry, or a conservative generic one for slugs we don't know yet. */
export function sourcesForInterest(slug: string): InterestSources {
  const known = INTEREST_SOURCES[slug];
  if (known) return known;
  const phrase = slug.replace(/-/g, " ").trim();
  return {
    label: titleCase(slug),
    hn: [phrase.includes(" ") ? `"${phrase}"` : phrase],
    devto: [slug.replace(/-/g, "")],
    github: [slug],
    reddit: [],
    youtube: phrase,
    match: [phrase],
  };
}

export function interestLabel(slug: string): string {
  return INTEREST_SOURCES[slug]?.label ?? titleCase(slug);
}
