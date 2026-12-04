<!-- topic: node-runtime -->
### How it works
Node.js = **V8** (runs JavaScript) + **libuv** (event loop, async I/O, thread pool) + core modules (`fs`, `http`, `crypto`…).
- Network I/O is handled by the OS asynchronously (epoll/kqueue/IOCP); the main thread never waits.
- File system, DNS lookup, `crypto.pbkdf2`, `zlib` use the **libuv thread pool** (default 4 threads, `UV_THREADPOOL_SIZE`).
- **Event loop phases**: timers → pending callbacks → poll (I/O) → check (`setImmediate`) → close callbacks. Between each callback: `process.nextTick` queue, then promise microtasks.
- **CPU-heavy work blocks everyone** (one thread serves all requests) → use `worker_threads`, a job queue, or another service.

### Syntax
~~~javascript
import { readFile } from "node:fs/promises";
import { Worker } from "node:worker_threads";

const text = await readFile("data.json", "utf8");       // non-blocking (thread pool)
// readFileSync("data.json")                            // blocks the event loop – avoid in servers
~~~

### Examples
**1. Blocking vs non-blocking server**
~~~javascript
import http from "node:http";
http.createServer((req, res) => {
  if (req.url === "/block") {
    const end = Date.now() + 5000;
    while (Date.now() < end) {}          // ❌ every other request waits 5 s
    return res.end("done");
  }
  res.end("fast");
}).listen(3000);
~~~

**2. Offload CPU work to a worker thread**
~~~javascript
// hash-worker.js
import { parentPort, workerData } from "node:worker_threads";
import { pbkdf2Sync } from "node:crypto";
parentPort.postMessage(pbkdf2Sync(workerData.password, "salt", 200_000, 64, "sha512").toString("hex"));

// server.js
function hashInWorker(password) {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL("./hash-worker.js", import.meta.url), { workerData: { password } });
    w.once("message", resolve);
    w.once("error", reject);
  });
}
~~~

**3. Measuring event-loop lag**
~~~javascript
import { monitorEventLoopDelay } from "node:perf_hooks";
const h = monitorEventLoopDelay({ resolution: 20 });
h.enable();
setInterval(() => console.log("p99 loop delay ms:", (h.percentile(99) / 1e6).toFixed(1)), 10_000);
~~~

### When to use
- Node excels at I/O-heavy workloads: APIs, real-time apps, BFFs, proxies. Not ideal for heavy computation on the request path.

### Benefits
- Handles thousands of concurrent connections with little memory; same language front and back.

### Common mistakes
- `*Sync` functions in request handlers, huge `JSON.parse` on the main thread, unbounded concurrency to the DB.

### Interview answer
"Node runs JavaScript on V8 with libuv providing the event loop and a thread pool. Network I/O is non-blocking, file system and crypto work goes to the thread pool, and callbacks come back through event-loop phases. Since one thread serves all requests, CPU-heavy work blocks everyone, so I move it to worker threads or a background queue and monitor event-loop lag."

<!-- topic: node-modules -->
### How it works
| | CommonJS (CJS) | ES Modules (ESM) |
|---|---|---|
| Syntax | `require`, `module.exports` | `import`, `export` |
| Loading | synchronous, at runtime | asynchronous, static analysis |
| Enable | default for `.js` without `"type"` | `"type": "module"` or `.mjs` |
| `__dirname` | available | derive from `import.meta.url` |
| Top-level await | no | yes |
ESM can import CJS packages. CJS can load ESM with `await import()` (recent Node versions also support `require(esm)` for synchronous ESM graphs).

### Syntax
~~~javascript
// CommonJS
const path = require("node:path");
module.exports = { sum: (a, b) => a + b };

// ESM (package.json: { "type": "module" })
import path from "node:path";
export const sum = (a, b) => a + b;
~~~

### Examples
**1. ESM equivalents of CJS globals**
~~~javascript
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const require = createRequire(import.meta.url);      // load JSON or CJS-only packages
const pkg = require("./package.json");
const configPath = join(__dirname, "config.yml");
~~~

**2. Loading an ESM-only package from CJS**
~~~javascript
// index.cjs
async function main() {
  const { nanoid } = await import("nanoid");   // ESM-only
  console.log(nanoid());
}
main();
~~~

### When to use
- ESM for new projects (aligned with browsers and TypeScript); CJS when maintaining older services.

### Benefits
- ESM: tree shaking, top-level await, one module system everywhere.

### Common mistakes
- Missing file extensions in ESM relative imports (`./util.js` is required in Node ESM); mixing `require` and `import` in the same file.

### Interview answer
"CommonJS uses synchronous require and module.exports; ES modules use static import/export, enabled with type: module. In ESM I derive __dirname from import.meta.url and use createRequire for JSON or CJS-only packages, and from CommonJS I can load ESM with dynamic import."

<!-- topic: express-architecture -->
### How it works
Express processes a request through a **middleware chain**: each function `(req, res, next)` can read/modify the request, end the response, or call `next()` (or `next(err)` to jump to error middleware).

