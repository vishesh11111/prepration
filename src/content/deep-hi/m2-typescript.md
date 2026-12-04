<!-- topic: ts-annotations -->
### How it works
TypeScript JavaScript के शीर्ष पर एक स्थिर type प्रणाली जोड़ता है। compiler (`tsc`) types की जांच करता है और फिर उन्हें मिटा देता है - output सादा है JS, इसलिए types की कीमत runtime पर कुछ भी नहीं है, लेकिन runtime डेटा को मान्य भी नहीं करता है।
- एनोटेशन - आप type: `let age: number` लिखें।
- अनुमान - TS इसे कार्यान्वित करता है: `let age = 30` → `number`।
- मूल types: `string`, `number`, `boolean`, `bigint`, `symbol`, `null`, `undefined`, arrays `T[]`, tuples `[string, number]`, `object`, `unknown`, `any`, `never`, `void`।

### Syntax
~~~typescript
let city: string = "Berlin";
const ports: number[] = [80, 443];
const pair: [string, number] = ["age", 30];        // tuple
function add(a: number, b: number): number { return a + b; }
const greet = (name: string, title?: string): string => `Hi ${title ?? ""} ${name}`;
let anything: unknown = JSON.parse("{}");          // must narrow before use
~~~

### Examples
**1. सीमाओं को एनोटेट करें, अनुमान लगाएं rest**
~~~typescript
type Order = { id: string; amount: number; paid: boolean };

export function totalPaid(orders: Order[]): number {   // public API: annotated
  const paid = orders.filter((o) => o.paid);           // inferred: Order[]
  return paid.reduce((sum, o) => sum + o.amount, 0);   // inferred: number
}
~~~

**2. `unknown` बनाम `any`**
~~~typescript
function parse(json: string): unknown { return JSON.parse(json); }

const data = parse('{"name":"V"}');
// data.name;                      // ❌ error: 'data' is of type 'unknown'
if (typeof data === "object" && data !== null && "name" in data) {
  console.log((data as { name: string }).name);   // ✅ after narrowing
}
const loose: any = parse("{}");
loose.foo.bar.baz;                 // compiles, crashes at runtime – avoid `any`
~~~

### When to use
- function parameters, return types का exported functions, और सार्वजनिक interfaces पर टिप्पणी करें। अनुमान को स्थानीय variables संभालने दें।

### Benefits
- टाइपो को पकड़ता है, गलत arguments और null bugs से पहले deployment; स्वत: पूर्णता और सुरक्षित सक्षम बनाता है refactoring।

### Common mistakes
- त्रुटियों को शांत करने के लिए `any` का उपयोग करना; स्पष्ट स्थानीय लोगों की अत्यधिक व्याख्या करना; विश्वास करना types मान्य करना API responses।

### Interview answer
"TypeScript स्थैतिक जोड़ता है types जिन्हें संकलन समय पर जांचा जाता है और runtime पर मिटा दिया जाता है। मैं सीमाओं को एनोटेट करता हूं - function parameters, exported return types, API आकार - और अनुमान को स्थानीय लोगों को संभालने देता हूं। मैं बाहरी डेटा के लिए अज्ञात को प्राथमिकता देता हूं, और इसे runtime पर मान्य करता हूं।"

<!-- topic: ts-interfaces-aliases -->
### How it works
दोनों object आकृतियों का वर्णन करते हैं:
| | `interface` | `type` उपनाम |
|---|---|---|
| Object आकृतियाँ | ✅ | ✅ |
| संघ / tuples / आदिम | ❌ | ✅ |
| `extends` | ✅ `interface B extends A` | चौराहे से होकर `A & {...}` |
| घोषणा विलय | ✅ (समान नाम merges) | ❌ |
| Mapped / सशर्त types | ❌ | ✅ |

### Syntax
~~~typescript
interface User {
  readonly id: string;          // cannot be reassigned
  name: string;
  email?: string;               // optional
}
interface Admin extends User { permissions: string[] }

