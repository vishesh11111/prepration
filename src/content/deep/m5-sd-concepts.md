<!-- topic: sd-requirements -->
### How it works
Every design interview starts with **requirements** (first ~5 minutes):
- **Functional** – what the system does ("users shorten URLs", "users get redirected").
- **Non-functional** – qualities: scale (DAU, QPS), latency (p99 < 100 ms), availability (99.9%), consistency, durability, security/privacy (GDPR), cost.
- **Scope** – agree what is *in* and *out* (e.g. "analytics out of scope").
- **Assumptions** – write them down when the interviewer doesn't specify.
SLO vocabulary: **SLI** (measured indicator, e.g. success rate), **SLO** (target, 99.9%), **SLA** (contract with penalties).

### Syntax
~~~text
Template (write this on the whiteboard)
Functional:      1) … 2) … 3) …
Non-functional:  scale · latency · availability · consistency · durability · security
Out of scope:    …
Assumptions:     100M DAU, read:write = 100:1, global users, EU data residency
~~~

### Examples
**1. Questions to ask**
~~~text
Who are the users and how many (DAU/MAU)?          Read-heavy or write-heavy?
Which features matter most for v1?                 Latency target? Real-time needed?
Can data be slightly stale (eventual consistency)?  Mobile, web, or both? Global or one region?
Retention: how long do we keep data?               Any compliance (GDPR, PCI-DSS)?
~~~

**2. Worked example – notification system**
~~~text
Functional: send email/SMS/push; templates; user preferences; scheduled sends; delivery status.
Non-functional: 10M notifications/day, peak 5k/s; p99 enqueue < 50 ms; at-least-once delivery,
no duplicates visible to users; 99.95% availability; respect quiet hours; GDPR opt-out.
Out of scope: marketing campaign builder, A/B testing.
~~~

### When to use
- At the start of every design discussion – interviews, architecture reviews, RFCs.

### Benefits
- Prevents solving the wrong problem; the numbers drive every later decision (DB choice, caching, sharding).

### Common mistakes
- Jumping straight to boxes and arrows; ignoring non-functional requirements; never stating assumptions.

### Interview answer
"I start by clarifying functional requirements and the non-functional ones – scale, latency, availability, consistency, durability and compliance – then agree on scope and write my assumptions down. Those numbers drive later choices like caching, database and partitioning."

<!-- topic: sd-qualities -->
### How it works
- **Scalability** – handle more load. **Vertical** (bigger machine, simple, has a ceiling) vs **horizontal** (more machines; requires **stateless** services, load balancing, partitioned data).
- **Availability** – fraction of time the system works. Downtime budgets:
| SLO | Downtime / month | Downtime / year |
|---|---|---|
| 99% | 7.3 h | 3.65 days |
| 99.9% | 43.8 min | 8.76 h |
| 99.99% | 4.4 min | 52.6 min |
| 99.999% | 26 s | 5.3 min |
- Serial dependencies multiply: two services at 99.9% each → ~99.8% overall. Redundancy (parallel replicas) increases availability.
- **Reliability** – correct behaviour, even under faults. **Maintainability** – easy to understand, operate and change. **Consistency** – readers see up-to-date, agreed data.

### Syntax
~~~text
Availability in series:   A_total = A1 × A2 × A3
Availability in parallel: A_total = 1 − (1 − A)^n      e.g. two 99% replicas → 99.99%
~~~

### Examples
**1. Making a service horizontally scalable**
~~~text
❌ Session stored in server memory → users must stick to one instance
✅ Session in Redis / signed cookie → any instance can serve any request
❌ Uploaded files written to local disk
✅ Files in object storage (S3)
❌ Cron job runs on every instance → duplicate work
✅ Scheduled job in a queue with a single consumer / leader election
~~~

**2. Removing single points of failure**
~~~text
1 app server → 3 instances in 2+ availability zones behind a load balancer
1 database   → primary + synchronous standby (automatic failover) + read replicas
1 region     → (if required) multi-region with DNS failover
~~~

### When to use
- When defining SLOs and reviewing architecture for single points of failure (SPOFs).

### Benefits
- Shared vocabulary with SRE/ops teams; quantifiable trade-offs.

### Common mistakes
- Promising 99.99% while depending on a single database; forgetting that more nines cost exponentially more.

### Interview answer
"Scalability is handling growth – I prefer horizontal scaling with stateless services. Availability is measured in nines: 99.9% allows about 44 minutes of downtime a month, and dependencies in series multiply their failure rates, so I remove single points of failure with redundancy across availability zones. Reliability, maintainability and consistency are the other qualities I make explicit trade-offs on."

<!-- topic: sd-latency-throughput -->
### How it works
- **Latency** – time for one operation (report p50/p95/p99, not averages). **Throughput** – operations per second.
- **Little's Law**: `concurrency = throughput × latency` (1,000 req/s × 0.2 s = 200 in flight).
- **Bottleneck** – the component that saturates first (CPU, DB connections, disk IOPS, network, a lock). Scaling anything else doesn't help.
- Latency numbers to remember (order of magnitude):
| Operation | Time |
|---|---|
| L1 cache / RAM access | ~1 ns / ~100 ns |
| Read 1 MB from RAM | ~10 µs |
| SSD random read | ~100 µs |
| Round trip in same data centre | ~0.5 ms |
| Read 1 MB from SSD | ~1 ms |
| Disk seek (HDD) | ~10 ms |
| Round trip Frankfurt ↔ Mumbai | ~110–150 ms |