Layered structure:
~~~text
routes      → URL + HTTP method → middleware (auth, validation) → controller
controllers → translate HTTP ↔ domain: read params/body, call service, send status + JSON
services    → business rules (no req/res), transactions, orchestration
repositories→ data access (Prisma/SQL); return domain objects
~~~
MVC: **Model** (data/domain), **View** (JSON or templates), **Controller** (request flow).

### Syntax
~~~javascript
import express from "express";
const app = express();
app.use(express.json({ limit: "1mb" }));             // global middleware
app.use("/api/v1/bookings", bookingRouter);          // mounted router
app.use((err, req, res, next) => { /* error handler – 4 arguments */ });
app.listen(3000);
~~~

### Examples
**1. Route → controller → service → repository**
~~~typescript
// routes/bookings.ts
router.post("/", requireAuth, validate(CreateBookingSchema), bookingController.create);

// controllers/booking.controller.ts
export const bookingController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const booking = await bookingService.create(req.user!, req.body);
      res.status(201).location(`/api/v1/bookings/${booking.id}`).json(booking);
    } catch (e) { next(e); }
  },
};

// services/booking.service.ts – no Express types here → easy to unit test
export const bookingService = {
  async create(user: AuthUser, input: CreateBooking) {
    if (await bookingRepo.hasOverlap(input.roomId, input.from, input.to)) throw new ConflictError("Room already booked");
    return bookingRepo.create({ ...input, userId: user.id });
  },
};
~~~

**2. Writing middleware**
~~~typescript
export function requestId(req: Request, res: Response, next: NextFunction) {
  const id = req.header("x-request-id") ?? crypto.randomUUID();
  res.setHeader("x-request-id", id);
  (req as Request & { id: string }).id = id;
  next();
}
~~~

**3. Async error helper**
~~~typescript
const asyncHandler = (fn: RequestHandler): RequestHandler => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
router.get("/:id", asyncHandler(async (req, res) => res.json(await bookingService.get(req.params.id))));
~~~
(Express 5 forwards rejected promises automatically.)

### When to use
- Any REST backend; the layering scales from small APIs to large modular monoliths.

### Benefits
- Testable business logic, clear responsibilities, easy to swap the DB or transport layer.

### Common mistakes
- Fat controllers with SQL inside, forgetting `next(err)`, wrong middleware order (auth after the route, `express.json()` after routes).

### Interview answer
"Express runs a middleware chain where each function can modify the request, respond, or call next. I structure APIs as routes with middleware for auth and validation, thin controllers that translate HTTP, services with business rules that know nothing about Express, and repositories for data access – which makes services unit-testable."

<!-- topic: rest-design -->
### How it works
REST models **resources** (nouns) with standard HTTP methods:
| Method | Meaning | Safe | Idempotent | Typical success |
|---|---|---|---|---|
| GET | read | ✅ | ✅ | 200 |
| POST | create / action | ❌ | ❌ | 201 + Location |
| PUT | replace | ❌ | ✅ | 200 / 204 |
| PATCH | partial update | ❌ | ❌ (usually) | 200 |
| DELETE | remove | ❌ | ✅ | 204 |
Status codes: **400** bad request, **401** not authenticated, **403** authenticated but not allowed, **404** not found, **409** conflict, **422** validation failed, **429** rate limited, **500** server error, **503** unavailable. Use **pagination**, **filtering** via query strings, **versioning** (`/v1`) and a consistent error format (RFC 9457 `application/problem+json`).

### Syntax
~~~http
GET    /api/v1/bookings?status=confirmed&page=2&limit=20
GET    /api/v1/bookings/42
POST   /api/v1/bookings              → 201 Created, Location: /api/v1/bookings/43
PATCH  /api/v1/bookings/42           { "guests": 3 }
DELETE /api/v1/bookings/42           → 204 No Content
POST   /api/v1/bookings/42/cancel    (action on a resource)
~~~

### Examples
**1. Consistent error body**
~~~json
{
  "type": "https://api.example.com/errors/booking-conflict",
  "title": "Room already booked",
  "status": 409,
  "detail": "Room 101 is booked from 2026-03-01 to 2026-03-03",
  "instance": "/api/v1/bookings"
}
~~~

**2. Cursor pagination response**
~~~json
{
  "items": [{ "id": "b_91" }, { "id": "b_90" }],
  "nextCursor": "b_90",
  "hasMore": true
}
~~~
Cursor pagination stays correct when new rows are inserted (offset pagination can skip/duplicate rows).

**3. Idempotency for POST**
~~~http
POST /api/v1/payments
Idempotency-Key: 7f1c2a5e-...
~~~
The server stores the key and the response; a retried request with the same key returns the same result instead of charging twice.

### When to use
- Public and internal HTTP APIs consumed by web/mobile clients.

### Benefits
- Predictable, cacheable, tool-friendly (OpenAPI, Postman), easy for other teams to consume.

### Common mistakes
- Verbs in URLs (`/getBookings`), 200 for errors, 401 vs 403 confusion, returning whole DB rows (excess data exposure), no pagination.

### Interview answer
"I design around resources with standard methods: GET reads, POST creates and returns 201 with a Location header, PUT replaces, PATCH partially updates and DELETE returns 204. I use precise status codes – 401 vs 403, 409 for conflicts, 422 for validation – a consistent problem+json error format, cursor pagination for large lists, URL versioning, and idempotency keys for payments."

