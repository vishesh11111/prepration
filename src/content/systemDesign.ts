export const DESIGN_SECTIONS = [
  { id: "requirements", title: "Requirements gathering", prompt: "List functional and non-functional requirements, scope (in/out) and assumptions." },
  { id: "estimation", title: "Estimation", prompt: "DAU, read/write QPS (avg & peak), storage over 5 years, bandwidth. Show the arithmetic." },
  { id: "api", title: "API design", prompt: "Endpoints or RPCs with method, path, request, response, status codes, pagination, idempotency." },
  { id: "database", title: "Database design", prompt: "Entities, schema, keys, indexes, datastore choice and why, partitioning/shard key." },
  { id: "architecture", title: "Architecture diagram", prompt: "Draw the components (Mermaid). Clients, edge, services, caches, queues, stores." },
  { id: "dataflow", title: "Data flow", prompt: "Walk through the main write path and read path step by step." },
  { id: "failures", title: "Failure handling", prompt: "What fails and what happens: node, DB, cache, queue, region. Timeouts, retries, fallbacks." },
  { id: "security", title: "Security", prompt: "AuthN/AuthZ, encryption in transit/at rest, abuse prevention, privacy (GDPR/DSGVO)." },
  { id: "scaling", title: "Scaling", prompt: "Bottlenecks at 10× and 100×, caching, replication, sharding, async processing." },
  { id: "tradeoffs", title: "Trade-off analysis", prompt: "At least 3 decisions with alternatives considered and why you chose one." },
  { id: "presentation", title: "Interview presentation", prompt: "A 10-minute spoken summary script in English: problem → design → trade-offs → next steps." },
] as const;

export type DesignSectionId = (typeof DESIGN_SECTIONS)[number]["id"];

export type DesignProblem = {
  id: string;
  title: string;
  hi: string;
  keyConcepts: string[];
  focus: string[];
  realWorld: string;
  hints: Partial<Record<DesignSectionId, string>>;
  starterDiagram: string;
  quiz: [string, string[], number, string][];
};