### Syntax
~~~text
Bottleneck analysis loop:
1. Measure end-to-end latency breakdown (tracing)  2. Find the saturated resource
3. Fix it (cache, index, batch, queue, scale)       4. Re-measure → the next bottleneck appears
~~~

### Examples
**1. Connection pool sizing with Little's law**
~~~text
API receives 500 req/s, each request holds a DB connection for 20 ms
→ concurrent connections ≈ 500 × 0.02 = 10  → a pool of ~15–20 is enough.
If DB time grows to 200 ms → 100 connections needed → fix the slow query, don't just raise the pool.
~~~

**2. Reducing latency vs increasing throughput**
~~~text
Latency: cache hot data, fewer round trips (batch queries), move servers closer (CDN/region), parallelise calls.
Throughput: horizontal scaling, async processing via queues, batching writes, connection pooling.
~~~

### When to use
- Performance discussions, capacity planning, interpreting monitoring dashboards.

### Benefits
- Correct prioritisation – you fix the real bottleneck.

### Common mistakes
- Averages hide tail latency; scaling app servers when the DB is saturated; chatty services (many sequential calls).

### Interview answer
"Latency is the time per request – I look at p95 and p99 – and throughput is requests per second; Little's law connects them to concurrency. I find the bottleneck with tracing and metrics, fix that component – caching, indexing, batching or queueing – and re-measure, because the bottleneck then moves elsewhere."

<!-- topic: sd-estimation -->
### How it works
**Back-of-the-envelope estimation** gives orders of magnitude, not exact numbers:
- **QPS** = DAU × actions per user per day ÷ 86,400 (≈ 10⁵ s). **Peak** ≈ 2–5 × average.
- **Storage** = new items per day × item size × retention days (× replication factor).
- **Bandwidth** = QPS × response size.
- **Memory for cache** ≈ 20% of daily hot data (80/20 rule).
Useful powers: 1 KB = 10³ B, 1 MB = 10⁶, 1 GB = 10⁹, 1 TB = 10¹². 1M requests/day ≈ 12 QPS.

### Syntax
~~~text
QPS_avg  = DAU × requests_per_user / 86_400
QPS_peak = QPS_avg × peak_factor (2–5)
Storage  = writes_per_day × bytes_per_write × days × replication
~~~

### Examples
**1. URL shortener**
~~~text
Writes: 100M new URLs / month ≈ 3.3M/day ≈ 40 writes/s (peak ~120/s)
Reads:  100:1 → 4,000 reads/s (peak ~12,000/s)
Storage per URL ≈ 500 B (code, long URL, owner, timestamps)
5 years: 100M × 12 × 5 × 500 B = 3 TB (×3 replicas ≈ 9 TB)
Cache: 20% of daily reads' unique URLs … ~ a few GB in Redis
Key space: base62, 7 chars → 62^7 ≈ 3.5 × 10^12 keys – enough
~~~

**2. Chat app**
~~~text
50M DAU × 40 messages/day = 2B messages/day ≈ 23k writes/s (peak ~70k/s)
Message ≈ 200 B → 400 GB/day → ~146 TB/year (before replication) → needs partitioning
Concurrent WebSocket connections: ~20% of DAU online at peak = 10M → ~100k per server → ~100 servers
~~~

### When to use
- Right after requirements, before choosing technology.

### Benefits
- Justifies decisions ("4k reads/s fits one Postgres with a cache; 70k writes/s needs a partitioned store").

### Common mistakes
- Spending too long on precise arithmetic; mixing bits and bytes; forgetting peak, replication and indexes.

### Interview answer
"I estimate QPS as DAU times actions divided by about 100,000 seconds, multiply by a peak factor, and compute storage as daily writes times size times retention and replication. Rounding is fine – the goal is the order of magnitude that tells me whether one database is enough or I need caching and partitioning."

