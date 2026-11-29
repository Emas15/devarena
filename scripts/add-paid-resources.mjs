/**
 * Injects one Best-paid resource into every seed topic that lacks is_free: false.
 * Run: node scripts/add-paid-resources.mjs
 */
import fs from "node:fs";
import path from "node:path";

const SEED_DIR = path.resolve("src/lib/roadmaps/seed");

/** topic title (exact) → paid resource */
const PAID = {
  // —— frontend gaps ——
  "Next.js App Router & data": {
    title: "Next.js from Zero to Hero (Udemy / Maximilian)",
    url: "https://www.udemy.com/course/nextjs-react-the-complete-guide/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Portfolio frontend projects": {
    title: "Frontend Career Path projects (Scrimba Pro)",
    url: "https://scrimba.com/learn/frontend",
    platform: "Scrimba",
    difficulty: "intermediate",
  },

  // —— backend gaps ——
  "Caching & Redis": {
    title: "Redis University + paid Redis deep dive (Udemy)",
    url: "https://www.udemy.com/course/redis-for-developers/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Application security basics": {
    title: "Web Security (Frontend Masters)",
    url: "https://frontendmasters.com/courses/web-security/",
    platform: "Frontend Masters",
    difficulty: "intermediate",
  },
  "Background jobs & queues": {
    title: "Node.js Microservices & Queues (Udemy)",
    url: "https://www.udemy.com/course/microservices-with-node-js-and-react/",
    platform: "Udemy",
    difficulty: "advanced",
  },

  // —— data gaps ——
  "Git & reproducible projects": {
    title: "Git Complete: The definitive, step-by-step guide (Udemy)",
    url: "https://www.udemy.com/course/git-complete/",
    platform: "Udemy",
    difficulty: "beginner",
  },
  "ETL/ELT patterns": {
    title: "Data Engineering on GCP / Airflow path (Coursera)",
    url: "https://www.coursera.org/professional-certificates/gcp-data-engineering",
    platform: "Coursera",
    difficulty: "intermediate",
  },
  "Data quality & observability": {
    title: "Data Quality Fundamentals (O'Reilly / paid)",
    url: "https://www.oreilly.com/library/view/data-quality-fundamentals/9781098112035/",
    platform: "O'Reilly",
    difficulty: "intermediate",
  },

  // —— AI gaps ——
  "LLM API fundamentals": {
    title: "ChatGPT Prompt Engineering for Developers (DeepLearning.AI paid tracks) / LLM Bootcamp",
    url: "https://www.deeplearning.ai/short-courses/",
    platform: "DeepLearning.AI",
    difficulty: "intermediate",
  },
  "AI product UX patterns": {
    title: "Designing AI Products (Maven / paid cohort)",
    url: "https://maven.com/",
    platform: "Maven",
    difficulty: "intermediate",
  },
  "Embeddings & vector search": {
    title: "Vector Databases & RAG (DeepLearning.AI / paid short courses)",
    url: "https://www.deeplearning.ai/short-courses/vector-databases-embeddings-rag/",
    platform: "DeepLearning.AI",
    difficulty: "intermediate",
  },
  "Safety, permissions & memory": {
    title: "Building Agentic AI Applications (Udemy)",
    url: "https://www.udemy.com/course/ai-agents/",
    platform: "Udemy",
    difficulty: "advanced",
  },

  // —— ML ——
  "Scientific Python": {
    title: "Python for Data Science and Machine Learning Bootcamp (Udemy)",
    url: "https://www.udemy.com/course/python-for-data-science-and-machine-learning-bootcamp/",
    platform: "Udemy",
    difficulty: "beginner",
  },
  "Probability and linear algebra intuition": {
    title: "Mathematics for Machine Learning (Coursera — Imperial)",
    url: "https://www.coursera.org/specializations/mathematics-machine-learning",
    platform: "Coursera",
    difficulty: "intermediate",
  },
  "Supervised learning and evaluation": {
    title: "Machine Learning Specialization (Coursera / Andrew Ng)",
    url: "https://www.coursera.org/specializations/machine-learning-introduction",
    platform: "Coursera",
    difficulty: "beginner",
  },
  "Feature engineering and data leakage": {
    title: "Feature Engineering for Machine Learning (Udemy)",
    url: "https://www.udemy.com/course/feature-engineering-for-machine-learning/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Neural nets with PyTorch": {
    title: "PyTorch for Deep Learning (Udemy / Zero to Mastery)",
    url: "https://www.udemy.com/course/pytorch-for-deep-learning/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Experiment tracking and model registry": {
    title: "MLOps Zoomcamp / paid MLflow production courses (Udemy)",
    url: "https://www.udemy.com/course/mlops-course/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Training pipelines and feature stores (intro)": {
    title: "Made With ML / production ML engineering (paid)",
    url: "https://madewithml.com/",
    platform: "Made With ML",
    difficulty: "advanced",
  },
  "Model serving": {
    title: "Deploying ML Models in Production (Coursera)",
    url: "https://www.coursera.org/learn/deploying-machine-learning-models",
    platform: "Coursera",
    difficulty: "advanced",
  },
  "Monitoring and responsible ML": {
    title: "Responsible AI / ML monitoring (DeepLearning.AI paid)",
    url: "https://www.deeplearning.ai/courses/",
    platform: "DeepLearning.AI",
    difficulty: "intermediate",
  },
  "End-to-end ML projects": {
    title: "Machine Learning Engineering for Production (Coursera MLOps)",
    url: "https://www.coursera.org/specializations/machine-learning-engineering-for-production-mlops",
    platform: "Coursera",
    difficulty: "advanced",
  },
  "MLE interview preparation": {
    title: "Ace the Data Science Interview / ML interview prep (paid book + Educative)",
    url: "https://www.educative.io/path/machine-learning-interview-prep",
    platform: "Educative",
    difficulty: "advanced",
  },

  // —— cyber ——
  "Security principles and threat modeling": {
    title: "Practical Threat Modeling (SANS / paid alternatives on Udemy)",
    url: "https://www.udemy.com/course/threat-modeling/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "TCP/IP and network security controls": {
    title: "Network Security & Ethical Hacking (Udemy)",
    url: "https://www.udemy.com/course/network-security-course/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Linux/Windows hardening essentials": {
    title: "Linux Privilege Escalation / Hardening (Udemy)",
    url: "https://www.udemy.com/course/linux-privilege-escalation/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "OWASP Top Ten and secure coding": {
    title: "Web Application Security / Secure Coding (Udemy)",
    url: "https://www.udemy.com/course/web-application-security/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Secure SDLC and dependency risk": {
    title: "DevSecOps Bootcamp (Udemy)",
    url: "https://www.udemy.com/course/devsecops/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Cloud security posture": {
    title: "AWS Certified Security Specialty prep (Udemy / ACG)",
    url: "https://www.udemy.com/course/aws-certified-security-specialty/",
    platform: "Udemy",
    difficulty: "advanced",
  },
  "Identity, SSO, and zero trust concepts": {
    title: "Zero Trust Architecture courses (Udemy)",
    url: "https://www.udemy.com/course/zero-trust/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Logging, SIEM concepts, and detection engineering": {
    title: "SIEM & Detection Engineering (Udemy)",
    url: "https://www.udemy.com/course/siem/",
    platform: "Udemy",
    difficulty: "advanced",
  },
  "Incident response basics": {
    title: "Digital Forensics & Incident Response (Udemy)",
    url: "https://www.udemy.com/course/digital-forensics/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Interview and certification paths": {
    title: "CompTIA Security+ / CEH prep (Udemy)",
    url: "https://www.udemy.com/course/securityplus/",
    platform: "Udemy",
    difficulty: "intermediate",
  },

  // —— software ——
  "Core programming skills": {
    title: "CS50's Introduction to Programming with Python (edX verified)",
    url: "https://www.edx.org/learn/python/harvard-university-cs50-s-introduction-to-programming-with-python",
    platform: "edX",
    difficulty: "beginner",
  },
  "Git and professional workflow": {
    title: "Git & GitHub Masterclass (Udemy)",
    url: "https://www.udemy.com/course/git-and-github-bootcamp/",
    platform: "Udemy",
    difficulty: "beginner",
  },
  "Data structures and algorithms": {
    title: "AlgoExpert",
    url: "https://www.algoexpert.io/",
    platform: "AlgoExpert",
    difficulty: "intermediate",
  },
  "How computers and networks work": {
    title: "Computer Networking (Coursera / Stanford / Georgia Tech style)",
    url: "https://www.coursera.org/learn/computer-networking",
    platform: "Coursera",
    difficulty: "intermediate",
  },
  "Application architecture basics": {
    title: "Grokking the System Design Interview (Educative)",
    url: "https://www.educative.io/courses/grokking-the-system-design-interview",
    platform: "Educative",
    difficulty: "intermediate",
  },
  "Testing and quality": {
    title: "Testing JavaScript / Testing practices (TestingJavaScript.com)",
    url: "https://testingjavascript.com/",
    platform: "Testing JavaScript",
    difficulty: "intermediate",
  },
  "Clean code and design principles": {
    title: "Software Design: From Clean Code to Microservices (Udemy)",
    url: "https://www.udemy.com/course/software-design/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Team engineering practices": {
    title: "Agile with Atlassian Jira / team practices (Coursera)",
    url: "https://www.coursera.org/learn/agile-atlassian-jira",
    platform: "Coursera",
    difficulty: "beginner",
  },
  "Reliability and observability basics": {
    title: "Observability Engineering (O'Reilly / paid)",
    url: "https://www.oreilly.com/library/view/observability-engineering/9781492076438/",
    platform: "O'Reilly",
    difficulty: "advanced",
  },
  "Security hygiene for engineers": {
    title: "Web Security for Developers (Frontend Masters)",
    url: "https://frontendmasters.com/courses/web-security/",
    platform: "Frontend Masters",
    difficulty: "intermediate",
  },
  "Pick a specialization path": {
    title: "Zero To Mastery career paths (paid)",
    url: "https://zerotomastery.io/",
    platform: "Zero To Mastery",
    difficulty: "intermediate",
  },
  "Interviews, portfolio, and storytelling": {
    title: "Grokking the Coding Interview (Educative)",
    url: "https://www.educative.io/courses/grokking-the-coding-interview",
    platform: "Educative",
    difficulty: "intermediate",
  },

  // —— full-stack ——
  "HTML, CSS, and responsive UI": {
    title: "CSS for JavaScript Developers",
    url: "https://css-for-js.dev/",
    platform: "Josh Comeau",
    difficulty: "intermediate",
  },
  "JavaScript and Git": {
    title: "The Complete JavaScript Course (Udemy / Jonas)",
    url: "https://www.udemy.com/course/the-complete-javascript-course/",
    platform: "Udemy",
    difficulty: "beginner",
  },
  "React and component-driven UI": {
    title: "Epic React",
    url: "https://epicreact.dev/",
    platform: "Epic React",
    difficulty: "intermediate",
  },
  "Full-stack frameworks (Next.js)": {
    title: "Next.js & React — The Complete Guide (Udemy)",
    url: "https://www.udemy.com/course/nextjs-react-the-complete-guide/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "HTTP APIs and server logic": {
    title: "Node.js, Express, MongoDB Bootcamp (Udemy)",
    url: "https://www.udemy.com/course/nodejs-express-mongodb-bootcamp/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "PostgreSQL and migrations": {
    title: "SQL and PostgreSQL: The Complete Developer's Guide (Udemy)",
    url: "https://www.udemy.com/course/sql-and-postgresql/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Authentication and sessions": {
    title: "Authentication & Security (Udemy / Web Dev Bootcamp modules)",
    url: "https://www.udemy.com/course/the-web-developer-bootcamp/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Testing and accessibility": {
    title: "Testing JavaScript",
    url: "https://testingjavascript.com/",
    platform: "Testing JavaScript",
    difficulty: "intermediate",
  },
  "Deploying full-stack apps": {
    title: "Docker & Kubernetes: The Complete Guide (Udemy)",
    url: "https://www.udemy.com/course/docker-and-kubernetes-the-complete-guide/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Basic monitoring and error tracking": {
    title: "Complete Guide to Observability (Udemy)",
    url: "https://www.udemy.com/course/observability/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "End-to-end product projects": {
    title: "MERN / Full-Stack Bootcamp (Udemy)",
    url: "https://www.udemy.com/course/mern-stack-front-to-back/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Interview preparation": {
    title: "GreatFrontEnd + System Design (Educative)",
    url: "https://www.greatfrontend.com/",
    platform: "GreatFrontEnd",
    difficulty: "advanced",
  },

  // —— cloud ——
  "Cloud concepts and shared responsibility": {
    title: "Ultimate AWS Certified Cloud Practitioner (Udemy / Stephane Maarek)",
    url: "https://www.udemy.com/course/aws-certified-cloud-practitioner-new/",
    platform: "Udemy",
    difficulty: "beginner",
  },
  "Compute, storage, and databases": {
    title: "Ultimate AWS Certified Solutions Architect Associate (Udemy)",
    url: "https://www.udemy.com/course/aws-certified-solutions-architect-associate-saa-c03/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Virtual networks, DNS, and load balancing": {
    title: "AWS Networking Deep Dive (A Cloud Guru / Udemy)",
    url: "https://www.udemy.com/course/aws-certified-advanced-networking-specialty/",
    platform: "Udemy",
    difficulty: "advanced",
  },
  "IAM and access management": {
    title: "AWS IAM Masterclass (Udemy)",
    url: "https://www.udemy.com/course/aws-iam/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Terraform for cloud provisioning": {
    title: "HashiCorp Certified Terraform Associate (Udemy)",
    url: "https://www.udemy.com/course/terraform-beginner-to-advanced/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Cloud-native IaC options": {
    title: "Pulumi / CloudFormation deep dive (A Cloud Guru / Udemy)",
    url: "https://www.udemy.com/course/aws-cloudformation/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Containers on cloud": {
    title: "Docker & Kubernetes on AWS (Udemy)",
    url: "https://www.udemy.com/course/docker-and-kubernetes-the-complete-guide/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Serverless and event-driven cloud": {
    title: "AWS Lambda & Serverless (Udemy)",
    url: "https://www.udemy.com/course/aws-lambda-serverless/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Observability and resilience": {
    title: "AWS Well-Architected & Reliability courses (A Cloud Guru)",
    url: "https://www.udemy.com/course/aws-certified-devops-engineer-professional/",
    platform: "Udemy",
    difficulty: "advanced",
  },
  "Cost and security baselines": {
    title: "AWS Certified Security Specialty (Udemy)",
    url: "https://www.udemy.com/course/aws-certified-security-specialty/",
    platform: "Udemy",
    difficulty: "advanced",
  },
  "Cloud portfolio architectures": {
    title: "AWS Solutions Architect Professional prep (Udemy)",
    url: "https://www.udemy.com/course/aws-solutions-architect-professional/",
    platform: "Udemy",
    difficulty: "advanced",
  },
  "Interview and certification prep": {
    title: "AWS Certification Practice Exams (Udemy / Tutorials Dojo)",
    url: "https://www.udemy.com/course/aws-certified-solutions-architect-associate-practice-exams/",
    platform: "Udemy",
    difficulty: "intermediate",
  },

  // —— devops ——
  "Linux administration essentials": {
    title: "Linux Administration Bootcamp (Udemy)",
    url: "https://www.udemy.com/course/linux-administration-bootcamp/",
    platform: "Udemy",
    difficulty: "beginner",
  },
  "Bash and Python automation": {
    title: "Bash Scripting and Shell Programming (Udemy)",
    url: "https://www.udemy.com/course/bash-shell-scripting/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Git workflows for teams": {
    title: "Git Going Fast / Pro Git workflows (Udemy)",
    url: "https://www.udemy.com/course/git-started-with-github/",
    platform: "Udemy",
    difficulty: "beginner",
  },
  "Continuous integration and delivery": {
    title: "DevOps with GitHub Actions / Jenkins (Udemy)",
    url: "https://www.udemy.com/course/github-actions-the-complete-guide/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Docker fundamentals": {
    title: "Docker Mastery (Udemy / Bret Fisher)",
    url: "https://www.udemy.com/course/docker-mastery/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Kubernetes basics": {
    title: "Kubernetes for the Absolute Beginners (Udemy / KodeKloud)",
    url: "https://www.udemy.com/course/learn-kubernetes/",
    platform: "Udemy",
    difficulty: "beginner",
  },
  "Terraform and IaC workflows": {
    title: "Terraform for DevOps (Udemy)",
    url: "https://www.udemy.com/course/terraform-beginner-to-advanced/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Cloud platform foundations": {
    title: "AWS Certified SysOps / DevOps paths (Udemy)",
    url: "https://www.udemy.com/course/aws-certified-sysops-administrator-associate/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "Metrics, logs, and alerts": {
    title: "Observability with Prometheus & Grafana (Udemy)",
    url: "https://www.udemy.com/course/prometheus/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "DevSecOps basics": {
    title: "DevSecOps Bootcamp (Udemy)",
    url: "https://www.udemy.com/course/devsecops/",
    platform: "Udemy",
    difficulty: "intermediate",
  },
  "End-to-end delivery projects": {
    title: "DevOps Bootcamp: CI/CD, Docker, K8s, Terraform (Udemy)",
    url: "https://www.udemy.com/course/devops-bootcamp/",
    platform: "Udemy",
    difficulty: "advanced",
  },
  "Interview prep": {
    title: "DevOps Interview Guide / practice (Udemy / Educative)",
    url: "https://www.educative.io/path/devops-engineer-interview-prep",
    platform: "Educative",
    difficulty: "advanced",
  },
};

function paidBlock(meta, indent) {
  const i = indent;
  return [
    `${i}{`,
    `${i}  title: ${JSON.stringify(meta.title)},`,
    `${i}  url: ${JSON.stringify(meta.url)},`,
    `${i}  platform: ${JSON.stringify(meta.platform)},`,
    `${i}  difficulty: ${JSON.stringify(meta.difficulty)},`,
    `${i}  is_free: false,`,
    `${i}  resource_type: "course",`,
    `${i}},`,
  ].join("\n");
}

function patchFile(filePath) {
  let src = fs.readFileSync(filePath, "utf8");
  let added = 0;
  const missing = [];

  for (const [topicTitle, meta] of Object.entries(PAID)) {
    const titleNeedle = `title: ${JSON.stringify(topicTitle)}`;
    const titleIdx = src.indexOf(titleNeedle);
    if (titleIdx === -1) continue;

    // Slice from this topic title to the next topic/stage boundary roughly
    const after = src.slice(titleIdx);
    const resourcesIdx = after.indexOf("resources: [");
    if (resourcesIdx === -1) {
      missing.push(topicTitle + " (no resources)");
      continue;
    }

    const absResources = titleIdx + resourcesIdx;
    // Find matching closing of resources array — naive bracket count from resources: [
    let i = absResources + "resources: [".length;
    let depth = 1;
    let inStr = null;
    let esc = false;
    while (i < src.length && depth > 0) {
      const ch = src[i];
      if (inStr) {
        if (esc) esc = false;
        else if (ch === "\\") esc = true;
        else if (ch === inStr) inStr = null;
      } else if (ch === '"' || ch === "'" || ch === "`") {
        inStr = ch;
      } else if (ch === "[") depth++;
      else if (ch === "]") depth--;
      i++;
    }
    const closeBracket = i - 1;
    const resourcesBody = src.slice(absResources, closeBracket);
    if (resourcesBody.includes("is_free: false")) continue;

    // Indent: look at last line before ]
    const beforeClose = src.slice(0, closeBracket);
    const lastNl = beforeClose.lastIndexOf("\n");
    const indentMatch = beforeClose.slice(lastNl + 1).match(/^(\s*)/);
    const indent = (indentMatch?.[1] || "            ") || "            ";
    // resources items typically use indent + 2 spaces relative to closing
    const itemIndent = indent + "  ";
    // Actually closing `]` is at topic.resources indent; items are +2
    // Detect from an existing resource line
    const itemIndentMatch = resourcesBody.match(/\n(\s+)\{/);
    const useIndent = itemIndentMatch?.[1] || "            ";

    const insert = `\n${paidBlock(meta, useIndent)}`;
    src = src.slice(0, closeBracket) + insert + "\n" + indent + src.slice(closeBracket);
    added++;
  }

  fs.writeFileSync(filePath, src);
  return added;
}

const files = fs
  .readdirSync(SEED_DIR)
  .filter((f) => f.endsWith(".ts") && f !== "index.ts");

let total = 0;
for (const f of files) {
  const n = patchFile(path.join(SEED_DIR, f));
  console.log(`${f}: +${n} paid`);
  total += n;
}
console.log(`Total paid resources added: ${total}`);
