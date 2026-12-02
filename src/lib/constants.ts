export const APP_NAME = "DevArena";
export const APP_TAGLINE = "Your personal technology knowledge hub";

export const INTEREST_CATEGORIES = [
  {
    id: "software-engineering",
    label: "Software Engineering",
    interests: [
      { slug: "backend-development", name: "Backend Development" },
      { slug: "frontend-development", name: "Frontend Development" },
      { slug: "full-stack-development", name: "Full-Stack Development" },
      { slug: "mobile-app-development", name: "Mobile App Development" },
      { slug: "software-architecture", name: "Software Architecture" },
      { slug: "system-design", name: "System Design" },
    ],
  },
  {
    id: "data-and-ai",
    label: "Data and AI",
    interests: [
      { slug: "data-engineering", name: "Data Engineering" },
      { slug: "data-science", name: "Data Science" },
      { slug: "machine-learning", name: "Machine Learning" },
      { slug: "artificial-intelligence", name: "Artificial Intelligence" },
      { slug: "ai-engineering", name: "AI Engineering" },
      { slug: "mlops", name: "MLOps" },
      { slug: "data-analytics", name: "Data Analytics" },
      { slug: "big-data", name: "Big Data" },
    ],
  },
  {
    id: "infrastructure-and-cloud",
    label: "Infrastructure and Cloud",
    interests: [
      { slug: "devops", name: "DevOps" },
      { slug: "cloud-computing", name: "Cloud Computing" },
      { slug: "aws", name: "AWS" },
      { slug: "azure", name: "Azure" },
      { slug: "google-cloud", name: "Google Cloud" },
      { slug: "platform-engineering", name: "Platform Engineering" },
      { slug: "site-reliability-engineering", name: "Site Reliability Engineering" },
      { slug: "distributed-systems", name: "Distributed Systems" },
    ],
  },
  {
    id: "security",
    label: "Security",
    interests: [
      { slug: "cybersecurity", name: "Cybersecurity" },
      { slug: "application-security", name: "Application Security" },
      { slug: "ethical-hacking", name: "Ethical Hacking" },
      { slug: "penetration-testing", name: "Penetration Testing" },
      { slug: "devsecops", name: "DevSecOps" },
    ],
  },
  {
    id: "other",
    label: "Other Technology Areas",
    interests: [
      { slug: "computer-science", name: "Computer Science" },
      { slug: "algorithms-and-data-structures", name: "Algorithms and Data Structures" },
      { slug: "database-systems", name: "Database Systems" },
      { slug: "open-source", name: "Open Source" },
      { slug: "emerging-technologies", name: "Emerging Technologies" },
      { slug: "blockchain", name: "Blockchain" },
      { slug: "developer-productivity", name: "Developer Productivity" },
    ],
  },
] as const;