<!-- topic: sd-dns-tcp-http -->
### How it works
**What happens when you type a URL**:
1. **DNS** – browser/OS cache → recursive resolver → root → TLD (`.de`) → authoritative server → IP (cached for the record's **TTL**).
2. **TCP** three-way handshake (SYN, SYN-ACK, ACK) – reliable, ordered byte stream (retransmission, flow/congestion control). **UDP** – no handshake, no guarantees, low latency (DNS, video, QUIC).
3. **TLS** handshake – negotiate keys, server proves identity with a **certificate** (chain to a trusted CA); TLS 1.3 needs 1 round trip (0-RTT resumption possible).
4. **HTTP** request/response. **HTTP/1.1** – keep-alive, one request at a time per connection. **HTTP/2** – multiplexed streams over one connection, header compression. **HTTP/3** – runs over **QUIC (UDP)**, no head-of-line blocking at the transport layer, faster connection setup.
5. Browser parses HTML, fetches CSS/JS/images, renders.

### Syntax
~~~bash
dig +short example.com A            # DNS lookup
curl -v https://example.com         # shows TCP connect, TLS handshake, HTTP headers
curl -w "dns:%{time_namelookup} connect:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer}\n" -o /dev/null -s https://example.com
~~~

### Examples
**1. Reading the timing breakdown**
~~~text
dns:0.012 connect:0.045 tls:0.110 ttfb:0.240
→ DNS 12 ms, TCP 33 ms, TLS 65 ms, server processing + first byte 130 ms
Fixes: keep connections alive (no repeated handshakes), CDN close to users, HTTP/2 or 3, faster backend.
~~~

**2. Important headers**
~~~http
Cache-Control: public, max-age=31536000, immutable     # static assets with hashed names
Strict-Transport-Security: max-age=63072000; includeSubDomains   # force HTTPS
Content-Encoding: br                                    # compressed with Brotli
~~~

### When to use
- Debugging slow pages, explaining CDNs and failover (DNS TTL), security discussions.

### Benefits
- You can reason about every millisecond between user and server.

### Common mistakes
- Long DNS TTLs that slow failover; disabling keep-alive; mixed content (HTTP resources on HTTPS pages).

### Interview answer
"The browser resolves the domain via DNS, opens a TCP connection, performs a TLS handshake where the server proves its identity with a certificate, then sends the HTTP request. HTTP/2 multiplexes many requests over one connection and HTTP/3 runs over QUIC on UDP to avoid head-of-line blocking. Latency comes from each of these round trips, which is why CDNs, keep-alive and TLS 1.3 matter."

<!-- topic: sd-proxy-lb-cdn -->
### How it works
- **Reverse proxy** (Nginx, Envoy) – sits in front of servers: TLS termination, compression, caching, request routing, rate limiting, hiding internal topology.
- **Load balancer** – distributes traffic across healthy instances.
  - **L4** (TCP/UDP) – fast, knows only IPs/ports.
  - **L7** (HTTP) – routes by path, host, headers, cookies; can do retries.
  - Algorithms: round robin, least connections, weighted, consistent hashing (stickiness).
  - **Health checks** remove failing instances.
- **CDN** – edge servers worldwide cache static assets (and cacheable API responses), reducing latency and origin load; also DDoS protection.
- **API gateway** – L7 entry for APIs: auth, rate limits, routing to services, request aggregation, API keys.

### Syntax
~~~nginx
upstream api {
  least_conn;
  server 10.0.1.10:3000 max_fails=3 fail_timeout=10s;
  server 10.0.1.11:3000 max_fails=3 fail_timeout=10s;
}
server {
  listen 443 ssl http2;
  location /api/ { proxy_pass http://api; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; }
  location /static/ { root /var/www; expires 1y; add_header Cache-Control "public, immutable"; }
}
~~~

### Examples
**1. Request path**
~~~mermaid
flowchart LR
  U[User] --> CDN[CDN edge] --> LB[L7 load balancer] --> A1[App 1] & A2[App 2]
  A1 & A2 --> R[(Redis)] & DB[(Postgres)]
~~~

**2. Cache keys and headers for a CDN**
~~~http
# static JS with content hash in filename
Cache-Control: public, max-age=31536000, immutable
# product page HTML, revalidated every minute at the edge
Cache-Control: public, s-maxage=60, stale-while-revalidate=300
# personalised API
Cache-Control: private, no-store
~~~

### When to use
- Always a load balancer in front of >1 instance; CDN for any public static content; gateway for multiple services or public APIs.

### Benefits
- Availability (health checks, failover), lower latency, central security controls.

### Common mistakes
- Caching personalised responses at the CDN; LB health checks that only test "process is up" rather than readiness; losing the client IP (not forwarding `X-Forwarded-For`).

### Interview answer
"A reverse proxy terminates TLS, compresses and routes requests; a load balancer spreads traffic across healthy instances – L4 by connection, L7 by HTTP attributes like path. A CDN caches static and cacheable content at the edge close to users, and an API gateway centralises auth, rate limiting and routing to services."

<!-- topic: sd-rest-websocket -->
### How it works
Ways for the server to send updates:
| Technique | Direction | How | Use |
|---|---|---|---|
| Short polling | client asks every N s | repeated GET | simple dashboards |
| Long polling | client waits until data/timeout | held request | legacy fallback |
| **SSE** | server → client | one HTTP stream (`text/event-stream`), auto-reconnect | notifications, feeds, AI token streaming |
| **WebSocket** | both ways | upgraded persistent connection | chat, games, collaboration |
| Webhooks | server → server | HTTP callback | integrations |
At scale, WebSocket servers are **stateful** (they hold connections): keep a **connection registry** (user → server) and route messages through **pub/sub**.

### Syntax
~~~javascript
// SSE client (browser)
const es = new EventSource("/api/events");
es.onmessage = (e) => render(JSON.parse(e.data));
// WebSocket client
const ws = new WebSocket("wss://api.example.com/ws");
ws.onmessage = (e) => handle(JSON.parse(e.data));
ws.send(JSON.stringify({ type: "join", room: "match:42" }));
~~~

### Examples
**1. Scaling WebSockets**
~~~mermaid
flowchart LR
  C1[Client A] --> WS1[WS server 1]
  C2[Client B] --> WS2[WS server 2]
  WS1 <--> PS[(Redis pub/sub)] <--> WS2
  WS1 & WS2 --> REG[(Session registry user→server)]
~~~
When A sends a message to B, WS1 publishes it; WS2 (where B is connected) receives it and pushes it to B.

**2. Choosing**
~~~text
Live sports score viewers (read-only)  → SSE (simple, works through proxies, auto reconnect)
Chat / multiplayer / collaborative edit → WebSocket
Status page refreshed every 30 s       → polling is fine
~~~

### When to use
- Real-time features; pick the simplest mechanism that meets the direction and latency needs.

### Benefits
- Low latency without wasteful polling.

### Common mistakes
- WebSockets for one-way updates; no heartbeats (dead connections); forgetting the load balancer's idle timeout.

### Interview answer
"For real-time updates I choose by direction: polling for slow-changing data, Server-Sent Events for one-way server pushes, WebSockets for bidirectional low-latency features. WebSocket servers are stateful, so at scale I keep a registry of which server holds each user's connection and route messages between servers through pub/sub."

<!-- topic: sd-cap-consistency -->
### How it works
**CAP theorem**: in a distributed data store, during a **network partition (P)** you must choose between **Consistency** (every read gets the latest write or an error) and **Availability** (every request gets a non-error response, possibly stale). Since partitions happen, real choice = **CP vs AP** during failures.
**PACELC**: if Partition → choose A or C; Else (normal operation) → choose Latency or Consistency.
**Consistency models** (strongest → weakest): linearizable/strong → sequential → causal → **read-your-writes** / monotonic reads (session guarantees) → **eventual** (replicas converge over time).
**Quorums**: N replicas, write to W, read from R; `R + W > N` → reads see the latest write.

### Syntax
~~~text
N = 3 replicas
W = 2, R = 2  → R + W = 4 > 3  → strong reads (quorum)
W = 1, R = 1  → fast, but reads may be stale (eventual)
~~~

### Examples
**1. Classify features**
~~~text
Bank balance, inventory count, seat booking    → strong consistency (CP)
Likes count, view counters, recommendations    → eventual is fine (AP)
User's own profile edits                       → read-your-writes (route the user's reads to the leader)
Shopping cart                                  → highly available; merge conflicts (AP)
~~~

**2. Read-your-writes with replicas**
~~~typescript
// After a user writes, read their data from the primary for a short time
async function getProfile(userId: string, req: Request) {
  const recentlyWrote = Number(req.cookies.lastWrite ?? 0) > Date.now() - 5000;
  const db = recentlyWrote ? primary : replica;
  return db.profile.findUnique({ where: { userId } });
}
~~~

### When to use
- Choosing databases and replication strategies; explaining trade-offs per feature.

### Benefits
- Correct guarantees where they matter, high availability and low latency elsewhere.

### Common mistakes
- "We pick CA" (impossible in a distributed system with partitions); applying strong consistency everywhere (slow, expensive).

### Interview answer
"CAP says that during a network partition a distributed store must choose consistency or availability. I decide per feature: money and inventory need strong consistency, while counters and feeds can be eventually consistent. For user edits I guarantee read-your-writes by routing that user's reads to the leader, and quorum settings with R plus W greater than N give strong reads in leaderless systems."

<!-- topic: sd-replication-sharding -->
### How it works
- **Replication** – copies of the same data on multiple nodes.
  - **Leader-follower**: writes go to the leader, followers replicate (sync or async) and serve reads. Async → **replication lag**.
  - **Multi-leader** – writes in several regions, conflict resolution needed. **Leaderless** (Dynamo-style) – quorums.
  - Gains: read scaling, high availability (failover), geo-locality.
- **Sharding / partitioning** – split data across nodes so each holds a subset; scales **writes** and storage.
  - **Range** partitioning (by date/alphabet – good for range scans, risk of hot spots).
  - **Hash** partitioning (even distribution, no range scans).
  - **Consistent hashing** – adding/removing a node moves only ~1/N of keys.
  - **Shard key** choice is critical: high cardinality, even access, matches query patterns. Cross-shard joins/transactions are expensive.

### Syntax
~~~text
shard = hash(tenant_id) % N            (simple, but changing N moves almost every key)
consistent hashing ring: node positions on a ring, key goes to the next node clockwise
~~~

### Examples
**1. Choosing shard keys**
~~~text
Chat messages      → conversation_id (messages of a chat stay together, queries are per chat)
Orders             → customer_id (customer order history local) – beware very large B2B customers
URL mappings       → short_code hash (point lookups only)
Multi-tenant SaaS  → tenant_id (+ move big tenants to dedicated shards)
Time-series logs   → time range + source (and drop old partitions cheaply)
~~~

**2. PostgreSQL declarative partitioning (single node, by time)**
~~~sql
CREATE TABLE events (id bigint, created_at timestamptz NOT NULL, payload jsonb) PARTITION BY RANGE (created_at);
CREATE TABLE events_2026_03 PARTITION OF events FOR VALUES FROM ('2026-03-01') TO ('2026-04-01');
-- dropping a month = DROP TABLE events_2025_03 (instant, unlike DELETE)
~~~

### When to use
- Replication almost always (HA + read scaling). Sharding only when one primary can't handle writes/storage – it adds big complexity.

### Benefits
- Near-linear scaling of reads (replicas) and writes (shards); fault tolerance.

### Common mistakes
- Sharding too early; low-cardinality shard keys (e.g. country) creating hot shards; ignoring replication lag in read-after-write flows.

### Interview answer
"Replication copies data for availability and read scaling – usually leader-follower, where async replicas can lag, so read-your-writes goes to the leader. Sharding splits data to scale writes; the shard key must have high cardinality and match query patterns, like conversation id for chat, and consistent hashing limits data movement when nodes change. I shard only when vertical scaling, replicas and caching aren't enough."

<!-- topic: sd-caching-distributed -->
### How it works
Caching layers from user to data: **browser cache → CDN → reverse proxy → application (in-process) → distributed cache (Redis/Memcached) → database buffer cache**.
- **Eviction**: LRU (least recently used), LFU (least frequently used), TTL.
- **Write strategies**: cache-aside (lazy), write-through (write both), write-back (write cache, flush later – risk of loss), refresh-ahead.
- Problems: **stampede / thundering herd** (many misses at once → request coalescing, locks, early refresh), **hot keys** (replicate the key, local in-process cache), **consistency** (invalidate on write, short TTLs, versioned keys).
- **Redis Cluster** shards keys over 16,384 hash slots.

### Syntax
~~~typescript
// in-process cache in front of Redis for very hot keys (two-level cache)
const local = new Map<string, { v: unknown; exp: number }>();
async function getHot(key: string) {
  const hit = local.get(key);
  if (hit && hit.exp > Date.now()) return hit.v;
  const v = JSON.parse((await redis.get(key)) ?? "null");
  local.set(key, { v, exp: Date.now() + 1000 });       // 1 s local TTL
  return v;
}
~~~

### Examples
**1. Request coalescing (single-flight) to prevent stampedes**
~~~typescript
const inflight = new Map<string, Promise<unknown>>();
async function cached<T>(key: string, load: () => Promise<T>, ttl = 60): Promise<T> {
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit);
  if (!inflight.has(key)) {
    inflight.set(key, load().then(async (v) => { await redis.set(key, JSON.stringify(v), "EX", ttl); return v; })
      .finally(() => inflight.delete(key)));
  }
  return inflight.get(key) as Promise<T>;   // 1,000 concurrent misses → 1 DB query
}
~~~

