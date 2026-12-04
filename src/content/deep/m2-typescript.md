<!-- topic: ts-annotations -->
### How it works
TypeScript adds a **static type system** on top of JavaScript. The compiler (`tsc`) checks types and then **erases** them – the output is plain JS, so types cost nothing at runtime but also **do not validate runtime data**.
- **Annotation** – you write the type: `let age: number`.
- **Inference** – TS works it out: `let age = 30` → `number`.
- Basic types: `string`, `number`, `boolean`, `bigint`, `symbol`, `null`, `undefined`, arrays `T[]`, tuples `[string, number]`, `object`, `unknown`, `any`, `never`, `void`.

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
**1. Annotate boundaries, infer the rest**
~~~typescript
type Order = { id: string; amount: number; paid: boolean };

export function totalPaid(orders: Order[]): number {   // public API: annotated
  const paid = orders.filter((o) => o.paid);           // inferred: Order[]
  return paid.reduce((sum, o) => sum + o.amount, 0);   // inferred: number
}
~~~

**2. `unknown` vs `any`**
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
- Annotate function parameters, return types of exported functions, and public interfaces. Let inference handle local variables.

### Benefits
- Catches typos, wrong arguments and null bugs before deployment; enables autocompletion and safe refactoring.

### Common mistakes
- Using `any` to silence errors; over-annotating obvious locals; believing types validate API responses.

### Interview answer
"TypeScript adds static types that are checked at compile time and erased at runtime. I annotate boundaries – function parameters, exported return types, API shapes – and let inference handle locals. I prefer unknown over any for external data, and validate it at runtime."

<!-- topic: ts-interfaces-aliases -->
### How it works
Both describe object shapes:
| | `interface` | `type` alias |
|---|---|---|
| Object shapes | ✅ | ✅ |
| Unions / tuples / primitives | ❌ | ✅ |
| `extends` | ✅ `interface B extends A` | via intersection `A & {...}` |
| Declaration merging | ✅ (same name merges) | ❌ |
| Mapped / conditional types | ❌ | ✅ |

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
**1. Modelling an RBAC domain**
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

**2. Declaration merging (extending library types)**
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
- `interface` for object contracts that may be extended (public APIs, library augmentation).
- `type` for unions, tuples, function types, mapped/conditional types.

### Benefits
- Clear, reusable domain models shared between frontend and backend.

### Common mistakes
- Mixing styles randomly; using interfaces where a union is needed.

### Interview answer
"Both describe object shapes. Interfaces support extends and declaration merging, which is useful for augmenting library types like Express Request. Type aliases are more flexible: unions, tuples, mapped and conditional types. I use interfaces for object contracts and types for everything else, consistently per codebase."

<!-- topic: ts-union-intersection -->
### How it works
- **Union `A | B`** – the value is one of several types; you can only use members common to all until you narrow.
- **Intersection `A & B`** – the value has all members of both.
- **Literal types** – exact values: `"GET" | "POST"`.
- **Discriminated union** – each member has a common literal field (`kind`, `type`, `status`) so TS can narrow safely.

### Syntax
~~~typescript
type Id = string | number;
type Timestamped = { createdAt: Date };
type Entity = { id: Id } & Timestamped;
type Method = "GET" | "POST" | "PUT" | "DELETE";
~~~

### Examples
**1. API result modelling**
~~~typescript
type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status: number };

function render(r: ApiResult<{ name: string }>) {
  if (r.ok) return `Hello ${r.data.name}`;   // r is the success branch here
  return `Error ${r.status}: ${r.error}`;     // r is the failure branch here
}
~~~

**2. Payment state machine**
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
Impossible states (a "paid" payment without `transactionId`) can't even be constructed.

### When to use
- API responses, UI states (loading / error / success), events, reducers, state machines.

### Benefits
- "Make illegal states unrepresentable" – the compiler enforces business rules.

### Common mistakes
- Using many optional fields (`data?`, `error?`) instead of a discriminated union.

### Interview answer
"A union means one of several types, an intersection means all of them. My favourite pattern is the discriminated union with a literal status field – for API results or payment states – because TypeScript narrows each branch and impossible states can't be built."