export const CAREER_ROLES = [
  { slug: "software-engineer", name: "Software Engineer", category: "Software Engineering" },
  { slug: "frontend-engineer", name: "Frontend Engineer", category: "Software Engineering" },
  { slug: "backend-engineer", name: "Backend Engineer", category: "Software Engineering" },
  { slug: "full-stack-engineer", name: "Full-Stack Engineer", category: "Software Engineering" },
  { slug: "mobile-application-developer", name: "Mobile Application Developer", category: "Software Engineering" },
  { slug: "systems-engineer", name: "Systems Engineer", category: "Software Engineering" },
  { slug: "embedded-software-engineer", name: "Embedded Software Engineer", category: "Software Engineering" },
  { slug: "software-architect", name: "Software Architect", category: "Software Engineering" },
  { slug: "data-engineer", name: "Data Engineer", category: "Data and AI" },
  { slug: "analytics-engineer", name: "Analytics Engineer", category: "Data and AI" },
  { slug: "data-analyst", name: "Data Analyst", category: "Data and AI" },
  { slug: "data-scientist", name: "Data Scientist", category: "Data and AI" },
  { slug: "machine-learning-engineer", name: "Machine Learning Engineer", category: "Data and AI" },
  { slug: "ai-engineer", name: "AI Engineer", category: "Data and AI" },
  { slug: "mlops-engineer", name: "MLOps Engineer", category: "Data and AI" },
  { slug: "ai-infrastructure-engineer", name: "AI Infrastructure Engineer", category: "Data and AI" },
  { slug: "cloud-engineer", name: "Cloud Engineer", category: "Cloud and Infrastructure" },
  { slug: "devops-engineer", name: "DevOps Engineer", category: "Cloud and Infrastructure" },
  { slug: "site-reliability-engineer", name: "Site Reliability Engineer", category: "Cloud and Infrastructure" },
  { slug: "platform-engineer", name: "Platform Engineer", category: "Cloud and Infrastructure" },
  { slug: "infrastructure-engineer", name: "Infrastructure Engineer", category: "Cloud and Infrastructure" },
  { slug: "solutions-architect", name: "Solutions Architect", category: "Cloud and Infrastructure" },
  { slug: "distributed-systems-engineer", name: "Distributed Systems Engineer", category: "Cloud and Infrastructure" },
  { slug: "cybersecurity-engineer", name: "Cybersecurity Engineer", category: "Security" },
  { slug: "security-analyst", name: "Security Analyst", category: "Security" },
  { slug: "application-security-engineer", name: "Application Security Engineer", category: "Security" },
  { slug: "cloud-security-engineer", name: "Cloud Security Engineer", category: "Security" },
  { slug: "penetration-tester", name: "Penetration Tester", category: "Security" },
  { slug: "devsecops-engineer", name: "DevSecOps Engineer", category: "Security" },
  { slug: "database-administrator", name: "Database Administrator", category: "Other" },
  { slug: "database-engineer", name: "Database Engineer", category: "Other" },
  { slug: "qa-automation-engineer", name: "QA Automation Engineer", category: "Other" },
  { slug: "blockchain-developer", name: "Blockchain Developer", category: "Other" },
  { slug: "game-developer", name: "Game Developer", category: "Other" },
  { slug: "computer-vision-engineer", name: "Computer Vision Engineer", category: "Other" },
  { slug: "nlp-engineer", name: "NLP Engineer", category: "Other" },
] as const;

export const EXPERIENCE_LEVELS = [
  { value: "complete_beginner", label: "Complete Beginner", description: "Just getting started with technology" },
  { value: "beginner", label: "Beginner", description: "Learning fundamentals" },
  { value: "intermediate", label: "Intermediate", description: "Comfortable building projects" },
  { value: "advanced", label: "Advanced", description: "Deep expertise in some areas" },
  { value: "professional", label: "Professional", description: "Working in industry" },
] as const;

export const LEARNING_PREFERENCES = [
  { slug: "technical-tutorials", name: "Technical tutorials" },
  { slug: "engineering-case-studies", name: "Engineering case studies" },
  { slug: "real-world-projects", name: "Real-world project experiences" },
  { slug: "industry-trends", name: "Industry trends" },
  { slug: "personal-experiences", name: "Personal experiences from engineers" },
  { slug: "career-advice", name: "Career advice" },
  { slug: "research-deep-dives", name: "Research and technical deep dives" },
  { slug: "opinion-discussions", name: "Opinion pieces and discussions" },
  { slug: "interview-preparation", name: "Interview preparation" },
] as const;