**2. Product page caching plan**
~~~text
Images/CSS/JS     → CDN, 1 year, hashed filenames
Product HTML      → CDN s-maxage=60 + stale-while-revalidate
Product JSON      → Redis cache-aside TTL 5 min, deleted on update
Stock level       → NOT cached long (or 5 s) – correctness matters
Personal cart     → never shared caches (private)
~~~

### When to use
- Read-heavy data with tolerance for short staleness; expensive computations; hot keys.

### Benefits
- Lower latency and database load, cheaper infrastructure.

### Common mistakes
- Caching without invalidation strategy; caching errors/empty results forever; cache keys missing user/tenant scope.

### Interview answer
"I cache at several layers – CDN for static and public pages, Redis for shared application data, sometimes an in-process cache for very hot keys. I mostly use cache-aside with TTLs and invalidate on writes, prevent stampedes with request coalescing or early refresh, and I deliberately avoid caching data where correctness matters, like stock levels."

<!-- topic: sd-queues-kafka -->
### How it works
A **message queue/broker** decouples producers and consumers, absorbs spikes (**buffering**), and enables async processing.
| | RabbitMQ (broker) | Kafka (distributed log) |
|---|---|---|
| Model | queues, exchanges, routing keys | topics split into **partitions** (append-only logs) |
| After consumption | message removed on ack | retained (time/size), consumers track **offsets** |
| Replay | no (unless re-published) | yes – reset offsets |
| Ordering | per queue (single consumer) | **per partition** (same key → same partition) |
| Scaling consumers | competing consumers | **consumer group**: one consumer per partition |
| Typical use | task queues, RPC, complex routing | event streaming, analytics, event sourcing, CDC |
Delivery semantics: at-most-once, **at-least-once** (default, needs idempotent consumers), exactly-once (Kafka transactions within Kafka). **DLQ** for poison messages. **Back-pressure** – slow consumers → lag grows → scale consumers or slow producers.