<!-- topic: validation -->
### How it works
Never trust input. Validate **body, params, query and headers** at the API boundary:
- **Type & shape** (strings, numbers, required fields), **format** (email, UUID, dates), **ranges** (min/max), **business rules** (end after start).
- **Coerce** query strings (`"20"` → `20`).
- **Strip/reject unknown fields** to prevent **mass assignment** (e.g. a client sending `"role": "admin"`).
- Return **400/422** with field-level errors.

### Syntax
~~~typescript
import { z } from "zod";
const ListQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["pending", "confirmed", "cancelled"]).optional(),
});
const UpdateProfile = z.object({ name: z.string().min(1).max(100), bio: z.string().max(500).optional() }).strict();
~~~

### Examples
**1. Reusable validation middleware**
~~~typescript
import type { RequestHandler } from "express";
import type { ZodSchema } from "zod";

export const validate = (schemas: { body?: ZodSchema; query?: ZodSchema; params?: ZodSchema }): RequestHandler =>
  (req, res, next) => {
    const errors: Record<string, unknown> = {};
    for (const key of ["body", "query", "params"] as const) {
      const schema = schemas[key];
      if (!schema) continue;
      const r = schema.safeParse(req[key]);
      if (r.success) (req as any)[key] = r.data;          // replaced with coerced, cleaned data
      else errors[key] = r.error.flatten().fieldErrors;
    }
    if (Object.keys(errors).length) return res.status(422).json({ error: "Validation failed", details: errors });
    next();
  };

router.get("/bookings", validate({ query: ListQuery }), listBookings);
~~~

**2. Mass assignment prevented**
~~~typescript
// Client sends: { "name": "V", "role": "admin" }
UpdateProfile.parse(body);   // ❌ throws: Unrecognized key "role" (.strict())
// Without .strict() Zod strips unknown keys by default → role is silently dropped (also safe)
~~~

**3. Joi equivalent**
~~~javascript
const schema = Joi.object({ email: Joi.string().email().required(), age: Joi.number().integer().min(18) });
const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
~~~

### When to use
- Every endpoint, every message consumer, every config load.

### Benefits
- Security (injection, mass assignment), clear client errors, typed data inside handlers.

### Common mistakes
- Validating only on the frontend; passing `req.body` straight into `db.update`; trusting IDs from the client for ownership.

### Interview answer
"I validate body, query and params at the boundary with a schema – Zod or Joi – coercing query strings and rejecting or stripping unknown fields to prevent mass assignment. A reusable middleware returns 422 with field-level errors and replaces the request data with the parsed, typed version."

<!-- topic: auth-jwt -->
### How it works
**Passwords**: never store plain text. Hash with **bcrypt** (cost 10–12) or **argon2id**, which are slow on purpose and include a per-password **salt**. Compare with the library's constant-time compare.

**JWT** = `header.payload.signature` (base64url). It's **signed, not encrypted** – anyone can read the payload, nobody can change it without the secret/private key.

Typical flow:
1. Login → verify password → issue a **short-lived access token** (5–15 min) and a **long-lived refresh token** (days).
2. Store tokens in **httpOnly, Secure, SameSite** cookies (not localStorage).
3. Access token expires → client calls `/auth/refresh` → server validates the refresh token (stored hashed in DB), **rotates** it (issues a new one, revokes the old).
4. **Reuse detection**: if a revoked refresh token is used again, assume theft and revoke the whole token family.

### Syntax
~~~typescript
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

const hash = await bcrypt.hash(password, 12);
const ok = await bcrypt.compare(password, hash);

const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
const access = await new SignJWT({ sub: user.id, role: user.role })
  .setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("15m").sign(secret);
const { payload } = await jwtVerify(access, secret, { algorithms: ["HS256"] });
~~~

### Examples
**1. Login endpoint**
~~~typescript
router.post("/auth/login", validate({ body: LoginSchema }), async (req, res) => {
  const user = await db.user.findUnique({ where: { email: req.body.email.toLowerCase() } });
  const valid = user && (await bcrypt.compare(req.body.password, user.passwordHash));
  if (!valid) return res.status(401).json({ error: "Invalid email or password" });   // same message for both cases
  const { accessToken, refreshToken } = await issueTokens(user);
  res.cookie("access", accessToken, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 15 * 60_000 });
  res.cookie("refresh", refreshToken, { httpOnly: true, secure: true, sameSite: "strict", path: "/auth/refresh", maxAge: 7 * 864e5 });
  res.json({ id: user.id, role: user.role });
});
~~~

**2. Refresh-token rotation with reuse detection**
~~~typescript
async function rotate(oldToken: string) {
  const record = await db.refreshToken.findUnique({ where: { tokenHash: sha256(oldToken) } });
  if (!record) throw new HttpError(401, "Invalid refresh token");
  if (record.revokedAt) {
    await db.refreshToken.updateMany({ where: { familyId: record.familyId }, data: { revokedAt: new Date() } });
    throw new HttpError(401, "Token reuse detected – please log in again");
  }
  await db.refreshToken.update({ where: { id: record.id }, data: { revokedAt: new Date() } });
  return issueTokens(await db.user.findUniqueOrThrow({ where: { id: record.userId } }), record.familyId);
}
~~~

