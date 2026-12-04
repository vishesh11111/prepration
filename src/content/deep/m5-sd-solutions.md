<!-- topic: sd-ex-url-shortener -->
### How it works
**Reference solution** – compare it with your own design in the System Design Academy.

**Requirements.** Functional: create a short link for a long URL (optional custom alias, expiry), redirect `GET /{code}` to the long URL, basic click counts. Non-functional: 100M new links/month, 100:1 read:write, redirect p99 < 50 ms, 99.99% availability for redirects, links never collide.

**Estimation.** ~40 writes/s (peak 120), ~4,000 reads/s (peak 12k). ~500 B per link → ~3 TB over 5 years. 7-character base62 codes → 3.5 trillion combinations.

**Key generation options.**
1. *Counter + base62* – a unique id (DB sequence or a range-allocating ID service) encoded to base62. No collisions; codes are guessable/sequential → shuffle with a bijective scramble if needed.
2. *Hash (MD5/SHA) of URL + truncation* – needs collision checks.
3. *Pre-generated key pool* – a key service hands out unused random codes in batches.
→ Choose **ID ranges + base62**: each app server reserves a block of 10,000 ids, so no coordination per request.

### Syntax
~~~text
API
POST /api/v1/links         { "url": "https://…", "alias"?: "summer-sale", "expiresAt"?: "…" }
  → 201 { "code": "aZ3k9Qx", "shortUrl": "https://sho.rt/aZ3k9Qx" }
GET  /{code}               → 302 Location: <long url>   (404 if unknown, 410 if expired)
GET  /api/v1/links/{code}/stats → { "clicks": 1234 }

Data model (key-value access pattern)
links(code PK, long_url, owner_id, created_at, expires_at)  -- PostgreSQL or DynamoDB
clicks are aggregated asynchronously (not written on the redirect path)
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  U[Browser] --> CDN[CDN / edge] --> LB[Load balancer] --> S[Shortener service]
  S --> C[(Redis cache code→url)]
  S --> DB[(Links DB)]
  S --> IDS[ID range allocator]
  S -. click event .-> Q[[Kafka / queue]] --> W[Analytics workers] --> AN[(Analytics store)]
~~~

**2. Redirect path and base62**
~~~typescript
const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const toBase62 = (n: bigint) => { let s = ""; do { s = ALPHABET[Number(n % 62n)] + s; n /= 62n; } while (n > 0n); return s; };

app.get("/:code", async (req, res) => {
  const code = req.params.code;
  let url = await redis.get(`l:${code}`);
  if (!url) {
    const row = await db.link.findUnique({ where: { code } });
    if (!row) return res.status(404).send("Not found");
    if (row.expiresAt && row.expiresAt < new Date()) return res.status(410).send("Expired");
    url = row.longUrl;
    await redis.set(`l:${code}`, url, "EX", 86_400);
  }
  clickQueue.add({ code, at: Date.now(), ref: req.get("referer") });   // async, never blocks redirect
  res.redirect(302, url);
});
~~~

**Data flow.** Write: validate URL (scheme allow-list, length, malware/phishing check) → get next id from local range → base62 → insert → return. Read: CDN/edge cache → Redis → DB → 302.

**Failure handling.** Redis down → fall back to DB (sized for it). ID allocator down → servers keep using their reserved ranges. Analytics queue down → drop/buffer click events; redirects still work. Multi-AZ DB with failover.

**Security.** Rate limit link creation per user/IP, scan destinations (Safe Browsing API), block `javascript:`/internal addresses, custom aliases checked for abuse.

**Scaling.** Reads scale via cache (hot links) + CDN; DB partitioned by `code` hash when needed. Writes are low volume.