### Syntax
~~~typescript
// kafkajs
const producer = kafka.producer();
await producer.send({ topic: "orders", messages: [{ key: order.customerId, value: JSON.stringify(order) }] }); // key → partition

const consumer = kafka.consumer({ groupId: "billing" });
await consumer.subscribe({ topic: "orders" });
await consumer.run({ eachMessage: async ({ message }) => handleOrder(JSON.parse(message.value!.toString())) });
~~~

### Examples
**1. Event fan-out with Kafka consumer groups**
~~~mermaid
flowchart LR
  O[Order service] -->|order.created| K[(Kafka topic: orders, 12 partitions)]
  K --> B[billing group]
  K --> N[notification group]
  K --> A[analytics group]
~~~
Each group gets every event; within a group, partitions are split across instances.

**2. RabbitMQ work queue with retries**
~~~typescript
channel.assertQueue("emails", { durable: true, arguments: { "x-dead-letter-exchange": "emails.dlx" } });
channel.prefetch(10);                                   // back-pressure: max 10 unacked per consumer
channel.consume("emails", async (msg) => {
  try { await send(JSON.parse(msg!.content.toString())); channel.ack(msg!); }
  catch { channel.nack(msg!, false, false); }           // → dead-letter exchange
});
~~~

### When to use
- RabbitMQ/SQS/BullMQ: background jobs and commands. Kafka: high-throughput event streams, multiple independent consumers, replay, analytics pipelines.