**3. Auth middleware**
~~~typescript
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const { payload } = await jwtVerify(req.cookies.access ?? "", secret, { algorithms: ["HS256"] });
    req.user = { id: String(payload.sub), role: payload.role as Role };
    next();
  } catch {
    res.status(401).json({ error: "Not authenticated" });
  }
}
~~~

### When to use
- Stateless APIs and multiple services (JWT); server-side sessions are equally valid for single apps (easier revocation).

### Benefits
- Short access tokens limit damage; rotation + reuse detection detect stolen tokens; cookies protect against XSS token theft.

### Common mistakes
- Secrets in the payload, `alg: none` / not restricting algorithms, long-lived access tokens, tokens in localStorage, different error messages that reveal whether an email exists.

### Interview answer
"I hash passwords with bcrypt or argon2. On login I issue a short-lived access JWT and a long-lived refresh token, both in httpOnly Secure SameSite cookies. The refresh token is stored hashed and rotated on each use; if a revoked token is presented again I revoke the whole family, because that indicates theft. JWTs are signed, not encrypted, so the payload contains no secrets."

<!-- topic: authorization-rbac -->
### How it works
- **Authentication** – who are you? **Authorisation** – what may you do?
- **RBAC** (role-based access control): roles → permissions (`admin` can `user:manage`).
- **ABAC / ownership**: decisions based on attributes, e.g. "a customer may read **their own** bookings".
- **BOLA / IDOR** (OWASP API #1): changing `/bookings/41` to `/bookings/42` must not reveal someone else's booking → always filter by owner or check permission.
- **Deny by default**, centralise policies, enforce on the server.

### Syntax
~~~typescript
type Role = "admin" | "staff" | "customer";
type Action = "booking:read:any" | "booking:read:own" | "booking:write:any" | "user:manage";
const POLICY: Record<Role, Action[]> = {
  admin: ["booking:read:any", "booking:write:any", "user:manage"],
  staff: ["booking:read:any", "booking:write:any"],
  customer: ["booking:read:own"],
};
const can = (role: Role, action: Action) => POLICY[role].includes(action);
~~~

### Examples
**1. Permission middleware**
~~~typescript
export const authorize = (action: Action): RequestHandler => (req, res, next) =>
  req.user && can(req.user.role, action) ? next() : res.status(403).json({ error: "Forbidden" });

router.delete("/users/:id", requireAuth, authorize("user:manage"), deleteUser);
~~~

**2. Ownership check in the query (prevents IDOR)**
~~~typescript
async function getBooking(user: AuthUser, id: string) {
  const where = can(user.role, "booking:read:any") ? { id } : { id, userId: user.id };
  const booking = await db.booking.findFirst({ where });
  if (!booking) throw new NotFoundError("Booking");   // 404, not 403 – don't reveal existence
  return booking;
}
~~~

**3. Test for IDOR**
~~~typescript
it("customer cannot read another customer's booking", async () => {
  const res = await request(app).get(`/api/v1/bookings/${otherUsersBooking.id}`).set("Cookie", customerCookie);
  expect(res.status).toBe(404);
});
~~~

### When to use
- Every multi-user system: hospitals (Brio Health), schools (SchoolOS), HR tools (Centrally).

### Benefits
- Prevents the most common API vulnerability; auditable, central rules.

### Common mistakes
- Checking only in the UI; checking the role but not ownership; scattered `if (user.role === "admin")` everywhere.

### Interview answer
"Authentication identifies the user, authorisation decides what they can do. I define a central role-permission policy, enforce it with middleware, and add ownership filters directly in queries so a customer can only load their own records – that prevents IDOR, the top OWASP API risk. I cover it with tests that try to access another user's data."

<!-- topic: api-security -->
### How it works
**OWASP API Security Top 10 (2023)** highlights: broken object level authorisation (BOLA), broken authentication, broken object property level authorisation (excessive data exposure / mass assignment), unrestricted resource consumption, broken function level authorisation, unrestricted access to sensitive business flows, SSRF, security misconfiguration, improper inventory management, unsafe consumption of third-party APIs.

Defensive building blocks in Express:
- **Helmet** – sets security headers (CSP, HSTS, X-Content-Type-Options, frame options).
- **CORS** – allow only known origins; `credentials: true` only with explicit origins.
- **Rate limiting** – per IP/user, stricter on login and expensive endpoints.
- **Body size limits**, timeouts, pagination limits.
- **Output filtering** – return DTOs, never raw DB rows.

### Syntax
~~~typescript
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";

app.use(helmet());
app.use(cors({ origin: ["https://app.example.com"], credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use("/api/auth/login", rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: true }));
~~~

### Examples
**1. Excessive data exposure → DTO**
~~~typescript
const toUserDTO = (u: User) => ({ id: u.id, name: u.name, avatarUrl: u.avatarUrl });  // no email, hash, flags
res.json(users.map(toUserDTO));
~~~

**2. SSRF protection for "fetch this URL" features**
~~~typescript
import { lookup } from "node:dns/promises";
import ipaddr from "ipaddr.js";

async function assertPublicUrl(raw: string) {
  const url = new URL(raw);
  if (!["https:"].includes(url.protocol)) throw new Error("Only https allowed");
  const { address } = await lookup(url.hostname);
  if (ipaddr.parse(address).range() !== "unicast") throw new Error("Private addresses not allowed"); // blocks 127.0.0.1, 10.x, 169.254.x (cloud metadata)
}
~~~

**3. Resource limits**
~~~typescript
const ListQuery = z.object({ limit: z.coerce.number().int().min(1).max(100).default(20) }); // no ?limit=1000000
~~~

### When to use
- Before every release: run through the Top 10 checklist; in code review of new endpoints.

### Benefits
- Prevents data breaches (GDPR/DSGVO fines in Germany can be severe) and abuse.

### Common mistakes
- `cors({ origin: "*", credentials: true })`, unlimited page sizes, verbose error stack traces in production, outdated dependencies.

### Interview answer
"I go through the OWASP API Top 10: object-level authorisation on every query, strong authentication with rate-limited login, DTOs to avoid excessive data exposure, strict validation against mass assignment, limits on body size and page size, SSRF checks for user-supplied URLs, plus Helmet headers and a strict CORS allow-list. CORS is a browser control, not authentication."

<!-- topic: file-uploads -->
### How it works
Two approaches:
1. **Through the API** – `multipart/form-data` parsed with `multer`/`busboy`, then stored (disk/S3). Simple, but your server handles all bytes.
2. **Pre-signed URLs (recommended)** – the API authorises and returns a short-lived signed URL; the browser uploads **directly to S3**; the API records metadata. Scales well, saves bandwidth.
Security: limit size, check the **real** file type (magic bytes), randomise storage keys, keep buckets **private**, scan for malware when needed, serve via signed GET URLs or a CDN.

### Syntax
~~~typescript
import multer from "multer";
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
router.post("/avatar", requireAuth, upload.single("file"), saveAvatar);
~~~

### Examples
**1. Pre-signed S3 upload URL (AWS SDK v3)**
~~~typescript
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({ region: "eu-central-1" });         // Frankfurt – data stays in the EU
router.post("/uploads", requireAuth, validate({ body: z.object({ contentType: z.enum(["image/png", "image/jpeg", "application/pdf"]), size: z.number().max(10_000_000) }) }),
  async (req, res) => {
    const key = `users/${req.user!.id}/${crypto.randomUUID()}`;
    const url = await getSignedUrl(s3, new PutObjectCommand({ Bucket: process.env.BUCKET, Key: key, ContentType: req.body.contentType }), { expiresIn: 300 });
    await db.file.create({ data: { key, userId: req.user!.id, status: "pending" } });
    res.json({ url, key });
  });
~~~

**2. Browser side**
~~~typescript
const { url, key } = await api("/uploads", { body: { contentType: file.type, size: file.size } });
await fetch(url, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
await api(`/uploads/${encodeURIComponent(key)}/complete`, { method: "POST" });
~~~

**3. Verify the real file type**
~~~typescript
import { fileTypeFromBuffer } from "file-type";
const type = await fileTypeFromBuffer(req.file!.buffer);
if (!type || !["image/png", "image/jpeg"].includes(type.mime)) return res.status(415).json({ error: "Unsupported file type" });
~~~

### When to use
- Pre-signed URLs for anything beyond tiny files; multer for small internal uploads.

### Benefits
- Scalability, lower server costs, security through least privilege.

### Common mistakes
- Trusting the file extension/`Content-Type` header, public buckets, using the original filename as the storage key, no size limit.

### Interview answer
"For uploads I prefer pre-signed URLs: the API checks permissions and limits, returns a short-lived signed PUT URL, and the browser uploads directly to private object storage. I randomise keys, verify the real file type by magic bytes and serve files through signed URLs or a CDN."

<!-- topic: websockets -->
### How it works
**WebSocket** upgrades an HTTP connection to a persistent, full-duplex channel (`ws://`, `wss://`). Server and client can push messages anytime.
- **Socket.IO** adds rooms, automatic reconnection, acknowledgements and fallbacks.
- **Authentication** happens at connection time (cookie or token), not per message.
- **Scaling**: each server holds its own connections → to broadcast across servers use a **pub/sub adapter** (Redis). Load balancers need WebSocket support (and sometimes sticky sessions for Socket.IO's long-polling fallback).
- Alternatives: **Server-Sent Events** (one-way server→client over HTTP), long polling.

### Syntax
~~~typescript
import { Server } from "socket.io";
const io = new Server(httpServer, { cors: { origin: "https://app.example.com", credentials: true } });
io.on("connection", (socket) => {
  socket.join(`match:${socket.handshake.query.matchId}`);
  socket.on("score:update", (data) => io.to(`match:${data.matchId}`).emit("score", data));
});
~~~

### Examples
**1. Authenticated connections + rooms (live scores, like your Pickleball app)**
~~~typescript
io.use(async (socket, next) => {
  try {
    const token = parseCookie(socket.handshake.headers.cookie ?? "").access;
    socket.data.user = await verifyAccessToken(token);
    next();
  } catch { next(new Error("unauthorized")); }
});

io.on("connection", (socket) => {
  socket.on("match:join", (matchId: string) => socket.join(`match:${matchId}`));
  socket.on("point", async ({ matchId, team }) => {
    if (!(await canReferee(socket.data.user, matchId))) return;       // authorise every action
    const score = await matchService.addPoint(matchId, team);
    io.to(`match:${matchId}`).emit("score", score);
  });
});
~~~

**2. Scaling with the Redis adapter**
~~~typescript
import { createAdapter } from "@socket.io/redis-adapter";
import { createClient } from "redis";
const pub = createClient({ url: process.env.REDIS_URL });
const sub = pub.duplicate();
await Promise.all([pub.connect(), sub.connect()]);
io.adapter(createAdapter(pub, sub));   // emits reach clients on every server instance
~~~

**3. Server-Sent Events alternative**
~~~typescript
app.get("/events", (req, res) => {
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  const send = (data: unknown) => res.write(`data: ${JSON.stringify(data)}\n\n`);
  const unsubscribe = notifications.subscribe(req.user!.id, send);
  req.on("close", unsubscribe);
});
~~~

### When to use
- Chat, live scores, collaborative editing, live dashboards, notifications.

### Benefits
- Low latency, no polling overhead.

### Common mistakes
- No auth on connect, trusting client-sent user ids, forgetting horizontal scaling, no heartbeat/reconnect handling.

### Interview answer
"WebSockets keep a persistent two-way connection. I authenticate during the handshake, authorise each action, and group clients in rooms. Because connections live on individual servers, I scale with a Redis pub/sub adapter. For simple one-way updates I use Server-Sent Events instead."

<!-- topic: graphql -->
### How it works
GraphQL exposes **one endpoint** with a typed **schema**. Clients ask for exactly the fields they need.
- **Query** (read), **Mutation** (write), **Subscription** (real-time).
- **Resolvers** are functions that return data for each field.
- **N+1 problem**: resolving `author` for 100 posts triggers 100 queries → batch with **DataLoader**.
- Protect against abuse with **depth/complexity limits** and persisted queries; caching is harder than REST (single POST endpoint).

### Syntax
~~~graphql
type Booking { id: ID!  room: Room!  guest: User!  from: String!  to: String! }
type Room { id: ID!  number: String! }
type Query { bookings(status: String, first: Int = 20): [Booking!]! }
type Mutation { createBooking(roomId: ID!, from: String!, to: String!): Booking! }
~~~

### Examples
**1. Resolvers with DataLoader**
~~~typescript
import DataLoader from "dataloader";

const createLoaders = () => ({
  room: new DataLoader(async (ids: readonly string[]) => {
    const rooms = await db.room.findMany({ where: { id: { in: [...ids] } } });   // ONE query
    const byId = new Map(rooms.map((r) => [r.id, r]));
    return ids.map((id) => byId.get(id) ?? null);                               // same order as ids
  }),
});

const resolvers = {
  Query: {
    bookings: (_: unknown, args: { status?: string; first: number }, ctx: Ctx) =>
      db.booking.findMany({ where: { status: args.status, userId: ctx.user.id }, take: Math.min(args.first, 100) }),
  },
  Booking: { room: (b: Booking, _: unknown, ctx: Ctx) => ctx.loaders.room.load(b.roomId) },
};
// Create loaders per request so caches don't leak between users.
~~~

**2. Client query – exact fields only**
~~~graphql
query MyBookings {
  bookings(status: "confirmed") { id from room { number } }
}
~~~

### When to use
- Many different clients (web, mobile) with different data needs; aggregating multiple backends (BFF).

### Benefits
- No over/under-fetching, strongly typed contract, great tooling (codegen).

### Common mistakes
- N+1 queries, no query cost limits, authorisation only at the top-level query instead of per field/object.

### Interview answer
"GraphQL gives clients a typed schema and lets them request exactly the fields they need. Resolvers fetch each field, so I batch with a per-request DataLoader to avoid N+1 queries, enforce authorisation inside resolvers and limit query depth and complexity. I choose it when many clients need different shapes of the same data."

<!-- topic: errors-logging-docs -->
### How it works
- **Central error middleware** converts errors into consistent HTTP responses. Distinguish **operational errors** (expected: validation, not found, conflicts → 4xx) from **programmer errors** (bugs → 500, log with stack, alert).
- **Structured logging** (JSON) with **pino** or winston: level, message, request id, user id, duration – never passwords/tokens. Send to CloudWatch/ELK/Grafana Loki.
- **Correlation/request IDs** connect log lines of one request across services.
- **API docs**: OpenAPI 3 spec (hand-written or generated from Zod with `zod-to-openapi`), Swagger UI for exploration.

### Syntax
~~~typescript
export class HttpError extends Error {
  constructor(public status: number, message: string, public details?: unknown) { super(message); }
}
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message, details: err.details });
  req.log.error({ err }, "unhandled error");
  res.status(500).json({ error: "Internal server error", requestId: req.id });   // no stack trace to clients
});
~~~

