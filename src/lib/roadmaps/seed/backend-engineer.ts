import type { SeedRoadmap } from "../types";

export const backendEngineerRoadmap: SeedRoadmap = {
  slug: "backend-engineer",
  title: "Backend Engineer Journey",
  role_name: "Backend Engineer",
  category: "Software Engineering",
  summary:
    "APIs, databases, auth, messaging, and production services — curated free docs plus paid courses with the highest career ROI.",
  overview: {
    whatTheyDo:
      "Backend engineers build server-side systems: APIs, business logic, data storage, authentication, jobs, and integrations clients depend on.",
    problemsSolved:
      "Slow endpoints, inconsistent data, auth gaps, brittle integrations, and reliability issues as traffic and complexity grow.",
    typicalDay:
      "Designing API contracts, writing service code and tests, tuning SQL, reviewing PRs, investigating incidents, collaborating with frontend and platform.",
    employers:
      "Product companies, startups, banks, SaaS platforms, marketplaces, and any org shipping multi-user applications.",
    fundamentalSkills: [
      "A backend language (Node, Go, Java, Python)",
      "HTTP and REST/GraphQL",
      "SQL databases",
      "Caching",
      "Auth and security",
      "Testing",
      "Observability",
      "System design",
    ],
  },
  prerequisites: [
    {
      title: "Programming basics",
      description:
        "Comfort with variables, functions, data structures, and debugging in at least one language.",
    },
    {
      title: "How the web works",
      description:
        "High-level understanding of browsers, HTTP requests, and client/server roles.",
    },
  ],
  difficulty: "beginner",
  estimated_months: 9,
  stages: [
    {
      title: "Language forge",
      description:
        "Pick a primary backend language and master tooling, modules, testing, and package ecosystem.",
      why_it_matters:
        "Backend quality starts with language fluency and disciplined project structure.",
      topics: [
        {
          title: "Core language skills",
          description:
            "Types/collections, error handling, concurrency basics, and idiomatic project layout.",
          why_it_matters:
            "Service code must be readable, testable, and safe under failure.",
          project_ideas: [
            "CLI task manager with persistence and solid unit tests",
            "Retry/backoff utilities with property-style edge-case tests",
          ],
          resources: [
            {
              title: "Node.js Documentation",
              url: "https://nodejs.org/docs/latest/api/",
              platform: "nodejs.org",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Go Tour",
              url: "https://go.dev/tour/",
              platform: "go.dev",
              difficulty: "beginner",
              is_free: true,
              resource_type: "tutorial",
            },
            {
              title: "Python Docs — Tutorial",
              url: "https://docs.python.org/3/tutorial/",
              platform: "docs.python.org",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Node.js: The Complete Guide (Udemy / Maximilian)",
              url: "https://www.udemy.com/course/nodejs-the-complete-guide/",
              platform: "Udemy",
              difficulty: "beginner",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "Tooling, Git & testing",
          description:
            "Package managers, formatters, linters, test runners, and CI for backend repos.",
          why_it_matters:
            "Professional backends are shipped with automated checks, not hope.",
          project_ideas: [
            "Set up a service template with lint, test, and GitHub Actions CI",
            "Add coverage gates and a Makefile/scripts entrypoint",
          ],
          resources: [
            {
              title: "Pro Git Book",
              url: "https://git-scm.com/book/en/v2",
              platform: "git-scm.com",
              difficulty: "beginner",
              is_free: true,
              resource_type: "book",
            },
            {
              title: "Jest Docs",
              url: "https://jestjs.io/docs/getting-started",
              platform: "Jest",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Testing Node.js Applications (Frontend Masters)",
              url: "https://frontendmasters.com/courses/node-js-testing/",
              platform: "Frontend Masters",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "HTTP & API outpost",
      description:
        "Design and ship REST/GraphQL APIs with clear contracts, validation, and error models.",
      why_it_matters:
        "APIs are the product surface for every client — frontend, mobile, and partners.",
      topics: [
        {
          title: "HTTP, REST & API design",
          description:
            "Methods, status codes, idempotency, pagination, versioning, and OpenAPI contracts.",
          why_it_matters:
            "Bad API design creates years of client pain and brittle integrations.",
          project_ideas: [
            "CRUD API with pagination, filtering, and OpenAPI docs",
            "Idempotent payment-intent style endpoint with replay-safe keys",
          ],
          resources: [
            {
              title: "MDN HTTP Guide",
              url: "https://developer.mozilla.org/en-US/docs/Web/HTTP",
              platform: "MDN",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "OpenAPI Specification",
              url: "https://swagger.io/specification/",
              platform: "OpenAPI",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "API Design Patterns (book)",
              url: "https://www.manning.com/books/api-design-patterns",
              platform: "Manning",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "book",
            },
          ],
        },
        {
          title: "Frameworks in practice",
          description:
            "Express/Fastify, FastAPI, or Gin — routing, middleware, validation, and structure.",
          why_it_matters:
            "Teams expect you to ship with a modern framework, not raw sockets.",
          project_ideas: [
            "Notes API with Zod/Pydantic validation and structured errors",
            "Multi-module service with clear domain folders and DI-lite wiring",
          ],
          resources: [
            {
              title: "Fastify Documentation",
              url: "https://fastify.dev/docs/latest/",
              platform: "Fastify",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "FastAPI Documentation",
              url: "https://fastapi.tiangolo.com/",
              platform: "FastAPI",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Backend Masters / Node path (Frontend Masters)",
              url: "https://frontendmasters.com/learn/node-js/",
              platform: "Frontend Masters",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "Data stronghold",
      description:
        "SQL fluency, schema design, indexing, transactions, and caching that keep data trustworthy.",
      why_it_matters:
        "Most backend bugs and outages are data bugs wearing different clothes.",
      topics: [
        {
          title: "SQL & relational modeling",
          description:
            "Joins, indexes, migrations, constraints, transactions, and query plans.",
          why_it_matters:
            "SQL is the universal backend skill across stacks and employers.",
          project_ideas: [
            "Model a marketplace schema with orders, inventory, and migrations",
            "Optimize a slow report query and document EXPLAIN before/after",
          ],
          resources: [
            {
              title: "PostgreSQL Tutorial",
              url: "https://www.postgresql.org/docs/current/tutorial.html",
              platform: "PostgreSQL",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Use The Index, Luke",
              url: "https://use-the-index-luke.com/",
              platform: "Use The Index Luke",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "tutorial",
            },
            {
              title: "SQLBolt + paid deep dive (Select Star / Mode alternatives)",
              url: "https://sqlbolt.com/",
              platform: "SQLBolt",
              difficulty: "beginner",
              is_free: true,
              resource_type: "tutorial",
            },
            {
              title: "Database Design & SQL (Udemy / high-rated)",
              url: "https://www.udemy.com/course/database-design-sql/",
              platform: "Udemy",
              difficulty: "beginner",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "Caching & Redis",
          description:
            "Cache-aside, TTLs, invalidation, rate limits, and when not to cache.",
          why_it_matters:
            "Caching saves databases — wrong caching invents ghost bugs.",
          project_ideas: [
            "Cache-aside layer for a hot read endpoint with stampede protection",
            "Redis-backed rate limiter for public APIs",
          ],
          resources: [
            {
              title: "Redis Documentation",
              url: "https://redis.io/docs/",
              platform: "Redis",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Redis University (free courses)",
              url: "https://university.redis.io/",
              platform: "Redis University",
              difficulty: "beginner",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "Redis University + paid Redis deep dive (Udemy)",
              url: "https://www.udemy.com/course/redis-for-developers/",
              platform: "Udemy",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "Auth & security bastion",
      description:
        "Sessions, JWTs, OAuth, secrets, threat modeling, and secure defaults.",
      why_it_matters:
        "Security mistakes become company-ending incidents — and interview filters.",
      topics: [
        {
          title: "Authentication & authorization",
          description:
            "Password hashing, sessions vs tokens, OAuth/OIDC, RBAC/ABAC basics.",
          why_it_matters:
            "Almost every product backend needs correct identity and permissions.",
          project_ideas: [
            "Email/password auth with refresh rotation and logout everywhere",
            "RBAC middleware for admin vs member routes",
          ],
          resources: [
            {
              title: "OWASP Authentication Cheat Sheet",
              url: "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html",
              platform: "OWASP",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "OAuth 2.0 Simplified",
              url: "https://www.oauth.com/",
              platform: "oauth.com",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "article",
            },
            {
              title: "Web Security (Frontend Masters)",
              url: "https://frontendmasters.com/courses/web-security/",
              platform: "Frontend Masters",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "Application security basics",
          description:
            "Injection, XSS/CSRF at API boundaries, secrets, dependency risk, least privilege.",
          why_it_matters:
            "You own the blast radius when inputs and secrets are mishandled.",
          project_ideas: [
            "Threat-model a notes API and fix the top five risks",
            "Add secret scanning and dependency audit to CI",
          ],
          resources: [
            {
              title: "OWASP Top 10",
              url: "https://owasp.org/www-project-top-ten/",
              platform: "OWASP",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "PortSwigger Web Security Academy",
              url: "https://portswigger.net/web-security",
              platform: "PortSwigger",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "Web Security (Frontend Masters)",
              url: "https://frontendmasters.com/courses/web-security/",
              platform: "Frontend Masters",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "Jobs, messaging & scale ridge",
      description:
        "Background workers, queues, eventual consistency, and patterns for growing systems.",
      why_it_matters:
        "Real products do work asynchronously — sync-only backends hit walls early.",
      topics: [
        {
          title: "Background jobs & queues",
          description:
            "Workers, retries, dead letters, scheduling, and exactly-once illusions.",
          why_it_matters:
            "Emails, invoices, and media processing must survive process death.",
          project_ideas: [
            "Image-processing queue with retries and a dead-letter dashboard",
            "Scheduled digest emails with idempotent send receipts",
          ],
          resources: [
            {
              title: "BullMQ Docs",
              url: "https://docs.bullmq.io/",
              platform: "BullMQ",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Celery Docs",
              url: "https://docs.celeryq.dev/",
              platform: "Celery",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Node.js Microservices & Queues (Udemy)",
              url: "https://www.udemy.com/course/microservices-with-node-js-and-react/",
              platform: "Udemy",
              difficulty: "advanced",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "System design for backends",
          description:
            "Load balancing, partitioning, consistency tradeoffs, and capacity thinking.",
          why_it_matters:
            "Senior interviews and production growth both demand design instincts.",
          project_ideas: [
            "Design doc for a URL shortener with read-heavy traffic",
            "Sketch a notification fan-out system with queues and rate limits",
          ],
          resources: [
            {
              title: "System Design Primer",
              url: "https://github.com/donnemartin/system-design-primer",
              platform: "GitHub",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "ByteByteGo / System Design Interview",
              url: "https://bytebytego.com/",
              platform: "ByteByteGo",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "Observability, portfolio & interviews",
          description:
            "Logs/metrics/traces plus a hireable service case study and interview loops.",
          why_it_matters:
            "Employers hire people who keep systems up and can explain tradeoffs.",
          project_ideas: [
            "Instrument an API with request IDs + a short runbook",
            "SaaS backend slice: auth, SQL, jobs, Docker, README case study",
          ],
          resources: [
            {
              title: "OpenTelemetry Docs",
              url: "https://opentelemetry.io/docs/",
              platform: "OpenTelemetry",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Google SRE Book (free)",
              url: "https://sre.google/sre-book/table-of-contents/",
              platform: "Google SRE",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "book",
            },
            {
              title: "Docker Getting Started",
              url: "https://docs.docker.com/get-started/",
              platform: "Docker",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Educative Grokking the System Design Interview",
              url: "https://www.educative.io/courses/grokking-the-system-design-interview",
              platform: "Educative",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
  ],
};