### Benefits
- Loose coupling, resilience to downstream outages, smoothing traffic spikes.

### Common mistakes
- Expecting global ordering in Kafka; non-idempotent consumers; ignoring consumer lag; huge messages (store payload in S3, send a reference).

### Interview answer
"Queues decouple services and absorb spikes. I use RabbitMQ or a job queue for tasks, where messages are removed on ack, and Kafka for event streams – a partitioned, replicated log with consumer groups and replay. Kafka only orders within a partition, so I key messages by entity id. Delivery is at-least-once, so consumers are idempotent and failures go to a dead-letter queue."

<!-- topic: sd-resilience -->
### How it works
Failures are normal in distributed systems. Patterns:
- **Timeouts** on every network call (never wait forever).
- **Retries** with **exponential backoff + jitter**, only for idempotent operations and transient errors (5xx, timeouts, 429 with `Retry-After`); limit attempts; use retry budgets.
- **Circuit breaker** – after N failures **open** (fail fast), after a cooldown **half-open** (try one request), on success **close**.
- **Bulkheads** – isolate resources (separate pools per dependency) so one slow dependency doesn't exhaust everything.
- **Rate limiting** – token bucket (bursts allowed), leaky bucket (smooth), fixed/sliding window counters.
- **Graceful degradation / fallbacks** – serve cached or partial data; disable non-critical features.
- **Load shedding** – reject low-priority work early when overloaded (503).