type Status = "active" | "blocked";            // union – only possible with `type`
type Point = { x: number; y: number };
type Point3D = Point & { z: number };           // intersection
~~~

### Examples
**1. RBAC डोमेन की मॉडलिंग करना**
~~~typescript
type Role = "admin" | "staff" | "customer";
type Permission = "booking:read" | "booking:write" | "user:manage";

interface Account {
  id: string;
  email: string;
  role: Role;
}
const POLICY: Record<Role, Permission[]> = {
  admin: ["booking:read", "booking:write", "user:manage"],
  staff: ["booking:read", "booking:write"],
  customer: ["booking:read"],
};
const can = (a: Account, p: Permission) => POLICY[a.role].includes(p);
~~~

**2. घोषणा विलय (विस्तार library types)**
~~~typescript
// types/express.d.ts – add `user` to Express Request
declare global {
  namespace Express {
    interface Request { user?: { id: string; role: Role } }
  }
}
export {};
~~~

### When to use
- `interface` के लिए object अनुबंध जिन्हें बढ़ाया जा सकता है (सार्वजनिक APIs, library वृद्धि)।
- `type` यूनियनों के लिए, tuples, function types, mapped/सशर्त types।

### Benefits
- frontend और backend के बीच साझा किए गए स्पष्ट, पुन: प्रयोज्य डोमेन मॉडल।

### Common mistakes
- शैलियों को बेतरतीब ढंग से मिलाना; जहां संघ की आवश्यकता हो वहां interfaces का उपयोग करें।

### Interview answer
"दोनों object आकृतियों का वर्णन करते हैं। Interfaces समर्थन विस्तार और घोषणा विलय, जो library types को बढ़ाने के लिए उपयोगी है जैसे Express Request. Type उपनाम अधिक लचीले हैं: संघ, tuples, mapped और सशर्त types। मैं object अनुबंधों के लिए interfaces और हर चीज के लिए types का उपयोग करता हूं अन्यथा, लगातार प्रति कोडबेस।"

<!-- topic: ts-union-intersection -->
### How it works
- **संघ `A | B`** – the value is one of several types; you can only use members common to all until you narrow.
- **चौराहा `A & B`** – the value has all members of both.
- शाब्दिक types - सटीक values: `"GET" | "POST"`।
- विभेदित संघ - प्रत्येक सदस्य का एक सामान्य शाब्दिक क्षेत्र होता है (`kind`, `type`, `status`) इसलिए TS सुरक्षित रूप से संकीर्ण हो सकता है।

### Syntax
~~~typescript
type Id = string | number;
type Timestamped = { createdAt: Date };
type Entity = { id: Id } & Timestamped;
type Method = "GET" | "POST" | "PUT" | "DELETE";
~~~

### Examples
**1. API परिणाम मॉडलिंग**
~~~typescript
type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status: number };

function render(r: ApiResult<{ name: string }>) {
  if (r.ok) return `Hello ${r.data.name}`;   // r is the success branch here
  return `Error ${r.status}: ${r.error}`;     // r is the failure branch here
}
~~~

**2. भुगतान state मशीन**
~~~typescript
type Payment =
  | { status: "pending"; createdAt: Date }
  | { status: "paid"; paidAt: Date; transactionId: string }
  | { status: "failed"; reason: string };

function describe(p: Payment): string {
  switch (p.status) {
    case "pending": return "Waiting for payment";
    case "paid": return `Paid (${p.transactionId})`;
    case "failed": return `Failed: ${p.reason}`;
  }
}
~~~
असंभव states (`transactionId` के बिना "paid" भुगतान) का निर्माण भी नहीं किया जा सकता है।

### When to use
- API responses, UI states (लोडिंग / त्रुटि / सफलता), events, reducers, state मशीनें।

### Benefits
- "अवैध states को अप्रतिनिधित्व योग्य बनाएं" - compiler व्यावसायिक नियमों को लागू करता है।

### Common mistakes
- विभेदित संघ के बजाय कई वैकल्पिक फ़ील्ड (`data?`, `error?`) का उपयोग करना।

