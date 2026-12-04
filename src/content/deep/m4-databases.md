<!-- topic: sql-joins-aggregation -->
### How it works
- **JOIN** combines rows from tables by a condition:
  - `INNER JOIN` – only matching rows in both.
  - `LEFT JOIN` – all rows from the left, `NULL`s where the right has no match.
  - `RIGHT JOIN`, `FULL OUTER JOIN`, `CROSS JOIN` (every combination).
- **Aggregation** – `COUNT`, `SUM`, `AVG`, `MIN`, `MAX` over groups defined by `GROUP BY`.
- Logical order of evaluation: `FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`. That's why `WHERE` can't use aggregates but `HAVING` can.
- `COUNT(*)` counts rows; `COUNT(col)` skips NULLs (important with LEFT JOIN).

### Syntax
~~~sql
SELECT c.name, COUNT(o.id) AS orders, COALESCE(SUM(o.amount), 0) AS revenue
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.id, c.name
HAVING COUNT(o.id) >= 1
ORDER BY revenue DESC
LIMIT 10;
~~~

### Examples
**1. Rooms never booked (anti-join)**
~~~sql
SELECT r.id, r.number
FROM rooms r
LEFT JOIN bookings b ON b.room_id = r.id
WHERE b.id IS NULL;
-- alternative: WHERE NOT EXISTS (SELECT 1 FROM bookings b WHERE b.room_id = r.id)
~~~

**2. Occupancy per day for a hotel dashboard**
~~~sql
SELECT d::date AS day, COUNT(b.id) AS occupied_rooms
FROM generate_series('2026-03-01'::date, '2026-03-31', interval '1 day') AS d
LEFT JOIN bookings b ON d >= b.check_in AND d < b.check_out AND b.status = 'confirmed'
GROUP BY day
ORDER BY day;
~~~

**3. WHERE vs HAVING**
~~~sql
-- customers with more than 5 paid orders in 2026
SELECT customer_id, COUNT(*) AS n
FROM orders
WHERE status = 'paid' AND created_at >= '2026-01-01'   -- filters rows first
GROUP BY customer_id
HAVING COUNT(*) > 5;                                  -- filters groups
~~~

### When to use
- Reports, dashboards, combining normalised data, finding missing relations.

### Benefits
- The database does heavy lifting close to the data – far faster than loading rows into Node and looping.

### Common mistakes
- Putting a LEFT JOIN condition in `WHERE` (turns it into an INNER JOIN); `COUNT(*)` with LEFT JOIN (counts 1 for unmatched rows); selecting non-grouped columns.

### Interview answer
"INNER JOIN keeps only matches, LEFT JOIN keeps all left rows with NULLs for missing matches – combined with IS NULL it finds records without relations. GROUP BY with aggregates builds reports; WHERE filters rows before grouping and HAVING filters groups after. With LEFT JOIN I count the right table's column, not star."

<!-- topic: sql-cte-subquery-window -->
### How it works
- **Subquery** – a query inside another (`WHERE id IN (SELECT …)`); **correlated** subqueries reference the outer row (can be slow).
- **CTE** (`WITH name AS (…)`) – named temporary result for readability; **recursive CTEs** walk hierarchies.
- **Window functions** – calculate across related rows **without collapsing them**: `fn() OVER (PARTITION BY … ORDER BY … ROWS …)`.
  - Ranking: `ROW_NUMBER()`, `RANK()`, `DENSE_RANK()`.
  - Offsets: `LAG()`, `LEAD()`.
  - Running aggregates: `SUM() OVER (ORDER BY …)`, moving averages.

### Syntax
~~~sql
WITH paid AS (
  SELECT customer_id, amount, created_at FROM orders WHERE status = 'paid'
)
SELECT customer_id,
       amount,
       ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC) AS rank_in_customer,
       SUM(amount)  OVER (PARTITION BY customer_id ORDER BY created_at)  AS running_total
FROM paid;
~~~

### Examples
**1. Top 3 bookings per hotel**
~~~sql
WITH ranked AS (
  SELECT b.*, ROW_NUMBER() OVER (PARTITION BY hotel_id ORDER BY total_price DESC) AS rn
  FROM bookings b
)
SELECT * FROM ranked WHERE rn <= 3;
~~~

**2. Month-over-month revenue change**
~~~sql
WITH monthly AS (
  SELECT date_trunc('month', created_at) AS month, SUM(amount) AS revenue
  FROM orders WHERE status = 'paid' GROUP BY 1
)
SELECT month, revenue,
       revenue - LAG(revenue) OVER (ORDER BY month) AS change,
       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / NULLIF(LAG(revenue) OVER (ORDER BY month), 0), 1) AS pct
