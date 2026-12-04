<!-- topic: next-app-router -->
### How it works
**App Router** maps फ़ोल्डर्स `app/` से URL सेगमेंट में। प्रति खंड विशेष फ़ाइलें:
| फ़ाइल | उद्देश्य |
|---|---|
| `page.tsx` | route का UI (इसे सार्वजनिक करता है) |
| `layout.tsx` | साझा UI जो बच्चों को लपेटता है और पूरे नेविगेशन में बना रहता है |
| `loading.tsx` | त्वरित लोडिंग UI (स्वचालित रूप से Suspense में लपेटा गया) |
| `error.tsx` | खंड के लिए त्रुटि सीमा (एक Client Component होनी चाहिए) |
| `not-found.tsx` | 404 UI (`notFound()`) |
| `route.ts` | API endpoint (GET/POST… handlers) |
फ़ोल्डर परंपराएँ: `[id]` गतिशील खंड, `[...slug]` कैच-ऑल, `(group)` route समूह (कोई URL प्रभाव नहीं), `_private` रूटिंग से बाहर रखा गया।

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
**1. गतिशील route पैरामीटर के साथ (Next.js 15: पैरामीटर एक Promise है)**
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

**2. लोड हो रहा है और त्रुटि states**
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
- सभी नई Next.js परियोजनाएं (Pages Router विरासत हैं लेकिन फिर भी समर्थित हैं)।

### Benefits
- कोलोकेटेड रूटिंग, nested री-माउंटिंग के बिना लेआउट, अंतर्निहित लोडिंग/त्रुटि UI, Server Components डिफ़ॉल्ट रूप से।

### Common mistakes
- `"use client"` को `error.tsx` में भूल जाना; `_` से शुरू होने वाले फ़ोल्डर में एक पेज डालना; awaiting `params` में Next 15 नहीं।

### Interview answer
"App Router में प्रत्येक फ़ोल्डर एक route खंड है; पेज.tsx renders यह, लेआउट.tsx नेविगेशन में लपेटता है और बना रहता है, और लोडिंग.tsx और error.tsx प्रति खंड Suspense और त्रुटि सीमाएं देते हैं। गतिशील खंड वर्गाकार कोष्ठक का उपयोग करते हैं और route कोष्ठक में समूह बिना बदले URLs कोड को व्यवस्थित करते हैं।"

<!-- topic: next-server-client -->
### How it works
- **Server Components (डिफ़ॉल्ट)** render on the server. They can be `async`, access databases and secrets directly, and send **no JavaScript** for themselves to the browser.
- **Client Components** `"use client"` से शुरू करें। state, प्रभाव, event handlers, browser APIs के लिए आवश्यक। वे server (HTML) पर पहले से रेंडर किए गए हैं और browser में हाइड्रेटेड हैं।
- Server Components import Client Components कर सकते हैं, दूसरे तरीके से नहीं - लेकिन आप Server Components से Client Components को `children` के रूप में पार कर सकते हैं।
- Props सीमा पार करना क्रमबद्ध होना चाहिए (नहीं functions, नहीं class instances, Dates कुछ मामलों में strings बन जाता है)।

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
**1. client सीमा को छोटा रखें**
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

**3. server सामग्री को client component से गुजारना**
~~~tsx
<ClientTabs>
  <ServerRenderedReport />     {/* rendered on the server, passed as children */}
</ClientTabs>
~~~

### When to use
- Server डिफ़ॉल्ट रूप से: डेटा प्राप्त करना, स्थिर सामग्री, लेआउट। Client केवल अन्तरक्रियाशीलता के लिए।

### Benefits
- कम JavaScript → मोबाइल पर तेज़ लोड; रहस्य कभी भी browser तक नहीं पहुंचते; सरल डेटा प्राप्त करना।

### Common mistakes
- `"use client"` प्रत्येक फ़ाइल के शीर्ष पर; functions को props के रूप में server से client तक पार करना; importing केवल सर्वर के लिए modules से client components में।