**Trade-offs.** 302 (counts every click, browsers don't cache) vs 301 (fewer requests, loses analytics). Sequential ids (simple) vs random codes (non-guessable). SQL (simple, consistent) vs DynamoDB (effortless scale).

### When to use
- As the warm-up problem: it tests estimation, key generation, caching and async analytics.

### Common mistakes
- Writing click counts synchronously on the redirect path; ignoring collisions; using 301 when analytics are required; forgetting abuse protection.

### Interview answer
"It's read-heavy – about 4k redirects per second versus 40 writes – so the redirect path is cache-first: edge, Redis, then the database, returning a 302 so every click is counted. Codes come from pre-allocated ID ranges encoded in base62, which avoids collisions without coordination. Click analytics go through a queue so they never slow redirects, and link creation is rate-limited and checked for malicious URLs."

<!-- topic: sd-ex-chat -->
### How it works
**Reference solution.**

**Requirements.** 1:1 and group chats (≤ 500 members), message history, delivery and read receipts, online presence, push notifications when offline, multi-device. 50M DAU, ~2B messages/day (~23k/s avg, ~70k/s peak), delivery p99 < 500 ms, messages never lost, ordered per conversation.

**Components.**
- **WebSocket gateways** hold persistent connections (~100k per node).
- **Session registry** (Redis): `userId → gateway node(s)`.
- **Message service**: validates, assigns a per-conversation sequence number, persists, fans out.
- **Message store**: wide-column (Cassandra/ScyllaDB) partitioned by `conversation_id`, clustered by `seq` – efficient "latest N messages" reads.
- **Pub/sub** between gateways (Redis/Kafka) for routing.
- **Push service** (APNs/FCM) for offline users.
- **Presence service** with heartbeats and TTLs.

### Syntax
~~~text
WebSocket frames
→ { "type": "send", "clientMsgId": "uuid", "conversationId": "c1", "body": "Hallo!" }
← { "type": "ack", "clientMsgId": "uuid", "seq": 1042, "sentAt": "…" }
← { "type": "message", "conversationId": "c1", "seq": 1042, "from": "u7", "body": "Hallo!" }
→ { "type": "read", "conversationId": "c1", "upToSeq": 1042 }

REST: GET /api/v1/conversations/c1/messages?beforeSeq=1000&limit=50   (history, pagination)

messages(conversation_id, seq, message_id, sender_id, body, created_at)  PRIMARY KEY ((conversation_id), seq)
conversation_members(conversation_id, user_id, last_read_seq)
user_conversations(user_id, conversation_id, last_message_at)          -- inbox list
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  A[Client A] <--> G1[WS gateway 1]
  B[Client B] <--> G2[WS gateway 2]
  G1 --> MS[Message service]
  MS --> ST[(Cassandra messages)]
  MS --> REG[(Redis session registry)]
  MS --> PS[[Pub/Sub]] --> G2
  MS --> PN[Push service → APNs/FCM]
~~~

**2. Send flow**
~~~text
1. A sends via G1 with a clientMsgId (idempotency: a retry never creates a duplicate).
2. Message service assigns seq (per-conversation counter), writes to the store (quorum), ACKs A.
3. Looks up members' gateways in the registry; publishes to those gateways; gateways push to B.
4. If B is offline → push notification; B fetches missed messages with ?afterSeq=lastSeen on reconnect.
5. B's client sends "delivered"/"read up to seq" → stored as last_read_seq → receipts to A.
~~~

**Failure handling.** Gateway crash → clients reconnect (exponential backoff) to another node and resync from `lastSeq`. Store writes use quorum; the ACK is sent only after persisting. Pub/sub loss is tolerated because clients resync by sequence number.

**Security.** TLS everywhere; auth on the WebSocket handshake; membership check on every send; optional end-to-end encryption (Signal protocol) – then the server stores only ciphertext and can't search.

**Scaling.** Gateways scale horizontally; messages partitioned by conversation; big groups fan out through a queue; presence updates rate-limited (presence is the noisiest traffic).

**Trade-offs.** Server-side history (multi-device, search) vs device-only E2EE storage; per-conversation ordering instead of global ordering (scales); push vs pull fan-out for large groups.

### When to use
- Tests real-time communication, stateful scaling, ordering and offline delivery.

### Common mistakes
- One global message order, no client message ids (duplicates on retry), sending to gateways without a registry (broadcast storms), forgetting reconnect/resync.

### Interview answer
"Clients keep WebSocket connections to stateless-ish gateways, and a Redis registry records which gateway holds each user. The message service assigns a per-conversation sequence number, persists to a store partitioned by conversation – like Cassandra – then routes through pub/sub to the recipients' gateways, or sends a push notification if they're offline. Client message ids make sends idempotent and sequence numbers let clients resync after reconnecting."

<!-- topic: sd-ex-ride-booking -->
### How it works
**Reference solution.**

**Requirements.** Riders request rides, see nearby drivers, get matched with one driver, track the trip live, pay at the end; drivers go online/offline and send locations. Scale: 1M active drivers sending location every 4 s → **250k location writes/s**; matching < 2 s; one driver per trip, guaranteed.

**Key ideas.**
- **Location service** keeps only the **latest** position per driver in memory, indexed spatially: **geohash** or H3 hexagons (Redis GEO, or an in-memory grid per city). History goes to a stream for analytics, not to the OLTP DB.
- **Matching service** queries nearby cells (expanding rings), ranks drivers (ETA, rating), offers the trip to one driver at a time with a timeout.
- **Trip service** is the source of truth with a **state machine**: `requested → driver_assigned → arrived → in_progress → completed | cancelled`.
- Assignment uses a **conditional update / lock** so a driver can't accept two trips.

### Syntax
~~~text
POST /api/v1/trips          { pickup, dropoff }           → 201 { tripId, status: "requested" }
WS   driver.location        { lat, lng, heading, ts }      (every 4 s)
POST /api/v1/trips/{id}/accept   (driver)                 → 200 | 409 if already taken
GET  /api/v1/trips/{id}     (rider polls or subscribes via WS for live updates)

Redis: GEOADD drivers:berlin 13.40 52.52 driver:42      GEOSEARCH drivers:berlin FROMLONLAT … BYRADIUS 3 km
trips(id, rider_id, driver_id, status, pickup, dropoff, fare, version, created_at)
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  D[Driver app] -->|location every 4s| LS[Location service] --> GEO[(Redis GEO per city)]
  LS -.-> K[[Kafka location stream]] --> AN[Analytics / ETA models]
  R[Rider app] --> GW[API gateway] --> TS[Trip service] --> DB[(Trips DB)]
  TS --> MS[Matching service] --> GEO
  MS -->|offer| D
  TS --> PAY[Payment service]
~~~

**2. Exactly one driver per trip**
~~~sql
UPDATE trips SET driver_id = $driver, status = 'driver_assigned', version = version + 1
WHERE id = $trip AND status = 'requested';          -- 0 rows → someone else got it → 409

UPDATE drivers SET current_trip_id = $trip
WHERE id = $driver AND current_trip_id IS NULL;     -- driver can't hold two trips
~~~

**Failure handling.** Driver doesn't answer within 10 s → offer to the next driver. Location service node fails → drivers re-send within seconds (ephemeral data). Payment fails at the end → trip completed, payment retried asynchronously with idempotency key.

**Security & privacy.** Precise locations are personal data (GDPR): limit retention, mask rider/driver phone numbers, authorise who can see a trip's live location.

**Scaling.** Partition location and matching **by city/region**; surge pricing computed per geo cell from supply/demand streams.

**Trade-offs.** Geohash (simple, edge effects at cell borders → query neighbours) vs quadtree (adaptive density) vs H3 (uniform hexagons). Broadcasting offers to many drivers (fast, conflicts) vs sequential offers (fair, slower).

### When to use
- Tests geospatial indexing, high-frequency writes and concurrency control.

### Common mistakes
- Writing every location update to the relational DB, no state machine, race conditions when two drivers accept, ignoring city partitioning.

### Interview answer
"Driver locations are high-frequency and ephemeral – 250k writes per second – so I keep only the latest position in an in-memory geospatial index like Redis GEO, partitioned by city, and stream history to Kafka. Matching searches nearby cells and offers the trip to drivers one by one. The trip service owns a state machine, and assignment is a conditional update so only one driver can ever accept a trip."

<!-- topic: sd-ex-news-feed -->
### How it works
**Reference solution.**

**Requirements.** Users post (text/images), follow others, see a home feed (ranked or chronological), infinite scroll. 200M DAU, each opens the feed ~10×/day → **~23k feed reads/s** (peak ~70k); ~5M posts/day; feed p99 < 300 ms; new posts visible within seconds (eventual consistency OK).

**Fan-out strategies.**
- **Fan-out on write (push)** – when someone posts, insert the post id into each follower's precomputed feed (Redis list / sorted set). Reads are O(1). Expensive for accounts with millions of followers.
- **Fan-out on read (pull)** – build the feed at read time by merging recent posts of followed accounts. Cheap writes, slow reads.
- **Hybrid (chosen)** – push for normal users; for **celebrities** (> ~10k followers) don't fan out; merge their recent posts at read time.

### Syntax
~~~text
POST /api/v1/posts                     → 201
GET  /api/v1/feed?cursor=<opaque>&limit=20 → { items: [...], nextCursor }

posts(id, author_id, body, media_keys, created_at)            -- Postgres/Cassandra
follows(follower_id, followee_id)                            -- both directions indexed
feed:{userId}  = Redis sorted set  score=timestamp, member=postId  (keep last ~800)
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  U[Client] --> API[Feed API] --> FC[(Redis feed cache per user)]
  API --> CEL[Celebrity posts cache]
  API --> RANK[Ranking service]
  P[Post service] --> DB[(Posts DB)]
  P --> Q[[Fan-out queue]] --> FW[Fan-out workers] --> FC
  P --> MEDIA[(S3 + CDN for images)]
~~~

**2. Fan-out worker**
~~~typescript
async function fanOut(post: { id: string; authorId: string; createdAt: number }) {
  if (await isCelebrity(post.authorId)) return;                         // pulled at read time instead
  for await (const followerIds of followersInBatches(post.authorId, 1000)) {
    const pipe = redis.pipeline();
    for (const f of followerIds) {
      pipe.zadd(`feed:${f}`, post.createdAt, post.id);
      pipe.zremrangebyrank(`feed:${f}`, 0, -801);                        // keep the newest 800
    }
    await pipe.exec();
  }
}
~~~

**Read flow.** Read post ids from `feed:{user}` + recent posts of followed celebrities → merge → rank (recency, affinity, engagement) → hydrate post bodies from cache → return with a **cursor** (last score + id).

**Failure handling.** Fan-out lag → feed slightly stale (acceptable). Feed cache lost → rebuild lazily via pull for that user. Ranking service down → fall back to chronological.

**Security.** Respect privacy settings and blocks at read time (filter); rate-limit posting; content moderation pipeline.

**Scaling.** Fan-out workers scale with queue depth; Redis cluster sharded by user id; inactive users' feeds not materialised (build on next login).

**Trade-offs.** Push vs pull (hybrid); cursor vs offset pagination (cursor stable while new posts arrive); ranked vs chronological.

### When to use
- Tests fan-out trade-offs, caching, pagination and ranking.

### Common mistakes
- Pure push ignoring celebrities, offset pagination on a live feed, hydrating posts with N+1 queries, materialising feeds for inactive users.

### Interview answer
"Feeds are read-heavy, so normal users' posts are fanned out on write into each follower's precomputed Redis feed, while celebrity posts are pulled and merged at read time – the hybrid avoids millions of writes per celebrity post. Reads merge, rank and hydrate post ids and paginate with an opaque cursor. Fan-out runs asynchronously through a queue, so new posts appear within seconds."

<!-- topic: sd-ex-ecommerce -->
### How it works
**Reference solution.**

**Requirements.** Catalog browsing and search, cart, checkout with payment, inventory, order tracking, flash sales. 10M DAU, catalog reads ≫ writes, ~50 orders/s normal, 5,000/s during flash sales; **never oversell**; checkout p99 < 2 s.

**Services / bounded contexts.** Catalog (read-heavy, cached), Search (OpenSearch), Cart (Redis, per user), Inventory (strongly consistent counts and reservations), Order (state machine), Payment (PSP integration, idempotent), Notification.

**Checkout saga (orchestrated).**
1. Create order `pending` with price snapshot.
2. **Reserve** inventory (atomic decrement, reservation with TTL 15 min).
3. Charge payment with an **idempotency key**.
4. Confirm order, commit reservation, emit `order.confirmed`.
Compensations: payment fails → release reservation, mark order `payment_failed`; reservation expires → release automatically.

### Syntax
~~~text
GET  /api/v1/products?q=…&category=…&cursor=…
PUT  /api/v1/cart/items/{productId}   { qty }
POST /api/v1/checkout                 Idempotency-Key: … { cartId, paymentMethodId } → 202 { orderId, status: "pending" }
GET  /api/v1/orders/{id}

inventory(product_id PK, available int CHECK (available >= 0), reserved int)
reservations(id, order_id, product_id, qty, expires_at, status)
orders(id, user_id, status, total_cents, currency, created_at, version)
order_items(order_id, product_id, qty, unit_price_cents)     -- price snapshot
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  U[Client] --> CDN --> GW[API gateway]
  GW --> CAT[Catalog] --> CC[(Redis)] & CDB[(Postgres)]
  GW --> SR[Search] --> OS[(OpenSearch)]
  GW --> CART[Cart] --> RC[(Redis)]
  GW --> CO[Checkout orchestrator]
  CO --> INV[Inventory] --> IDB[(Postgres)]
  CO --> ORD[Orders] --> ODB[(Postgres)]
  CO --> PAY[Payment] --> PSP[External PSP]
  ORD -.events.-> K[[Kafka]] --> NOTIF[Notifications] & SR
~~~

**2. Atomic reservation (no overselling)**
~~~sql
UPDATE inventory SET available = available - $qty, reserved = reserved + $qty
WHERE product_id = $pid AND available >= $qty
RETURNING available;   -- 0 rows → out of stock
~~~

**Flash sales.** Admission control via a waiting queue (virtual waiting room), pre-warmed caches, stock counter in Redis with `DECRBY` (Lua script checking ≥ 0) reconciled to the DB, limit per customer, static product pages on the CDN.

**Failure handling.** PSP timeout → don't retry blindly; query PSP status with the idempotency key; webhooks finalise; reservation TTL releases stock if the user abandons. Search index lag doesn't affect checkout.

**Security.** PCI-DSS: never store card data – use PSP tokenisation/hosted fields; fraud checks; rate limits on checkout.

**Scaling.** Catalog via CDN + cache; orders partitioned by user/time; inventory hot rows (popular products) sharded or bucketed.

**Trade-offs.** Reserve at add-to-cart (better UX, stock locked by browsers) vs at checkout (chosen); synchronous payment vs async confirmation (202 + status page).

### When to use
- Tests consistency (inventory), sagas, caching and peak-load handling – very relevant for Zalando/Otto-style companies.

### Common mistakes
- Check-then-decrement in application code, no price snapshot on orders, storing card data, a single synchronous chain across all services.

### Interview answer
"The read-heavy catalog is served from CDN, cache and a search index, while checkout is an orchestrated saga: create a pending order with a price snapshot, atomically reserve stock with a conditional update so we can't oversell, charge the PSP with an idempotency key, then confirm – with compensations that release the reservation on failure. Flash sales add a waiting room and Redis-based stock counters."

<!-- topic: sd-ex-video-streaming -->
### How it works
**Reference solution.**

**Requirements.** Creators upload videos (up to several GB); the platform transcodes them into multiple resolutions; viewers stream with adaptive quality worldwide; view counts, comments and recommendations. 1M uploads/day, 100M views/day, playback start < 2 s.

**Pipeline.**
1. **Resumable upload** directly to object storage via pre-signed multipart URLs.
2. Upload complete → event → **transcoding DAG**: validate, split into chunks, transcode chunks **in parallel** (240p…4K, H.264/AV1), create thumbnails, package as **HLS/DASH** segments (2–6 s) with manifests.
3. Segments stored in object storage; served through a **CDN**; manifests list available bitrates.
4. The player does **adaptive bitrate (ABR)**: picks the bitrate per segment from measured bandwidth.

### Syntax
~~~text
POST /api/v1/videos                     → { videoId, uploadUrls[] (multipart, pre-signed) }
POST /api/v1/videos/{id}/complete       → status "processing"
GET  /api/v1/videos/{id}                → { status, manifestUrl: "https://cdn…/v/{id}/master.m3u8" }

master.m3u8 (HLS)
#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360
360p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080
1080p/index.m3u8

videos(id, owner_id, title, status, duration_s, created_at)      views aggregated via stream processing
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  C[Creator] -->|multipart upload| RAW[(S3 raw)]
  RAW -->|event| ORCH[Transcode orchestrator] --> Q[[Job queue]] --> TW[Transcode workers GPU/CPU]
  TW --> SEG[(S3 segments + manifests)] --> CDN[CDN] --> V[Viewer player ABR]
  API[Video API] --> META[(Metadata DB)]
  V -. view events .-> K[[Kafka]] --> AGG[Counters / recommendations]
~~~

**2. Parallel transcoding job definition**
~~~typescript
const renditions = [
  { name: "360p", width: 640, bitrate: "800k" },
  { name: "720p", width: 1280, bitrate: "2800k" },
  { name: "1080p", width: 1920, bitrate: "5000k" },
];
for (const chunk of chunks)                      // e.g. 10-second chunks of the source
  for (const r of renditions)
    await transcodeQueue.add("transcode", { videoId, chunk, rendition: r }, { attempts: 3 });
// final job: stitch/package segments + write master.m3u8, then mark the video "ready"
~~~

**Failure handling.** Chunk jobs retry independently; a stuck job times out and is re-queued; partial failures keep the video "processing"; uploads resume from the last part.

**Security.** Signed CDN URLs for private/paid content, DRM for premium, malware/content moderation scans, upload size limits.

**Scaling & cost.** CDN serves >95% of bytes; popular videos pre-cached at the edge; storage tiers (move old/unpopular renditions to cold storage); transcode on demand for rarely watched resolutions.

**Trade-offs.** Many renditions (better ABR, higher storage cost) vs fewer; HLS (widest support) vs DASH; transcoding eagerly vs on demand.

### When to use
- Tests asynchronous pipelines, object storage, CDN design and cost awareness.

### Common mistakes
- Uploading through the API servers, transcoding synchronously, serving video from the origin without a CDN, one giant transcode job per video.

### Interview answer
"Creators upload directly to object storage with resumable multipart pre-signed URLs. Completion triggers a transcoding DAG that splits the video into chunks, transcodes them in parallel into several bitrates and packages HLS segments with manifests. Viewers stream segments from a CDN and the player switches bitrate per segment. View events go through Kafka for counters and recommendations."

<!-- topic: sd-ex-notification -->
### How it works
**Reference solution.**

**Requirements.** Other services request notifications via email, SMS, push and in-app; templates with localisation (DE/EN); user preferences and opt-outs; quiet hours; scheduling; priorities (OTP codes immediately, newsletters in bulk); delivery tracking. 10M/day, peak 5k/s; at-least-once internally but **no visible duplicates**.

**Design.**
- **Notification API** validates, checks preferences/opt-outs and quiet hours, renders templates, assigns a `notificationId`, stores status, enqueues into **priority queues** (high, normal, bulk).
- **Channel workers** per channel call providers (SES/SendGrid, Twilio, APNs/FCM) with **rate limits** per provider and per user.
- **Deduplication** with idempotency on `(sourceEventId, userId, template)`.
- **Provider failover** via circuit breaker (primary SMS provider down → secondary).
- Provider **webhooks** update delivery status; failures after retries go to a **DLQ**.

### Syntax
~~~text
POST /api/v1/notifications
{ "idempotencyKey": "booking-123-confirmed", "userId": "u1", "template": "booking_confirmed",
  "channels": ["email", "push"], "priority": "high", "data": { "bookingId": "123" }, "sendAt"?: "…" }
→ 202 { "notificationId": "n_…" }

notifications(id, idempotency_key UNIQUE, user_id, template, channel, status, attempts, created_at, sent_at)
preferences(user_id, channel, category, enabled, quiet_from, quiet_to, timezone)
templates(name, locale, channel, subject, body, version)
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  S[Booking / Auth / Billing services] --> API[Notification API]
  API --> PREF[(Preferences)]
  API --> DB[(Notifications DB)]
  API --> HQ[[High priority queue]] & BQ[[Bulk queue]]
  HQ & BQ --> EW[Email workers] --> SES[Email provider]
  HQ & BQ --> SW[SMS workers] --> SMS1[SMS provider A] & SMS2[SMS provider B]
  HQ & BQ --> PW[Push workers] --> FCM[APNs / FCM]
  SES & SMS1 -. webhooks .-> API
  EW & SW & PW --> DLQ[[Dead-letter queue]]
~~~

**2. Dedup + quiet hours on intake**
~~~typescript
async function accept(req: NotificationRequest) {
  const created = await db.notification.createMany({ data: [{ idempotencyKey: req.idempotencyKey, userId: req.userId, template: req.template, status: "queued" }], skipDuplicates: true });
  if (created.count === 0) return { duplicate: true };                         // same event already accepted
  const prefs = await getPreferences(req.userId);
  if (!prefs.allows(req.template)) return markStatus(req, "suppressed");       // opt-out respected (GDPR)
  const delay = req.priority === "high" ? 0 : prefs.msUntilQuietHoursEnd(new Date());
  await queues[req.priority].add("send", { key: req.idempotencyKey }, { delay, attempts: 5, backoff: { type: "exponential", delay: 5000 } });
}
~~~

**Failure handling.** Provider outage → breaker opens → fallback provider; exhausted retries → DLQ + alert; worker crash → job re-delivered, dedup by idempotency key prevents double sends.

**Security & compliance.** Unsubscribe links, consent records, no sensitive data in SMS/push bodies, DKIM/SPF for email, PII retention limits.

**Scaling.** Workers scale per queue; bulk queue throttled to provider limits; templates cached.

**Trade-offs.** Exactly-once is impossible end-to-end with external providers → at-least-once + dedup; separate queues per priority vs one queue with priority field.

### When to use
- Tests queues, retries, idempotency, third-party failure handling and compliance.

### Common mistakes
- Sending synchronously from business services, one queue for OTPs and newsletters, no dedup, ignoring preferences and quiet hours.

### Interview answer
"Services call a notification API with an idempotency key; it deduplicates, applies preferences, opt-outs and quiet hours, renders localised templates and enqueues into priority queues. Channel workers send through providers with rate limits, retries with backoff and circuit breakers that fail over to a secondary provider. Provider webhooks update delivery status and permanent failures go to a dead-letter queue."

<!-- topic: sd-ex-payments -->
### How it works
**Reference solution.**

**Requirements.** Accept payments (cards, SEPA, PayPal) through a PSP, refunds, payouts to merchants, exact accounting, audit trail, reconciliation with the PSP. Correctness ≫ latency: **no double charges, no lost money**. ~1,000 payments/s peak.

**Core concepts.**
- **Payment intent / state machine**: `created → authorised → captured → (refunded | failed)`.
- **Idempotency keys** on every external call and on the public API.
- **Double-entry ledger**: every movement is ≥ 2 immutable entries whose sum is zero (debit customer receivable, credit merchant payable). Balances are derived from entries.
- **Webhooks** from the PSP are the source of truth for asynchronous outcomes (3-D Secure, SEPA takes days); verify signatures; handle duplicates and out-of-order delivery.
- **Reconciliation** job compares the ledger with PSP settlement reports daily and flags differences.
- **PCI-DSS**: never touch raw card numbers – use PSP tokenisation / hosted fields.

### Syntax
~~~text
POST /api/v1/payments   Idempotency-Key: k1   { orderId, amountCents, currency, paymentMethodToken }
     → 201 { paymentId, status: "authorised" | "requires_action", nextActionUrl? }
POST /api/v1/payments/{id}/refunds   Idempotency-Key: k2  { amountCents }
POST /webhooks/psp      (signature verified)

payments(id, order_id, status, amount_cents, currency, psp_reference, idempotency_key UNIQUE, version)
ledger_entries(id, transaction_id, account, direction, amount_cents, currency, created_at)   -- append-only
idempotency(user_id, key, request_hash, response, PRIMARY KEY(user_id, key))
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  C[Checkout] --> API[Payment API] --> IK[(Idempotency store)]
  API --> PS[Payment service] --> DB[(Payments + ledger, Postgres)]
  PS -->|idempotency key| PSP[PSP e.g. Adyen/Stripe]
  PSP -. signed webhooks .-> WH[Webhook handler] --> PS
  REC[Daily reconciliation] --> DB
  REC --> PSP
  PS -. events .-> K[[Kafka]] --> ORD[Order service]
~~~

**2. Double-entry ledger write (one DB transaction)**
~~~typescript
await prisma.$transaction(async (tx) => {
  const t = await tx.ledgerTransaction.create({ data: { paymentId, type: "capture" } });
  await tx.ledgerEntry.createMany({ data: [
    { transactionId: t.id, account: `customer:${customerId}`, direction: "debit", amountCents },
    { transactionId: t.id, account: `merchant:${merchantId}:payable`, direction: "credit", amountCents: amountCents - feeCents },
    { transactionId: t.id, account: "platform:fees", direction: "credit", amountCents: feeCents },
  ] });
  await tx.payment.update({ where: { id: paymentId, status: "authorised" }, data: { status: "captured" } });
});
// invariant (checked by tests and reconciliation): Σ debits = Σ credits per transaction
~~~

**3. Timeout after charging – what to do**
~~~text
Request to PSP times out → we DON'T know if the card was charged.
✅ Retry with the SAME idempotency key (PSP returns the original result) or query status by reference.
❌ New request without the key → possible double charge.
~~~

**Failure handling.** Webhook arrives before our DB write → store and process when the payment exists (or upsert by PSP reference); duplicate webhooks ignored by event id; reconciliation catches anything missed.

**Security.** Tokenisation, strong customer authentication (PSD2/3-D Secure in the EU), least-privilege access, audit logs, encryption at rest, fraud scoring.

**Scaling.** Partition by merchant; ledger is append-only (easy to scale writes, archive old partitions); read models for balances.

**Trade-offs.** Strong consistency (single primary, serializable where needed) over availability; synchronous auth + asynchronous capture; build vs buy (PSP handles card networks).

### When to use
- Fintech interviews (Adyen, N26, Trade Republic, Klarna) and any checkout design.

### Common mistakes
- Updating a mutable `balance` column without a ledger, retries without idempotency keys, trusting the redirect instead of the webhook, floating-point money.

### Interview answer
"Payments are about correctness: every API call and every PSP call carries an idempotency key, the payment follows an explicit state machine, and money movements are recorded in an append-only double-entry ledger where debits equal credits. Asynchronous outcomes come from signature-verified webhooks handled idempotently, and a daily reconciliation compares our ledger with the PSP's settlement reports. Card data never touches our systems thanks to tokenisation."

<!-- topic: sd-ex-realtime-booking -->
### How it works
**Reference solution** (think Nitecapp / Serma).

**Requirements.** Search availability of rooms/seats/time slots, temporary **hold** while the user checks out (e.g. 10 min), confirm with payment, live availability updates to other viewers, cancellations, waitlists. Hot events: 50k users trying to book 5k seats in minutes. **No double booking** ever.

**Concurrency strategies.**
1. **Database constraint** – PostgreSQL exclusion constraint on `(resource_id, time range)` or a unique constraint on `(event_id, seat_id)` → the DB guarantees correctness.
2. **Holds** – a hold row (or Redis key with TTL) reserves the slot during checkout; expired holds are released automatically.
3. **Optimistic concurrency** – version columns for edits.
4. For hot events: a **queue/waiting room** to admit users at a sustainable rate.

### Syntax
~~~text
GET  /api/v1/events/{id}/availability            → seat map / free slots (cached 1–2 s)
POST /api/v1/holds      { eventId, seatIds }     → 201 { holdId, expiresAt } | 409 seats taken
POST /api/v1/bookings   Idempotency-Key  { holdId, paymentToken } → 201 confirmed | 410 hold expired
WS   availability:{eventId}  → { seatId, status } updates

seats(event_id, seat_id, status, hold_id, hold_expires_at, booking_id, PRIMARY KEY(event_id, seat_id))
bookings(id, user_id, event_id, status, total_cents)
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  U[User] --> WR[Waiting room / admission queue] --> API[Booking API]
  API --> DB[(Postgres seats + bookings)]
  API --> H[(Redis holds TTL)]
  API --> PAY[Payment service]
  DB -. events .-> RT[Realtime gateway] --> U
  CRON[Hold expiry job] --> DB
~~~

**2. Atomic hold of several seats**
~~~sql
UPDATE seats SET status = 'held', hold_id = $hold, hold_expires_at = now() + interval '10 minutes'
WHERE event_id = $event AND seat_id = ANY($seats)
  AND (status = 'free' OR (status = 'held' AND hold_expires_at < now()))
RETURNING seat_id;
-- if fewer rows than requested → rollback the transaction → 409 "some seats are taken"
~~~

**3. Room bookings with an exclusion constraint**
~~~sql
ALTER TABLE room_bookings ADD CONSTRAINT no_double_booking
  EXCLUDE USING gist (room_id WITH =, tstzrange(check_in, check_out) WITH &&) WHERE (status <> 'cancelled');
~~~

**Failure handling.** Payment succeeds but confirm fails → payment webhook + idempotency completes the booking; hold expiry job releases seats; realtime gateway failure → clients refetch availability on reconnect.

**Security.** Bot protection on hot sales (CAPTCHA, per-user limits), authorisation on holds (only the owner can confirm), idempotent payments.

**Scaling.** Availability reads cached for 1–2 s and pushed via WebSocket/SSE; writes partitioned by event; very hot events use an admission queue so the DB sees a controlled rate.

**Trade-offs.** Pessimistic (holds, simple, fair) vs optimistic (fail at the end, poor UX for hot items); Redis holds (fast) vs DB holds (single source of truth – chosen, Redis as cache).

### When to use
- Tests concurrency control, TTL-based reservations and real-time UX – directly related to your hotel/event projects.

### Common mistakes
- Checking availability in code then inserting (race), holds without expiry, pushing every seat change to every viewer without batching.

### Interview answer
"Correctness lives in the database: seats are held with a single conditional update that only succeeds if they're free or their hold expired, and room bookings use a PostgreSQL exclusion constraint on overlapping time ranges. Holds expire after ten minutes, payment confirmation is idempotent, and availability changes are pushed to viewers over WebSockets. For hot on-sales, a waiting room admits users at a rate the system can handle."

<!-- topic: sd-ex-multi-tenant-saas -->
### How it works
**Reference solution** (think SchoolOS for many schools).

**Requirements.** Many organisations (tenants) on one platform; strict data isolation; tenant-specific roles; per-tenant configuration and branding; usage-based billing; tenants of very different sizes; EU data residency for German customers; tenant admin can export/delete data (GDPR).

**Isolation models.**
| Model | Isolation | Cost / ops | Good for |
|---|---|---|---|
| Shared DB, shared tables + `tenant_id` | lowest (logic bugs leak) | cheapest | many small tenants |
| Schema per tenant | medium | migrations × N | dozens–hundreds |
| Database per tenant | highest | expensive, many connections | enterprise / regulated |
Common answer: **pooled** shared tables for small tenants + **silo** (dedicated DB) for big enterprise tenants.

Defence in depth for shared tables: tenant resolved from the **auth token** (never from client input) → every query scoped by `tenant_id` → **PostgreSQL Row-Level Security** as a safety net → automated cross-tenant tests.

### Syntax
~~~sql
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON students
  USING (tenant_id = current_setting('app.tenant_id')::uuid);
-- per request (inside a transaction):
SET LOCAL app.tenant_id = '3f6c…';
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  U[Users of tenant A/B] --> GW[Gateway: resolve tenant from subdomain + token]
  GW --> AUTH[Auth: user, tenant, roles in JWT]
  GW --> APP[App services]
  APP --> POOL[(Shared Postgres with RLS)]
  APP --> SILO[(Dedicated DB for enterprise tenant)]
  APP --> LIM[(Redis per-tenant rate limits & quotas)]
  APP -. usage events .-> METER[Metering → billing]
~~~

**2. Tenant-scoped data access (Prisma + RLS)**
~~~typescript
export function forTenant(tenantId: string) {
  return {
    async run<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>) {
      return prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT set_config('app.tenant_id', ${tenantId}, true)`;   // transaction-local
        return fn(tx);
      });
    },
  };
}
// tenantId comes from the verified session, never from the request body
const students = await forTenant(req.auth.tenantId).run((tx) => tx.student.findMany({ where: { tenantId: req.auth.tenantId } }));
~~~

**3. Cross-tenant isolation test**
~~~typescript
it("tenant A cannot read tenant B's students", async () => {
  const res = await request(app).get(`/api/v1/students/${studentOfB.id}`).set("Cookie", adminOfA);
  expect(res.status).toBe(404);
});
~~~

**Noisy neighbours.** Per-tenant rate limits and quotas, separate queues/worker pools for heavy tenants, move big tenants to silos.

**Compliance.** EU region (e.g. eu-central-1 Frankfurt), data processing agreement (AVV), per-tenant export and deletion, audit logs.

**Scaling.** Shard the pool by `tenant_id`; tenant routing table maps tenant → database; migrations rolled out per shard.

**Trade-offs.** Isolation vs cost; per-tenant customisation via configuration/feature flags (not forks of the code).

### When to use
- Most B2B SaaS interviews in Germany; also your SchoolOS experience.

### Common mistakes
- Taking `tenantId` from the request body, missing `tenant_id` filters in one query, global unique constraints that should be per tenant (`UNIQUE (tenant_id, email)`), no plan for one huge tenant.

### Interview answer
"I resolve the tenant from the authenticated session and scope every query by tenant_id, with PostgreSQL row-level security as a safety net and automated cross-tenant tests. Small tenants share a pooled database, large enterprise tenants get dedicated databases through a tenant routing table. Per-tenant rate limits and queues handle noisy neighbours, and EU hosting plus per-tenant export and deletion cover GDPR."