### Examples
**1. pino-http with request ids**
~~~typescript
import pino from "pino";
import pinoHttp from "pino-http";

const logger = pino({ level: process.env.LOG_LEVEL ?? "info", redact: ["req.headers.authorization", "req.headers.cookie", "*.password"] });
app.use(pinoHttp({ logger, genReqId: (req) => req.headers["x-request-id"] ?? crypto.randomUUID() }));
// Output: {"level":30,"reqId":"5c1…","req":{"method":"POST","url":"/bookings"},"res":{"statusCode":201},"responseTime":42}
~~~

**2. OpenAPI snippet**
~~~yaml
paths:
  /api/v1/bookings:
    post:
      summary: Create a booking
      requestBody:
        content:
          application/json:
            schema: { $ref: "#/components/schemas/CreateBooking" }
      responses:
        "201": { description: Created }
        "409": { description: Room already booked }
        "422": { description: Validation failed }
~~~

**3. Serving Swagger UI**
~~~typescript
import swaggerUi from "swagger-ui-express";
import spec from "./openapi.json" with { type: "json" };
app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));
~~~

### When to use
- From day one of any service – adding logging after an incident is too late.

### Benefits
- Faster incident response, safer error messages, easier onboarding for API consumers.

### Common mistakes
- `console.log` strings without context, logging secrets, leaking stack traces, documentation that drifts from code.