<!-- topic: ts-narrowing -->
### How it works
**Narrowing** refines a broad type to a specific one inside a code branch. Built-in narrowing:
- `typeof x === "string"`, `x instanceof Date`, `"key" in obj`, equality (`x === null`), truthiness, discriminant checks (`r.kind === "a"`).
- **Custom type guards**: `function isUser(x: unknown): x is User`.
- **Assertion functions**: `function assert(cond): asserts cond`.
- **Exhaustiveness**: assign the leftover to `never` – adding a new union member makes the compiler point at every switch you forgot.

### Syntax
~~~typescript
function format(value: string | number | Date) {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return value.toFixed(2);
  return value.toISOString();   // only Date is left
}
~~~

### Examples
**1. Custom guard for webhook payloads**
~~~typescript
type OrderEvent = { type: "order.created"; orderId: string };
type RefundEvent = { type: "refund.created"; refundId: string; amount: number };
type Event = OrderEvent | RefundEvent;

function isEvent(x: unknown): x is Event {
  return typeof x === "object" && x !== null && "type" in x &&
    (x.type === "order.created" || x.type === "refund.created");
}
~~~

**2. Exhaustive switch with never**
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
- Handling unions, external data, optional values, event handlers.

### Benefits
- Precise types without casts; compiler-enforced completeness.

### Common mistakes
- Using `as` casts instead of narrowing; type guards that lie (return true for invalid data).

### Interview answer
"Narrowing refines union types with typeof, instanceof, in, equality and discriminant checks. For external data I write type-guard functions, and I make switches exhaustive by passing the default case to a function that takes never – so adding a new variant produces compile errors everywhere it isn't handled."

<!-- topic: ts-generics -->
### How it works
**Generics** are type parameters – placeholders filled in when a function/class/type is used. They keep the **relationship** between input and output types.
- Constraints: `<T extends { id: string }>` – T must have at least an `id`.
- Defaults: `<T = unknown>`.
- `keyof` constraints: `<T, K extends keyof T>`.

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
**1. Type-safe property picker**
~~~typescript
function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((i) => i[key]);
}
const users = [{ name: "A", age: 30 }, { name: "B", age: 25 }];
const ages = pluck(users, "age");     // number[]
// pluck(users, "salary");            // ❌ compile error – not a key
~~~

**2. Generic paginated fetch**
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
- Reusable utilities, data structures, API clients, repositories, reusable components (tables, selects).

### Benefits
- Write once, type-safe for every use; no `any`.

### Common mistakes
- Generics that are used only once (pointless); over-complex type gymnastics; forgetting constraints.

### Interview answer
"Generics are type parameters that preserve the relationship between inputs and outputs – a first<T> function returns the element type of whatever array you pass. I use constraints like T extends { id: string } and keyof to make APIs such as repositories, typed fetch clients and table components fully type-safe."

<!-- topic: ts-utility-types -->
### How it works
Built-in generic helpers that transform existing types:
| Utility | Result |
|---|---|
| `Partial<T>` | all properties optional |
| `Required<T>` | all required |
| `Readonly<T>` | all readonly |
| `Pick<T, K>` | only keys K |
| `Omit<T, K>` | all except K |
| `Record<K, V>` | object with keys K and values V |
| `ReturnType<F>` / `Parameters<F>` | function return / parameter types |
| `Awaited<T>` | unwraps Promise |
| `NonNullable<T>` | removes null/undefined |
| `Extract<T, U>` / `Exclude<T, U>` | filter union members |

### Syntax
~~~typescript
interface User { id: string; name: string; email: string; passwordHash: string; createdAt: Date }

type PublicUser = Omit<User, "passwordHash">;
type CreateUserInput = Pick<User, "name" | "email"> & { password: string };
type UpdateUserInput = Partial<Pick<User, "name" | "email">>;
type UsersById = Record<string, PublicUser>;
~~~

### Examples
**1. Derive types from functions**
~~~typescript
async function getDashboard(userId: string) {
  return { user: { id: userId, name: "V" }, stats: { bookings: 3 } };
}
type Dashboard = Awaited<ReturnType<typeof getDashboard>>; // { user: {...}; stats: {...} }
type DashboardArgs = Parameters<typeof getDashboard>;      // [userId: string]
~~~