### Syntax
~~~typescript
async function withRetry<T>(fn: () => Promise<T>, attempts = 4, baseMs = 100): Promise<T> {
  for (let i = 0; ; i++) {
    try { return await fn(); }
    catch (e) {
      if (i >= attempts - 1 || !isTransient(e)) throw e;
      const delay = Math.random() * baseMs * 2 ** i;        // full jitter
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}
~~~

### Examples
**1. Token bucket rate limiter**
~~~typescript
class TokenBucket {
  private tokens: number; private last = Date.now();
  constructor(private capacity: number, private refillPerSec: number) { this.tokens = capacity; }
  tryRemove(): boolean {
    const now = Date.now();
    this.tokens = Math.min(this.capacity, this.tokens + ((now - this.last) / 1000) * this.refillPerSec);
    this.last = now;
    if (this.tokens < 1) return false;
    this.tokens -= 1;
    return true;
  }
}
~~~

**2. Circuit breaker**
~~~typescript
class CircuitBreaker {
  private failures = 0; private openedAt = 0; private state: "closed" | "open" | "half-open" = "closed";
  constructor(private threshold = 5, private cooldownMs = 10_000) {}
  async call<T>(fn: () => Promise<T>, fallback?: () => T): Promise<T> {
    if (this.state === "open") {
      if (Date.now() - this.openedAt < this.cooldownMs) { if (fallback) return fallback(); throw new Error("circuit open"); }
      this.state = "half-open";
    }
    try {
      const r = await fn();
      this.failures = 0; this.state = "closed";
      return r;
    } catch (e) {
      if (++this.failures >= this.threshold || this.state === "half-open") { this.state = "open"; this.openedAt = Date.now(); }
      if (fallback) return fallback();
      throw e;
    }
  }
}
const recommendations = new CircuitBreaker();
const items = await recommendations.call(() => fetchRecs(userId, { timeoutMs: 300 }), () => popularItemsFromCache());
~~~

**3. Timeout with AbortController**
~~~typescript
const res = await fetch(url, { signal: AbortSignal.timeout(2000) });  // fail after 2 s
~~~

### When to use
- Every call to another service, database, or third-party API (payments, email, maps).

### Benefits
- Failures stay contained; the system degrades gracefully instead of cascading.

### Common mistakes
- Retrying non-idempotent POSTs (double charges), retries without jitter (synchronised retry storms), timeouts longer than the caller's timeout, no fallback.

### Interview answer
"Every remote call gets a timeout. Retries use exponential backoff with jitter, only for transient errors on idempotent operations. A circuit breaker stops calling a failing dependency and returns a fallback, bulkheads isolate resource pools, and token-bucket rate limiting plus load shedding protect the system from overload."

<!-- topic: sd-locks-idempotency-tx -->
### How it works
- **Distributed lock** – ensures only one worker processes a resource at a time across machines. Redis: `SET lock:key <token> NX PX 30000` (only if not exists, with expiry); release only if the token matches (Lua script). Locks **can expire while work is still running** (GC pause, slow I/O) → protect writes with a **fencing token** (monotonic number checked by the storage).
- **Idempotency** – repeating an operation has the same effect as doing it once. **Idempotency keys**: client sends a unique key; server stores `key → result`; retries return the stored result.
- **Distributed transactions** – **2PC** (prepare/commit coordinator; blocking if coordinator fails) vs **sagas** (local transactions + compensations, eventual consistency).

### Syntax
~~~typescript
// acquire
const token = crypto.randomUUID();
const ok = await redis.set(`lock:report:${id}`, token, "PX", 30_000, "NX");
// release safely (only if we still own it)
await redis.eval(
  `if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end`,
  1, `lock:report:${id}`, token,
);
~~~

### Examples
**1. Idempotent payment endpoint**
~~~typescript
router.post("/payments", requireAuth, async (req, res) => {
  const key = req.header("Idempotency-Key");
  if (!key) return res.status(400).json({ error: "Idempotency-Key header required" });
  const existing = await db.idempotency.findUnique({ where: { userId_key: { userId: req.user!.id, key } } });
  if (existing) return res.status(existing.status).json(existing.body);              // replay stored result
  await db.idempotency.create({ data: { userId: req.user!.id, key, status: 409, body: { error: "in progress" } } }); // unique constraint = lock
  const result = await psp.charge({ amount: req.body.amount, idempotencyKey: key });  // PSPs support keys too
  await db.idempotency.update({ where: { userId_key: { userId: req.user!.id, key } }, data: { status: 201, body: result } });
  res.status(201).json(result);
});
~~~

**2. Fencing token**
~~~sql
-- each lock acquisition gets an increasing token; storage rejects stale writers
UPDATE reports SET content = $1, fence = $2 WHERE id = $3 AND fence < $2;
~~~

### When to use
- Locks: scheduled jobs that must run once, exclusive processing of a resource. Idempotency: payments, order creation, webhooks, message consumers.

### Benefits
- Safe retries, no duplicate side effects, correctness despite network failures.

### Common mistakes
- Locks without expiry (deadlock after crash), deleting another worker's lock, assuming locks guarantee mutual exclusion without fencing, idempotency keys without user scoping.

### Interview answer
"Network retries make duplicates inevitable, so I make operations idempotent with idempotency keys stored together with the result – essential for payments. For exclusive work across machines I use a Redis lock with a unique token and expiry, release it only if I still own it, and protect writes with fencing tokens because locks can expire. Across services I prefer sagas over two-phase commit."

<!-- topic: sd-observability -->
### How it works
**Observability** = understanding the system's internal state from its outputs:
- **Logs** – discrete events with context (structured JSON, correlation id).
- **Metrics** – numeric time series (counters, gauges, histograms). Service metrics: **RED** – Rate, Errors, Duration. Resource metrics: **USE** – Utilisation, Saturation, Errors.
- **Traces** – the journey of one request across services (spans with timings); propagate context with the W3C `traceparent` header. **OpenTelemetry** is the vendor-neutral standard (export to Jaeger, Tempo, Datadog, CloudWatch X-Ray).
- **Alerting** on **symptoms** that hurt users (SLO burn rate, error rate, latency) rather than every CPU spike.

### Syntax
~~~typescript
// Prometheus-style metrics with prom-client
import client from "prom-client";
const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds", help: "HTTP latency", labelNames: ["route", "method", "status"],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2.5],
});
app.use((req, res, next) => {
  const end = httpDuration.startTimer({ method: req.method });
  res.on("finish", () => end({ route: req.route?.path ?? "unknown", status: res.statusCode }));
  next();
});
app.get("/metrics", async (_req, res) => res.type("text/plain").send(await client.register.metrics()));
~~~

### Examples
**1. OpenTelemetry auto-instrumentation (Node)**
~~~typescript
// tracing.ts – load before the app
import { NodeSDK } from "@opentelemetry/sdk-node";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
new NodeSDK({ traceExporter: new OTLPTraceExporter({ url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT }), instrumentations: [getNodeAutoInstrumentations()] }).start();
// HTTP, Express, pg, Redis calls now produce spans automatically
~~~

**2. Alerts for the booking API**
~~~text
1. Error rate (5xx) > 2% for 5 min                       → page on-call
2. p95 latency of POST /bookings > 800 ms for 10 min      → page
3. SLO burn rate: 99.9% monthly budget burning 14× faster → page
4. Queue depth growing for 15 min                          → ticket
~~~

### When to use
- From the first production deployment; extend with tracing when you have multiple services.

### Benefits
- Faster incident detection and diagnosis (lower MTTR), data-driven capacity planning.

### Common mistakes
- Unstructured logs, high-cardinality metric labels (user ids), alerting on causes instead of symptoms (alert fatigue), no correlation between logs and traces.

### Interview answer
"I combine structured logs with correlation ids, metrics – RED for services and USE for resources – and distributed traces via OpenTelemetry so I can follow one request across services. Alerts are based on user-facing symptoms and SLO burn rates rather than raw CPU, which keeps on-call useful."

<!-- topic: sd-cqrs-es -->
### How it works
- **CQRS** (Command Query Responsibility Segregation) – separate the **write model** (commands, validation, invariants) from one or more **read models** (denormalised views optimised for queries). Read models are updated from events → **eventually consistent**.
- **Event sourcing** – store the **sequence of events** (`MoneyDeposited`, `MoneyWithdrawn`) as the source of truth; current state = replay (fold) of events; **snapshots** speed up replay. Gives a complete audit log, time travel and easy new projections; costs: complexity, event schema versioning, eventual consistency.
- CQRS does **not** require event sourcing (you can sync read models from a normal DB via CDC or outbox).
- Monolith vs microservices recap: these patterns are useful inside a monolith too.

