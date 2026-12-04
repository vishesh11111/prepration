<!-- topic: node-runtime -->
### How it works
Node.js = **V8** (चलता है JavaScript) + लिबुव (event loop, async I/O, thread pool) + कोर modules (`fs`, `http`, `crypto`…)।
- नेटवर्क I/O को OS द्वारा अतुल्यकालिक रूप से नियंत्रित किया जाता है (epoll/kqueue/IOCP); मुख्य thread कभी प्रतीक्षा नहीं करता।
- फ़ाइल सिस्टम, DNS लुकअप, `crypto.pbkdf2`, `zlib` लिबव thread pool (डिफ़ॉल्ट 4 threads, `UV_THREADPOOL_SIZE`) का उपयोग करें।
- **Event loop चरण**: timers → pending callbacks → poll (I/O) → check (`setImmediate`) → close callbacks. Between each callback: `process.nextTick` queue, then promise microtasks.
- **CPU-भारी काम हर किसी को रोकता है** (one thread serves all requests) → use `worker_threads`, a job queue, or another service.

### Syntax
~~~javascript
import { readFile } from "node:fs/promises";
import { Worker } from "node:worker_threads";

const text = await readFile("data.json", "utf8");       // non-blocking (thread pool)
// readFileSync("data.json")                            // blocks the event loop – avoid in servers
~~~

### Examples
**1. ब्लॉकिंग बनाम नॉन-ब्लॉकिंग server**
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

**2. एक श्रमिक को CPU काम सौंपना thread**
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

**3. इवेंट-लूप लैग को मापना**
~~~javascript
import { monitorEventLoopDelay } from "node:perf_hooks";
const h = monitorEventLoopDelay({ resolution: 20 });
h.enable();
setInterval(() => console.log("p99 loop delay ms:", (h.percentile(99) / 1e6).toFixed(1)), 10_000);
~~~

### When to use
- Node I/O-heavy कार्यभार में उत्कृष्ट है: APIs, रीयल-टाइम ऐप्स, BFFs, प्रॉक्सी। request पथ पर भारी गणना के लिए आदर्श नहीं है।

### Benefits
- थोड़े से memory के साथ हजारों समवर्ती कनेक्शनों को संभालता है; आगे-पीछे एक ही भाषा.

### Common mistakes
- `*Sync` functions में request handlers, मुख्य thread पर विशाल `JSON.parse`, DB के लिए असीमित समवर्ती।

### Interview answer
"Node V8 पर event loop और thread pool प्रदान करने वाले libuv के साथ JavaScript चलता है। नेटवर्क I/O नॉन-ब्लॉकिंग है, फ़ाइल सिस्टम और क्रिप्टो कार्य thread pool पर जाता है, और callbacks इवेंट-लूप चरणों के माध्यम से वापस आता है। चूंकि एक thread सभी requests को सेवा प्रदान करता है, CPU-भारी काम सभी को ब्लॉक कर देता है, इसलिए I इसे वर्कर threads या बैकग्राउंड queue पर ले जाएं और इवेंट-लूप लैग की निगरानी करें।"

