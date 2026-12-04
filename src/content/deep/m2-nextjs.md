<!-- topic: next-app-router -->
### How it works
The **App Router** maps folders in `app/` to URL segments. Special files per segment:
| File | Purpose |
|---|---|
| `page.tsx` | the UI of the route (makes it public) |
| `layout.tsx` | shared UI that wraps children and **persists** across navigation |
| `loading.tsx` | instant loading UI (wrapped in Suspense automatically) |
| `error.tsx` | error boundary for the segment (must be a Client Component) |
| `not-found.tsx` | 404 UI (`notFound()`) |
| `route.ts` | API endpoint (GET/POST… handlers) |
Folder conventions: `[id]` dynamic segment, `[...slug]` catch-all, `(group)` route group (no URL effect), `_private` excluded from routing.

### Syntax
~~~text
app/
├─ layout.tsx              → root layout (html/body)
├─ (app)/layout.tsx        → authenticated shell (this application uses this pattern)
├─ (app)/dashboard/page.tsx → /dashboard
├─ (app)/lessons/[topicId]/page.tsx → /lessons/js-closures
└─ api/bookings/route.ts   → /api/bookings
~~~

### Examples
**1. Dynamic route with params (Next.js 15: params is a Promise)**
~~~tsx
// app/bookings/[id]/page.tsx
import { notFound } from "next/navigation";

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const booking = await db.booking.findUnique({ where: { id } });
  if (!booking) notFound();
  return <h1>Booking {booking.id}</h1>;
}
~~~

**2. Loading and error states**
~~~tsx
// app/bookings/loading.tsx
export default function Loading() { return <p>Loading bookings…</p>; }

// app/bookings/error.tsx
"use client";
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return <div role="alert"><p>Failed: {error.message}</p><button onClick={reset}>Retry</button></div>;
}
~~~

**3. Nested layout**
~~~tsx
// app/dashboard/layout.tsx – sidebar stays mounted while pages change
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-[240px_1fr]"><Sidebar /><main>{children}</main></div>;
}
~~~

### When to use
- All new Next.js projects (the Pages Router is legacy but still supported).

### Benefits
- Colocated routing, nested layouts without re-mounting, built-in loading/error UI, Server Components by default.

### Common mistakes
- Forgetting `"use client"` in `error.tsx`; putting a page in a folder starting with `_`; not awaiting `params` in Next 15.

### Interview answer
"In the App Router each folder is a route segment; page.tsx renders it, layout.tsx wraps and persists across navigation, and loading.tsx and error.tsx give Suspense and error boundaries per segment. Dynamic segments use square brackets and route groups in parentheses organise code without changing URLs."

<!-- topic: next-server-client -->
### How it works
- **Server Components (default)** render on the server. They can be `async`, access databases and secrets directly, and send **no JavaScript** for themselves to the browser.
- **Client Components** start with `"use client"`. Needed for state, effects, event handlers, browser APIs. They're pre-rendered on the server (HTML) and **hydrated** in the browser.
- Server Components can import Client Components, not the other way round – but you can pass Server Components to Client Components as `children`.
- Props crossing the boundary must be **serialisable** (no functions, no class instances, Dates become strings in some cases).

### Syntax
~~~tsx
// app/products/page.tsx – Server Component
import { AddToCart } from "./AddToCart";
export default async function Products() {
  const products = await db.product.findMany();            // direct DB access, no API needed
  return products.map((p) => <div key={p.id}>{p.name} <AddToCart id={p.id} /></div>);
}

// app/products/AddToCart.tsx – Client Component
"use client";
export function AddToCart({ id }: { id: string }) {
  const [added, setAdded] = useState(false);
  return <button onClick={() => setAdded(true)}>{added ? "Added" : "Add"}</button>;
}
~~~

### Examples
**1. Keep the client boundary small**
~~~tsx
// ❌ whole page becomes client JS because of one interactive filter
"use client";
export default function Page() { /* fetch in useEffect, big bundle */ }

// ✅ server page + small client island
export default async function Page() {
  const data = await getData();
  return <><FilterBar /><Table rows={data} /></>;   // only FilterBar is a client component
}
~~~