### Interview answer
"All errors go to one error middleware: known HttpErrors become 4xx responses, unknown ones are logged with their stack and returned as a generic 500 with a request id. I log structured JSON with pino, redact secrets and attach a correlation id to every log line. The API is documented in OpenAPI, ideally generated from the same Zod schemas used for validation."

<!-- topic: background-jobs -->
### How it works
Slow or unreliable work (emails, PDFs, image processing, webhooks, imports) should not block HTTP responses:
1. API validates, saves, **enqueues** a job, returns quickly (201/202).
2. **Workers** process jobs from the queue (BullMQ on Redis, RabbitMQ, SQS).
3. Failures **retry with exponential backoff**; jobs that keep failing go to a **dead-letter queue** (DLQ) for inspection.
4. Delivery is **at-least-once** → jobs must be **idempotent** (running twice has the same effect as once).
5. **Scheduled/cron** jobs run periodically (reminders, cleanups).

### Syntax
~~~typescript
import { Queue, Worker } from "bullmq";
const connection = { url: process.env.REDIS_URL };
export const emailQueue = new Queue("email", { connection });

await emailQueue.add("booking-confirmation", { bookingId }, {
  jobId: `confirm-${bookingId}`,             // dedupe: same booking → same job
  attempts: 5, backoff: { type: "exponential", delay: 2000 }, removeOnComplete: 1000,
});
~~~

