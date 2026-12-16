import type { SeedRoadmap } from "../types";

export const aiEngineerRoadmap: SeedRoadmap = {
  slug: "ai-engineer",
  title: "AI Engineer Journey",
  role_name: "AI Engineer",
  category: "Data and AI",
  summary:
    "LLM apps, RAG, agents, evals, structured outputs, and cost control — curated free docs plus specific paid courses (~8 months at ~8 hrs/week).",
  overview: {
    whatTheyDo:
      "AI engineers design and ship applications on foundation models — RAG, agents, tool calling, eval harnesses, and productized AI features.",
    problemsSolved:
      "Brittle prompts, hallucinations, weak retrieval, missing evaluations, high latency/cost, and unsafe model behavior in user-facing products.",
    typicalDay:
      "Iterating prompts and retrieval, wiring tools/APIs, measuring evals, optimizing cost/latency, and collaborating with product on AI UX.",
    employers:
      "AI startups, enterprise AI platform teams, SaaS companies adding copilots, and applied research engineering groups.",
    fundamentalSkills: [
      "Python",
      "LLM APIs",
      "Prompt engineering",
      "RAG",
      "Embeddings & vector search",
      "Evaluation",
      "Agents/tools",
      "Production backend skills",
    ],
  },
  prerequisites: [
    {
      title: "Software engineering basics",
      description:
        "Comfort building APIs/apps and using Git. AI engineering is applied software work.",
    },
    {
      title: "Python fluency",
      description:
        "Ability to write modules, call APIs, and handle async/data processing in Python.",
    },
  ],
  difficulty: "intermediate",
  estimated_months: 8,
  stages: [
    {
      title: "Software & LLM trailhead",
      description:
        "Strengthen backend/Python skills and learn how modern LLMs are used via APIs.",
      why_it_matters:
        "AI features fail when the surrounding software is weak — models do not fix bad services.",
      topics: [
        {
          title: "Python services for AI apps",
          description:
            "APIs, async I/O, packaging, secrets, structured logging, and streaming responses.",
          why_it_matters:
            "Most AI systems are services that call models and tools under load.",
          project_ideas: [
            {
              goal: "Stream model tokens with cost visibility",
              scope: "FastAPI proxy with SSE + per-request token counters",
              difficulty: "intermediate",
              estimated_hours: 12,
              deliverable: "Repo + dashboard screenshot of $/1k requests",
            },
            {
              goal: "Trace every AI call",
              scope: "Request IDs through proxy → model → client",
              difficulty: "beginner",
              estimated_hours: 6,
              deliverable: "Sample logs showing end-to-end correlation IDs",
            },
          ],
          resources: [
            {
              title: "FastAPI Documentation",
              url: "https://fastapi.tiangolo.com/",
              platform: "FastAPI",
              difficulty: "beginner",
              is_free: true,
              price: "Free",
              last_verified: "2026-11-30",
              resource_type: "documentation",
            },
            {
              title: "Python Tutorial",
              url: "https://docs.python.org/3/tutorial/",
              platform: "docs.python.org",
              difficulty: "beginner",
              is_free: true,
              price: "Free",
              last_verified: "2026-11-30",
              resource_type: "documentation",
            },
            {
              title: "TestDriven.io — Test-Driven Development with FastAPI",
              url: "https://testdriven.io/courses/tdd-fastapi/",
              platform: "TestDriven.io",
              difficulty: "intermediate",
              is_free: false,
              price: "Paid",
              last_verified: "2026-11-30",
              resource_type: "course",
            },
          ],
        },
        {
          title: "LLM APIs: structured outputs & cost control",
          description:
            "Tokens, context windows, JSON/schema outputs, tool calling, streaming, and $/token budgeting — beyond temperature knobs.",
          why_it_matters:
            "Shipable AI features need reliable structure and predictable cost, not demo sampling tricks.",
          project_ideas: [
            {
              goal: "Schema-constrained extractor",
              scope: "Invoice or resume JSON with validation + retries",
              difficulty: "intermediate",
              estimated_hours: 10,
              deliverable: "CLI that fails closed on invalid JSON",
            },
            {
              goal: "Cost dial for a chat feature",
              scope: "Model routing + max-token caps + usage log",
              difficulty: "intermediate",
              estimated_hours: 8,
              deliverable: "Config table of model → $/1k tokens vs quality notes",
            },
          ],
          resources: [
            {
              title: "OpenAI API Docs — Structured Outputs",
              url: "https://platform.openai.com/docs/guides/structured-outputs",
              platform: "OpenAI",
              difficulty: "beginner",
              is_free: true,
              price: "Free",
              last_verified: "2026-11-30",
              resource_type: "documentation",
            },
            {
              title: "Anthropic Docs — Tool use",
              url: "https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/overview",
              platform: "Anthropic",
              difficulty: "beginner",
              is_free: true,
              price: "Free",
              last_verified: "2026-11-30",
              resource_type: "documentation",
            },
            {
              title: "DeepLearning.AI — ChatGPT Prompt Engineering for Developers",
              url: "https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/",
              platform: "DeepLearning.AI",
              difficulty: "beginner",
              is_free: true,
              price: "Free",
              last_verified: "2026-11-30",
              resource_type: "course",
            },
            {
              title: "DeepLearning.AI — Building Systems with the ChatGPT API",
              url: "https://www.deeplearning.ai/short-courses/building-systems-with-chatgpt/",
              platform: "DeepLearning.AI",
              difficulty: "intermediate",
              is_free: true,
              price: "Free",
              last_verified: "2026-11-30",
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "Prompting & product UX ridge",
      description:
        "Reliable prompting patterns, structured outputs, and AI UX that users trust.",
      why_it_matters:
        "Most AI product failures are prompt/UX failures, not model failures.",
      topics: [
        {
          title: "Prompt engineering that ships",
          description:
            "System prompts, few-shot, structured JSON, guardrails, and iterative eval loops.",
          why_it_matters:
            "Repeatable prompts beat clever one-offs that break on Tuesday.",
          project_ideas: [
            "Prompt library with golden tests for a support-agent persona",
            "JSON-schema constrained extractor for invoices or resumes",
          ],
          resources: [
            {
              title: "OpenAI Prompt Engineering Guide",
              url: "https://platform.openai.com/docs/guides/prompt-engineering",
              platform: "OpenAI",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Anthropic Prompt Library",
              url: "https://docs.anthropic.com/en/prompt-library/library",
              platform: "Anthropic",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "DeepLearning.AI — LangChain for LLM Application Development",
              url: "https://www.deeplearning.ai/short-courses/langchain-for-llm-application-development/",
              platform: "DeepLearning.AI",
              difficulty: "intermediate",
              is_free: true,
              price: "Free",
              last_verified: "2026-11-30",
              resource_type: "course",
            },
          ],
        },
        {
          title: "AI product UX patterns",
          description:
            "Streaming UI, citations, human-in-the-loop, failure states, and cost-aware defaults.",
          why_it_matters:
            "Users need control and visibility — black-box chat is not a product.",
          project_ideas: [
            "Chat UI with streaming, stop, regenerate, and cited sources",
            "Review/approve step before any tool that mutates data",
          ],
          resources: [
            {
              title: "Vercel AI SDK Docs",
              url: "https://sdk.vercel.ai/docs",
              platform: "Vercel",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "NN/g AI UX articles",
              url: "https://www.nngroup.com/topic/artificial-intelligence/",
              platform: "Nielsen Norman Group",
              difficulty: "beginner",
              is_free: true,
              resource_type: "article",
            },
            {
              title: "Maven — Designing AI Products (cohort)",
              url: "https://maven.com/p/ai-product",
              platform: "Maven",
              difficulty: "intermediate",
              is_free: false,
              price: "Paid",
              last_verified: "2026-11-30",
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "RAG stronghold",
      description:
        "Embeddings, vector search, chunking, and retrieval systems that ground model answers.",
      why_it_matters:
        "RAG is the default enterprise AI pattern — interviews and jobs expect it.",
      topics: [
        {
          title: "Embeddings & vector search",
          description:
            "Embedding models, similarity, indexes (HNSW), metadata filters, and hybrid search.",
          why_it_matters:
            "Retrieval quality dominates generation quality for knowledge apps.",
          project_ideas: [
            "Ingest a docs site into a vector store with metadata filters",
            "Compare chunk sizes and report hit-rate on a fixed question set",
          ],
          resources: [
            {
              title: "Pinecone Learn",
              url: "https://www.pinecone.io/learn/",
              platform: "Pinecone",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "pgvector Docs",
              url: "https://github.com/pgvector/pgvector",
              platform: "pgvector",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "DeepLearning.AI — Building Applications with Vector Databases",
              url: "https://www.deeplearning.ai/short-courses/building-applications-vector-databases/",
              platform: "DeepLearning.AI",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "DeepLearning.AI — Vector Databases: from Embeddings to Applications",
              url: "https://www.deeplearning.ai/short-courses/vector-databases-embeddings-applications/",
              platform: "DeepLearning.AI",
              difficulty: "intermediate",
              is_free: true,
              price: "Free",
              last_verified: "2026-11-30",
              resource_type: "course",
            },
          ],
        },
        {
          title: "RAG pipelines end-to-end",
          description:
            "Ingest, chunk, retrieve, rerank, generate, cite — with evaluation hooks.",
          why_it_matters:
            "Production RAG is a pipeline, not a single similarity call.",
          project_ideas: [
            "Docs Q&A bot with citations and a retrieval eval notebook",
            "Hybrid BM25 + vector retrieval with a simple reranker",
          ],
          resources: [
            {
              title: "LlamaIndex Docs",
              url: "https://docs.llamaindex.ai/",
              platform: "LlamaIndex",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "LangChain RAG tutorials",
              url: "https://python.langchain.com/docs/tutorials/rag/",
              platform: "LangChain",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "tutorial",
            },
            {
              title: "DeepLearning.AI — Building and Evaluating Advanced RAG",
              url: "https://www.deeplearning.ai/short-courses/building-evaluating-advanced-rag/",
              platform: "DeepLearning.AI",
              difficulty: "advanced",
              is_free: true,
              price: "Free",
              last_verified: "2026-11-30",
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "Agents & tools canyon",
      description:
        "Tool calling, multi-step agents, memory, and guardrails for autonomous workflows.",
      why_it_matters:
        "Agents multiply capability — and risk — when tools can act on the world.",
      topics: [
        {
          title: "Tool-calling agents",
          description:
            "Function schemas, planner loops, retries, and deterministic tool boundaries.",
          why_it_matters:
            "Useful agents are careful software with models inside — not magic loops.",
          project_ideas: [
            "Research agent that searches, reads URLs, and writes a cited brief",
            "Ops agent that can only call allowlisted read-only tools",
          ],
          resources: [
            {
              title: "OpenAI Tools / Function calling",
              url: "https://platform.openai.com/docs/guides/function-calling",
              platform: "OpenAI",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Anthropic Tool Use",
              url: "https://docs.anthropic.com/en/docs/build-with-claude/tool-use",
              platform: "Anthropic",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "DeepLearning.AI — AI Agents courses",
              url: "https://www.deeplearning.ai/courses/",
              platform: "DeepLearning.AI",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "Safety, permissions & memory",
          description:
            "Sandboxes, human approval, PII handling, and short/long-term memory designs.",
          why_it_matters:
            "Unsafe agents create security incidents and destroy user trust.",
          project_ideas: [
            "Permissioned tool layer with audit logs for every side effect",
            "Session memory + summarization with a clear retention policy",
          ],
          resources: [
            {
              title: "OWASP Top 10 for LLM Applications",
              url: "https://owasp.org/www-project-top-10-for-large-language-model-applications/",
              platform: "OWASP",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Anthropic — Building effective agents",
              url: "https://www.anthropic.com/engineering/building-effective-agents",
              platform: "Anthropic",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "article",
            },
            {
              title: "Building Agentic AI Applications (Udemy)",
              url: "https://www.udemy.com/course/ai-agents/",
              platform: "Udemy",
              difficulty: "advanced",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "Evals, cost & production ops",
          description:
            "Golden sets, caching, model routing, observability — ship agents that stay reliable.",
          why_it_matters:
            "Without evals and cost control, AI demos never become products.",
          project_ideas: [
            "Offline eval suite + CI gate on faithfulness/relevance",
            "Cheap/strong model router with cost-per-answer dashboard",
          ],
          resources: [
            {
              title: "LangSmith / eval docs",
              url: "https://docs.smith.langchain.com/",
              platform: "LangSmith",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Langfuse docs",
              url: "https://langfuse.com/docs",
              platform: "Langfuse",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "DeepLearning.AI — Evaluating AI Applications",
              url: "https://www.deeplearning.ai/short-courses/",
              platform: "DeepLearning.AI",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "Portfolio & career gate",
      description:
        "Ship a portfolio AI product and prepare for applied AI engineering interviews.",
      why_it_matters:
        "Hiring managers want working systems with evals — not prompt screenshots.",
      topics: [
        {
          title: "Capstone AI product",
          description:
            "End-to-end RAG or agent product with UX, evals, and a clear README case study.",
          why_it_matters:
            "One strong shippable project beats ten unfinished notebooks.",
          project_ideas: [
            "Domain RAG copilot (docs/code) with citations, evals, and deploy",
            "Tool-using research assistant with human approval for writes",
          ],
          resources: [
            {
              title: "Vercel AI SDK examples",
              url: "https://sdk.vercel.ai/examples",
              platform: "Vercel",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "full stack AI app courses (Frontend Masters / egghead)",
              url: "https://frontendmasters.com/courses/ai-app/",
              platform: "Frontend Masters",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "AI engineer interviews",
          description:
            "System design for LLM apps, RAG tradeoffs, eval strategy, and coding with APIs.",
          why_it_matters:
            "Interviews test judgment under constraints: cost, latency, safety, quality.",
          project_ideas: [
            "Write a design doc for an enterprise RAG assistant with threat model",
            "Timed build: tool-calling agent with tests in 90 minutes",
          ],
          resources: [
            {
              title: "Chip Huyen — AI Engineering resources",
              url: "https://huyenchip.com/",
              platform: "Chip Huyen",
              difficulty: "advanced",
              is_free: true,
              resource_type: "article",
            },
            {
              title: "AI Engineering (O'Reilly / Chip Huyen book)",
              url: "https://www.oreilly.com/library/view/ai-engineering/9781098166298/",
              platform: "O'Reilly",
              difficulty: "advanced",
              is_free: false,
              resource_type: "book",
            },
          ],
        },
      ],
    },
  ],
};