/** Interest slug → related keywords for ranking / search expansion */
export const INTEREST_KEYWORDS: Record<string, string[]> = {
  "backend-development": [
    "backend", "backend development", "microservices", "nodejs", "golang", "spring boot", "rest api",
  ],
  "frontend-development": [
    "frontend", "react", "nextjs", "vue", "css", "typescript ui", "web ui",
  ],
  "full-stack-development": ["full stack", "fullstack", "web development", "mern", "next.js full"],
  "mobile-app-development": [
    "mobile app", "android", "ios", "react native", "flutter", "swiftui", "kotlin",
  ],
  "software-architecture": [
    "software architecture", "design patterns", "clean architecture", "hexagonal", "ddd",
  ],
  "system-design": ["system design", "scalability", "high availability", "capacity planning"],
  "data-engineering": [
    "data engineering", "spark", "kafka", "airflow", "etl", "elt", "data pipeline",
    "data warehouse", "dbt", "snowflake", "databricks", "flink", "data lake",
  ],
  "data-science": [
    "data science", "pandas", "numpy", "jupyter", "statistical modeling", "eda",
  ],
  "machine-learning": [
    "machine learning", "scikit-learn", "xgboost", "model training", "feature engineering",
  ],
  "artificial-intelligence": [
    "artificial intelligence", "llm", "gpt", "transformers", "genai", "generative ai",
  ],
  "ai-engineering": [
    "ai engineering", "llmops", "rag", "prompt engineering", "langchain", "vector database",
  ],
  mlops: ["mlops", "model deployment", "feature store", "model monitoring", "ml pipeline"],
  "data-analytics": [
    "data analytics", "business intelligence", "tableau", "power bi", "looker", "metrics",
  ],
  "big-data": ["big data", "hadoop", "spark streaming", "data lakehouse", "mapreduce"],
  devops: ["devops", "ci/cd", "kubernetes", "docker", "terraform", "ansible", "observability"],
  "cloud-computing": ["cloud computing", "iaas", "paas", "serverless", "multi cloud"],
  aws: ["aws", "amazon web services", "s3", "lambda", "ec2", "eks"],
  azure: ["azure", "microsoft azure", "aks", "azure functions"],
  "google-cloud": ["gcp", "google cloud", "bigquery", "gke", "cloud run"],
  "platform-engineering": [
    "platform engineering", "internal developer platform", "developer portal", "backstage",
  ],
  "site-reliability-engineering": [
    "site reliability", "sre", "slos", "error budget", "incident response", "on-call",
  ],
  "distributed-systems": [
    "distributed systems", "consensus", "raft", "consistency", "cap theorem", "sharding",
  ],
  cybersecurity: [
    "cybersecurity", "infosec", "threat intelligence", "soc analyst", "malware analysis",
    "phishing", "zero trust",
  ],
  "application-security": [
    "application security", "appsec", "owasp", "sql injection", "secure coding", "web security",
  ],
  "ethical-hacking": [
    "ethical hacking", "bug bounty", "red team", "oscp", "kali linux", "reconnaissance",
  ],
  "penetration-testing": [
    "penetration testing", "pentest", "pen test", "metasploit", "nmap scan",
  ],
  devsecops: [
    "devsecops", "security pipeline", "container security", "shift left security", "sast", "dast",
  ],
  "computer-science": [
    "computer science", "operating systems", "computer networking", "compilers",
  ],
  "algorithms-and-data-structures": [
    "algorithms", "data structures", "leetcode", "time complexity", "big o",
  ],
  "database-systems": [
    "database systems", "postgres", "mongodb", "redis", "query optimization", "indexing",
  ],
  "open-source": ["open source", "oss", "github", "contribute", "maintainers", "foss"],
  "emerging-technologies": [
    "emerging tech", "quantum computing", "ar vr", "edge computing", "iot",
  ],
  blockchain: ["blockchain", "web3", "ethereum", "solidity", "smart contracts"],
  "developer-productivity": [
    "developer productivity", "devtools", "vscode", "cursor ai", "pair programming", "dx",
  ],
};