### Interview answer
"एक संघ का अर्थ है कई में से एक types, एक प्रतिच्छेदन का अर्थ है उन सभी को। मेरा पसंदीदा पैटर्न एक शाब्दिक स्थिति फ़ील्ड के साथ भेदभावपूर्ण संघ है - API परिणाम या भुगतान के लिए states - क्योंकि TypeScript प्रत्येक branch को संकीर्ण करता है और असंभव states का निर्माण नहीं किया जा सकता है।"

<!-- topic: ts-narrowing -->
### How it works
संकीर्णता एक व्यापक type को एक कोड branch के अंदर एक विशिष्ट में परिष्कृत करती है। अंतर्निर्मित संकुचन:
- `typeof x === "string"`, `x instanceof Date`, `"key" in obj`, समानता (`x === null`), सत्यता, विभेदक जांच (`r.kind === "a"`)।
- **कस्टम type गार्ड**: `function isUser(x: unknown): x is User`.
- दावा functions: `function assert(cond): asserts cond`।
- थकावट: बचे हुए को `never` को सौंपें - एक नया यूनियन सदस्य जोड़ने से आपके द्वारा भूले गए प्रत्येक स्विच पर compiler बिंदु बन जाता है।

### Syntax
~~~typescript
function format(value: string | number | Date) {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return value.toFixed(2);
  return value.toISOString();   // only Date is left
}
~~~

### Examples
**1. वेबहुक के लिए कस्टम गार्ड payloads**
~~~typescript
type OrderEvent = { type: "order.created"; orderId: string };
type RefundEvent = { type: "refund.created"; refundId: string; amount: number };
type Event = OrderEvent | RefundEvent;

function isEvent(x: unknown): x is Event {
  return typeof x === "object" && x !== null && "type" in x &&
    (x.type === "order.created" || x.type === "refund.created");
}
~~~

**2. कभी नहीं के साथ संपूर्ण स्विच**
~~~typescript
function assertNever(x: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(x)}`);
}
function handle(e: Event) {
  switch (e.type) {
    case "order.created": return fulfil(e.orderId);
    case "refund.created": return refund(e.refundId, e.amount);
    default: return assertNever(e);   // compile error if a new event type is added
  }
}
~~~

**3. Assertion function**
~~~typescript
function assertDefined<T>(v: T, msg: string): asserts v is NonNullable<T> {
  if (v === null || v === undefined) throw new Error(msg);
}
const user = users.find((u) => u.id === id);
assertDefined(user, "User not found");
user.name; // ✅ no longer possibly undefined
~~~

### When to use
- यूनियनों को संभालना, बाहरी डेटा, वैकल्पिक values, event handlers।

### Benefits
- सटीक types बिना कास्ट के; संकलक-प्रवर्तित पूर्णता।

### Common mistakes
- संकुचन के बजाय `as` कास्ट का उपयोग करना; type झूठ बोलने से बचता है (return अमान्य डेटा के लिए सही है)।

### Interview answer
"संकीर्णन union types को टाइपऑफ़, इंस्टाऑफ़, इन, समानता और विभेदक जांच के साथ परिष्कृत करता है। बाहरी डेटा के लिए I टाइप-गार्ड लिखें functions, और I डिफ़ॉल्ट केस को function में पास करके स्विच को संपूर्ण बनाएं, जिसमें कभी समय नहीं लगता - इसलिए एक नया संस्करण जोड़ने से हर जगह संकलन त्रुटियां उत्पन्न होती हैं, जहां इसे संभाला नहीं जाता है।"

<!-- topic: ts-generics -->
### How it works
**Generics** हैं type parameters - प्लेसहोल्डर तब भरे जाते हैं जब function/class/type का उपयोग किया जाता है। वे input और output types के बीच संबंध रखते हैं।
- बाधाएँ: `<T extends { id: string }>` - टी के पास कम से कम एक `id` होना चाहिए।
- डिफ़ॉल्ट: `<T = unknown>`।
- `keyof` बाधाएं: `<T, K extends keyof T>`।

### Syntax
~~~typescript
function first<T>(items: T[]): T | undefined { return items[0]; }
const n = first([1, 2, 3]);        // T inferred as number
const s = first(["a", "b"]);       // T inferred as string

interface ApiResponse<T> { data: T; page: number }
class Repository<T extends { id: string }> {
  private items = new Map<string, T>();
  save(item: T) { this.items.set(item.id, item); }
  find(id: string): T | undefined { return this.items.get(id); }
}
~~~

### Examples
**1. टाइप-सुरक्षित property पिकर**
~~~typescript
function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((i) => i[key]);
}
const users = [{ name: "A", age: 30 }, { name: "B", age: 25 }];
const ages = pluck(users, "age");     // number[]
// pluck(users, "salary");            // ❌ compile error – not a key
~~~

**2. Generic पृष्ठांकित फ़ेच**
~~~typescript
async function fetchPage<T>(url: string, page = 1): Promise<{ items: T[]; next: number | null }> {
  const res = await fetch(`${url}?page=${page}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<{ items: T[]; next: number | null }>;
}
type Booking = { id: string; room: string };
const { items } = await fetchPage<Booking>("/api/bookings"); // items: Booking[]
~~~

