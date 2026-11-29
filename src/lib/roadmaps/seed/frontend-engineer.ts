import type { SeedRoadmap } from "../types";

export const frontendEngineerRoadmap: SeedRoadmap = {
  slug: "frontend-engineer",
  title: "Frontend Engineer Journey",
  role_name: "Frontend Engineer",
  category: "Software Engineering",
  summary:
    "From HTML/CSS/JS foundations to React, Next.js, a11y, performance, and portfolio UIs — with the best free docs and high-ROI paid courses.",
  overview: {
    whatTheyDo:
      "Frontend engineers own the product surface: components, pages, client state, design-system glue, and the feel of every interaction.",
    problemsSolved:
      "Confusing UX, slow pages, inaccessible UIs, brittle components, and inconsistent experiences across devices and browsers.",
    typicalDay:
      "Shipping UI from designs, refining component APIs, fixing performance/a11y, writing tests, and pairing with design and backend.",
    employers:
      "SaaS, consumer apps, agencies, e-commerce, media, and design-system-heavy product orgs.",
    fundamentalSkills: [
      "HTML/CSS",
      "JavaScript/TypeScript",
      "React + Next.js",
      "Accessibility",
      "Web performance",
      "Testing",
      "Design systems",
      "Browser APIs",
    ],
  },
  prerequisites: [
    {
      title: "Basic computer skills",
      description:
        "Comfort installing tools, using browser DevTools, and editing text files.",
    },
    {
      title: "Willingness to learn visual craft",
      description:
        "Frontend sits at the intersection of engineering and UX quality — taste matters.",
    },
  ],
  difficulty: "beginner",
  estimated_months: 8,
  stages: [
    {
      title: "Web foundations camp",
      description:
        "Semantic HTML, modern CSS, and how browsers paint pages — before any framework.",
      why_it_matters:
        "Frameworks sit on the web platform. Foundations transfer forever and win interviews.",
      topics: [
        {
          title: "Semantic HTML & forms",
          description:
            "Document structure, landmarks, forms, native validation, and accessible markup defaults.",
          why_it_matters:
            "Good HTML is the cheapest accessibility and SEO win you will ever get.",
          project_ideas: [
            "Multi-page marketing site with landmarks, skip links, and a validated signup form",
            "Rebuild a complex settings form using only native HTML semantics",
          ],
          resources: [
            {
              title: "MDN HTML Guide",
              url: "https://developer.mozilla.org/en-US/docs/Web/HTML",
              platform: "MDN",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "web.dev Learn HTML",
              url: "https://web.dev/learn/html",
              platform: "web.dev",
              difficulty: "beginner",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "HTML & CSS — Josh Comeau (interactive)",
              url: "https://www.joshwcomeau.com/courses/css-for-js/",
              platform: "Josh Comeau",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "Modern CSS layout",
          description:
            "Flexbox, Grid, container queries, custom properties, cascade layers, and responsive craft.",
          why_it_matters:
            "Most UI polish and responsive bugs are CSS problems — frameworks will not save you.",
          project_ideas: [
            "Responsive dashboard shell with CSS Grid + container queries",
            "Themeable card system driven entirely by CSS variables",
          ],
          resources: [
            {
              title: "web.dev Learn CSS",
              url: "https://web.dev/learn/css",
              platform: "web.dev",
              difficulty: "beginner",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "CSS Tricks — Flexbox & Grid guides",
              url: "https://css-tricks.com/snippets/css/a-guide-to-flexbox/",
              platform: "CSS-Tricks",
              difficulty: "beginner",
              is_free: true,
              resource_type: "article",
            },
            {
              title: "CSS for JavaScript Developers",
              url: "https://css-for-js.dev/",
              platform: "Josh Comeau",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "JavaScript & TypeScript trail",
      description:
        "Language fluency, DOM APIs, async patterns, and typing that keeps UI contracts honest.",
      why_it_matters:
        "Every framework bug eventually becomes a JavaScript/TypeScript debugging session.",
      topics: [
        {
          title: "JavaScript language & DOM",
          description:
            "ES modules, promises/async, events, fetch, observers, and DOM manipulation without a framework.",
          why_it_matters:
            "You must debug the runtime beneath React — not only the library API.",
          project_ideas: [
            "Vanilla JS kanban with drag-and-drop and localStorage",
            "Infinite-scroll feed using Intersection Observer + fetch",
          ],
          resources: [
            {
              title: "JavaScript.info",
              url: "https://javascript.info/",
              platform: "javascript.info",
              difficulty: "beginner",
              is_free: true,
              resource_type: "tutorial",
            },
            {
              title: "MDN JavaScript Guide",
              url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
              platform: "MDN",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "JavaScript: The Hard Parts (Frontend Masters)",
              url: "https://frontendmasters.com/courses/javascript-hard-parts-v2/",
              platform: "Frontend Masters",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "TypeScript for UI code",
          description:
            "Types, generics, narrowing, discriminated unions, and typing props/events strictly.",
          why_it_matters:
            "TypeScript catches entire classes of UI contract bugs before users do.",
          project_ideas: [
            "Migrate a small JS app to TypeScript with strict mode",
            "Type a design-system Button/Input API with variants and polymorphic `as`",
          ],
          resources: [
            {
              title: "TypeScript Handbook",
              url: "https://www.typescriptlang.org/docs/handbook/intro.html",
              platform: "typescriptlang.org",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Total TypeScript — Beginners",
              url: "https://www.totaltypescript.com/tutorials",
              platform: "Total TypeScript",
              difficulty: "beginner",
              is_free: true,
              resource_type: "tutorial",
            },
            {
              title: "Total TypeScript Essentials",
              url: "https://www.totaltypescript.com/",
              platform: "Total TypeScript",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "React & Next.js summit",
      description:
        "Component-driven apps, App Router, server/client boundaries, and data-fetching patterns used in production.",
      why_it_matters:
        "Most product frontends are React/Next applications — this is where hiring density is highest.",
      topics: [
        {
          title: "React fundamentals",
          description:
            "Components, props, state, effects, composition, and thinking in React.",
          why_it_matters:
            "React remains the dominant production UI library and interview language.",
          project_ideas: [
            "Multi-route SPA with React Router and shared layout",
            "Reusable data table with sorting, filtering, and keyboard support",
          ],
          resources: [
            {
              title: "React Docs — Learn",
              url: "https://react.dev/learn",
              platform: "react.dev",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "React Docs — Escape Hatches",
              url: "https://react.dev/learn/escape-hatches",
              platform: "react.dev",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Epic React",
              url: "https://epicreact.dev/",
              platform: "Epic React",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "Next.js App Router & data",
          description:
            "Server Components, client islands, caching, streaming, forms, and folder architecture.",
          why_it_matters:
            "Poor server/client boundaries create unmaintainable trees and slow pages.",
          project_ideas: [
            "Dashboard with streamed sections, loading UI, and cached API data",
            "Optimistic like/bookmark flow with server actions",
          ],
          resources: [
            {
              title: "Next.js Documentation",
              url: "https://nextjs.org/docs",
              platform: "nextjs.org",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "TanStack Query Docs",
              url: "https://tanstack.com/query/latest/docs/framework/react/overview",
              platform: "TanStack",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Next.js App Router course (Vercel)",
              url: "https://nextjs.org/learn",
              platform: "Vercel",
              difficulty: "beginner",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "Next.js from Zero to Hero (Udemy / Maximilian)",
              url: "https://www.udemy.com/course/nextjs-react-the-complete-guide/",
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
      title: "Accessibility & design systems",
      description:
        "Inclusive interfaces and reusable component libraries aligned with real design tokens.",
      why_it_matters:
        "Accessibility is quality. Design systems multiply team velocity and portfolio signal.",
      topics: [
        {
          title: "Web accessibility",
          description:
            "Keyboard support, careful ARIA, focus management, contrast, and screen-reader flows.",
          why_it_matters:
            "Inaccessible products exclude users and create legal and brand risk.",
          project_ideas: [
            "Audit a page with Lighthouse/axe and fix every critical issue",
            "Accessible modal, menu, and combobox from scratch (no UI kit)",
          ],
          resources: [
            {
              title: "WAI-ARIA Authoring Practices",
              url: "https://www.w3.org/WAI/ARIA/apg/",
              platform: "W3C",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "web.dev Learn Accessibility",
              url: "https://web.dev/learn/accessibility",
              platform: "web.dev",
              difficulty: "beginner",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "Practical Accessibility — Sara Soueidan",
              url: "https://practical-accessibility.today/",
              platform: "Sara Soueidan",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "Components & design tokens",
          description:
            "Variants, composition, tokens, Storybook docs, and headless primitives.",
          why_it_matters:
            "Consistent components keep large frontends coherent and hireable.",
          project_ideas: [
            "Mini design system: Button, Input, Dialog with tokens + Storybook",
            "Wrap Radix primitives with your tokens and a11y checks",
          ],
          resources: [
            {
              title: "Storybook Docs",
              url: "https://storybook.js.org/docs",
              platform: "Storybook",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Radix Primitives",
              url: "https://www.radix-ui.com/primitives/docs/overview/introduction",
              platform: "Radix",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Design Systems with React (Frontend Masters)",
              url: "https://frontendmasters.com/courses/design-systems/",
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
      title: "Performance forge",
      description:
        "Core Web Vitals and tooling that keeps real users on fast pages.",
      why_it_matters: "Fast UIs convert better and feel premium.",
      topics: [
        {
          title: "Web performance",
          description:
            "Bundle size, rendering cost, images, caching, streaming, and Core Web Vitals.",
          why_it_matters: "Performance is UX — and often revenue.",
          project_ideas: [
            "Cut LCP/CLS on a content-heavy page and write a before/after case study",
            "Code-split a route and compare bundle analyzer reports",
          ],
          resources: [
            {
              title: "web.dev Learn Performance",
              url: "https://web.dev/learn/performance",
              platform: "web.dev",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "Chrome DevTools Performance",
              url: "https://developer.chrome.com/docs/devtools/performance",
              platform: "Chrome Developers",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Web Performance Fundamentals (Frontend Masters)",
              url: "https://frontendmasters.com/courses/web-perf/",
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
      title: "Testing forge",
      description:
        "User-centric unit, component, and E2E tests that protect critical flows.",
      why_it_matters: "UI regressions are expensive; good tests buy confidence.",
      topics: [
        {
          title: "Testing UI",
          description:
            "Unit, component, and E2E tests with user-centric assertions.",
          why_it_matters:
            "UI regressions are expensive; good tests protect critical flows.",
          project_ideas: [
            "Testing Library coverage for forms and auth-gated UI",
            "Playwright smoke suite for onboarding or checkout",
          ],
          resources: [
            {
              title: "Testing Library Docs",
              url: "https://testing-library.com/docs/",
              platform: "Testing Library",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Playwright Documentation",
              url: "https://playwright.dev/docs/intro",
              platform: "Playwright",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Testing JavaScript",
              url: "https://testingjavascript.com/",
              platform: "Testing JavaScript",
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
        "Ship polished product UIs and package them for interviews that test craft and judgment.",
      why_it_matters:
        "Employers hire people who can own UI quality end to end — and show receipts.",
      topics: [
        {
          title: "Portfolio frontend projects",
          description:
            "Polished apps with responsive design, a11y, and clear README case studies.",
          why_it_matters:
            "Visual and interaction quality are immediately visible in hiring.",
          project_ideas: [
            "Design-system-backed SaaS settings UI with dark mode and keyboard flows",
            "Content reader with offline caching and full keyboard navigation",
          ],
          resources: [
            {
              title: "web.dev Patterns",
              url: "https://web.dev/patterns/",
              platform: "web.dev",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "freeCodeCamp Front End Libraries",
              url: "https://www.freecodecamp.org/learn/front-end-development-libraries/",
              platform: "freeCodeCamp",
              difficulty: "beginner",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "Frontend Career Path projects (Scrimba Pro)",
              url: "https://scrimba.com/learn/frontend",
              platform: "Scrimba",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "Frontend interviews",
          description:
            "JS fundamentals, CSS layout puzzles, React reasoning, and timed take-home UIs.",
          why_it_matters:
            "Frontend interviews test engineering depth and product taste together.",
          project_ideas: [
            "Build a widget in 60–90 minutes with tests and a short write-up",
            "Record a walkthrough of accessibility decisions in a project",
          ],
          resources: [
            {
              title: "Front End Interview Handbook",
              url: "https://www.frontendinterviewhandbook.com/",
              platform: "Yangshun Tay",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "article",
            },
            {
              title: "GreatFrontEnd",
              url: "https://www.greatfrontend.com/",
              platform: "GreatFrontEnd",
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
