export type InterviewQuestion = { id: string; category: string; level: "junior" | "mid" | "senior"; q: string; points: string[]; topicId?: string };

const Q = (category: string, level: InterviewQuestion["level"], q: string, points: string[], topicId?: string) => ({ category, level, q, points, topicId });

const raw = [
  // JavaScript
  Q("JavaScript", "mid", "Explain closures and give a production use case.", ["Function + lexical environment", "Private state / factories", "Debounce, memoize, middleware", "Stale closure pitfalls in React"], "js-closures"),
  Q("JavaScript", "mid", "Walk through the event loop with microtasks and macrotasks.", ["Call stack, Web APIs", "Microtasks drain before next macrotask", "Promise.then vs setTimeout ordering", "Blocking the loop freezes UI"], "js-event-loop"),
  Q("JavaScript", "mid", "How does `this` get bound? List the rules in priority order.", ["new > explicit > implicit > default", "Arrow functions are lexical", "Losing this in callbacks"], "js-this"),
  Q("JavaScript", "junior", "Difference between var, let and const?", ["Function vs block scope", "Hoisting & TDZ", "const = binding, not value immutability"], "js-var-let-const"),
  Q("JavaScript", "mid", "Promise.all vs allSettled vs race vs any?", ["Fail fast vs all results", "First settled vs first fulfilled", "Use cases"], "js-promises"),
  Q("JavaScript", "mid", "How would you find and fix a memory leak in a SPA?", ["Heap snapshots comparison", "Detached DOM, listeners, intervals", "Cleanup in useEffect"], "js-memory-gc"),
  Q("JavaScript", "junior", "Shallow vs deep copy — how do you deep clone?", ["Spread/assign are shallow", "structuredClone", "JSON limitations"], "js-copy"),
  Q("JavaScript", "mid", "Explain prototypal inheritance and how classes relate to it.", ["[[Prototype]] chain", "class is syntax sugar", "Methods on prototype"], "js-prototype-chain"),
  Q("JavaScript", "mid", "Implement debounce. When would you use throttle instead?", ["clearTimeout/setTimeout closure", "Search vs scroll", "Leading/trailing edges"], "js-debounce-throttle"),
  Q("JavaScript", "senior", "How do you prevent XSS and CSRF in a JS app?", ["Escape output, avoid innerHTML", "CSP", "SameSite cookies, CSRF tokens"], "js-security"),
  // TypeScript
  Q("TypeScript", "mid", "type vs interface — when do you use each?", ["Declaration merging", "Unions need type aliases", "Consistency"], "ts-interfaces-aliases"),
  Q("TypeScript", "mid", "Explain generics with constraints using an example.", ["Preserve relationships", "extends constraint", "Avoid any"], "ts-generics"),
  Q("TypeScript", "senior", "How do you get runtime safety for API data in TypeScript?", ["Types are erased", "Zod/schema validation", "z.infer for single source of truth"], "ts-strict-apis"),
  Q("TypeScript", "mid", "What are discriminated unions and exhaustive checks?", ["Common literal field", "Narrowing in switch", "never in default"], "ts-narrowing"),
  // React
  Q("React", "mid", "What triggers a re-render and how do you avoid unnecessary ones?", ["State/props/context/parent", "React.memo, useCallback", "State colocation", "Profile first"], "react-rendering"),
  Q("React", "mid", "Explain useEffect cleanup with a race-condition example.", ["Cleanup before re-run/unmount", "AbortController", "Strict Mode double mount"], "react-hooks-effects"),
  Q("React", "mid", "Context vs Redux Toolkit vs React Query — how do you choose?", ["Client vs server state", "Context re-render cost", "Selectors"], "react-context-redux"),
  Q("React", "junior", "Why are keys important in lists?", ["Identity across renders", "Index keys break reordering"], "react-rendering"),
  Q("React", "mid", "How do you test a form with React Testing Library?", ["getByRole/label", "userEvent", "Async findBy", "Mock network (MSW)"], "react-testing"),
  Q("React", "mid", "How do you make a React app accessible?", ["Semantic HTML", "Labels, focus management", "Keyboard testing", "axe/Lighthouse"], "react-accessibility"),
  // Next.js
  Q("Next.js", "mid", "Server Components vs Client Components?", ["Zero JS on server components", "No state/effects on server", "Serializable props", "Secrets stay server-side"], "next-server-client"),
  Q("Next.js", "mid", "SSR vs SSG vs ISR — give a use case for each.", ["Freshness vs performance", "revalidate", "Dynamic dashboards"], "next-rendering"),
  Q("Next.js", "senior", "How do you secure Server Actions?", ["They're public endpoints", "Validate + authorise", "CSRF considerations"], "next-data-actions"),
  // Node / Backend
  Q("Node.js", "mid", "How does Node handle concurrency if it's single-threaded?", ["libuv event loop", "Thread pool for fs/crypto", "worker_threads for CPU"], "node-runtime"),
  Q("Node.js", "mid", "How do you structure an Express application?", ["Routes/controllers/services/repositories", "Middleware order", "Central error handler"], "express-architecture"),
  Q("Node.js", "mid", "Explain JWT access and refresh tokens and rotation.", ["Short-lived access", "httpOnly refresh cookie", "Rotation + reuse detection"], "auth-jwt"),
  Q("Node.js", "mid", "Authentication vs authorisation; how do you implement RBAC?", ["Who vs what", "Permission matrix", "Ownership checks (IDOR)"], "authorization-rbac"),
  Q("Node.js", "mid", "Which HTTP status codes do you use for validation errors, auth failures and conflicts?", ["400/422", "401 vs 403", "409", "429"], "rest-design"),
  Q("Node.js", "senior", "How do you handle long-running tasks in an API?", ["Queue + workers", "202 Accepted", "Idempotent jobs, retries, DLQ"], "background-jobs"),
  Q("Node.js", "senior", "Name 5 OWASP API risks and mitigations.", ["BOLA", "Broken auth", "Excessive data exposure", "Resource consumption", "Injection/SSRF"], "api-security"),
  // Databases
  Q("Databases", "mid", "How do indexes work and when can they hurt?", ["B-tree", "Leftmost prefix", "Write overhead"], "sql-indexes-explain"),
  Q("Databases", "mid", "Explain ACID and isolation levels with anomalies.", ["Dirty/non-repeatable/phantom reads", "Read Committed default (PG)", "Serializable"], "sql-transactions"),
  Q("Databases", "mid", "How would you prevent double booking?", ["Transactions + row locks", "Exclusion constraints", "Optimistic locking"], "sql-transactions"),
  Q("Databases", "mid", "Embedding vs referencing in MongoDB?", ["Access patterns", "Unbounded arrays", "16MB doc limit"], "mongo-modelling"),
  Q("Databases", "mid", "Explain cache-aside and cache invalidation strategies.", ["Read path", "Delete on write", "TTL, stampede protection"], "redis"),
  Q("Databases", "senior", "Write a query for top 3 items per group.", ["ROW_NUMBER() OVER (PARTITION BY)", "CTE"], "sql-cte-subquery-window"),
  // Architecture
  Q("Architecture", "senior", "Monolith vs microservices — what would you choose for a 5-person startup?", ["Modular monolith first", "Operational cost", "Bounded contexts"], "monolith-microservices"),
  Q("Architecture", "senior", "What is the saga pattern and the outbox pattern?", ["Local transactions + compensations", "Dual-write problem", "Idempotent consumers"], "event-driven-saga"),
  Q("Architecture", "mid", "Explain SOLID with examples from your work.", ["SRP, OCP, LSP, ISP, DIP", "Concrete examples"], "solid-dry"),
  // System design
  Q("System Design", "senior", "Design a URL shortener.", ["Requirements & estimation", "Key generation", "Cache-heavy reads", "Analytics async"], "sd-ex-url-shortener"),
  Q("System Design", "senior", "Design a chat system like WhatsApp.", ["WS gateways + registry", "Ordering per conversation", "Offline delivery"], "sd-ex-chat"),
  Q("System Design", "senior", "How do you scale a database?", ["Indexes & queries first", "Read replicas", "Partitioning/sharding", "Caching"], "sd-replication-sharding"),
  Q("System Design", "senior", "Explain the CAP theorem with practical examples.", ["Partition → C or A", "Payments vs likes", "PACELC"], "sd-cap-consistency"),
  Q("System Design", "senior", "How do you design a rate limiter?", ["Token bucket / sliding window", "Redis atomic ops", "Per user/IP/key"], "sd-resilience"),
  // DevOps / testing
  Q("DevOps", "mid", "Walk through your CI/CD pipeline.", ["Lint, test, build, deploy", "Secrets", "Rollback"], "cicd-ops"),
  Q("DevOps", "mid", "How do you write a production Dockerfile?", ["Multi-stage", "Layer caching", "Non-root", ".dockerignore"], "docker"),
  Q("DevOps", "mid", "How would you debug a 502 from Nginx?", ["Upstream health", "Logs", "Ports, timeouts"], "nginx-troubleshooting"),
  Q("Testing", "mid", "Describe your testing strategy for a full-stack feature.", ["Pyramid", "Unit/integration/E2E", "Mock boundaries"], "test-unit-integration"),
  // HR / behavioural
  Q("HR", "mid", "Tell me about yourself.", ["Use your introduction (Profile)", "Present → past → future", "Why Germany"]),
  Q("HR", "mid", "Why do you want to work in Germany?", ["Honest, specific reasons", "Career growth, engineering culture", "Long-term commitment, international team, honest about language skills"]),
  Q("HR", "mid", "Tell me about a challenging technical problem you solved.", ["STAR", "Your actions specifically", "Measured result you can verify"]),
  Q("HR", "mid", "Describe a conflict in a team and how you handled it.", ["STAR", "Listening, data-driven", "Outcome & learning"]),
  Q("HR", "mid", "What are your strengths and weaknesses?", ["Real strength with evidence", "Real weakness + improvement steps"]),
  Q("HR", "mid", "What are your salary expectations?", ["Research ranges from credible sources", "Give a range based on role/city", "Gross annual in EUR"]),
  Q("HR", "mid", "What is your notice period and when can you start?", ["Be accurate", "Visa processing time", "Relocation timeline"]),
  Q("HR", "mid", "How do you handle feedback in code reviews?", ["Openness", "Ask clarifying questions", "Example"]),
  Q("HR", "mid", "Why did you change jobs in 2023?", ["Honest and positive", "Growth/learning reasons", "No criticism of employers"]),
  Q("HR", "mid", "Do you have questions for us?", ["Team, tech stack, onboarding", "How success is measured", "Language at work"]),
];

export const INTERVIEW_BANK: InterviewQuestion[] = raw.map((r, i) => ({ id: `iq-${i + 1}`, ...r }));
export const INTERVIEW_CATEGORIES = [...new Set(INTERVIEW_BANK.map((q) => q.category))];