### Examples
**1. Worker with idempotency**
~~~typescript
new Worker("email", async (job) => {
  const booking = await db.booking.findUniqueOrThrow({ where: { id: job.data.bookingId }, include: { user: true } });
  if (booking.confirmationSentAt) return "already sent";      // idempotent
  await mailer.send({ to: booking.user.email, template: "booking-confirmed", data: booking });
  await db.booking.update({ where: { id: booking.id }, data: { confirmationSentAt: new Date() } });
}, { connection, concurrency: 5 });
~~~

**2. Scheduled reminder job**
~~~typescript
await reminderQueue.add("daily-reminders", {}, { repeat: { pattern: "0 8 * * *", tz: "Europe/Berlin" } });
~~~

**3. 202 Accepted for long tasks**
~~~typescript
router.post("/reports", requireAuth, async (req, res) => {
  const job = await reportQueue.add("monthly", { userId: req.user!.id });
  res.status(202).json({ jobId: job.id, statusUrl: `/reports/jobs/${job.id}` });
});
~~~

### When to use
- Anything slower than ~100 ms that the user doesn't need to wait for, external API calls, bulk processing.

### Benefits
- Fast responses, resilience to third-party outages, controlled concurrency.

### Common mistakes
- Non-idempotent jobs (double emails/charges), no DLQ monitoring, putting large payloads in the queue instead of ids.

### Interview answer
"I move slow work into a queue like BullMQ: the API enqueues a job with the entity id and returns, workers process it with retries and exponential backoff, and persistent failures land in a dead-letter queue. Because delivery is at-least-once, every job is idempotent – for example checking a confirmationSentAt flag before sending an email."

<!-- topic: backend-testing-perf -->
### How it works
- **Unit tests** – services with fake repositories/mocks (fast, many).
- **Integration tests** – real HTTP layer (**Supertest**) + real database (Docker / Testcontainers), cover auth, validation, RBAC, error paths.
- **Contract/E2E** – a few critical flows.
- **Performance**: measure **latency percentiles** (p50/p95/p99), throughput, error rate under load with **k6** or **autocannon**. Typical fixes: indexes, avoiding N+1, pagination, caching, connection pooling, compression, moving work to queues.

### Syntax
~~~typescript
import request from "supertest";
import { app } from "../src/app";

it("POST /bookings returns 201", async () => {
  const res = await request(app).post("/api/v1/bookings").set("Cookie", authCookie)
    .send({ roomId, from: "2026-03-01", to: "2026-03-03", guests: 2 });
  expect(res.status).toBe(201);
  expect(res.body).toMatchObject({ roomId, status: "confirmed" });
});
~~~