/** Interest → Reddit communities */
export const INTEREST_SUBREDDITS: Record<string, string[]> = {
  "backend-development": ["backend", "node", "golang", "java"],
  "frontend-development": ["webdev", "reactjs", "frontend", "nextjs"],
  "full-stack-development": ["webdev", "programming", "nextjs"],
  "mobile-app-development": ["androiddev", "iOSProgramming", "reactnative", "FlutterDev"],
  "software-architecture": ["softwarearchitecture", "ExperiencedDevs"],
  "system-design": ["ExperiencedDevs", "softwarearchitecture", "systemdesign"],
  "data-engineering": ["dataengineering", "ETL", "apachespark", "data"],
  "data-science": ["datascience", "statistics", "LearnDataScience"],
  "machine-learning": ["MachineLearning", "learnmachinelearning", "MLQuestions"],
  "artificial-intelligence": ["artificial", "OpenAI", "LocalLLaMA"],
  "ai-engineering": ["LocalLLaMA", "LangChain", "MachineLearning", "Rag"],
  mlops: ["MLOps", "MachineLearning"],
  "data-analytics": ["analytics", "BusinessIntelligence", "PowerBI", "tableau"],
  "big-data": ["bigdata", "apachespark", "dataengineering"],
  devops: ["devops", "kubernetes", "docker", "cicd"],
  "cloud-computing": ["cloudcomputing", "cloud"],
  aws: ["aws", "AmazonWebServices"],
  azure: ["AZURE"],
  "google-cloud": ["googlecloud"],
  "platform-engineering": ["devops", "kubernetes", "PlatformEngineering"],
  "site-reliability-engineering": ["sre", "devops"],
  "distributed-systems": ["distributed", "golang", "ExperiencedDevs"],
  cybersecurity: ["cybersecurity", "netsec", "AskNetsec", "blueteamsec"],
  "application-security": ["netsec", "websecurity", "cybersecurity", "AskNetsec"],
  "ethical-hacking": ["HowToHack", "hacking", "netsec", "cybersecurity"],
  "penetration-testing": ["AskNetsec", "netsec", "cybersecurity", "HowToHack"],
  devsecops: ["devops", "cybersecurity", "netsec", "kubernetes"],
  "computer-science": ["computerscience", "learnprogramming"],
  "algorithms-and-data-structures": ["leetcode", "cscareerquestions", "algorithms"],
  "database-systems": ["Database", "PostgreSQL", "mongodb"],
  "open-source": ["opensource", "github", "programming"],
  "emerging-technologies": ["technology", "Futurology", "MachineLearning"],
  blockchain: ["ethereum", "solana", "cryptotechnology"],
  "developer-productivity": ["vscode", "programming", "ExperiencedDevs"],
};

/** Interest → YouTube search queries (used when YOUTUBE_API_KEY is set) */
export const INTEREST_YOUTUBE_QUERIES: Record<string, string[]> = {
  "backend-development": ["backend engineering tutorial", "REST API microservices"],
  "frontend-development": ["React TypeScript tutorial", "frontend system design"],
  "full-stack-development": ["full stack web development", "Next.js full stack tutorial"],
  "mobile-app-development": ["React Native tutorial", "Flutter app development"],
  "software-architecture": ["software architecture patterns", "clean architecture explained"],
  "system-design": ["system design interview", "distributed systems explained"],
  "data-engineering": [
    "data engineering tutorial",
    "apache spark kafka airflow",
    "data pipeline architecture",
  ],
  "data-science": ["data science tutorial python", "pandas numpy analysis"],
  "machine-learning": ["machine learning tutorial", "scikit-learn deep learning"],
  "artificial-intelligence": ["large language models tutorial", "generative AI explained"],
  "ai-engineering": ["AI engineering RAG agents", "LLM application development"],
  mlops: ["MLOps tutorial", "ML model deployment"],
  "data-analytics": ["data analytics Power BI", "SQL analytics tutorial"],
  "big-data": ["big data spark tutorial", "data lakehouse explained"],
  devops: ["devops tutorial kubernetes docker", "CI CD pipeline"],
  "cloud-computing": ["cloud computing explained", "serverless architecture"],
  aws: ["AWS tutorial for beginners", "AWS solutions architecture"],
  azure: ["Microsoft Azure tutorial", "Azure DevOps explained"],
  "google-cloud": ["Google Cloud Platform tutorial", "BigQuery tutorial"],
  "platform-engineering": ["platform engineering explained", "internal developer platform"],
  "site-reliability-engineering": ["SRE explained", "SLO error budgets"],
  "distributed-systems": ["distributed systems tutorial", "consensus algorithms raft"],
  cybersecurity: ["cybersecurity fundamentals", "network security tutorial"],
  "application-security": ["OWASP top 10 explained", "web app security"],
  "ethical-hacking": ["ethical hacking course", "bug bounty tutorial"],
  "penetration-testing": ["penetration testing tutorial", "pentesting for beginners"],
  devsecops: ["devsecops tutorial", "secure CI CD pipeline"],
  "computer-science": ["computer science fundamentals", "operating systems explained"],
  "algorithms-and-data-structures": ["data structures algorithms", "leetcode patterns"],
  "database-systems": ["database internals", "PostgreSQL performance"],
  "open-source": ["open source contribution guide", "how to contribute github"],
  "emerging-technologies": ["emerging technology trends", "edge computing explained"],
  blockchain: ["solidity smart contracts", "ethereum development tutorial"],
  "developer-productivity": ["developer productivity tools", "vscode tips productivity"],
};