**3. Generic React component**
~~~tsx
type ListProps<T> = { items: T[]; render: (item: T) => React.ReactNode; getKey: (item: T) => string };
function List<T>({ items, render, getKey }: ListProps<T>) {
  return <ul>{items.map((i) => <li key={getKey(i)}>{render(i)}</li>)}</ul>;
}
~~~

### When to use
- पुन: प्रयोज्य उपयोगिताएँ, data structures, API clients, रिपॉजिटरी, पुन: प्रयोज्य components (tables, चयन)।

### Benefits
- एक बार लिखें, हर उपयोग के लिए टाइप-सुरक्षित; नहीं `any`.

### Common mistakes
- Generics जिनका उपयोग केवल एक बार किया जाता है (व्यर्थ); अति-जटिल type जिम्नास्टिक; बाधाओं को भूल जाना.

### Interview answer
"Generics are type parameters that preserve the relationship between inputs and outputs – a first<T> function returns the element type of whatever array you pass. I use constraints like T extends { id: string } and keyof to make APIs such as repositories, typed fetch clients and table components fully type-safe."

<!-- topic: ts-utility-types -->
### How it works
अंतर्निहित generic सहायक जो मौजूदा types को बदलते हैं:
| उपयोगिता | परिणाम |
|---|---|
| `Partial<T>` | सभी गुण वैकल्पिक |
| `Required<T>` | सभी आवश्यक |
| `Readonly<T>` | सभी केवल पढ़ने के लिए |
| `Pick<T, K>` | केवल keys K |
| `Omit<T, K>` | K को छोड़कर सभी |
| `Record<K, V>` | object के साथ keys K और values V |
| `ReturnType<F>` / `Parameters<F>` | function return / parameter types |
| `Awaited<T>` | खोलना Promise |
| `NonNullable<T>` | null/undefined को हटाता है |
| `Extract<T, U>` / `Exclude<T, U>` | संघ के सदस्यों को फ़िल्टर करें |

### Syntax
~~~typescript
interface User { id: string; name: string; email: string; passwordHash: string; createdAt: Date }

type PublicUser = Omit<User, "passwordHash">;
type CreateUserInput = Pick<User, "name" | "email"> & { password: string };
type UpdateUserInput = Partial<Pick<User, "name" | "email">>;
type UsersById = Record<string, PublicUser>;
~~~

### Examples
**1. functions से types प्राप्त करें**
~~~typescript
async function getDashboard(userId: string) {
  return { user: { id: userId, name: "V" }, stats: { bookings: 3 } };
}
type Dashboard = Awaited<ReturnType<typeof getDashboard>>; // { user: {...}; stats: {...} }
type DashboardArgs = Parameters<typeof getDashboard>;      // [userId: string]
~~~