**2. Protecting secrets**
~~~ts
import "server-only";                      // build error if imported in client code
export async function getInvoices() {
  return fetch("https://billing.example/api", { headers: { Authorization: `Bearer ${process.env.BILLING_KEY}` } });
}
~~~

**3. Passing server content through a client component**
~~~tsx
<ClientTabs>
  <ServerRenderedReport />     {/* rendered on the server, passed as children */}
</ClientTabs>
~~~

### When to use
- Server by default: data fetching, static content, layouts. Client only for interactivity.

### Benefits
- Less JavaScript → faster load on mobile; secrets never reach the browser; simpler data fetching.

### Common mistakes
- `"use client"` at the top of every file; passing functions as props from server to client; importing server-only modules into client components.

### Interview answer
"Server Components run only on the server – they can query the database and keep secrets, and ship no JavaScript. Client Components, marked with use client, handle state and events and are hydrated. I keep the client boundary as low as possible and pass server-rendered content into client components as children."

<!-- topic: next-rendering -->
### How it works
| Strategy | When HTML is produced | Use for |
|---|---|---|
| **SSG** (static) | at build time | marketing pages, docs |
| **ISR** | static, regenerated in the background after `revalidate` seconds or on demand | product pages, blogs |
| **SSR / dynamic** | on every request | personalised dashboards, auth pages |
| **CSR** | in the browser | highly interactive widgets after load |

In the App Router a route becomes **dynamic** when it uses request-time APIs (`cookies()`, `headers()`, `searchParams`) or opts in (`export const dynamic = "force-dynamic"`). Data can be cached and revalidated with `revalidate`, `revalidatePath()` and `revalidateTag()`. **Caching defaults changed in Next 15** (fetch is not cached by default) – always check the docs for your version.

### Syntax
~~~tsx
export const revalidate = 3600;                 // ISR: regenerate at most every hour

const res = await fetch("https://api.example/products", {
  next: { revalidate: 600, tags: ["products"] }, // cache this fetch for 10 min with a tag
});

export const dynamic = "force-dynamic";         // always render per request
~~~

### Examples
**1. On-demand revalidation after a mutation**
~~~ts
"use server";
import { revalidateTag } from "next/cache";
export async function updatePrice(id: string, price: number) {
  await db.product.update({ where: { id }, data: { price } });
  revalidateTag("products");                    // all cached fetches tagged "products" refresh
}
~~~

**2. Static params for dynamic routes**
~~~tsx
export async function generateStaticParams() {
  const posts = await db.post.findMany({ select: { slug: true } });
  return posts.map((p) => ({ slug: p.slug }));  // pre-render these at build time
}
~~~

**3. Decision table**
~~~text
Page                        Strategy
Landing page                SSG
Blog post                   SSG + revalidate on publish (ISR)
Product page (price changes) ISR 5–10 min + revalidateTag on update
User dashboard              Dynamic (cookies)
Search results              Dynamic (searchParams)
~~~

### When to use
- Choose per route by freshness and personalisation needs.

### Benefits
- Static and ISR pages are served from a CDN – very fast and cheap; dynamic only where needed.

### Common mistakes
- Making everything dynamic by reading cookies in the root layout; relying on caching behaviour from an older Next version.

### Interview answer
"SSG renders at build time, ISR serves static pages and regenerates them after a revalidate period or on demand via revalidateTag, SSR renders per request, and CSR renders in the browser. I choose per route based on freshness and personalisation – marketing pages static, product pages ISR, dashboards dynamic."

<!-- topic: next-data-actions -->
### How it works
- **Server Components** fetch data directly with `async/await`.
- **Server Actions** (`"use server"` functions) handle mutations from forms or client code. Next creates a **POST endpoint** for each action – anyone can call it, so **validate input and check authorisation** inside every action.
- **Route handlers** (`app/api/.../route.ts`) are regular HTTP endpoints for public APIs, webhooks and mobile clients.
- `useActionState` (React 19) shows pending state and results; forms work even before JavaScript loads (progressive enhancement).

### Syntax
~~~tsx
// app/notes/actions.ts
"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const NoteInput = z.object({ title: z.string().min(1).max(200) });

export async function createNote(_prev: unknown, formData: FormData) {
  const user = await requireUser();                              // authorise!
  const parsed = NoteInput.safeParse({ title: formData.get("title") });
  if (!parsed.success) return { error: "Title is required" };
  await db.note.create({ data: { ...parsed.data, userId: user.id } });
  revalidatePath("/notes");
  return { error: null };
}
~~~

