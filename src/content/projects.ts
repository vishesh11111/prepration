import type { ProjectDef } from "./types";

export const PROJECTS: ProjectDef[] = [
  {
    key: "js-mini", title: "JavaScript Mini-Projects", month: 1,
    description: "Three small, well-tested libraries/UIs published on GitHub: debounced search with request cancellation, concurrency-limited promise pool, and an EventEmitter.",
    stack: ["JavaScript", "Vitest/Jest", "HTML/CSS"],
    milestones: [
      { id: "search", title: "Debounced search UI with AbortController", weight: 3, criteria: "Typing triggers ≤1 request per pause; stale requests are aborted; loading/empty/error states shown." },
      { id: "pool", title: "Promise pool library + tests", weight: 3, criteria: "Concurrency limit respected; results ordered; ≥6 tests pass." },
      { id: "emitter", title: "EventEmitter + tests", weight: 2, criteria: "on/off/once/emit implemented with tests; submitted for code review." },
      { id: "readme", title: "READMEs and GitHub publish", weight: 1, criteria: "Each repo has usage, design notes and test instructions." },
    ],
  },
  {
    key: "next-dashboard", title: "TypeScript & Next.js Dashboard", month: 2,
    description: "Complete dashboard with authentication, API integration, forms, filters, pagination, testing and responsive UI.",
    stack: ["Next.js App Router", "TypeScript", "Tailwind", "Zod", "React Testing Library", "Playwright"],
    milestones: [
      { id: "setup", title: "Project setup, strict TS, lint, CI", weight: 1, criteria: "Strict TS, ESLint, CI running typecheck + tests." },
      { id: "auth", title: "Authentication & protected routes", weight: 2, criteria: "Login/logout with httpOnly session; middleware protects /dashboard." },
      { id: "api", title: "API integration with typed client", weight: 2, criteria: "Zod-validated responses; loading/error/empty states." },
      { id: "table", title: "Filters, sorting, server-side pagination", weight: 2, criteria: "URL query params reflect filters; pagination handled by the API." },
      { id: "forms", title: "Create/edit forms with validation", weight: 2, criteria: "Accessible field errors; server validation mirrors client." },
      { id: "tests", title: "Unit, component & one E2E test", weight: 2, criteria: "≥10 meaningful tests; one Playwright flow." },
      { id: "responsive", title: "Responsive & accessible UI", weight: 1, criteria: "Works at 360px; Lighthouse a11y ≥ 90." },
      { id: "deploy", title: "Deployment + README with screenshots", weight: 1, criteria: "Live URL and setup docs." },
    ],
  },
  {
    key: "booking-api", title: "Secure Booking API", month: 3,
    description: "Production-style booking API with RBAC, refresh tokens, conflict handling, rate limiting, OpenAPI docs, background jobs and automated tests.",
    stack: ["Node.js", "Express", "TypeScript", "PostgreSQL", "Prisma", "Redis", "BullMQ", "Supertest", "Docker Compose"],
    milestones: [
      { id: "structure", title: "Layered architecture scaffold", weight: 1, criteria: "routes/controllers/services/repositories separation." },
      { id: "auth", title: "Auth: bcrypt, JWT access + refresh rotation", weight: 3, criteria: "Reuse detection revokes token family." },
      { id: "rbac", title: "RBAC + ownership checks", weight: 2, criteria: "admin/staff/customer matrix enforced; IDOR tests pass." },
      { id: "bookings", title: "Booking endpoints with conflict prevention", weight: 3, criteria: "Concurrent requests cannot double-book (DB constraint/transaction)." },
      { id: "security", title: "Validation, Helmet, CORS, rate limiting", weight: 2, criteria: "OWASP API Top 10 checklist documented." },
      { id: "jobs", title: "Email confirmation queue with retries", weight: 1, criteria: "Idempotent job; DLQ handling described." },
      { id: "docs", title: "OpenAPI documentation", weight: 1, criteria: "Every endpoint documented with examples." },
      { id: "tests", title: "Integration tests + load test", weight: 2, criteria: "Auth/RBAC/booking paths tested; p95 recorded." },
    ],
  },
  {
    key: "capstone-1", title: "Capstone 1 — Professional Project Case Study", month: 6,
    description: "Improve and document an existing professional project (Brio Health or Nitecapp) ONLY with permission and an accurate statement of your own contribution. Without permission: an original public re-implementation of the concept, clearly labelled.",
    stack: ["Depends on chosen project"],
    note: "Record who granted permission and what may be shown. Never publish confidential code, data or client names without approval.",
    milestones: [
      { id: "permission", title: "Permission & confidentiality record", weight: 1, criteria: "Written permission noted (who/when/scope) or decision to build an original demo instead." },
      { id: "scope", title: "Accurate contribution statement", weight: 1, criteria: "What you built vs what the team built, in your own words." },
      { id: "baseline", title: "Baseline measurements", weight: 2, criteria: "Performance/test/quality metrics measured before changes." },
      { id: "improve", title: "Improvements implemented", weight: 4, criteria: "At least 3 improvements (performance, tests, architecture, a11y)." },
      { id: "results", title: "Before/after results", weight: 1, criteria: "Measured outcomes, not estimates." },
      { id: "doc", title: "Case study documentation + diagrams", weight: 2, criteria: "Architecture diagram, decisions, lessons learned." },
    ],
  },
  {
    key: "capstone-2", title: "Capstone 2 — Enterprise Full-Stack SaaS", month: 6,
    description: "Multi-tenant SaaS (e.g. team appointment booking) with Next.js, React, TypeScript, Node.js, PostgreSQL, Redis, auth/RBAC, REST APIs, background jobs, testing, Docker, AWS, CI/CD, logging/monitoring and system design documentation.",
    stack: ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "Redis", "Docker", "AWS", "GitHub Actions"],
    milestones: [
      { id: "design", title: "System design document + ADRs", weight: 2, criteria: "Requirements, estimation, diagrams, ≥3 ADRs." },
      { id: "tenancy", title: "Multi-tenancy & auth/RBAC", weight: 3, criteria: "Tenant isolation tested; roles enforced server-side." },
      { id: "api", title: "REST APIs with validation & docs", weight: 3, criteria: "OpenAPI docs; consistent errors." },
      { id: "frontend", title: "Next.js frontend", weight: 3, criteria: "Responsive, accessible, typed API client." },
      { id: "jobs", title: "Background jobs (Redis queue)", weight: 2, criteria: "Reminders/notifications with retries." },
      { id: "tests", title: "Unit, integration, E2E tests", weight: 3, criteria: "CI runs all suites." },
      { id: "docker", title: "Docker & Compose", weight: 1, criteria: "Multi-stage images, non-root." },
      { id: "cicd", title: "CI/CD pipeline", weight: 2, criteria: "Lint → test → build → deploy." },
      { id: "aws", title: "AWS deployment", weight: 2, criteria: "Private DB, IAM least privilege, HTTPS." },
      { id: "observability", title: "Logging, metrics & alerts", weight: 2, criteria: "Structured logs, dashboard, ≥2 alerts." },
    ],
  },
];

export const PROJECT_MAP = new Map(PROJECTS.map((p) => [p.key, p]));