FROM monthly ORDER BY month;
~~~

**3. Recursive CTE – category tree / org chart**
~~~sql
WITH RECURSIVE tree AS (
  SELECT id, name, parent_id, 0 AS depth FROM categories WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.name, c.parent_id, t.depth + 1
  FROM categories c JOIN tree t ON c.parent_id = t.id
)
SELECT repeat('  ', depth) || name AS path FROM tree ORDER BY depth;
~~~

### When to use
- Analytics, leaderboards, "latest record per group", deduplication, hierarchies.

### Benefits
- Complex reports in one query; no N+1 loops in application code.

### Common mistakes
- Using `RANK` when you need exactly N rows (ties!) – use `ROW_NUMBER`; correlated subqueries on big tables; filtering on a window result in the same `SELECT` (wrap it in a CTE).

### Interview answer
"CTEs make complex queries readable and recursive CTEs walk hierarchies. Window functions compute across related rows without collapsing them – ROW_NUMBER over a partition gives top-N per group, LAG gives month-over-month change and SUM over an ordered window gives running totals. To filter on a window result I wrap it in a CTE."

<!-- topic: sql-indexes-explain -->
### How it works
An **index** (usually a **B-tree**) is a sorted structure pointing to table rows, turning a full scan (O(n)) into a lookup (O(log n)).
- **Composite index** `(a, b)` works for filters on `a` or `a AND b` (**leftmost prefix**), not `b` alone.
- **Covering index** includes all columns the query needs (`INCLUDE (...)` in Postgres) → index-only scan.
- **Partial index** – only rows matching a condition (`WHERE status = 'active'`).
- Other types: GIN (JSONB, full-text, arrays), GiST (ranges, geo), hash.
- Costs: extra storage and slower writes (every insert/update maintains indexes).
- **EXPLAIN ANALYZE** shows the real plan: `Seq Scan`, `Index Scan`, `Bitmap Heap Scan`, row estimates vs actual, timing.

### Syntax
~~~sql
CREATE INDEX idx_bookings_room_checkin ON bookings (room_id, check_in);
CREATE INDEX idx_orders_open ON orders (created_at) WHERE status = 'open';      -- partial
CREATE INDEX idx_users_email_lower ON users (lower(email));                   -- expression
CREATE INDEX CONCURRENTLY idx_x ON big_table (col);                           -- no write lock (Postgres)
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM bookings WHERE room_id = 7 AND check_in >= '2026-01-01';
~~~

### Examples
**1. Before/after an index**
~~~text
-- before
Seq Scan on bookings  (cost=0.00..18334.00 rows=52 width=64) (actual time=0.03..85.20 rows=48 loops=1)
  Filter: ((room_id = 7) AND (check_in >= '2026-01-01'))
  Rows Removed by Filter: 999952
Execution Time: 85.3 ms

-- after CREATE INDEX (room_id, check_in)
Index Scan using idx_bookings_room_checkin on bookings (actual time=0.02..0.09 rows=48 loops=1)
Execution Time: 0.12 ms
~~~

**2. Why an index is not used**
~~~sql
SELECT * FROM users WHERE lower(email) = 'a@b.de';   -- needs an expression index on lower(email)
SELECT * FROM orders WHERE created_at::date = '2026-03-01'; -- cast prevents index use
-- ✅ rewrite as a range:
SELECT * FROM orders WHERE created_at >= '2026-03-01' AND created_at < '2026-03-02';
SELECT * FROM products WHERE name LIKE '%phone%';     -- leading wildcard → use trigram (pg_trgm) GIN index
~~~

**3. Generate test data to practise**
~~~sql
INSERT INTO bookings (room_id, check_in, check_out)
SELECT (random() * 500)::int, d, d + interval '2 days'
FROM generate_series(now() - interval '3 years', now(), interval '1 minute') AS d;
~~~

### When to use
- Columns used in `WHERE`, `JOIN`, `ORDER BY`, foreign keys, and unique constraints; confirm with EXPLAIN.

### Benefits
- Orders-of-magnitude faster reads – often the single biggest performance win.

### Common mistakes
- Indexing every column, wrong column order in composite indexes, functions/casts on indexed columns, never checking EXPLAIN.