### Examples
**1. Form using the action**
~~~tsx
"use client";
import { useActionState } from "react";
import { createNote } from "./actions";

export function NewNoteForm() {
  const [state, action, pending] = useActionState(createNote, { error: null });
  return (
    <form action={action}>
      <input name="title" />
      <button disabled={pending}>{pending ? "Saving…" : "Save"}</button>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
~~~

**2. Route handler for a public API / webhook**
~~~ts
// app/api/webhooks/payment/route.ts
export async function POST(req: Request) {
  const signature = req.headers.get("x-signature");
  const raw = await req.text();
  if (!verifySignature(raw, signature)) return new Response("Invalid signature", { status: 401 });
  await handlePaymentEvent(JSON.parse(raw));
  return Response.json({ received: true });
}
~~~

### When to use
- Server Actions for app-internal mutations from forms; route handlers for external clients, webhooks, file downloads.

### Benefits
- No manual API layer for internal mutations; type-safe calls; progressive enhancement.

### Common mistakes
- Trusting that actions are "private"; forgetting to revalidate after mutations; returning sensitive data from actions.

### Interview answer
"Server Components fetch data directly. For mutations I use Server Actions, which are effectively POST endpoints, so every action validates its input with Zod and checks the user's permissions before writing, then revalidates affected paths. External clients and webhooks get regular route handlers."

<!-- topic: next-seo-middleware-auth -->
### How it works
- **Metadata**: export `metadata` or `generateMetadata()` from pages/layouts → `<title>`, description, Open Graph, canonical URLs.
- **Middleware** (`middleware.ts`) runs **before** a request reaches routes – good for redirects, auth cookie presence checks, i18n locale routing, headers. It should be fast (Edge runtime by default).
- **Authentication**: store a session in an **httpOnly, Secure, SameSite** cookie; verify it in middleware for redirects **and again** where data is accessed (defence in depth). Libraries: Auth.js, Lucia-style custom sessions, or JWT with `jose` (as this app does).

### Syntax
~~~tsx
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug);
  return { title: `${post.title} | Blog`, description: post.excerpt, openGraph: { images: [post.cover] } };
}
~~~

### Examples
**1. Auth middleware with returnTo (this app's pattern)**
~~~ts
// middleware.ts
import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("session")?.value;
  const ok = token && (await jwtVerify(token, new TextEncoder().encode(process.env.SESSION_SECRET!)).catch(() => null));
  if (ok) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("returnTo", req.nextUrl.pathname);
  return NextResponse.redirect(url);
}
export const config = { matcher: ["/dashboard/:path*", "/settings/:path*"] };
~~~

**2. Verify again in the data layer**
~~~ts
export async function requireUser() {
  const id = await verifySession((await cookies()).get("session")?.value);
  if (!id) throw new HttpError(401, "Not authenticated");
  return db.user.findUniqueOrThrow({ where: { id } });
}
~~~

### When to use
- Metadata on every public page; middleware for cross-cutting redirects; data-layer checks for every protected query.

### Benefits
- SEO and link previews; consistent access control; no flashing of protected pages.

### Common mistakes
- Only checking auth in middleware; heavy DB calls in middleware; open redirects via unchecked `returnTo` (allow only paths starting with "/").

### Interview answer
"I set per-page metadata with generateMetadata for SEO and Open Graph. Middleware handles fast cross-cutting concerns like redirecting unauthenticated users with a returnTo, but I verify the session again in route handlers and server code, because middleware alone isn't a security boundary."

<!-- topic: next-deployment -->
### How it works
Options:
- **Vercel** – zero-config, previews per PR, edge network.
- **Self-hosted** – `output: "standalone"` produces a minimal Node server (`.next/standalone/server.js`) → Docker → behind Nginx/ALB, on EC2/ECS/Kubernetes.
Environment variables: server-only by default; only `NEXT_PUBLIC_*` are inlined into the browser bundle **at build time**. Use health checks and run DB migrations as part of the release.

### Syntax
~~~ts
// next.config.ts
const nextConfig = { output: "standalone", poweredByHeader: false };
export default nextConfig;
~~~