/**
 * Interest → YouTube channel IDs for public RSS (no API key).
 * Feeds: https://www.youtube.com/feeds/videos.xml?channel_id=...
 */
export const INTEREST_YOUTUBE_CHANNELS: Record<string, string[]> = {
  "backend-development": ["UC8butISFwT-Wl7EV0hUK0BQ", "UC29ju8bIPH5as8OGnQzwJyA"],
  "frontend-development": [
    "UC8butISFwT-Wl7EV0hUK0BQ",
    "UC29ju8bIPH5as8OGnQzwJyA",
    "UCsBjURrPoezykLs9EqgamOA",
  ],
  "full-stack-development": [
    "UC8butISFwT-Wl7EV0hUK0BQ",
    "UC29ju8bIPH5as8OGnQzwJyA",
    "UCsBjURrPoezykLs9EqgamOA",
  ],
  "mobile-app-development": ["UC8butISFwT-Wl7EV0hUK0BQ", "UC29ju8bIPH5as8OGnQzwJyA"],
  "software-architecture": ["UC8butISFwT-Wl7EV0hUK0BQ", "UC9vLsnFg62EkwUyw9_Dnoxw"],
  "system-design": ["UC8butISFwT-Wl7EV0hUK0BQ", "UC9vLsnFg62EkwUyw9_Dnoxw"],
  "data-engineering": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCJQJAI7IjbLcpsjWdSzZi5g"],
  "data-science": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCcIXc5mJsHVYTZD6p0hBSQg"],
  "machine-learning": ["UCcIXc5mJsHVYTZD6p0hBSQg", "UCfzlCWGWYyIQ0aLC5w48gBQ"],
  "artificial-intelligence": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCSHZKyawb77ixDdsGog4iWA"],
  "ai-engineering": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCr8O8l5cCX85Pem1LLmr5Xw"],
  mlops: ["UC8butISFwT-Wl7EV0hUK0BQ", "UCr8O8l5cCX85Pem1LLmr5Xw"],
  "data-analytics": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCJQJAI7IjbLcpsjWdSzZi5g"],
  "big-data": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCJQJAI7IjbLcpsjWdSzZi5g"],
  devops: ["UC8butISFwT-Wl7EV0hUK0BQ", "UCZNhwAWhur8sYov4pWtlq0Q"],
  "cloud-computing": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCZNhwAWhur8sYov4pWtlq0Q"],
  aws: ["UC8butISFwT-Wl7EV0hUK0BQ", "UCdngmbVKX1Tgre699-XLlUA"],
  azure: ["UC8butISFwT-Wl7EV0hUK0BQ", "UCZNhwAWhur8sYov4pWtlq0Q"],
  "google-cloud": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCZNhwAWhur8sYov4pWtlq0Q"],
  "platform-engineering": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCZNhwAWhur8sYov4pWtlq0Q"],
  "site-reliability-engineering": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCZNhwAWhur8sYov4pWtlq0Q"],
  "distributed-systems": ["UC8butISFwT-Wl7EV0hUK0BQ", "UC9vLsnFg62EkwUyw9_Dnoxw"],
  cybersecurity: ["UC8butISFwT-Wl7EV0hUK0BQ", "UCs6nmQViDpUw0nuIx9c_WvA"],
  "application-security": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCs6nmQViDpUw0nuIx9c_WvA"],
  "ethical-hacking": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCs6nmQViDpUw0nuIx9c_WvA"],
  "penetration-testing": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCs6nmQViDpUw0nuIx9c_WvA"],
  devsecops: ["UC8butISFwT-Wl7EV0hUK0BQ", "UCZNhwAWhur8sYov4pWtlq0Q"],
  "computer-science": ["UC8butISFwT-Wl7EV0hUK0BQ", "UC9-y-6csu5WGm3I8ynTs6RA"],
  "algorithms-and-data-structures": ["UC8butISFwT-Wl7EV0hUK0BQ", "UC9-y-6csu5WGm3I8ynTs6RA"],
  "database-systems": ["UC8butISFwT-Wl7EV0hUK0BQ", "UC9vLsnFg62EkwUyw9_Dnoxw"],
  "open-source": ["UC8butISFwT-Wl7EV0hUK0BQ", "UC29ju8bIPH5as8OGnQzwJyA"],
  "emerging-technologies": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCSHZKyawb77ixDdsGog4iWA"],
  blockchain: ["UC8butISFwT-Wl7EV0hUK0BQ", "UCsBjURrPoezykLs9EqgamOA"],
  "developer-productivity": ["UC8butISFwT-Wl7EV0hUK0BQ", "UCsBjURrPoezykLs9EqgamOA"],
};