### Interview answer
"A B-tree index lets the database find rows in logarithmic time instead of scanning. Composite indexes follow the leftmost-prefix rule, and partial or expression indexes target specific queries. Indexes slow writes, so I add them for real query patterns and verify with EXPLAIN ANALYZE – looking for sequential scans with many removed rows and estimate mismatches."

<!-- topic: sql-transactions -->
### How it works
A **transaction** groups statements into one unit: `BEGIN … COMMIT` (or `ROLLBACK`). **ACID**:
- **Atomicity** – all or nothing. **Consistency** – constraints hold. **Isolation** – concurrent transactions don't see each other's partial work. **Durability** – committed data survives crashes (WAL).

**Isolation levels** and anomalies they prevent:
| Level | Dirty read | Non-repeatable read | Phantom | Notes |
|---|---|---|---|---|
| Read Uncommitted | (PG treats as RC) | ✗ | ✗ | |
| **Read Committed** (PG default) | ✓ | ✗ | ✗ | each statement sees latest committed data |
| Repeatable Read | ✓ | ✓ | ✓ in PG | snapshot per transaction |
| Serializable | ✓ | ✓ | ✓ | may abort with serialization errors → retry |

**Lost update**: two transactions read the same value, both write → one change lost. Fix with **row locks** (`SELECT … FOR UPDATE`), **atomic updates** (`SET stock = stock - 1`), or **optimistic locking** (version column). **Deadlock**: T1 locks A then wants B, T2 locks B then wants A → DB aborts one; prevent by locking in a consistent order and keeping transactions short.

### Syntax
~~~sql
BEGIN;
SELECT stock FROM products WHERE id = 42 FOR UPDATE;   -- lock the row
UPDATE products SET stock = stock - 1 WHERE id = 42;
INSERT INTO orders (product_id, qty) VALUES (42, 1);
COMMIT;
~~~

### Examples
**1. Atomic conditional update (no explicit lock needed)**
~~~sql
UPDATE products SET stock = stock - 1
WHERE id = 42 AND stock > 0
RETURNING stock;            -- 0 rows returned → sold out
~~~

**2. Optimistic locking with a version column**
~~~sql
UPDATE documents SET body = $1, version = version + 1
WHERE id = $2 AND version = $3;   -- 0 rows → someone else saved first → 409 Conflict
~~~

**3. Prisma interactive transaction**
~~~typescript
await prisma.$transaction(async (tx) => {
  const from = await tx.account.update({ where: { id: fromId }, data: { balance: { decrement: amount } } });
  if (from.balance < 0) throw new Error("Insufficient funds");            // rolls back everything
  await tx.account.update({ where: { id: toId }, data: { balance: { increment: amount } } });
}, { isolationLevel: "Serializable" });
~~~

### When to use
- Money transfers, inventory, bookings, any multi-step write that must stay consistent.

### Benefits
- Data integrity under concurrency without complex application logic.

### Common mistakes
- Read-then-write in application code without locks; long transactions holding locks (calling external APIs inside them); not retrying serialization failures.

### Interview answer
"Transactions give ACID guarantees. PostgreSQL defaults to Read Committed, which still allows lost updates, so for inventory or bookings I use atomic conditional updates, SELECT FOR UPDATE, or optimistic locking with a version column. I keep transactions short, lock rows in a consistent order to avoid deadlocks, and retry serializable transactions when they fail."

<!-- topic: sql-modelling -->
### How it works
**Data modelling** steps: identify entities → attributes → relationships (1:1, 1:N, M:N) → keys and constraints → normalise → denormalise deliberately for performance.
**Normal forms**:
- **1NF** – atomic values, no repeating groups (no `skills = "js,ts"`).
- **2NF** – no partial dependency on part of a composite key.
- **3NF** – non-key columns depend only on the key ("the key, the whole key, nothing but the key").
**M:N** relationships need a **junction table**. Use constraints: `PRIMARY KEY`, `FOREIGN KEY … ON DELETE`, `UNIQUE`, `CHECK`, `NOT NULL`.

### Syntax
~~~sql
CREATE TABLE students (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, email text UNIQUE NOT NULL);
CREATE TABLE classes  (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, capacity int CHECK (capacity > 0));
CREATE TABLE enrolments (
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  class_id   uuid REFERENCES classes(id)  ON DELETE CASCADE,
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, class_id)          -- prevents duplicate enrolment
);
~~~