### Interview answer
"Server Components केवल server पर चलते हैं - वे query database और रहस्य रख सकते हैं, और शिप नंबर JavaScript। Client Components, उपयोग के साथ चिह्नित client, हैंडल state और events और हाइड्रेटेड हैं। मैं client सीमा को जितना संभव हो उतना कम रखता हूं और सर्वर-प्रदत्त सामग्री को client components में पास करता हूं बच्चे।"

<!-- topic: next-rendering -->
### How it works
| रणनीति | जब HTML का उत्पादन होता है | के लिए उपयोग करें |
|---|---|---|
| **SSG** (स्थिर) | build समय पर | मार्केटिंग पेज, दस्तावेज़ |
| **ISR** | स्थिर, `revalidate` सेकंड के बाद या मांग पर पृष्ठभूमि में पुनर्जीवित | उत्पाद पृष्ठ, ब्लॉग |
| **SSR / dynamic** | प्रत्येक पर request | वैयक्तिकृत डैशबोर्ड, प्रमाणीकरण पृष्ठ |
| **CSR** | browser में | लोड के बाद अत्यधिक इंटरैक्टिव विजेट |

App Router में एक route तब गतिशील हो जाता है जब वह अनुरोध-समय APIs (`cookies()`, `headers()`, `searchParams`) का उपयोग करता है या (`export const dynamic = "force-dynamic"`) का विकल्प चुनता है। डेटा को `revalidate`, `revalidatePath()` और `revalidateTag()` के साथ कैश और पुनः मान्य किया जा सकता है। **Caching defaults changed in Next 15** (फ़ेच डिफ़ॉल्ट रूप से कैश्ड नहीं है) - हमेशा अपने संस्करण के लिए दस्तावेज़ों की जांच करें।

### Syntax
~~~tsx
export const revalidate = 3600;                 // ISR: regenerate at most every hour

const res = await fetch("https://api.example/products", {
  next: { revalidate: 600, tags: ["products"] }, // cache this fetch for 10 min with a tag
});

export const dynamic = "force-dynamic";         // always render per request
~~~

### Examples
**1. उत्परिवर्तन के बाद ऑन-डिमांड पुनर्वैधीकरण**
~~~ts
"use server";
import { revalidateTag } from "next/cache";
export async function updatePrice(id: string, price: number) {
  await db.product.update({ where: { id }, data: { price } });
  revalidateTag("products");                    // all cached fetches tagged "products" refresh
}
~~~

**2. गतिशील के लिए स्थैतिक पैरामीटर routes**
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
- ताजगी और वैयक्तिकरण आवश्यकताओं के अनुसार प्रति route चुनें।

### Benefits
- स्टेटिक और ISR पृष्ठ CDN से परोसे जाते हैं - बहुत तेज़ और सस्ता; केवल वहीं गतिशील जहाँ आवश्यक हो।

### Common mistakes
- रूट लेआउट में cookies पढ़कर सब कुछ गतिशील बनाना; पुराने Next संस्करण के caching व्यवहार पर भरोसा करना।

### Interview answer
"SSG renders build समय पर, ISR स्थिर पृष्ठों को परोसता है और पुनर्वैध अवधि के बाद या पुनर्वैध टैग के माध्यम से मांग पर उन्हें पुन: बनाता है, SSR renders प्रति request, और CSR renders में browser। मैं ताजगी और वैयक्तिकरण के आधार पर प्रति route चुनता हूं - विपणन पृष्ठ स्थिर, उत्पाद पृष्ठ ISR, डैशबोर्ड गतिशील हैं।"

<!-- topic: next-data-actions -->
### How it works
- **Server Components** सीधे `async/await` से डेटा प्राप्त करें।
- **Server Actions** (`"use server"` functions) फॉर्म या client कोड से उत्परिवर्तन को संभालते हैं। अगला प्रत्येक क्रिया के लिए एक **POST endpoint** बनाता है - कोई भी इसे कॉल कर सकता है, इसलिए input को मान्य करें और प्रत्येक क्रिया के अंदर प्राधिकरण की जांच करें।
- Route handlers (`app/api/.../route.ts`) सार्वजनिक APIs, वेबहुक और मोबाइल clients के लिए नियमित HTTP endpoints हैं।
- `useActionState` (React 19) लंबित state और परिणाम दिखाता है; फॉर्म JavaScript लोड (प्रगतिशील वृद्धि) से पहले भी काम करते हैं।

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
**1. क्रिया का उपयोग करके प्रपत्र**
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