export const NAV_ITEMS = [
  { href: "/home", label: "Home", shortLabel: "Home", icon: "Home" },
  { href: "/articles", label: "Articles", shortLabel: "Articles", icon: "BookOpen" },
  { href: "/tech-news", label: "Tech News", shortLabel: "News", icon: "Newspaper" },
  { href: "/reddit", label: "Reddit", shortLabel: "Reddit", icon: "MessageSquare" },
  { href: "/youtube", label: "YouTube", shortLabel: "YouTube", icon: "Video" },
  { href: "/roadmaps", label: "Roadmaps", shortLabel: "Roadmaps", icon: "Map" },
  { href: "/popular", label: "Most Popular", shortLabel: "Popular", icon: "Flame" },
  { href: "/following", label: "Following", shortLabel: "Following", icon: "Users" },
  { href: "/bookmarks", label: "Bookmarks", shortLabel: "Bookmarks", icon: "Bookmark" },
  { href: "/blogs", label: "My Blogs", shortLabel: "Blogs", icon: "PenSquare" },
  // Progress / XP — hidden for now
  // { href: "/progress", label: "Progress", shortLabel: "XP", icon: "Trophy" },
  { href: "/profile", label: "Profile", shortLabel: "Profile", icon: "User" },
  { href: "/settings", label: "Settings", shortLabel: "Settings", icon: "Settings" },
] as const;

export const SOURCE_LABELS: Record<string, string> = {
  medium: "Medium",
  substack: "Substack",
  devto: "DEV",
  hashnode: "Hashnode",
  hackernews: "Hacker News",
  reddit: "Reddit",
  youtube: "YouTube",
  github: "GitHub",
  x: "X",
  devarena: "DevArena",
  engineering_blog: "Engineering Blog",
  tech_news: "Tech News",
  techcrunch: "TechCrunch",
  "the-verge": "The Verge",
  "ars-technica": "Ars Technica",
  wired: "WIRED",
  engadget: "Engadget",
  nvidia: "NVIDIA",
  aws: "AWS",
  cerebras: "Cerebras",
  "hacker-news": "Hacker News",
};

export const XP_REWARDS = {
  read_article: 5,
  complete_topic: 25,
  complete_stage: 50,
  publish_blog: 100,
  daily_streak: 10,
  bookmark: 2,
  comment: 8,
} as const;