### Examples
**1. ER diagram (Mermaid) for SchoolOS**
~~~mermaid
erDiagram
  SCHOOL ||--o{ CLASS : has
  CLASS ||--o{ ENROLMENT : includes
  STUDENT ||--o{ ENROLMENT : attends
  TEACHER ||--o{ CLASS : teaches
~~~

**2. Fixing a non-normalised table**
~~~text
❌ orders(id, customer_name, customer_email, product1, product2, product3)
✅ customers(id, name, email)
   orders(id, customer_id → customers, created_at)
   order_items(order_id → orders, product_id → products, qty, unit_price)   -- price snapshot at purchase time
~~~
Note: `unit_price` is intentionally copied – historical orders must not change when the product price changes. That's a justified denormalisation.

**3. Soft delete + uniqueness**
~~~sql
ALTER TABLE users ADD COLUMN deleted_at timestamptz;
CREATE UNIQUE INDEX users_email_active ON users (lower(email)) WHERE deleted_at IS NULL;
~~~

### When to use
- At the start of every feature that stores data; when reviewing migrations.

### Benefits
- No update anomalies, data integrity enforced by the database, easier queries.

### Common mistakes
- Comma-separated values in a column, missing foreign keys, using floats for money (use `numeric` or integer cents), no `ON DELETE` strategy.

### Interview answer
"I model entities and relationships first, normalise to third normal form so each fact is stored once, use junction tables for many-to-many, and let the database enforce integrity with foreign keys, unique and check constraints. Then I denormalise deliberately – for example storing the unit price on order items as a historical snapshot."

<!-- topic: mongo-modelling -->
### How it works
MongoDB stores **documents** (BSON) in collections. Model for your **query patterns**:
- **Embed** when data is read together, belongs to one parent and is bounded (address in user, line items in order).
- **Reference** (store ids) when data is unbounded, shared, or updated independently (comments of a popular post, products referenced by orders).
- 16 MB document limit; avoid unbounded arrays.
- **Aggregation pipeline**: stages like `$match`, `$group`, `$project`, `$lookup` (join), `$unwind`, `$sort`, `$limit`.
- **Indexes**: single, compound (ESR rule: Equality, Sort, Range), multikey (arrays), text, TTL.
- **Multi-document transactions** (replica sets) and **schema validation** with `$jsonSchema`.

### Syntax
~~~javascript
db.orders.insertOne({
  customerId: ObjectId("..."),
  status: "paid",
  items: [{ sku: "A1", qty: 2, price: 19.9 }],     // embedded – read with the order
  shipping: { city: "Berlin", zip: "10115" },
  createdAt: new Date(),
});
db.orders.createIndex({ customerId: 1, createdAt: -1 });
~~~

### Examples
**1. Aggregation – top customers**
~~~javascript
db.orders.aggregate([
  { $match: { status: "paid", createdAt: { $gte: ISODate("2026-01-01") } } },   // early → uses index
  { $unwind: "$items" },
  { $group: { _id: "$customerId", revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } } } },
  { $sort: { revenue: -1 } },
  { $limit: 5 },
  { $lookup: { from: "customers", localField: "_id", foreignField: "_id", as: "customer" } },
  { $project: { revenue: 1, name: { $first: "$customer.name" } } },
]);
~~~

**2. Schema validation**
~~~javascript
db.createCollection("users", {
  validator: { $jsonSchema: {
    bsonType: "object", required: ["email", "createdAt"],
    properties: { email: { bsonType: "string", pattern: "^.+@.+$" }, age: { bsonType: "int", minimum: 0 } },
  } },
});
~~~

**3. Mongoose model with reference**
~~~javascript
const CommentSchema = new Schema({ postId: { type: Schema.Types.ObjectId, ref: "Post", index: true }, body: String }, { timestamps: true });
const comments = await Comment.find({ postId }).sort({ createdAt: -1 }).limit(20);  // paginated, not embedded
~~~

### When to use
- Flexible/evolving schemas, document-shaped data (catalogs, content, events), high write throughput.

### Benefits
- Fast reads of whole aggregates; easy horizontal scaling (sharding).

### Common mistakes
- Modelling like SQL tables then `$lookup` everywhere; unbounded embedded arrays; missing indexes for common filters.

### Interview answer
"In MongoDB I design for access patterns: embed data that's read together and bounded, reference data that's unbounded or shared. Aggregation pipelines do grouping and joins, with $match early so indexes are used, compound indexes follow the equality-sort-range rule, and I add $jsonSchema validation and transactions where integrity matters."

<!-- topic: redis -->
### How it works
**Redis** is an in-memory data store (sub-millisecond) with data structures: strings, hashes, lists, sets, sorted sets, streams, plus TTLs and atomic operations.
**Caching patterns**:
- **Cache-aside (lazy loading)** – read cache → on miss read DB → write cache with TTL. Most common.
- **Write-through** – write cache and DB together. **Write-behind** – write cache, flush to DB later (risk of loss).
**Invalidation**: delete keys on writes (or version keys), always set TTLs as a safety net. **Stampede protection**: lock/single-flight, jittered TTLs.
Other uses: sessions, rate limiting (`INCR` + `EXPIRE`), leaderboards (sorted sets), queues (BullMQ), pub/sub, distributed locks.

### Syntax
~~~bash
SET user:42 '{"name":"V"}' EX 300     # value with 5-minute TTL
GET user:42
DEL user:42
INCR rate:login:1.2.3.4               # atomic counter
EXPIRE rate:login:1.2.3.4 60
ZADD leaderboard 1500 "vishesh"       # sorted set
~~~

### Examples
**1. Cache-aside with invalidation (ioredis)**
~~~typescript
const TTL = 300;
async function getProduct(id: string) {
  const key = `product:${id}`;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);
  const product = await db.product.findUnique({ where: { id } });
  if (product) await redis.set(key, JSON.stringify(product), "EX", TTL + Math.floor(Math.random() * 30)); // jitter
  return product;
}
async function updateProduct(id: string, data: Partial<Product>) {
  const p = await db.product.update({ where: { id }, data });
  await redis.del(`product:${id}`);     // invalidate after successful write
  return p;
}
~~~

**2. Fixed-window rate limiter**
~~~typescript
async function rateLimit(key: string, limit: number, windowSec: number) {
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, windowSec);
  return count <= limit;     // false → respond 429 with Retry-After
}
if (!(await rateLimit(`login:${ip}`, 10, 900))) return res.status(429).set("Retry-After", "900").end();
~~~