**2. Route handler एक सार्वजनिक के लिए API / वेबहुक**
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
- Server Actions प्रपत्रों से ऐप-आंतरिक उत्परिवर्तन के लिए; route handlers बाहरी clients, वेबहुक, फ़ाइल डाउनलोड के लिए।

### Benefits
- आंतरिक उत्परिवर्तन के लिए कोई मैनुअल API परत नहीं; टाइप-सुरक्षित कॉल; प्रगतिशील वृद्धि.

### Common mistakes
- यह विश्वास करते हुए कि क्रियाएँ "private" हैं; उत्परिवर्तन के बाद पुनर्वैधीकरण करना भूल जाना; returning कार्यों से संवेदनशील डेटा।

### Interview answer
"Server Components सीधे डेटा प्राप्त करें। उत्परिवर्तन के लिए I का उपयोग करें Server Actions, जो प्रभावी रूप से POST endpoints हैं, इसलिए प्रत्येक क्रिया अपने input को Zod से मान्य करती है और लिखने से पहले उपयोगकर्ता की अनुमतियों की जांच करती है, फिर प्रभावित पथों को पुनः सत्यापित करती है। बाहरी clients और वेबहुक नियमित हो जाते हैं route handlers।"

<!-- topic: next-seo-middleware-auth -->
### How it works
- मेटाडेटा: export `metadata` या `generateMetadata()` पृष्ठों/लेआउट से → `<title>`, विवरण, Open Graph, विहित URLs।
- **Middleware** (`middleware.ts`) request के routes तक पहुंचने से पहले चलता है - रीडायरेक्ट, ऑथ cookie उपस्थिति जांच, आई18एन लोकेल रूटिंग, headers के लिए अच्छा है। यह तेज़ होना चाहिए (Edge runtime डिफ़ॉल्ट रूप से)।
- **Authentication**: store एक session में **httpOnly, Secure, SameSite** cookie; इसे रीडायरेक्ट के लिए middleware में सत्यापित करें और फिर से जहां डेटा एक्सेस किया गया है (गहराई से बचाव)। लाइब्रेरी: Auth.js, Lucia-style कस्टम sessions, या JWT के साथ `jose` (जैसा कि यह ऐप करता है)।

### Syntax
~~~tsx
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug);
  return { title: `${post.title} | Blog`, description: post.excerpt, openGraph: { images: [post.cover] } };
}
~~~

### Examples
**1. प्रामाणिक middleware returnTo के साथ (इस ऐप का पैटर्न)**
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

**2. डेटा स्तर में पुनः सत्यापित करें**
~~~ts
export async function requireUser() {
  const id = await verifySession((await cookies()).get("session")?.value);
  if (!id) throw new HttpError(401, "Not authenticated");
  return db.user.findUniqueOrThrow({ where: { id } });
}
~~~

### When to use
- प्रत्येक सार्वजनिक पृष्ठ पर मेटाडेटा; middleware क्रॉस-कटिंग रीडायरेक्ट के लिए; प्रत्येक संरक्षित query के लिए डेटा-लेयर जाँच।

### Benefits
- SEO और लिंक पूर्वावलोकन; लगातार अभिगम नियंत्रण; संरक्षित पृष्ठों की कोई फ्लैशिंग नहीं।

### Common mistakes
- केवल middleware में प्रमाणीकरण की जाँच की जा रही है; भारी DB कॉल middleware; अनियंत्रित `returnTo` के माध्यम से रीडायरेक्ट खोलें (केवल "/" से शुरू होने वाले पथों को अनुमति दें)।

### Interview answer
"मैं set प्रति पृष्ठ मेटाडेटा SEO और Open Graph. Middleware के लिए जेनरेटमेटाडेटा के साथ तेजी से क्रॉस-कटिंग चिंताओं को संभालता हूं जैसे रिटर्नटू के साथ अप्रमाणित उपयोगकर्ताओं को रीडायरेक्ट करना, लेकिन I session को फिर से route handlers और server कोड में सत्यापित करता हूं, क्योंकि middleware अकेले एक सुरक्षा सीमा नहीं है।"