**2. संपूर्ण maps के साथ Record**
~~~typescript
type Status = "draft" | "published" | "archived";
const LABEL: Record<Status, string> = {
  draft: "Entwurf",
  published: "Veröffentlicht",
  archived: "Archiviert",   // removing a key → compile error
};
~~~

**3. Filtering unions**
~~~typescript
type Event = "click" | "scroll" | "keydown" | "keyup";
type KeyEvent = Extract<Event, `key${string}`>;   // "keydown" | "keyup"
type NonKey = Exclude<Event, KeyEvent>;           // "click" | "scroll"
~~~

### When to use
- DTOs (बनाएं/अपडेट करें/response), कॉन्फ़िगरेशन maps, कार्यान्वयन से types प्राप्त करें।

### Benefits
- एकल source of truth - इकाई को एक बार बदलें, सभी व्युत्पन्न types अद्यतन।

### Common mistakes
- समान interfaces को हाथ से पुनः घोषित करना; `Partial` आवश्यक व्यावसायिक क्षेत्रों को छिपाना।

### Interview answer
"मैं उन्हें डुप्लिकेट करने के बजाय types प्राप्त करता हूं: Omit सार्वजनिक के लिए DTOs बिना संवेदनशील क्षेत्रों के, Partial के लिए Pick के लिए PATCH निकाय, Record संपूर्ण के लिए maps, और Awaited<ReturnType<टाइपऑफ एफएन>> से type कार्यान्वयन से परिणाम। एक इकाई type फिर अपने सभी वेरिएंट चलाती है।"

<!-- topic: ts-conditional-mapped -->
### How it works
- `keyof T` - T का keys का मिलन।
- `typeof value` (type स्थिति में) - value का type।
- Indexed पहुंच - `T["key"]`, `T[number]` array तत्वों के लिए।
- Mapped types - `{ [K in keyof T]: ... }` प्रत्येक property को रूपांतरित करें (`?`, `readonly`, `-?` संशोधक और `as` key रीमैपिंग के साथ)।
- सशर्त types - `T extends U ? X : Y`, यूनियनों पर वितरणात्मक; `infer` अंश types।
- **टेम्पलेट शाब्दिक types** – `` `on${Capitalize<E>}` ``.

### Syntax
~~~typescript
const ROLES = ["admin", "staff", "customer"] as const;
type Role = (typeof ROLES)[number];                     // "admin" | "staff" | "customer"

type Nullable<T> = { [K in keyof T]: T[K] | null };
type Unwrap<T> = T extends Promise<infer U> ? U : T;    // Unwrap<Promise<number>> = number
type Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };
~~~

### Examples
**1. बिल्ट-इन स्वयं लागू करें (साक्षात्कार)**
~~~typescript
type MyPartial<T> = { [K in keyof T]?: T[K] };
type MyPick<T, K extends keyof T> = { [P in K]: T[P] };
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
type MyExclude<T, U> = T extends U ? never : T;         // distributive
~~~

**2. टाइप किया गया event एमिटर**
~~~typescript
type Events = { login: { userId: string }; logout: undefined; error: Error };

class TypedEmitter<E extends Record<string, unknown>> {
  private handlers: { [K in keyof E]?: ((payload: E[K]) => void)[] } = {};
  on<K extends keyof E>(event: K, fn: (payload: E[K]) => void) {
    (this.handlers[event] ??= []).push(fn);
  }
  emit<K extends keyof E>(event: K, payload: E[K]) {
    this.handlers[event]?.forEach((fn) => fn(payload));
  }
}
const bus = new TypedEmitter<Events>();
bus.on("login", (p) => p.userId);         // p is { userId: string }
// bus.emit("login", { id: "x" });         // ❌ wrong payload shape
~~~

### When to use
- लाइब्रेरीज़, टाइप की गई कॉन्फ़िगरेशन/event प्रणालियाँ, union types को स्थिरांक (`as const`) से प्राप्त करती हैं।

### Benefits
- Types स्वचालित रूप से values के साथ समन्वयित रहें; अत्यंत सटीक APIs।