**3. Sessions**
~~~typescript
await redis.set(`session:${sessionId}`, JSON.stringify({ userId }), "EX", 7 * 86400);
// logout = DEL session:<id> → instant revocation (an advantage over pure JWT)
~~~

### When to use
- Expensive or frequent reads that tolerate slight staleness; counters; sessions; queues.

### Benefits
- Massive latency reduction and DB load relief.

### Common mistakes
- Caching without TTL, caching user-specific data under shared keys (data leaks), treating Redis as the source of truth for important data, cache stampedes on hot keys.

### Interview answer
"I mostly use cache-aside: read from Redis, on a miss read the database and store the result with a TTL, and delete the key after writes. I add TTL jitter or a lock to avoid stampedes, and also use Redis for sessions, INCR-based rate limiting, sorted-set leaderboards and BullMQ queues – but never as the only copy of important data."

<!-- topic: prisma-orm -->
### How it works
**Prisma** = `schema.prisma` (models, relations) → **migrations** (SQL files) → generated, fully typed **Prisma Client**.
- `prisma migrate dev` creates and applies a migration in development; `prisma migrate deploy` applies pending migrations in production (never `db push` against production).
- Relations: `include` loads related records, `select` picks fields (smaller payloads).
- Transactions: `$transaction([...])` (batch) or interactive `$transaction(async (tx) => …)`.
- Raw SQL when needed: `$queryRaw` (parameterised tagged template – safe from injection).

### Syntax
~~~prisma
model User {
  id        String    @id @default(cuid())
  email     String    @unique
  bookings  Booking[]
}
model Booking {
  id      String   @id @default(cuid())
  userId  String
  user    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  roomId  String
  checkIn DateTime
  @@index([roomId, checkIn])
}
~~~

### Examples
**1. Querying with select and include**
~~~typescript
const bookings = await prisma.booking.findMany({
  where: { userId, checkIn: { gte: new Date() } },
  select: { id: true, checkIn: true, room: { select: { number: true } } },   // only what the UI needs
  orderBy: { checkIn: "asc" },
  take: 20,
});
~~~

**2. Interactive transaction for a booking**
~~~typescript
const booking = await prisma.$transaction(async (tx) => {
  const overlap = await tx.booking.findFirst({
    where: { roomId, status: { not: "cancelled" }, checkIn: { lt: checkOut }, checkOut: { gt: checkIn } },
  });
  if (overlap) throw new HttpError(409, "Room already booked");
  return tx.booking.create({ data: { userId, roomId, checkIn, checkOut } });
}, { isolationLevel: "Serializable" });   // or rely on a DB exclusion constraint
~~~