<!-- topic: next-deployment -->
### How it works
विकल्प:
- वर्सेल - शून्य-कॉन्फ़िगरेशन, पूर्वावलोकन प्रति PR, एज नेटवर्क।
- स्व-होस्टेड - `output: "standalone"` न्यूनतम Node server (`.next/standalone/server.js`) → Docker → Nginx/ALB के पीछे, EC2/ECS/Kubernetes. उत्पन्न करता है
पर्यावरण variables: डिफ़ॉल्ट रूप से केवल सर्वर; build समय पर केवल `NEXT_PUBLIC_*` को browser बंडल में इनलाइन किया जाता है। स्वास्थ्य जांच का उपयोग करें और रिलीज़ के भाग के रूप में DB migrations चलाएँ।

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

**2. पर्यावरण variable नियम**
~~~bash
DATABASE_URL=...            # server only
NEXT_PUBLIC_API_BASE=...    # visible in the browser – never put secrets here
~~~

### When to use
- गति और पूर्वावलोकन के लिए वर्सेल; Docker/कंपनी के बुनियादी ढांचे के लिए स्टैंडअलोन (German उद्यमों में आम)।

### Benefits
- छोटी छवियां, प्रतिलिपि प्रस्तुत करने योग्य deployments, रहस्यों का स्पष्ट पृथक्करण।

### Common mistakes
- `NEXT_PUBLIC_*` में रहस्य; `.next/static` और `public` को स्टैंडअलोन छवि में कॉपी करना भूल जाना; `NEXT_PUBLIC_*` को runtime में बदलना और इसके लागू होने की उम्मीद करना (यह build पर बेक किया हुआ है)।

### Interview answer
"For self-hosting I use output standalone, a multi-stage Docker image running as a non-root user, and put it behind Nginx or a load balancer with health checks. Only NEXT_PUBLIC variables reach the browser and they're inlined at build time, so secrets always stay in server-only variables."

<!-- topic: proj-next-dashboard -->
### How it works
Build एक पूर्ण, पोर्टफोलियो-तैयार डैशबोर्ड (उदाहरण के लिए "Bookings Admin") Next.js App Router + TypeScript के साथ। मील के पत्थर (Projects में ट्रैक किए गए):
1. सेटअप - सख्त TS, ESLint, Prettier, CI (टाइपचेक + tests)।
2. प्रामाणिक - लॉगिन, httpकेवल session cookie, middleware सुरक्षा `/dashboard`।
3. टाइप किया गया API client - राशि-मान्य responses; लोड हो रहा है/त्रुटि/खाली states।
4. Table - फ़िल्टर, sorting, सर्वर-साइड पेजिनेशन, सभी URL में प्रतिबिंबित होते हैं।
5. प्रपत्र - साझा Zod schema और सुलभ त्रुटियों के साथ बनाएं/संपादित करें।
6. Tests - इकाई + component (RTL) + एक Playwright E2E प्रवाह।
7. उत्तरदायी और सुलभ - 360 पिक्सल पर काम करता है, Lighthouse a11y ≥ 90।
8. स्क्रीनशॉट के साथ + README तैनात करें।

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
**1. सर्वर-साइड पेजिनेशन द्वारा संचालित URL**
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

**2. फ़िल्टर component अद्यतन कर रहा है URL**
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
- आपके Month 2 पोर्टफोलियो प्रोजेक्ट के रूप में और टेक-होम-टास्क टेम्पलेट के रूप में।

### Benefits
- पूर्ण आधुनिक frontend stack German कंपनियों के उपयोग को प्रदर्शित करता है; testing अनुशासन दर्शाता है।

### Common mistakes
- Client-side pagination of thousands of rows; no tests; secrets in the repo; no README.

### Interview answer
"मैंने Next.js App Router के साथ एक व्यवस्थापक डैशबोर्ड बनाया: server components URL और query से सीधे database पढ़ें, एक छोटा सा client component search पैरामीटर को अपडेट करता है, फॉर्म Zod schema को API के साथ साझा करता है, और महत्वपूर्ण प्रवाह को Playwright द्वारा कवर किया जाता है। test CI में चल रहा है।"