<!-- topic: node-modules -->
### How it works
| | CommonJS (CJS) | ES Modules (ESM) |
|---|---|---|
| Syntax | `require`, `module.exports` | `import`, `export` |
| लोड हो रहा है | synchronous, runtime पर | asynchronous, स्थैतिक विश्लेषण |
| सक्षम | `"type"` के बिना `.js` के लिए डिफ़ॉल्ट | `"type": "module"` or `.mjs` |
| `__dirname` | उपलब्ध | `import.meta.url` से व्युत्पन्न |
| शीर्ष स्तर await | नहीं | हाँ |
ESM import CJS packages कर सकते हैं। CJS ESM को `await import()` के साथ लोड कर सकता है (हाल के Node संस्करण synchronous ESM graphs के लिए `require(esm)` का भी समर्थन करते हैं।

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
**1. ESM CJS ग्लोबल्स के समकक्ष**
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

**2. ESM-केवल package को CJS से लोड किया जा रहा है**
~~~javascript
// index.cjs
async function main() {
  const { nanoid } = await import("nanoid");   // ESM-only
  console.log(nanoid());
}
main();
~~~

### When to use
- ESM नई परियोजनाओं के लिए (browsers और TypeScript के साथ संरेखित); CJS पुरानी सेवाओं को बनाए रखते समय।

### Benefits
- ESM: tree हिलता हुआ, शीर्ष स्तर का await, हर जगह एक module सिस्टम।

### Common mistakes
- ESM सापेक्ष imports में गुम फ़ाइल एक्सटेंशन (Node ESM में `./util.js` आवश्यक है); `require` और `import` को एक ही फ़ाइल में मिलाना।

### Interview answer
"CommonJS synchronous require और module का उपयोग करता है। exports; ES modules स्थिर import/export का उपयोग करता है, जो type के साथ सक्षम है: module। ESM में मैं import.मेटा से __dirname प्राप्त करता हूं। url और JSON के लिए createRequire का उपयोग करता हूं या CJS-केवल packages, और CommonJS से मैं गतिशील import के साथ ESM लोड कर सकता हूं।"

<!-- topic: express-architecture -->
### How it works
Express processes एक request एक middleware श्रृंखला के माध्यम से: प्रत्येक function `(req, res, next)` request को पढ़/संशोधित कर सकता है, response को समाप्त कर सकता है, या `next()` को कॉल कर सकता है (या `next(err)` त्रुटि पर जाने के लिए middleware)।

स्तरित संरचना:
~~~text
routes      → URL + HTTP method → middleware (auth, validation) → controller
controllers → translate HTTP ↔ domain: read params/body, call service, send status + JSON
services    → business rules (no req/res), transactions, orchestration
repositories→ data access (Prisma/SQL); return domain objects
~~~
MVC: Model (डेटा/डोमेन), View (JSON या टेम्प्लेट), Controller (request प्रवाह)।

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
**1. Route → नियंत्रक → सेवा → repository**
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

**3. Async त्रुटि सहायक**
~~~typescript
const asyncHandler = (fn: RequestHandler): RequestHandler => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
router.get("/:id", asyncHandler(async (req, res) => res.json(await bookingService.get(req.params.id))));
~~~
(Express 5 फॉरवर्ड स्वचालित रूप से खारिज कर दिए गए promises।)

### When to use
- कोई भी REST backend; छोटे APIs से लेकर बड़े मॉड्यूलर मोनोलिथ तक के लेयरिंग स्केल।

### Benefits
- परीक्षण योग्य व्यावसायिक तर्क, स्पष्ट जिम्मेदारियाँ, DB या ट्रांसपोर्ट परत को स्वैप करना आसान।

### Common mistakes
- SQL के अंदर मोटे नियंत्रक, `next(err)` को भूल जाना, गलत middleware क्रम (route के बाद प्रमाणन, routes के बाद `express.json()`।

### Interview answer
"Express एक middleware श्रृंखला चलाता है जहां प्रत्येक function request को संशोधित कर सकता है, प्रतिक्रिया दे सकता है, या अगला कॉल कर सकता है। मैं APIs को routes के साथ middleware के लिए और validation, पतले नियंत्रक जो अनुवाद करते हैं HTTP, व्यावसायिक नियमों वाली सेवाएं जो Express के बारे में कुछ नहीं जानते हैं, और डेटा एक्सेस के लिए रिपॉजिटरी - जो सेवाओं को इकाई-परीक्षण योग्य बनाता है।"

<!-- topic: rest-design -->
### How it works
REST मानक HTTP methods के साथ संसाधनों (संज्ञाओं) को मॉडल करता है:
| Method | अर्थ | सुरक्षित | नपुंसक | विशिष्ट सफलता |
|---|---|---|---|---|
| GET | पढ़ना | ✅ | ✅ | 200 |
| POST | बनाएं/कार्रवाई करें | ❌ | ❌ | 201 + स्थान |
| PUT | प्रतिस्थापित करें | ❌ | ✅ | 200 / 204 |
| PATCH | आंशिक अद्यतन | ❌ | ❌ (आमतौर पर) | 200 |
| DELETE | निकालना | ❌ | ✅ | 204 |
Status codes: 400 ख़राब request, 401 प्रमाणित नहीं, 403 प्रमाणित लेकिन अनुमति नहीं, 404 नहीं मिले, 409 संघर्ष, 422 validation विफल, 429 rate limited, 500 server त्रुटि, 503 अनुपलब्ध। पेजिनेशन, query strings के माध्यम से फ़िल्टरिंग, वर्जनिंग (`/v1`) और एक सुसंगत त्रुटि प्रारूप (RFC 9457 `application/problem+json`) का उपयोग करें।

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
**1. लगातार त्रुटि निकाय**
~~~json
{
  "type": "https://api.example.com/errors/booking-conflict",
  "title": "Room already booked",
  "status": 409,
  "detail": "Room 101 is booked from 2026-03-01 to 2026-03-03",
  "instance": "/api/v1/bookings"
}
~~~

**2. कर्सर पेजिनेशन response**
~~~json
{
  "items": [{ "id": "b_91" }, { "id": "b_90" }],
  "nextCursor": "b_90",
  "hasMore": true
}
~~~
जब नया rows डाला जाता है तो कर्सर पेजिनेशन सही रहता है (ऑफसेट पेजिनेशन rows को छोड़/डुप्लिकेट कर सकता है)।

**3. POST के लिए निष्क्रियता**
~~~http
POST /api/v1/payments
Idempotency-Key: 7f1c2a5e-...
~~~
server stores key और response; दो बार चार्ज करने के बजाय उसी key returns परिणाम के साथ request का पुनः प्रयास किया गया।

### When to use
- सार्वजनिक और आंतरिक HTTP APIs वेब/मोबाइल द्वारा उपभोग किया जाता है clients।

### Benefits
- पूर्वानुमान योग्य, कैश करने योग्य, उपकरण-अनुकूल (OpenAPI, Postman), अन्य टीमों के लिए उपयोग में आसान।

### Common mistakes
- URLs (`/getBookings` में क्रियाएं), त्रुटियों के लिए 200, 401 बनाम 403 भ्रम, returning संपूर्ण DB rows (अतिरिक्त डेटा एक्सपोज़र), कोई पृष्ठांकन नहीं।

### Interview answer
"मैं मानक methods के साथ संसाधनों को डिज़ाइन करता हूं: GET पढ़ता है, POST बनाता है और returns 201 के साथ Location header, PUT प्रतिस्थापित करता है, PATCH आंशिक रूप से अद्यतन करता है और DELETE returns 204। मैं सटीक status codes का उपयोग करता हूं - 401 बनाम 403, 409 संघर्ष के लिए, 422 के लिए validation - एक सुसंगत समस्या+json त्रुटि प्रारूप, बड़ी सूचियों के लिए कर्सर पृष्ठांकन, URL संस्करण, और भुगतान के लिए निष्क्रियता keys।"

<!-- topic: validation -->
### How it works
input पर कभी भरोसा न करें। API सीमा पर बॉडी, पैरामीटर्स, query और headers को मान्य करें:
- **Type और आकार** (strings, numbers, required fields), **format** (email, UUID, dates), **ranges** (min/max), **business rules** (end after start).
- जबरदस्ती query strings (`"20"` → `20`)।
- **अज्ञात फ़ील्ड को हटाएं/अस्वीकार करें** to prevent **mass assignment** (e.g. a client sending `"role": "admin"`).
- Return **400/422** फ़ील्ड-स्तरीय त्रुटियों के साथ।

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
**1. पुन: प्रयोज्य validation middleware**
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

**2. बड़े पैमाने पर असाइनमेंट रोका गया**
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
- प्रत्येक endpoint, प्रत्येक संदेश उपभोक्ता, प्रत्येक कॉन्फ़िगरेशन लोड।

### Benefits
- सुरक्षा (इंजेक्शन, बड़े पैमाने पर असाइनमेंट), स्पष्ट client त्रुटियां, handlers के अंदर टाइप किया गया डेटा।

### Common mistakes
- केवल frontend पर मान्य किया जा रहा है; `req.body` से सीधे `db.update` में गुजरना; स्वामित्व के लिए IDs से client पर भरोसा करना।

### Interview answer
"मैं सीमा पर बॉडी, query और पैराम्स को schema - ज़ॉड या Joi के साथ मान्य करता हूं - query strings को मजबूर करना और बड़े पैमाने पर असाइनमेंट को रोकने के लिए अज्ञात फ़ील्ड को अस्वीकार करना या अलग करना। एक पुन: प्रयोज्य middleware returns 422 फ़ील्ड-स्तरीय त्रुटियों के साथ और request डेटा को पार्स किए गए, टाइप किए गए संस्करण के साथ बदल देता है।"

<!-- topic: auth-jwt -->
### How it works
पासवर्ड: कभी भी store सादा पाठ नहीं। Hash बीक्रिप्ट (लागत 10-12) या आर्गन2आईडी के साथ, जो जानबूझकर धीमे हैं और इसमें प्रति-पासवर्ड नमक शामिल है। library के स्थिर-समय की तुलना से तुलना करें।

**JWT** = `header.payload.signature` (बेस64यूआरएल)। यह हस्ताक्षरित है, एन्क्रिप्टेड नहीं - कोई भी payload पढ़ सकता है, कोई भी इसे गुप्त/निजी key के बिना बदल नहीं सकता है।

विशिष्ट प्रवाह:
1. लॉगिन → पासवर्ड सत्यापित करें → एक अल्पकालिक access token (5-15 मिनट) और एक दीर्घकालिक refresh token (दिन) जारी करें।
2. Store tokens में **httpOnly, Secure, SameSite** cookies (लोकलस्टोरेज नहीं)।
3. Access token समाप्त होता है → client कॉल करता है `/auth/refresh` → server refresh token को मान्य करता है (DB में संग्रहीत hashed, इसे घुमाता है (नया जारी करता है, पुराने को रद्द करता है)।
4. पुन: उपयोग का पता लगाना: यदि निरस्त किए गए refresh token का दोबारा उपयोग किया जाता है, तो चोरी मान लें और पूरे token परिवार को निरस्त कर दें।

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

**2. पुन: उपयोग का पता लगाने के साथ ताज़ा-टोकन रोटेशन**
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
- स्टेटलेस APIs और एकाधिक सेवाएँ (JWT); सर्वर-साइड sessions एकल ऐप्स (आसान निरस्तीकरण) के लिए समान रूप से मान्य हैं।

### Benefits
- लघु access tokens सीमा क्षति; रोटेशन + पुन: उपयोग का पता लगाना चोरी का पता लगाना tokens; cookies XSS token चोरी से रक्षा करें।

### Common mistakes
- payload, `alg: none` में रहस्य / algorithms को प्रतिबंधित नहीं करना, लंबे समय तक जीवित रहना access tokens, tokens लोकलस्टोरेज में, विभिन्न त्रुटि संदेश जो बताते हैं कि कोई ईमेल मौजूद है या नहीं।

### Interview answer
"मैं hash बीक्रिप्ट या आर्गन2 के साथ पासवर्ड रखता हूं। लॉगिन करने पर I एक अल्पकालिक एक्सेस JWT और एक लंबे समय तक चलने वाला refresh token जारी करता है, दोनों httpOnly Secure SameSite cookies में। refresh token को संग्रहीत किया जाता है hashed और प्रत्येक उपयोग पर घुमाया जाता है; यदि एक निरस्त token को फिर से प्रस्तुत किया जाता है I पूरे को रद्द कर देता है परिवार, क्योंकि यह चोरी का संकेत देता है। JWTs हस्ताक्षरित हैं, एन्क्रिप्टेड नहीं, इसलिए payload में कोई रहस्य नहीं है।"

<!-- topic: authorization-rbac -->
### How it works
- **Authentication** - आप कौन हैं? प्राधिकरण - आप क्या कर सकते हैं?
- **RBAC** (भूमिका-आधारित अभिगम नियंत्रण): भूमिकाएँ → अनुमतियाँ (`admin` `user:manage` कर सकते हैं)।
- **ABAC / स्वामित्व**: decisions based on attributes, e.g. "a customer may read **their own** bookings".
- **BOLA / IDOR** (OWASP API #1): changing `/bookings/41` to `/bookings/42` must not reveal someone else's booking → always filter by owner or check permission.
- **डिफ़ॉल्ट रूप से अस्वीकार करें**, centralise policies, enforce on the server.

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

**2. query में स्वामित्व की जांच (IDOR को रोकती है)**
~~~typescript
async function getBooking(user: AuthUser, id: string) {
  const where = can(user.role, "booking:read:any") ? { id } : { id, userId: user.id };
  const booking = await db.booking.findFirst({ where });
  if (!booking) throw new NotFoundError("Booking");   // 404, not 403 – don't reveal existence
  return booking;
}
~~~

**3. Test के लिए IDOR**
~~~typescript
it("customer cannot read another customer's booking", async () => {
  const res = await request(app).get(`/api/v1/bookings/${otherUsersBooking.id}`).set("Cookie", customerCookie);
  expect(res.status).toBe(404);
});
~~~

### When to use
- प्रत्येक बहु-उपयोगकर्ता प्रणाली: अस्पताल (Brio Health), स्कूल (SchoolOS), HR उपकरण (Centrally)।

### Benefits
- सबसे आम API भेद्यता को रोकता है; लेखापरीक्षा योग्य, केंद्रीय नियम।

### Common mistakes
- केवल UI में जाँच हो रही है; भूमिका की जाँच करना लेकिन स्वामित्व की नहीं; हर जगह बिखरा हुआ `if (user.role === "admin")`।

### Interview answer
"Authentication उपयोगकर्ता की पहचान करता है, प्राधिकरण तय करता है कि वे क्या कर सकते हैं। मैं एक केंद्रीय भूमिका-अनुमति नीति को परिभाषित करता हूं, इसे middleware के साथ लागू करता हूं, और प्रश्नों में सीधे स्वामित्व फ़िल्टर जोड़ता हूं ताकि ग्राहक केवल अपने स्वयं के रिकॉर्ड लोड कर सके - जो IDOR, शीर्ष OWASP API जोखिम को रोकता है। मैं इसे tests के साथ कवर करता हूं जो किसी अन्य उपयोगकर्ता के डेटा तक पहुंचने का प्रयास करता है।"

<!-- topic: api-security -->
### How it works
**OWASP API सुरक्षा Top 10 (2023)** highlights: broken object level authorisation (BOLA), broken authentication, broken object property level authorisation (excessive data exposure / mass assignment), unrestricted resource consumption, broken function level authorisation, unrestricted access to sensitive business flows, SSRF, security misconfiguration, improper inventory management, unsafe consumption of third-party APIs.

रक्षात्मक building ब्लॉक Express में:
- हेलमेट - sets सुरक्षा headers (CSP, HSTS, X-Content-Type-Options, frame विकल्प)।
- **CORS** - केवल ज्ञात उत्पत्ति की अनुमति दें; `credentials: true` केवल स्पष्ट उत्पत्ति के साथ।
- **Rate limiting** - प्रति IP/उपयोगकर्ता, लॉगिन पर सख्त और महंगा endpoints।
- **शरीर के आकार की सीमा**, timeouts, pagination limits.
- Output फ़िल्टरिंग - return DTOs, कभी कच्चा नहीं DB rows।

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
**1. अत्यधिक डेटा एक्सपोज़र → DTO**
~~~typescript
const toUserDTO = (u: User) => ({ id: u.id, name: u.name, avatarUrl: u.avatarUrl });  // no email, hash, flags
res.json(users.map(toUserDTO));
~~~

**2. SSRF "fetch this URL" सुविधाओं के लिए सुरक्षा**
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
- प्रत्येक रिलीज़ से पहले: Top 10 चेकलिस्ट को पूरा करें; नए endpoints के code review में।

### Benefits
- डेटा उल्लंघनों (GDPR/DSGVO में जुर्माना Germany गंभीर हो सकता है) और दुरुपयोग को रोकता है।

### Common mistakes
- `cors({ origin: "*", credentials: true })`, असीमित पृष्ठ आकार, वर्बोज़ त्रुटि stack traces में production, पुरानी निर्भरताएँ।

### Interview answer
"मैं OWASP API शीर्ष 10 से गुजरता हूं: प्रत्येक query पर ऑब्जेक्ट-स्तरीय प्राधिकरण, दर-सीमित लॉगिन के साथ मजबूत authentication, अत्यधिक डेटा एक्सपोजर से बचने के लिए DTOs, बड़े पैमाने पर असाइनमेंट के खिलाफ सख्त validation, बॉडी साइज और पेज साइज पर सीमाएं, SSRF उपयोगकर्ता द्वारा आपूर्ति की जाने वाली जांच URLs, प्लस Helmet headers और एक सख्त CORS अनुमति-सूची। CORS एक browser नियंत्रण है, न कि authentication।"

<!-- topic: file-uploads -->
### How it works
दो दृष्टिकोण:
1. **API के माध्यम से** – `multipart/form-data` parsed with `multer`/`busboy`, then stored (disk/S3). Simple, but your server handles all bytes.
2. **पूर्व-हस्ताक्षरित URLs (अनुशंसित)** – the API authorises and returns a short-lived signed URL; the browser uploads **directly to S3**; the API records metadata. Scales well, saves bandwidth.
सुरक्षा: आकार सीमित करें, वास्तविक फ़ाइल की जाँच करें type (जादुई बाइट्स), भंडारण को यादृच्छिक करें keys, बकेट को निजी रखें, जरूरत पड़ने पर मैलवेयर के लिए स्कैन करें, हस्ताक्षरित GET URLs या CDN के माध्यम से परोसें।

### Syntax
~~~typescript
import multer from "multer";
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
router.post("/avatar", requireAuth, upload.single("file"), saveAvatar);
~~~

### Examples
**1. पूर्व-हस्ताक्षरित S3 अपलोड URL (AWS SDK v3)**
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

**3. वास्तविक फ़ाइल सत्यापित करें type**
~~~typescript
import { fileTypeFromBuffer } from "file-type";
const type = await fileTypeFromBuffer(req.file!.buffer);
if (!type || !["image/png", "image/jpeg"].includes(type.mime)) return res.status(415).json({ error: "Unsupported file type" });
~~~

### When to use
- छोटी फ़ाइलों से परे किसी भी चीज़ के लिए पूर्व-हस्ताक्षरित URLs; छोटे आंतरिक अपलोड के लिए मल्टर।

### Benefits
- Scalability, कम server लागत, न्यूनतम विशेषाधिकार के माध्यम से सुरक्षा।

### Common mistakes
- फ़ाइल एक्सटेंशन/`Content-Type` header, सार्वजनिक बकेट पर भरोसा करना, भंडारण के रूप में मूल फ़ाइल नाम का उपयोग करना key, कोई आकार सीमा नहीं।

### Interview answer
"अपलोड के लिए I पूर्व-हस्ताक्षरित को प्राथमिकता दें URLs: API अनुमतियों और सीमाओं की जांच करता है, returns एक अल्पकालिक हस्ताक्षरित PUT URL, और browser सीधे निजी object भंडारण पर अपलोड करता है। मैं keys को यादृच्छिक बनाता हूं, वास्तविक फ़ाइल type को मैजिक बाइट्स द्वारा सत्यापित करता हूं और हस्ताक्षरित URLs या CDN के माध्यम से फाइलों की सेवा करता हूं।"

<!-- topic: websockets -->
### How it works
**WebSocket** एक HTTP कनेक्शन को एक सतत, पूर्ण-डुप्लेक्स चैनल (`ws://`, `wss://`) में अपग्रेड करता है। Server और client किसी भी समय संदेश भेज सकते हैं।
- **Socket.IO** कमरे, स्वचालित पुन: कनेक्शन, पावती और फ़ॉलबैक जोड़ता है।
- **Authentication** कनेक्शन समय पर होता है (cookie या token), प्रति संदेश नहीं।
- स्केलिंग: प्रत्येक server का अपना कनेक्शन होता है → servers में प्रसारित करने के लिए **pub/sub adapter** (Redis) का उपयोग करें। Load balancers को WebSocket समर्थन की आवश्यकता है (और कभी-कभी sessions Socket.IO के लंबे मतदान के बाद वापसी के लिए)।
- विकल्प: **Server-Sent Events** (एकतरफ़ा server→client ओवर HTTP), लंबा मतदान।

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
**1. प्रमाणित कनेक्शन + कमरे (लाइव स्कोर, जैसे आपका Pickleball ऐप)**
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

**2. Redis एडाप्टर के साथ स्केलिंग**
~~~typescript
import { createAdapter } from "@socket.io/redis-adapter";
import { createClient } from "redis";
const pub = createClient({ url: process.env.REDIS_URL });
const sub = pub.duplicate();
await Promise.all([pub.connect(), sub.connect()]);
io.adapter(createAdapter(pub, sub));   // emits reach clients on every server instance
~~~

**3. सर्वर-भेजा गया Events विकल्प**
~~~typescript
app.get("/events", (req, res) => {
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  const send = (data: unknown) => res.write(`data: ${JSON.stringify(data)}\n\n`);
  const unsubscribe = notifications.subscribe(req.user!.id, send);
  req.on("close", unsubscribe);
});
~~~

### When to use
- चैट, लाइव स्कोर, सहयोगात्मक संपादन, लाइव डैशबोर्ड, सूचनाएं।

### Benefits
- कम latency, कोई मतदान उपरि नहीं।

### Common mistakes
- कनेक्ट पर कोई प्रमाणीकरण नहीं, क्लाइंट द्वारा भेजे गए उपयोगकर्ता आईडी पर भरोसा करना, क्षैतिज स्केलिंग को भूलना, कोई दिल की धड़कन/पुनः कनेक्ट हैंडलिंग नहीं।

### Interview answer
"WebSockets लगातार दोतरफा कनेक्शन बनाए रखता हूं। मैं हैंडशेक के दौरान प्रमाणित करता हूं, प्रत्येक क्रिया को अधिकृत करता हूं, और कमरों में clients को समूहित करता हूं। क्योंकि कनेक्शन व्यक्तिगत servers, I स्केल पर Redis पब/सब एडॉप्टर के साथ रहते हैं। सरल एकतरफा अपडेट के लिए I इसके बजाय Server-Sent Events का उपयोग करें।"

<!-- topic: graphql -->
### How it works
GraphQL टाइप किए गए **schema** के साथ एक endpoint को उजागर करता है। Clients ठीक वही फ़ील्ड मांगें जिनकी उन्हें आवश्यकता है।
- **Query** (पढ़ें), Mutation (लिखें), Subscription (वास्तविक समय)।
- रिज़ॉल्वर प्रत्येक फ़ील्ड के लिए functions वह return डेटा हैं।
- एन+1 समस्या: 100 पोस्ट के लिए `author` को हल करने से 100 क्वेरीज़ ट्रिगर होती हैं → **DataLoader** के साथ बैच।
- **depth/complexity limits** और निरंतर प्रश्नों के दुरुपयोग से बचाव करें; caching REST (एकल POST endpoint) से कठिन है।

### Syntax
~~~graphql
type Booking { id: ID!  room: Room!  guest: User!  from: String!  to: String! }
type Room { id: ID!  number: String! }
type Query { bookings(status: String, first: Int = 20): [Booking!]! }
type Mutation { createBooking(roomId: ID!, from: String!, to: String!): Booking! }
~~~

### Examples
**1. DataLoader के साथ रिज़ॉल्वर**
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

**2. Client query - केवल सटीक फ़ील्ड**
~~~graphql
query MyBookings {
  bookings(status: "confirmed") { id from room { number } }
}
~~~

### When to use
- विभिन्न डेटा आवश्यकताओं के साथ कई अलग-अलग clients (वेब, मोबाइल); एकाधिक को एकत्रित करना backends (BFF)।

### Benefits
- कोई अधिक/कम प्राप्त नहीं, दृढ़तापूर्वक टाइप किया गया अनुबंध, बढ़िया टूलींग (कोडजन)।

### Common mistakes
- एन+1 प्रश्न, कोई query लागत सीमा नहीं, प्रति फ़ील्ड/object के बजाय केवल शीर्ष स्तर पर प्राधिकरण query।

### Interview answer
"GraphQL clients को एक टाइप किया हुआ schema देता है और उन्हें request बिल्कुल वही फ़ील्ड देता है जिनकी उन्हें आवश्यकता होती है। रिज़ॉल्वर प्रत्येक फ़ील्ड को लाते हैं, इसलिए I प्रति-अनुरोध के साथ बैच करते हैं DataLoader ताकि N+1 प्रश्नों से बचा जा सके, रिज़ॉल्वर के अंदर प्राधिकरण लागू किया जा सके और query गहराई और जटिलता को सीमित किया जा सके। मैं इसे तब चुनता हूं जब कई clients को एक ही डेटा के विभिन्न आकारों की आवश्यकता होती है।"

<!-- topic: errors-logging-docs -->
### How it works
- **केंद्रीय त्रुटि middleware** converts errors into consistent HTTP responses. Distinguish **operational errors** (expected: validation, not found, conflicts → 4xx) from **programmer errors** (bugs → 500, log with stack, alert).
- संरचित logging (JSON) पिनो या विंस्टन के साथ: स्तर, संदेश, request आईडी, उपयोगकर्ता आईडी, अवधि - कभी पासवर्ड नहीं/tokens। CloudWatch/ELK/Grafana Loki. पर भेजें
- **Correlation/request IDs** सेवाओं में एक request की log लाइनें कनेक्ट करें।
- **API docs**: OpenAPI 3 विशिष्ट (हस्तलिखित या Zod से `zod-to-openapi` के साथ उत्पन्न), Swagger UI अन्वेषण के लिए।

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
**1. request आईडी के साथ पिनो-http**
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

**3. सेवा Swagger UI**
~~~typescript
import swaggerUi from "swagger-ui-express";
import spec from "./openapi.json" with { type: "json" };
app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));
~~~

### When to use
- किसी भी सेवा के पहले दिन से - किसी घटना के बाद logging जोड़ना बहुत देर हो चुकी है।

### Benefits
- तेज़ घटना response, अधिक सुरक्षित त्रुटि संदेश, API उपभोक्ताओं के लिए आसान ऑनबोर्डिंग।

### Common mistakes
- `console.log` strings बिना context, logging रहस्य, leaking stack traces, दस्तावेज जो कोड से अलग हो जाते हैं।

### Interview answer
"All errors go to one error middleware: known HttpErrors become 4xx responses, unknown ones are logged with their stack and returned as a generic 500 with a request id. I log structured JSON with pino, redact secrets and attach a correlation id to every log line. The API is documented in OpenAPI, ideally generated from the same Zod schemas used for validation."

<!-- topic: background-jobs -->
### How it works
धीमा या अविश्वसनीय कार्य (ईमेल, PDFs, छवि processing, वेबहुक, imports) को HTTP responses को अवरुद्ध नहीं करना चाहिए:
1. API किसी कार्य को मान्य करता है, सहेजता है, सूचीबद्ध करता है, returns शीघ्रता से (201/202)।
2. श्रमिक process से नौकरियां queue (BullMQ से Redis, RabbitMQ, SQS)।
3. घातीय बैकऑफ़ के साथ पुनः प्रयास करने में विफलताएँ; जो नौकरियाँ असफल होती रहती हैं, वे निरीक्षण के लिए मृत-अक्षर queue (DLQ) में चली जाती हैं।
4. डिलीवरी कम से कम एक बार होती है → नौकरियां निष्क्रिय होनी चाहिए (दो बार चलाने का प्रभाव एक बार के समान ही होता है)।
5. **Scheduled/cron** कार्य समय-समय पर चलते रहते हैं (रिमाइंडर, क्लीनअप)।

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
**1. निष्क्रियता से ग्रस्त कार्यकर्ता**
~~~typescript
new Worker("email", async (job) => {
  const booking = await db.booking.findUniqueOrThrow({ where: { id: job.data.bookingId }, include: { user: true } });
  if (booking.confirmationSentAt) return "already sent";      // idempotent
  await mailer.send({ to: booking.user.email, template: "booking-confirmed", data: booking });
  await db.booking.update({ where: { id: booking.id }, data: { confirmationSentAt: new Date() } });
}, { connection, concurrency: 5 });
~~~

**2. अनुसूचित अनुस्मारक कार्य**
~~~typescript
await reminderQueue.add("daily-reminders", {}, { repeat: { pattern: "0 8 * * *", tz: "Europe/Berlin" } });
~~~

**3. 202 Accepted लंबे कार्यों के लिए**
~~~typescript
router.post("/reports", requireAuth, async (req, res) => {
  const job = await reportQueue.add("monthly", { userId: req.user!.id });
  res.status(202).json({ jobId: job.id, statusUrl: `/reports/jobs/${job.id}` });
});
~~~

### When to use
- ~100 एमएस से धीमी कोई भी चीज़ जिसके लिए उपयोगकर्ता को प्रतीक्षा करने की आवश्यकता नहीं है, बाहरी API कॉल, बल्क processing।

### Benefits
- तेज़ responses, तीसरे पक्ष के आउटेज के प्रति लचीलापन, नियंत्रित समवर्तीता।

### Common mistakes
- गैर-इम्पोटेंट नौकरियां (दोहरा ईमेल/शुल्क), नहीं DLQ monitoring, आईडी के बजाय queue में बड़ा payloads डालना।

### Interview answer
"मैं धीमे काम को queue जैसे BullMQ में ले जाता हूं: API एक कार्य को इकाई आईडी और returns के साथ जोड़ता है, कर्मचारी process इसे पुनः प्रयास और घातीय बैकऑफ़ के साथ जोड़ता है, और लगातार विफलताएं एक मृत-अक्षर में आती हैं queue। क्योंकि डिलीवरी कम से कम एक बार होती है, हर काम निष्क्रिय होता है - उदाहरण के लिए ईमेल भेजने से पहले एक पुष्टिकरणSentAt ध्वज की जांच करना।"

<!-- topic: backend-testing-perf -->
### How it works
- **Unit tests** - नकली रिपॉजिटरी वाली सेवाएं/mocks (तेज़, कई)।
- **Integration tests** - वास्तविक HTTP परत (Supertest) + वास्तविक database (Docker / टेस्टकंटेनर), कवर ऑथ, validation, RBAC, त्रुटि पथ।
- **Contract/E2E** - कुछ महत्वपूर्ण प्रवाह।
- **Performance**: latency प्रतिशतक (पी50/पी95/पी99), throughput, **k6** या ऑटोकैनन के साथ लोड के तहत त्रुटि दर मापें। विशिष्ट सुधार: indexes, N+1 से बचना, पृष्ठांकन, caching, connection pooling, संपीड़न, कार्य को queues पर ले जाना।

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
**1. Integration test एक के लिए मैट्रिक्स endpoint**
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

**2. k6 लोड test**
~~~javascript
import http from "k6/http";
import { check } from "k6";
export const options = { vus: 50, duration: "60s", thresholds: { http_req_duration: ["p(95)<300"] } };
export default function () {
  const res = http.get("http://localhost:3000/api/v1/rooms?available=2026-03-01");
  check(res, { "status 200": (r) => r.status === 200 });
}
~~~

**3. एक N+1 query ढूँढना**
~~~typescript
// ❌ 1 query for bookings + 1 per booking for the room
for (const b of bookings) b.room = await db.room.findUnique({ where: { id: b.roomId } });
// ✅ one query with a join/include
const bookingsWithRooms = await db.booking.findMany({ include: { room: true } });
~~~

### When to use
- इकाई + integration tests प्रत्येक सुविधा के लिए; लॉन्च से पहले और बड़े बदलावों के बाद tests लोड करें।

### Benefits
- refactor के प्रति विश्वास, कम production घटनाएं, आपके CV के लिए मापने योग्य performance दावे।

### Common mistakes
- केवल हैप्पी-पाथ tests, tests डेटा साझा करना (परतदार), mocking database में "integration" tests, केवल औसत latency को देखते हुए।

### Interview answer
"मैं नकली रिपॉजिटरी के साथ सेवाओं का इकाई-परीक्षण करता हूं और वास्तविक test database के विरुद्ध Supertest के साथ integration tests लिखता हूं, जिसमें प्रमाणीकरण, validation, अनुमति और त्रुटि पथ शामिल हैं - न कि केवल सुखद पथ। performance I के6 के साथ लोड-परीक्षण के लिए, पी95 और पी99 latency देखें, और सामान्य संदिग्धों को ठीक करें: गायब indexes, N+1 प्रश्न, गायब पृष्ठांकन और कार्य जो queue से संबंधित है।"

<!-- topic: proj-booking-api -->
### How it works
Build एक उत्पादन-शैली **Booking API** (कमरे/संसाधन, बुकिंग, उपयोगकर्ता) - आपका Month 3 पोर्टफोलियो टुकड़ा। मील के पत्थर:
1. स्तरित संरचना (routes/नियंत्रक/सेवाएं/भंडार)।
2. प्रामाणिक: bcrypt + एक्सेस JWT + पुन: उपयोग का पता लगाने के साथ ताज़ा रोटेशन।
3. RBAC (व्यवस्थापक/कर्मचारी/ग्राहक) + स्वामित्व जांच।
4. संगामिति के तहत संघर्ष निवारण के साथ बुकिंग।
5. Validation, Helmet, CORS अनुमति-सूची, rate limiting।
6. ईमेल पुष्टिकरण queue (BullMQ) पुनः प्रयास और निष्क्रियता के साथ।
7. OpenAPI दस्तावेज़ + स्वैगर UI।
8. Integration tests + एक लोड test (रिकॉर्ड पी95)।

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
**1. डेटाबेस-स्तरीय डबल-बुकिंग सुरक्षा (PostgreSQL)**
~~~sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE bookings ADD COLUMN period tstzrange
  GENERATED ALWAYS AS (tstzrange(check_in, check_out, '[)')) STORED;
ALTER TABLE bookings ADD CONSTRAINT no_overlap
  EXCLUDE USING gist (room_id WITH =, period WITH &&) WHERE (status <> 'cancelled');
~~~
एक साथ दो requests दोनों कभी सफल नहीं हो सकते - दूसरे को बाधा का उल्लंघन मिलता है, जिसे आप map से 409 Conflict.

**2. Mapping DB 409 में त्रुटि**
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
- पोर्टफोलियो, घर ले जाने के कार्य, गहन साक्षात्कार ("मुझे अपने API के बारे में बताएं")।

### Benefits
- बिल्कुल वही कवर करता है जो German backend साक्षात्कार test: प्रमाणीकरण, RBAC, डेटा अखंडता, testing, Docker.

### Common mistakes
- "Check then insert" एप्लिकेशन कोड में (race condition), अनुमतियों के लिए नहीं tests, Git. के लिए प्रतिबद्ध रहस्य

### Interview answer
"मेरी बुकिंग API एक स्तरित Express वास्तुकला का उपयोग करती है जिसमें JWT access tokens और घूर्णनशील refresh tokens, RBAC प्लस स्वामित्व जांच, और Zod validation है। दोहरी बुकिंग को कमरे और समय सीमा पर PostgreSQL बहिष्करण बाधा से रोका जाता है, mapped से 409 - मैंने इसे test के साथ साबित किया जो दो समानांतर फायर करता है requests। पुष्टिकरण ईमेल एक निष्क्रिय BullMQ कार्य से गुजरते हैं, और सब कुछ OpenAPI में प्रलेखित है और Docker Compose. के साथ चलता है।