**3. Safe raw SQL**
~~~typescript
const rows = await prisma.$queryRaw<{ day: Date; n: bigint }[]>`
  SELECT date_trunc('day', created_at) AS day, COUNT(*) AS n
  FROM "Booking" WHERE "roomId" = ${roomId} GROUP BY 1 ORDER BY 1`;   // ${} becomes a bound parameter
~~~

**4. Migration workflow**
~~~bash
npx prisma migrate dev --name add_booking_status   # dev: create + apply
git add prisma/migrations && git commit
npx prisma migrate deploy                          # CI/production
~~~

### When to use
- TypeScript backends on PostgreSQL/MySQL where type safety and migrations matter (this app uses Prisma).

### Benefits
- Autocompleted, type-safe queries; migration history in Git; readable relations.

### Common mistakes
- N+1 loops instead of `include`; fetching full rows; editing already-applied migrations; `$queryRawUnsafe` with string concatenation.

### Interview answer
"Prisma generates a typed client from schema.prisma. I evolve the schema with migrate dev, commit the SQL migrations and run migrate deploy in CI. I use select to keep payloads small, include instead of loops to avoid N+1, interactive transactions for read-then-write logic, and tagged-template queryRaw when I need SQL that Prisma can't express."

<!-- topic: solid-dry -->
### How it works
**SOLID**:
- **S – Single Responsibility**: a module has one reason to change.
- **O – Open/Closed**: open for extension, closed for modification (add new behaviour via new classes/strategies).
- **L – Liskov Substitution**: subtypes must work wherever the base type is expected.
- **I – Interface Segregation**: many small interfaces rather than one fat one.
- **D – Dependency Inversion**: depend on abstractions; inject implementations.
**DRY** – don't repeat *knowledge* (not just code). **YAGNI** / **KISS** – don't build what you don't need. Common **design patterns**: Strategy, Factory, Adapter, Decorator, Observer, Singleton (use sparingly).

### Syntax
~~~typescript
interface PaymentMethod { pay(amountCents: number): Promise<{ ok: boolean; reference: string }> }   // abstraction
class CardPayment implements PaymentMethod { async pay(a: number) { /* PSP call */ return { ok: true, reference: "card_1" }; } }
class PayPalPayment implements PaymentMethod { async pay(a: number) { return { ok: true, reference: "pp_1" }; } }
~~~

### Examples
**1. Strategy pattern (Open/Closed)**
~~~typescript
const methods: Record<string, PaymentMethod> = { card: new CardPayment(), paypal: new PayPalPayment() };

class CheckoutService {
  constructor(private readonly methods: Record<string, PaymentMethod>) {}     // dependency inversion
  async checkout(method: string, amount: number) {
    const m = this.methods[method];
    if (!m) throw new Error(`Unsupported method ${method}`);
    return m.pay(amount);
  }
}
// Adding SEPA = new class + registry entry. CheckoutService stays unchanged.
~~~

**2. Adapter pattern – wrap a third-party SDK**
~~~typescript
interface Mailer { send(to: string, subject: string, html: string): Promise<void> }
class SendgridMailer implements Mailer {
  constructor(private client: SendgridClient) {}
  async send(to: string, subject: string, html: string) { await this.client.mail.send({ to, subject, html, from: "noreply@x.de" }); }
}
class FakeMailer implements Mailer { sent: string[] = []; async send(to: string) { this.sent.push(to); } } // for tests
~~~

**3. Decorator – add caching without changing the service**
~~~typescript
class CachedProductRepo implements ProductRepo {
  constructor(private inner: ProductRepo, private cache: Cache) {}
  async get(id: string) {
    return (await this.cache.get(id)) ?? this.cache.set(id, await this.inner.get(id));
  }
}
~~~

### When to use
- When code changes often in the same place, when tests need fakes, when adding variants (payment methods, notification channels).

### Benefits
- Maintainable, testable code – highly valued in German engineering culture ("Clean Code").

### Common mistakes
- Premature abstraction (interfaces with one implementation "just in case"); DRY-ing code that only looks similar; god classes.

### Interview answer
"SOLID helps me keep code changeable: single responsibility per module, extension via new implementations instead of editing existing code, substitutable subtypes, small interfaces and dependency inversion so services depend on abstractions I can fake in tests. For example, payment methods as strategies and a mailer adapter around the SDK. I balance this with YAGNI – I don't abstract until there's a real second use."