### Syntax
~~~typescript
type AccountEvent =
  | { type: "Opened"; owner: string }
  | { type: "Deposited"; amount: number }
  | { type: "Withdrawn"; amount: number };

function applyEvent(state: { balance: number; open: boolean }, e: AccountEvent) {
  switch (e.type) {
    case "Opened": return { balance: 0, open: true };
    case "Deposited": return { ...state, balance: state.balance + e.amount };
    case "Withdrawn": return { ...state, balance: state.balance - e.amount };
  }
}
const current = events.reduce(applyEvent, { balance: 0, open: false });   // rebuild state
~~~

### Examples
**1. Command handler enforcing invariants**
~~~typescript
async function withdraw(accountId: string, amount: number) {
  const events = await eventStore.load(accountId);                     // ordered events + version
  const state = events.reduce(applyEvent, { balance: 0, open: false });
  if (state.balance < amount) throw new DomainError("Insufficient funds");
  await eventStore.append(accountId, [{ type: "Withdrawn", amount }], events.length); // optimistic concurrency on version
}
~~~

**2. Read model projection (CQRS)**
~~~typescript
// consumer updates a denormalised table used by the dashboard
async function project(e: AccountEvent & { accountId: string }) {
  if (e.type === "Deposited") await db.$executeRaw`UPDATE account_summary SET balance = balance + ${e.amount}, tx_count = tx_count + 1 WHERE id = ${e.accountId}`;
}
~~~

### When to use
- CQRS: read and write workloads differ a lot (complex dashboards, search). Event sourcing: strong audit requirements (finance, insurance – common in German enterprises), complex domains with temporal queries.

### Benefits
- Optimised reads, full history/audit, ability to build new views from past events.

### Common mistakes
- Using event sourcing for simple CRUD; no event versioning strategy; ignoring eventual consistency in the UI.

### Interview answer
"CQRS separates the write model that enforces business rules from read models optimised for queries, kept up to date asynchronously. Event sourcing stores the events themselves as the source of truth and rebuilds state by replaying them – great for auditability but complex. They're independent: I'd use CQRS for heavy dashboards and event sourcing only where history and audit are core requirements."

<!-- topic: sd-data-choices -->
### How it works
| Store | Strengths | Examples | Use for |
|---|---|---|---|
| Relational | transactions, joins, constraints | PostgreSQL, MySQL | default for business data |
| Document | flexible schema, aggregates | MongoDB, Firestore | catalogs, content, user-generated data |
| Key-value | very fast lookups | Redis, DynamoDB | cache, sessions, counters |
| Wide-column | huge write throughput, partitioned | Cassandra, ScyllaDB, Bigtable | messages, time series, IoT |
| Search | full-text, relevance, facets | Elasticsearch, OpenSearch, Meilisearch | product search, logs |
| Object storage | cheap, durable blobs | S3, GCS | images, videos, backups, exports |
| Time-series | time-based aggregation | TimescaleDB, InfluxDB | metrics |
| Graph | relationship traversal | Neo4j | recommendations, fraud |
**Scaling a relational DB** in order: query/index optimisation → connection pooling (PgBouncer) → caching → **read replicas** → vertical scaling → partitioning tables → **sharding** (Citus, application-level). Derived stores (search, cache, analytics) are fed via **CDC** (Debezium) or events.

### Syntax
~~~text
Polyglot persistence (e-commerce)
Orders, payments      → PostgreSQL (ACID)
Product search        → OpenSearch (synced via outbox/CDC)
Sessions, cart cache  → Redis
Product images        → S3 + CDN
Clickstream           → Kafka → data warehouse
~~~

### Examples
**1. Full-text search sync**
~~~typescript
// outbox consumer → index products in OpenSearch
await search.index({ index: "products", id: p.id, document: { title: p.title, description: p.description, price: p.price, tags: p.tags } });
const results = await search.search({ index: "products", query: { multi_match: { query: "laufschuhe", fields: ["title^3", "description"] } } });
~~~

**2. Metadata in DB, bytes in object storage**
~~~sql
CREATE TABLE videos (id uuid PRIMARY KEY, owner_id uuid, s3_key text NOT NULL, duration_s int, status text, created_at timestamptz);
-- the 2 GB file lives in S3; the row stores only its key and metadata
~~~

### When to use
- Start with PostgreSQL (it also offers JSONB, full-text, PostGIS); add specialised stores when a requirement clearly demands them.

### Benefits
- Each workload served by a fitting tool; avoids forcing search/analytics onto the transactional DB.

### Common mistakes
- Choosing NoSQL "for scale" without need; treating Elasticsearch as the source of truth; storing large files in the database.

### Interview answer
"I default to PostgreSQL for transactional data and add specialised stores for clear needs: Redis for caching, a search engine for full-text relevance, object storage for files, a wide-column store for massive write-heavy data. Derived stores are synced through an outbox or CDC. To scale Postgres I go from indexes and pooling to caching, read replicas, partitioning and only then sharding."