**2. Exhaustive maps with Record**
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
- DTOs (create/update/response), config maps, deriving types from implementations.

### Benefits
- Single source of truth – change the entity once, all derived types update.

### Common mistakes
- Re-declaring similar interfaces by hand; `Partial` hiding required business fields.

### Interview answer
"I derive types instead of duplicating them: Omit for public DTOs without sensitive fields, Partial of Pick for PATCH bodies, Record for exhaustive maps, and Awaited<ReturnType<typeof fn>> to type results from implementations. One entity type then drives all its variants."

<!-- topic: ts-conditional-mapped -->
### How it works
- **`keyof T`** – union of T's keys.
- **`typeof value`** (in type position) – the type of a value.
- **Indexed access** – `T["key"]`, `T[number]` for array elements.
- **Mapped types** – `{ [K in keyof T]: ... }` transform every property (with `?`, `readonly`, `-?` modifiers and `as` key remapping).
- **Conditional types** – `T extends U ? X : Y`, distributive over unions; **`infer`** extracts types.
- **Template literal types** – `` `on${Capitalize<E>}` ``.

### Syntax
~~~typescript
const ROLES = ["admin", "staff", "customer"] as const;
type Role = (typeof ROLES)[number];                     // "admin" | "staff" | "customer"

type Nullable<T> = { [K in keyof T]: T[K] | null };
type Unwrap<T> = T extends Promise<infer U> ? U : T;    // Unwrap<Promise<number>> = number
type Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };
~~~

### Examples
**1. Implement built-ins yourself (interview)**
~~~typescript
type MyPartial<T> = { [K in keyof T]?: T[K] };
type MyPick<T, K extends keyof T> = { [P in K]: T[P] };
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
type MyExclude<T, U> = T extends U ? never : T;         // distributive
~~~

**2. Typed event emitter**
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
- Libraries, typed config/event systems, deriving union types from constants (`as const`).

### Benefits
- Types stay in sync with values automatically; extremely precise APIs.

### Common mistakes
- Overusing advanced types in application code (hard to read); forgetting `as const`.

### Interview answer
"keyof gives a union of keys and typeof lifts a value into a type, so with as const I derive literal unions from arrays. Mapped types transform every property – that's how Partial and Readonly are built – and conditional types with infer extract inner types like Promise results. I use them mostly in shared libraries, typed event maps and configuration."

<!-- topic: ts-strict-apis -->
### How it works
- `"strict": true` enables `strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`, `strictBindCallApply`, `useUnknownInCatchVariables` and more. Extra useful flags: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`.
- Types disappear at runtime, so data from **outside** (HTTP bodies, env vars, `localStorage`, third-party APIs) must be **validated at runtime**. **Zod** defines a schema once and gives both validation and the TS type (`z.infer`).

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
**1. Validate a request body (API route)**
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
This application validates every API request exactly like this.

**2. Validate environment variables at startup**
~~~typescript
const Env = z.object({
  DATABASE_URL: z.string().url(),
  SESSION_SECRET: z.string().min(32),
  PORT: z.coerce.number().default(3000),
});
export const env = Env.parse(process.env);   // crash early with a clear message
~~~

**3. Typed fetch that validates responses**
~~~typescript
async function getJson<S extends z.ZodTypeAny>(url: string, schema: S): Promise<z.infer<S>> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return schema.parse(await res.json());
}
const user = await getJson("/api/me", z.object({ id: z.string(), name: z.string() }));
~~~

### When to use
- Every system boundary: API input, third-party responses, env config, form data, message queues.

### Benefits
- End-to-end type safety; bad data rejected early with clear errors; no duplicated type definitions.

### Common mistakes
- `as User` casts on `await res.json()`; validating only on the client; not enabling strict mode.

### Interview answer
"I run TypeScript in strict mode, plus noUncheckedIndexedAccess. Since types are erased, I validate all external data at runtime with Zod and infer the TypeScript type from the schema, so there's one source of truth – for request bodies, environment variables and third-party API responses."