export const DESIGN_PROBLEMS: DesignProblem[] = [
  {
    id: "url-shortener",
    title: "URL shortener",
    hi: "Lambi URL ko chhota code (abc123) me badlo aur redirect karo. Read-heavy system hai (100:1). Key generation (base62, counter ya pre-generated keys), cache aur 301/302 redirect important hain.",
    keyConcepts: ["base62 encoding", "key generation service", "read-heavy caching", "301 vs 302", "TTL/expiry"],
    focus: ["Unique short key generation without collisions", "Low-latency redirects via cache", "Analytics without slowing redirects"],
    realWorld: "bit.ly-style services and marketing links.",
    hints: {
      estimation: "E.g. 100M new URLs/month → ~40 writes/s; 100:1 read ratio → ~4k reads/s. 7 base62 chars = 62^7 ≈ 3.5 trillion keys.",
      database: "Key-value lookup by short code: a primary key on code. Postgres works at this scale; mention DynamoDB/Cassandra for larger scale.",
      tradeoffs: "Hash+truncate (collision checks) vs counter (predictable, needs coordination) vs pre-generated key pool.",
      failures: "Cache down → DB fallback; key service down → keep a local pre-fetched key batch.",
    },
    starterDiagram: `flowchart LR\n  U[Client] --> LB[Load balancer]\n  LB --> API[Shortener service]\n  API --> C[(Redis cache)]\n  API --> DB[(URL store)]\n  API --> K[Key generation service]\n  API -. click events .-> Q[[Queue]] --> AN[Analytics worker]`,
    quiz: [["Why is a 302 redirect sometimes preferred over 301 for a shortener?", ["Faster", "Browsers don't cache it permanently, so every click can be counted", "SEO", "Required by HTTP/2"], 1, "301 may be cached by browsers, hiding clicks."]],
  },
  {
    id: "chat",
    title: "WhatsApp-like messaging",
    hi: "1:1 aur group chat, delivery/read receipts, offline messages, presence. WebSocket connection servers, message store, fan-out to group members, ordering per conversation.",
    keyConcepts: ["WebSocket gateway", "presence", "message ordering", "fan-out", "offline delivery", "end-to-end encryption"],
    focus: ["Routing messages to the server holding the recipient's connection", "Per-conversation ordering and delivery states", "Offline storage and push notifications"],
    realWorld: "Messaging and in-app chat in support tools.",
    hints: {
      database: "Messages partitioned by conversation_id, clustered by time (wide-column store like Cassandra) or Postgres partitioned tables at smaller scale.",
      architecture: "Connection servers + session registry (which user on which server) + pub/sub between servers + message service + push service.",
      tradeoffs: "Push vs pull for group fan-out; storing messages server-side vs device-only with E2EE.",
    },
    starterDiagram: `flowchart LR\n  A[Client A] <--> WS1[WS gateway 1]\n  B[Client B] <--> WS2[WS gateway 2]\n  WS1 --> MS[Message service]\n  MS --> DB[(Message store)]\n  MS --> PS[[Pub/Sub]] --> WS2\n  MS --> REG[(Session registry)]\n  MS --> PN[Push notifications]`,
    quiz: [["How do you know which server holds a user's WebSocket?", ["Broadcast to all servers always", "A session registry mapping user → connection server", "DNS", "Cookies"], 1, "Registry (e.g. Redis) enables targeted routing."]],
  },
  {
    id: "ride-booking",
    title: "Ride booking",
    hi: "Riders aur drivers ko match karo. Drivers har kuch second location bhejte hain (write-heavy). Geospatial index (geohash/quadtree), matching service, trip state machine, surge pricing, payments.",
    keyConcepts: ["geohash", "quadtree", "location updates", "matching", "trip state machine", "surge pricing"],
    focus: ["Ingesting frequent location updates", "Nearby driver search", "Consistent trip assignment (one driver per trip)"],
    realWorld: "Uber/Bolt/FreeNow-style dispatch systems.",
    hints: {
      estimation: "E.g. 1M active drivers updating every 4 s → 250k writes/s of location data — keep it in memory (Redis GEO) not the primary DB.",
      failures: "Driver accepts two trips → use a conditional update / lock on the driver record.",
    },
    starterDiagram: `flowchart LR\n  R[Rider app] --> GW[API gateway]\n  D[Driver app] --> LOC[Location service] --> GEO[(Geo index - Redis)]\n  GW --> MATCH[Matching service] --> GEO\n  MATCH --> TRIP[Trip service] --> DB[(Trips DB)]\n  TRIP --> PAY[Payment service]`,
    quiz: [["Where should high-frequency driver locations be stored?", ["Relational DB row updates", "In-memory geospatial index (e.g. Redis GEO)", "S3", "Kafka only"], 1, "Ephemeral, high write rate, spatial queries."]],
  },
  {
    id: "news-feed",
    title: "Social media feed",
    hi: "User ki feed me followed logon ke posts. Fan-out on write (post ke time followers ki feed me daalo) vs fan-out on read (padhte waqt jodo). Celebrities ke liye hybrid. Ranking, pagination (cursor), caching.",
    keyConcepts: ["fan-out on write", "fan-out on read", "hybrid fan-out", "cursor pagination", "ranking", "feed cache"],
    focus: ["Celebrity problem", "Fast feed reads", "Ranking vs chronological"],
    realWorld: "LinkedIn/Instagram feeds.",
    hints: {
      tradeoffs: "Push model is fast to read but expensive for users with millions of followers; pull is cheap to write but slow to read. Hybrid: push for normal users, pull for celebrities.",
      api: "GET /feed?cursor=… with opaque cursor; avoid offset pagination on changing data.",
    },
    starterDiagram: `flowchart LR\n  U[Client] --> API[Feed API]\n  API --> FC[(Feed cache per user)]\n  P[Post service] --> DB[(Posts DB)]\n  P --> Q[[Fan-out queue]] --> FW[Fan-out workers] --> FC\n  API --> RANK[Ranking service]`,
    quiz: [["The 'celebrity problem' affects which approach most?", ["Fan-out on read", "Fan-out on write", "Cursor pagination", "CDN"], 1, "Writing to millions of feeds per post is expensive."]],
  },
  {
    id: "ecommerce",
    title: "E-commerce",
    hi: "Catalog, search, cart, checkout, inventory, orders, payments. Inventory oversell rokna, checkout saga, product page caching, search index, flash sales.",
    keyConcepts: ["catalog service", "inventory reservation", "checkout saga", "search index", "flash sale", "order state machine"],
    focus: ["Preventing overselling", "Checkout consistency across services", "Read-heavy catalog performance"],
    realWorld: "Zalando, Otto — major German e-commerce employers.",
    hints: {
      dataflow: "Checkout: reserve inventory (TTL) → create order (pending) → charge payment (idempotency key) → confirm order → release/commit inventory. Compensate on failure.",
      scaling: "Flash sales: queue-based admission, pre-warmed caches, inventory counters in Redis with atomic decrements, reconciled to DB.",
    },
    starterDiagram: `flowchart LR\n  U[Client] --> CDN --> GW[API gateway]\n  GW --> CAT[Catalog] --> SE[(Search index)]\n  GW --> CART[Cart] --> R[(Redis)]\n  GW --> CO[Checkout orchestrator]\n  CO --> INV[Inventory] --> IDB[(Inventory DB)]\n  CO --> ORD[Orders] --> ODB[(Orders DB)]\n  CO --> PAY[Payments]`,
    quiz: [["Best way to avoid overselling the last item?", ["Check stock in the UI", "Atomic conditional decrement/reservation in the inventory store", "Retry until success", "Cache stock for 1 hour"], 1, "Atomic operations enforce the invariant."]],
  },
  {
    id: "video-streaming",
    title: "Video streaming",
    hi: "Upload → transcoding (multiple resolutions) → segments (HLS/DASH) → CDN se adaptive bitrate streaming. Metadata DB, object storage, view counts, recommendations.",
    keyConcepts: ["transcoding pipeline", "HLS/DASH", "adaptive bitrate", "CDN", "object storage", "resumable upload"],
    focus: ["Asynchronous transcoding at scale", "Global delivery through CDN", "Storage cost"],
    realWorld: "YouTube/Netflix-style platforms; also e-learning video (Brio Training).",
    hints: { architecture: "Upload service → object storage (raw) → event → transcoding workers (DAG of tasks) → object storage (segments) → CDN; metadata in DB." },
    starterDiagram: `flowchart LR\n  C[Creator] --> UP[Upload service] --> RAW[(Object storage raw)]\n  RAW --> Q[[Transcode queue]] --> TW[Transcoding workers] --> SEG[(Segments storage)]\n  SEG --> CDN --> V[Viewer]\n  UP --> META[(Metadata DB)]`,
    quiz: [["Adaptive bitrate streaming means…", ["One fixed quality", "Player switches quality per segment based on bandwidth", "Server compresses live", "P2P only"], 1, "Segments exist in several bitrates."]],
  },
  {
    id: "notification",
    title: "Notification system",
    hi: "Email, SMS, push, in-app notifications. Templates, user preferences, rate limits, retries, deduplication, priority queues, provider failover.",
    keyConcepts: ["channel providers", "templates", "user preferences", "priority queues", "deduplication", "provider failover"],
    focus: ["Reliable delivery with retries", "Respecting preferences and quiet hours", "Avoiding duplicate sends"],
    realWorld: "Appointment reminders in health/booking apps.",
    hints: { failures: "Provider outage → circuit breaker + fallback provider; DLQ for permanently failing messages; idempotency on notification_id." },
    starterDiagram: `flowchart LR\n  S[Services] --> NS[Notification service]\n  NS --> PREF[(Preferences)]\n  NS --> Q1[[High priority queue]]\n  NS --> Q2[[Bulk queue]]\n  Q1 --> W[Channel workers]\n  Q2 --> W\n  W --> E[Email provider]\n  W --> SMS[SMS provider]\n  W --> P[Push - APNs/FCM]\n  W --> DLQ[[Dead-letter queue]]`,
    quiz: [["How do you prevent duplicate notifications on retry?", ["Send faster", "Deduplicate on a notification/idempotency ID", "Disable retries", "Use UDP"], 1, "Track sent IDs."]],
  },
  {
    id: "payments",
    title: "Payment processing",
    hi: "Payment intent, PSP (Stripe/Adyen) integration, idempotency keys, double-entry ledger, webhooks, reconciliation. Strong consistency aur audit trail zaroori; PCI-DSS ke liye card data khud store mat karo.",
    keyConcepts: ["payment intent", "idempotency key", "double-entry ledger", "webhooks", "reconciliation", "PCI-DSS", "tokenisation"],
    focus: ["Exactly-once effect with at-least-once networks", "Ledger correctness", "Handling asynchronous PSP webhooks"],
    realWorld: "Adyen (Amsterdam) and many German fintechs ask this.",
    hints: {
      database: "Immutable ledger entries (debit/credit sum to zero), payment state machine table, idempotency key table with stored response.",
      failures: "Timeout after charging: never blindly retry without the idempotency key; reconcile with PSP reports daily.",
    },
    starterDiagram: `flowchart LR\n  C[Checkout] --> PAY[Payment service]\n  PAY --> IK[(Idempotency keys)]\n  PAY --> PSP[External PSP]\n  PSP -. webhook .-> WH[Webhook handler] --> PAY\n  PAY --> L[(Ledger - double entry)]\n  REC[Reconciliation job] --> L\n  REC --> PSP`,
    quiz: [["Why use a double-entry ledger?", ["Faster queries", "Every movement balances, making errors detectable and auditable", "Less storage", "Required by HTTP"], 1, "Debits = credits invariant."]],
  },
  {
    id: "realtime-booking",
    title: "Real-time booking platform",
    hi: "Hotel/event seats ki real-time availability (Nitecapp/Serma jaisa). Temporary holds with TTL, concurrency control (no double booking), live availability updates via WebSocket/SSE, waitlists.",
    keyConcepts: ["seat hold with TTL", "optimistic vs pessimistic locking", "exclusion constraints", "live availability", "waitlist"],
    focus: ["No double booking under high concurrency", "Hold/expire flow", "Pushing availability changes"],
    realWorld: "Directly relates to your Nitecapp and Serma projects.",
    hints: {
      database: "Postgres exclusion constraint on (room_id, daterange) WITH && prevents overlapping bookings at the DB level.",
      tradeoffs: "Pessimistic locks (simple, lower throughput) vs optimistic with version (better throughput, retries) vs Redis holds.",
    },
    starterDiagram: `flowchart LR\n  U[Client] --> API[Booking API]\n  API --> HOLD[(Redis holds with TTL)]\n  API --> DB[(Postgres - exclusion constraint)]\n  API --> EV[[Events]] --> RT[Realtime gateway] --> U\n  EV --> NOTIF[Notifications]`,
    quiz: [["Which Postgres feature can block overlapping date ranges?", ["UNIQUE index", "Exclusion constraint with range overlap", "Foreign key", "Trigger only"], 1, "EXCLUDE USING gist (room WITH =, period WITH &&)."]],
  },
  {
    id: "multi-tenant-saas",
    title: "Multi-tenant SaaS platform",
    hi: "Ek platform, kai customers (tenants) — jaise SchoolOS har school ke liye. Isolation models: shared DB with tenant_id, schema per tenant, DB per tenant. Noisy neighbour, tenant-aware auth/RBAC, billing, data residency (EU/GDPR).",
    keyConcepts: ["tenant isolation", "row-level security", "schema-per-tenant", "noisy neighbour", "tenant-aware RBAC", "data residency"],
    focus: ["Choosing an isolation model", "Preventing cross-tenant data leaks", "Per-tenant limits and billing"],
    realWorld: "Most German B2B SaaS companies; GDPR data residency questions are common.",
    hints: {
      security: "Postgres Row-Level Security policies on tenant_id plus tenant claim in the JWT; tests that try cross-tenant access.",
      tradeoffs: "Shared tables (cheap, risk of leaks) vs schema per tenant (moderate) vs DB per tenant (strong isolation, expensive ops).",
    },
    starterDiagram: `flowchart LR\n  U[Tenant users] --> GW[Gateway - tenant resolution]\n  GW --> AUTH[Auth - tenant claims]\n  GW --> APP[App services]\n  APP --> DB[(Postgres with RLS tenant_id)]\n  APP --> LIM[(Per-tenant rate limits)]\n  APP --> BILL[Billing/metering]`,
    quiz: [["Row-Level Security in Postgres helps by…", ["Speeding queries", "Enforcing tenant filters in the database itself", "Encrypting rows", "Sharding"], 1, "Defense in depth against missing WHERE clauses."]],
  },
];