<!-- topic: clean-architecture -->
### How it works
**Layered / clean / hexagonal (ports & adapters)** architecture separates:
- **Domain** – entities and business rules (no frameworks).
- **Application** – use cases orchestrating the domain (`CreateBooking`).
- **Infrastructure** – adapters: DB repositories, HTTP controllers, queues, email.
**Dependency rule**: dependencies point **inward**; the domain knows nothing about Express or Prisma. The **repository pattern** hides data access behind an interface; **dependency injection** passes implementations in (constructor injection or a DI container like tsyringe/NestJS).

### Syntax
~~~typescript
// domain/booking.ts
export class Booking {
  constructor(readonly id: string, readonly roomId: string, readonly from: Date, readonly to: Date) {
    if (to <= from) throw new DomainError("End must be after start");
  }
  overlaps(other: Booking) { return this.roomId === other.roomId && this.from < other.to && other.from < this.to; }
}
// application/ports.ts
export interface BookingRepository {
  findOverlapping(roomId: string, from: Date, to: Date): Promise<Booking[]>;
  save(b: Booking): Promise<void>;
}
~~~

### Examples
**1. Use case with injected repository**
~~~typescript
export class CreateBooking {
  constructor(private repo: BookingRepository, private ids: () => string, private events: EventBus) {}
  async execute(input: { roomId: string; from: Date; to: Date }) {
    const booking = new Booking(this.ids(), input.roomId, input.from, input.to);
    if ((await this.repo.findOverlapping(input.roomId, input.from, input.to)).length) throw new ConflictError();
    await this.repo.save(booking);
    await this.events.publish({ type: "booking.created", id: booking.id });
    return booking;
  }
}
~~~

**2. Infrastructure adapter (Prisma)**
~~~typescript
export class PrismaBookingRepository implements BookingRepository {
  constructor(private db: PrismaClient) {}
  async findOverlapping(roomId: string, from: Date, to: Date) {
    const rows = await this.db.booking.findMany({ where: { roomId, from: { lt: to }, to: { gt: from } } });
    return rows.map((r) => new Booking(r.id, r.roomId, r.from, r.to));
  }
  async save(b: Booking) { await this.db.booking.create({ data: { id: b.id, roomId: b.roomId, from: b.from, to: b.to } }); }
}
~~~

**3. Unit test with an in-memory fake (no database)**
~~~typescript
class InMemoryBookings implements BookingRepository {
  items: Booking[] = [];
  async findOverlapping(roomId: string, from: Date, to: Date) { return this.items.filter((b) => b.overlaps(new Booking("x", roomId, from, to))); }
  async save(b: Booking) { this.items.push(b); }
}
it("rejects overlapping bookings", async () => {
  const uc = new CreateBooking(new InMemoryBookings(), () => crypto.randomUUID(), { publish: async () => {} });
  await uc.execute({ roomId: "r1", from: new Date("2026-03-01"), to: new Date("2026-03-03") });
  await expect(uc.execute({ roomId: "r1", from: new Date("2026-03-02"), to: new Date("2026-03-04") })).rejects.toThrow(ConflictError);
});
~~~

### When to use
- Complex domains, long-lived products, teams > 3 developers. For a small CRUD app a simple layered structure is enough.

### Benefits
- Business logic testable in milliseconds, framework/DB swappable, clear boundaries for teams.

### Common mistakes
- Over-layering trivial CRUD; leaking ORM types into the domain; "anemic" domain with all logic in services.

### Interview answer
"I keep business rules in a framework-independent domain and use-case layer, with infrastructure adapters – Prisma repositories, HTTP controllers – depending inward on interfaces. Dependencies are injected through constructors, so use cases are unit-tested with in-memory fakes. For simple CRUD I keep it lighter, because the extra layers have a cost."

<!-- topic: monolith-microservices -->
### How it works
- **Monolith** – one deployable unit. Simple to develop, test and deploy; scales by running copies; risk of tangled code.
- **Modular monolith** – one deployable, but strict internal modules (bounded contexts) with explicit public APIs and no cross-module database access. Often the best starting point.
- **Microservices** – independently deployable services, each owning its data (database per service), communicating via HTTP/gRPC or events. Enables team autonomy and independent scaling, at the cost of network failures, distributed data, observability and DevOps complexity.
- **API gateway** – single entry point: routing, authentication, rate limiting, request aggregation, TLS termination.

### Syntax
~~~text
Modular monolith                       Microservices
src/modules/                           services/
├─ booking/ (public: bookingApi.ts)    ├─ booking-service   (own Postgres)
├─ billing/ (public: billingApi.ts)    ├─ billing-service   (own Postgres)
└─ notifications/                      ├─ notification-service (queue consumer)
one DB, schemas per module             api-gateway → routes /bookings, /billing
~~~