### Common mistakes
- एप्लिकेशन कोड में उन्नत types का अत्यधिक उपयोग करना (पढ़ने में कठिन); भूल जाना `as const`।

### Interview answer
"कीओफ़ keys का एक संघ देता है और टाइपोफ़ एक value को एक type में उठाता है, इसलिए कॉन्स्ट के साथ I arrays से शाब्दिक संघ प्राप्त होता है। Mapped types प्रत्येक property को रूपांतरित करता है - इस तरह Partial और Readonly का निर्माण होता है - और सशर्त types आंतरिक निष्कर्ष के साथ types Promise परिणाम। मैं उनका उपयोग ज्यादातर साझा पुस्तकालयों, टाइप किए गए event maps और कॉन्फ़िगरेशन में करता हूं।"

<!-- topic: ts-strict-apis -->
### How it works
- `"strict": true` `strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`, `strictBindCallApply`, `useUnknownInCatchVariables` और बहुत कुछ सक्षम करता है। अतिरिक्त उपयोगी झंडे: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`।
- Types runtime पर गायब हो जाता है, इसलिए बाहर से डेटा (HTTP निकाय, एनवी संस्करण, `localStorage`, तृतीय-पक्ष APIs) को runtime पर मान्य किया जाना चाहिए। ज़ॉड एक बार schema को परिभाषित करता है और validation और TS type (`z.infer`) दोनों देता है।

### Syntax
~~~typescript
import { z } from "zod";

const CreateBooking = z.object({
  roomId: z.string().cuid(),
  from: z.coerce.date(),
  to: z.coerce.date(),
  guests: z.number().int().min(1).max(6),
}).refine((b) => b.to > b.from, { message: "End must be after start", path: ["to"] });

type CreateBooking = z.infer<typeof CreateBooking>;  // TS type from the schema
~~~

### Examples
**1. request body (API route) को सत्यापित करें**
~~~typescript
export async function POST(req: Request) {
  const parsed = CreateBooking.safeParse(await req.json());
  if (!parsed.success) {
    return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  }
  const booking = await createBooking(parsed.data);   // parsed.data is fully typed
  return Response.json(booking, { status: 201 });
}
~~~
यह एप्लिकेशन हर API request को बिल्कुल इसी तरह मान्य करता है।

**2. स्टार्टअप पर वातावरण variables को मान्य करें**
~~~typescript
const Env = z.object({
  DATABASE_URL: z.string().url(),
  SESSION_SECRET: z.string().min(32),
  PORT: z.coerce.number().default(3000),
});
export const env = Env.parse(process.env);   // crash early with a clear message
~~~

**3. टाइप किया गया फ़ेच जो मान्य करता है responses**
~~~typescript
async function getJson<S extends z.ZodTypeAny>(url: string, schema: S): Promise<z.infer<S>> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return schema.parse(await res.json());
}
const user = await getJson("/api/me", z.object({ id: z.string(), name: z.string() }));
~~~

### When to use
- प्रत्येक सिस्टम सीमा: API input, तृतीय-पक्ष responses, एनवी कॉन्फ़िगरेशन, फॉर्म डेटा, message queues।

### Benefits
- शुरू से अंत तक type safety; खराब डेटा स्पष्ट त्रुटियों के साथ जल्दी खारिज कर दिया गया; कोई दोहराई गई type परिभाषाएँ नहीं।

### Common mistakes
- `as User` `await res.json()` पर डाली जाती है; केवल client पर मान्य करना; सख्त मोड सक्षम नहीं किया जा रहा है.

### Interview answer
"मैं TypeScript को स्ट्रिक्ट मोड में चलाता हूं, साथ ही अनचेक्डइंडेक्सेडएक्सेस भी नहीं। चूंकि types मिटा दिए जाते हैं, I runtime पर सभी बाहरी डेटा को Zod से मान्य करते हैं और schema से TypeScript type का अनुमान लगाते हैं, इसलिए एक source of truth है - request निकायों, पर्यावरण variables और तीसरे पक्ष के लिए API responses।"