### Examples
**1. Integration test matrix for one endpoint**
~~~typescript
describe("GET /api/v1/bookings/:id", () => {
  it("401 without auth", async () => expect((await request(app).get(`/api/v1/bookings/${b.id}`)).status).toBe(401));
  it("404 for another customer's booking", async () =>
    expect((await request(app).get(`/api/v1/bookings/${b.id}`).set("Cookie", otherCustomer)).status).toBe(404));
  it("200 for the owner", async () =>
    expect((await request(app).get(`/api/v1/bookings/${b.id}`).set("Cookie", owner)).status).toBe(200));
  it("422 for invalid id", async () =>
    expect((await request(app).get("/api/v1/bookings/not-an-id").set("Cookie", owner)).status).toBe(422));
});
~~~

**2. k6 load test**
~~~javascript
import http from "k6/http";
import { check } from "k6";
export const options = { vus: 50, duration: "60s", thresholds: { http_req_duration: ["p(95)<300"] } };
export default function () {
  const res = http.get("http://localhost:3000/api/v1/rooms?available=2026-03-01");
  check(res, { "status 200": (r) => r.status === 200 });
}
~~~

**3. Finding an N+1 query**
~~~typescript
// ❌ 1 query for bookings + 1 per booking for the room
for (const b of bookings) b.room = await db.room.findUnique({ where: { id: b.roomId } });
// ✅ one query with a join/include
const bookingsWithRooms = await db.booking.findMany({ include: { room: true } });
~~~

### When to use
- Unit + integration tests for every feature; load tests before launches and after big changes.

### Benefits
- Confidence to refactor, fewer production incidents, measurable performance claims for your CV.

### Common mistakes
- Only happy-path tests, tests sharing data (flaky), mocking the database in "integration" tests, looking at average latency only.

### Interview answer
"I unit-test services with fake repositories and write integration tests with Supertest against a real test database, covering auth, validation, permission and error paths – not just the happy path. For performance I load-test with k6, watch p95 and p99 latency, and fix the usual suspects: missing indexes, N+1 queries, missing pagination and work that belongs in a queue."

<!-- topic: proj-booking-api -->
### How it works
Build a production-style **Booking API** (rooms/resources, bookings, users) – your Month 3 portfolio piece. Milestones:
1. Layered structure (routes / controllers / services / repositories).
2. Auth: bcrypt + access JWT + refresh rotation with reuse detection.
3. RBAC (admin / staff / customer) + ownership checks.
4. Bookings with **conflict prevention under concurrency**.
5. Validation, Helmet, CORS allow-list, rate limiting.
6. Email confirmation queue (BullMQ) with retries and idempotency.
7. OpenAPI docs + Swagger UI.
8. Integration tests + a load test (record p95).

### Syntax
~~~text
booking-api/
├─ src/app.ts, server.ts
├─ src/modules/auth/   routes, controller, service, tokens.ts
├─ src/modules/bookings/ routes, controller, service, repository, schemas.ts
├─ src/middleware/     requireAuth, authorize, validate, errorHandler, requestId
├─ src/jobs/           email.queue.ts, email.worker.ts
├─ prisma/schema.prisma + migrations
├─ tests/              *.int.test.ts (Supertest + test DB)
├─ openapi.yaml, docker-compose.yml (api, postgres, redis), README.md
~~~

### Examples
**1. Database-level double-booking protection (PostgreSQL)**
~~~sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE bookings ADD COLUMN period tstzrange
  GENERATED ALWAYS AS (tstzrange(check_in, check_out, '[)')) STORED;
ALTER TABLE bookings ADD CONSTRAINT no_overlap
  EXCLUDE USING gist (room_id WITH =, period WITH &&) WHERE (status <> 'cancelled');
~~~
Two simultaneous requests can never both succeed – the second gets a constraint violation, which you map to **409 Conflict**.

**2. Mapping the DB error to 409**
~~~typescript
try {
  return await db.booking.create({ data });
} catch (e) {
  if (e instanceof Prisma.PrismaClientKnownRequestError || /no_overlap/.test(String(e))) throw new HttpError(409, "Room already booked for these dates");
  throw e;
}
~~~

**3. Concurrency test**
~~~typescript
it("only one of two parallel bookings succeeds", async () => {
  const body = { roomId, from: "2026-04-01", to: "2026-04-03", guests: 1 };
  const [a, b] = await Promise.all([
    request(app).post("/api/v1/bookings").set("Cookie", c1).send(body),
    request(app).post("/api/v1/bookings").set("Cookie", c2).send(body),
  ]);
  expect([a.status, b.status].sort()).toEqual([201, 409]);
});
~~~

### When to use
- Portfolio, take-home tasks, interview deep-dives ("walk me through your API").

### Benefits
- Covers exactly what German backend interviews test: auth, RBAC, data integrity, testing, Docker.

### Common mistakes
- "Check then insert" in application code (race condition), no tests for permissions, secrets committed to Git.

### Interview answer
"My booking API uses a layered Express architecture with JWT access tokens and rotating refresh tokens, RBAC plus ownership checks, and Zod validation. Double bookings are prevented by a PostgreSQL exclusion constraint on room and time range, mapped to 409 – I proved it with a test that fires two parallel requests. Confirmation emails go through an idempotent BullMQ job, and everything is documented in OpenAPI and runs with Docker Compose."