### Examples
**1. Enforcing module boundaries in a monolith**
~~~typescript
// modules/billing/index.ts – the ONLY file other modules may import
export { createInvoice, getInvoice } from "./service";
// eslint rule (no-restricted-imports): forbid "modules/billing/internal/*" from other modules
~~~

**2. Gateway routing (Nginx)**
~~~nginx
location /api/bookings/ { proxy_pass http://booking-service:3000/; }
location /api/billing/  { proxy_pass http://billing-service:3000/; }
limit_req_zone $binary_remote_addr zone=api:10m rate=20r/s;
~~~

**3. Decision checklist**
~~~text
Stay monolith/modular monolith if: small team, unclear domain boundaries, early product.
Consider microservices when: multiple teams block each other, parts need very different scaling
or tech, independent release cadence is required, and you have CI/CD + observability maturity.
~~~

### When to use
- Start with a (modular) monolith; extract services along stable bounded contexts when there is a concrete reason.

### Benefits
- Monolith: speed and simplicity. Microservices: autonomy, isolated failures, independent scaling.

### Common mistakes
- "Distributed monolith" (services sharing one database or calling each other synchronously in long chains); splitting too early; no tracing.

### Interview answer
"I usually start with a modular monolith – one deployment but strict module boundaries – because microservices trade code complexity for distributed-systems complexity: network failures, eventual consistency and heavy ops. I extract services along stable bounded contexts when teams or scaling needs justify it, each owning its data, behind an API gateway for routing, auth and rate limiting."

<!-- topic: event-driven-saga -->
### How it works
- **Event-driven architecture** – services publish **events** ("BookingCreated") to a broker; others subscribe. Decouples producers and consumers.
- **Distributed transactions**: 2-phase commit (2PC) locks resources across services – slow and fragile. Prefer the **Saga pattern**: a sequence of **local transactions**, each publishing an event; on failure, **compensating transactions** undo previous steps.
  - **Choreography** – services react to each other's events (decoupled, harder to follow).
  - **Orchestration** – a coordinator tells each service what to do (easier to reason about).
- **Outbox pattern** – write the business change **and** the event into the same DB transaction (outbox table); a relay publishes it afterwards → no "saved but event lost" dual-write problem.
- **Idempotency** – brokers deliver at least once → consumers must ignore duplicates (store processed event ids, idempotency keys).

### Syntax
~~~text
Booking saga (orchestrated)
1. Reserve room (BookingService)        ← compensate: release room
2. Charge payment (PaymentService)      ← compensate: refund
3. Confirm booking + send email
If step 2 fails → run compensation of step 1.
~~~

### Examples
**1. Outbox write in one transaction**
~~~typescript
await prisma.$transaction([
  prisma.booking.create({ data: booking }),
  prisma.outbox.create({ data: { type: "booking.created", payload: { id: booking.id, roomId: booking.roomId } } }),
]);
// relay (cron/worker): SELECT * FROM outbox WHERE published_at IS NULL → publish → set published_at
~~~

**2. Idempotent consumer**
~~~typescript
async function onPaymentSucceeded(event: { id: string; bookingId: string }) {
  const firstTime = await prisma.processedEvent.createMany({ data: [{ id: event.id }], skipDuplicates: true });
  if (firstTime.count === 0) return;                       // duplicate delivery → ignore
  await prisma.booking.update({ where: { id: event.bookingId }, data: { status: "confirmed" } });
}
~~~

**3. Sequence diagram**
~~~mermaid
sequenceDiagram
  participant O as Orchestrator
  participant B as Booking
  participant P as Payment
  O->>B: reserve(room)
  B-->>O: reserved
  O->>P: charge(amount, idempotencyKey)
  P-->>O: failed
  O->>B: release(room)  %% compensation
~~~

### When to use
- Workflows spanning multiple services or external systems (booking + payment + notification).

### Benefits
- Resilience and loose coupling without distributed locks.

### Common mistakes
- Publishing the event outside the DB transaction (lost or phantom events), non-idempotent consumers, compensations that can themselves fail without retries.

### Interview answer
"Across services I avoid two-phase commit and use sagas: local transactions with compensating actions, orchestrated when the flow is complex. The outbox pattern writes the state change and the event in one transaction so nothing gets lost, and since delivery is at-least-once, every consumer is idempotent – it records processed event ids or uses idempotency keys."