### Examples
**1. Multi-stage Dockerfile**
~~~dockerfile
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
USER node
COPY --from=build --chown=node /app/.next/standalone ./
COPY --from=build --chown=node /app/.next/static ./.next/static
COPY --from=build --chown=node /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
~~~

**2. Environment variable rules**
~~~bash
DATABASE_URL=...            # server only
NEXT_PUBLIC_API_BASE=...    # visible in the browser – never put secrets here
~~~

### When to use
- Vercel for speed and previews; Docker/standalone for company infrastructure (common in German enterprises).

### Benefits
- Small images, reproducible deployments, clear separation of secrets.

### Common mistakes
- Secrets in `NEXT_PUBLIC_*`; forgetting to copy `.next/static` and `public` into the standalone image; changing `NEXT_PUBLIC_*` at runtime and expecting it to apply (it's baked in at build).

### Interview answer
"For self-hosting I use output standalone, a multi-stage Docker image running as a non-root user, and put it behind Nginx or a load balancer with health checks. Only NEXT_PUBLIC variables reach the browser and they're inlined at build time, so secrets always stay in server-only variables."

<!-- topic: proj-next-dashboard -->
### How it works
Build a complete, portfolio-ready dashboard (e.g. "Bookings Admin") with Next.js App Router + TypeScript. Milestones (tracked in **Projects**):
1. Setup – strict TS, ESLint, Prettier, CI (typecheck + tests).
2. Auth – login, httpOnly session cookie, middleware protecting `/dashboard`.
3. Typed API client – Zod-validated responses; loading/error/empty states.
4. Table – filters, sorting, **server-side pagination**, all reflected in the URL.
5. Forms – create/edit with shared Zod schema and accessible errors.
6. Tests – unit + component (RTL) + one Playwright E2E flow.
7. Responsive & accessible – works at 360 px, Lighthouse a11y ≥ 90.
8. Deploy + README with screenshots.

### Syntax
~~~text
app/
├─ (auth)/login/page.tsx
├─ (dashboard)/layout.tsx          sidebar + header
├─ (dashboard)/bookings/page.tsx   server component: reads searchParams, fetches page
├─ (dashboard)/bookings/Filters.tsx  client component: updates URL
├─ api/bookings/route.ts           GET ?page&status&q → { items, total }
lib/ db.ts, auth.ts, schemas.ts
tests/ bookings.test.tsx, e2e/bookings.spec.ts
~~~

### Examples
**1. Server-side pagination driven by the URL**
~~~tsx
// app/(dashboard)/bookings/page.tsx
export default async function Bookings({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1));
  const status = sp.status && sp.status !== "all" ? sp.status : undefined;
  const pageSize = 20;
  const [items, total] = await Promise.all([
    db.booking.findMany({ where: { status }, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }),
    db.booking.count({ where: { status } }),
  ]);
  return <BookingTable items={items} page={page} pages={Math.ceil(total / pageSize)} />;
}
~~~

**2. Filter component updating the URL**
~~~tsx
"use client";
export function Filters() {
  const router = useRouter();
  const params = useSearchParams();
  function setStatus(status: string) {
    const next = new URLSearchParams(params);
    next.set("status", status);
    next.set("page", "1");                       // reset paging on filter change
    router.push(`?${next.toString()}`);
  }
  return (
    <select value={params.get("status") ?? "all"} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
      <option value="all">All</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option>
    </select>
  );
}
~~~

**3. Playwright E2E**
~~~ts
test("admin filters bookings", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("admin@example.test");
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByLabel("Status").selectOption("cancelled");
  await expect(page).toHaveURL(/status=cancelled/);
  await expect(page.getByRole("row")).not.toHaveCount(0);
});
~~~

### When to use
- As your Month 2 portfolio project and as a take-home-task template.

### Benefits
- Demonstrates the full modern frontend stack German companies use; shows testing discipline.

### Common mistakes
- Client-side pagination of thousands of rows; no tests; secrets in the repo; no README.

### Interview answer
"I built an admin dashboard with the Next.js App Router: server components read filters and pagination from the URL and query the database directly, a small client component updates the search params, forms share a Zod schema with the API, and the critical flow is covered by a Playwright test running in CI."
