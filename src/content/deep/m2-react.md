<!-- topic: react-components-props-state -->
### How it works
- A **component** is a function that returns UI (JSX) from inputs.
- **Props** are inputs passed by the parent – read-only.
- **State** (`useState`) is data owned by the component; updating it schedules a **re-render**.
- Data flows **down** via props; events flow **up** via callback props. Shared state is **lifted** to the closest common parent.
- **Derived state** (computable from props/state) should be calculated during render, not stored.

### Syntax
~~~tsx
type CounterProps = { label: string; step?: number };

function Counter({ label, step = 1 }: CounterProps) {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount((c) => c + step)}>
      {label}: {count}
    </button>
  );
}
~~~

### Examples
**1. Lifting state up**
~~~tsx
function TemperatureInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <input value={value} onChange={(e) => onChange(e.target.value)} />;
}
function Converter() {
  const [celsius, setCelsius] = useState("20");
  const fahrenheit = (Number(celsius) * 9) / 5 + 32;        // derived – not state
  return (
    <>
      <TemperatureInput value={celsius} onChange={setCelsius} />
      <p>{fahrenheit.toFixed(1)} °F</p>
    </>
  );
}
~~~

**2. Avoid duplicated/derived state**
~~~tsx
// ❌ filteredItems stored in state – gets out of sync
const [items, setItems] = useState<Item[]>([]);
const [filtered, setFiltered] = useState<Item[]>([]);

// ✅ compute it
const [query, setQuery] = useState("");
const visible = items.filter((i) => i.name.toLowerCase().includes(query.toLowerCase()));
~~~

**3. Immutable state updates**
~~~tsx
setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
setTodos((prev) => [...prev, newTodo]);
setTodos((prev) => prev.filter((t) => t.id !== id));
~~~

### When to use
- Every UI piece; keep components small and focused (one responsibility).

### Benefits
- Predictable UI = function of state; reusable building blocks.

### Common mistakes
- Mutating state (`todos.push(x); setTodos(todos)` – no re-render), storing derived data, prop drilling 5 levels deep.

### Interview answer
"Props are read-only inputs from the parent; state is data the component owns, and setting it triggers a re-render. Data flows down and events flow up through callbacks. I keep state minimal, compute derived values during render, lift shared state to the nearest common parent and always update immutably."

<!-- topic: react-hooks-effects -->
### How it works
Hooks add state and lifecycle features to function components. **Rules of hooks**: call them only at the top level of components/custom hooks (never in loops, conditions or nested functions), so React can match them by call order.

`useEffect(setup, deps)`:
- Runs **after** the browser paints.
- Re-runs when a value in `deps` changes (`[]` = only on mount).
- The **cleanup** function runs before the next run and on unmount.
- Purpose: **synchronise with external systems** (subscriptions, timers, network, DOM APIs) – not for computing values.
- In development **Strict Mode** mounts → unmounts → mounts again to reveal missing cleanups.

### Syntax
~~~tsx
useEffect(() => {
  const id = setInterval(tick, 1000);    // setup
  return () => clearInterval(id);        // cleanup
}, []);                                  // dependencies
~~~

### Examples
**1. Fetch with race-condition protection**
~~~tsx
function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setUser(null);
    fetch(`/api/users/${userId}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(setUser)
      .catch((e) => { if (e.name !== "AbortError") setError(e.message); });
    return () => controller.abort();     // switching user cancels the old request
  }, [userId]);

  if (error) return <p role="alert">{error}</p>;
  return user ? <h1>{user.name}</h1> : <p>Loading…</p>;
}
~~~

**2. Subscribing to a browser API**
~~~tsx
function useOnlineStatus() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}
~~~

**3. Effects must return a function or nothing**
~~~tsx
useEffect(() => ref.current?.focus(), []);   // ⚠️ returns whatever focus() returns
useEffect(() => { ref.current?.focus(); }, []); // ✅ block body returns undefined
// Returning a non-function causes "destroy is not a function" – the bug fixed in this app's chat.
~~~

**4. You might not need an effect**
~~~tsx
// ❌ effect to derive state
useEffect(() => setFullName(`${first} ${last}`), [first, last]);
// ✅ compute during render
const fullName = `${first} ${last}`;
~~~

### When to use
- Timers, subscriptions, event listeners, manual DOM work, data fetching (or better: a data library).

### Benefits
- Declarative synchronisation that automatically cleans up.

### Common mistakes
- Missing dependencies (stale values), missing cleanup (leaks, duplicate listeners), using effects for derived data, async function as the effect callback (`useEffect(async () => …)` returns a Promise).

### Interview answer
"Hooks must be called unconditionally at the top level. useEffect synchronises a component with an external system after render: it re-runs when dependencies change and its cleanup runs before the next run and on unmount. I cancel requests with AbortController to avoid race conditions, and I don't use effects for values I can compute during render."

<!-- topic: react-memo-hooks -->
### How it works
- **`useMemo(fn, deps)`** – caches a computed **value** until deps change.
- **`useCallback(fn, deps)`** – caches a **function reference** (same as `useMemo(() => fn, deps)`).
- **`React.memo(Component)`** – skips re-rendering if props are shallow-equal.
- **`useRef(initial)`** – a mutable box `{ current }` that persists across renders and does **not** trigger re-renders. Used for DOM nodes, timers, previous values.
Memoisation is only useful when (a) the computation is expensive, or (b) referential stability matters (props of memoised children, effect dependencies).

### Syntax
~~~tsx
const sorted = useMemo(() => [...rows].sort(compare), [rows]);
const handleSelect = useCallback((id: string) => setSelected(id), []);
const inputRef = useRef<HTMLInputElement>(null);
const MemoRow = React.memo(Row);
~~~

### Examples
**1. Stable callback for a memoised list**
~~~tsx
const Row = React.memo(function Row({ item, onSelect }: { item: Item; onSelect: (id: string) => void }) {
  return <li onClick={() => onSelect(item.id)}>{item.name}</li>;
});

function List({ items }: { items: Item[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const onSelect = useCallback((id: string) => setSelected(id), []); // same reference every render
  return <ul>{items.map((i) => <Row key={i.id} item={i} onSelect={onSelect} />)}</ul>;
}
~~~
Without `useCallback`, every parent render creates a new `onSelect`, so `React.memo` can't skip any row.

**2. Expensive computation**
~~~tsx
const stats = useMemo(() => {
  // runs only when `orders` changes, not on every keystroke elsewhere
  return orders.reduce((acc, o) => ({ ...acc, [o.status]: (acc[o.status] ?? 0) + 1 }), {} as Record<string, number>);
}, [orders]);
~~~

**3. useRef for DOM and mutable values**
~~~tsx
function SearchBox() {
  const inputRef = useRef<HTMLInputElement>(null);
  const renders = useRef(0);
  renders.current++;                         // no re-render triggered
  useEffect(() => { inputRef.current?.focus(); }, []);
  return <input ref={inputRef} placeholder={`rendered ${renders.current} times`} />;
}
~~~

### When to use
- Measure first (React DevTools Profiler). Memoise big lists, heavy calculations, context values, and callbacks passed to memoised children.

### Benefits
- Fewer wasted renders, smoother large UIs (your 30–40% performance story).

### Common mistakes
- Wrapping everything in useMemo/useCallback (overhead, harder code); missing dependencies; storing render-relevant data in refs.

### Interview answer
"useMemo caches a value, useCallback caches a function reference, and React.memo skips re-rendering when props are shallow-equal – they work together, because a new callback each render defeats React.memo. useRef holds mutable values or DOM nodes without causing renders. I only memoise after profiling shows a problem."

<!-- topic: react-custom-hooks -->
### How it works
A **custom hook** is a function starting with `use` that calls other hooks. It extracts reusable **stateful logic**; each component using it gets its **own independent state**. It returns whatever API is convenient (value, tuple, object).

### Syntax
~~~tsx
function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn((v) => !v), []);
  return [on, toggle] as const;
}
const [open, toggleOpen] = useToggle();
~~~

### Examples
**1. useLocalStorage with safe fallback**
~~~tsx
function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;            // private mode / corrupt JSON
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore quota errors */ }
  }, [key, value]);
  return [value, setValue] as const;
}
~~~

**2. useFetch with loading/error states**
~~~tsx
function useFetch<T>(url: string) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  useEffect(() => {
    const ctrl = new AbortController();
    setState({ loading: true });
    fetch(url, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data: T) => setState({ data, loading: false }))
      .catch((e) => e.name !== "AbortError" && setState({ error: e.message, loading: false }));
    return () => ctrl.abort();
  }, [url]);
  return state;
}
const { data, loading, error } = useFetch<Booking[]>("/api/bookings");
~~~

**3. usePagination**
~~~tsx
function usePagination(total: number, pageSize = 20) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return {
    page, pages,
    next: () => setPage((p) => Math.min(p + 1, pages)),
    prev: () => setPage((p) => Math.max(p - 1, 1)),
    offset: (page - 1) * pageSize,
  };
}
~~~

### When to use
- Logic repeated in 2+ components: auth, forms, data fetching, media queries, debouncing, websockets.

### Benefits
- DRY components, testable logic, clean separation of UI and behaviour.

### Common mistakes
- Expecting shared state between components (use context/store for that); hooks that do too much.

### Interview answer
"A custom hook is a use-prefixed function that composes other hooks to reuse stateful logic. Each caller gets independent state – hooks share logic, not data. I write hooks like useDebouncedValue, useFetch and useLocalStorage with typed return values and proper cleanup."

<!-- topic: react-context-redux -->
### How it works
- **Context** provides a value to all descendants without prop drilling: `createContext` → `<Provider value>` → `useContext`. **Every consumer re-renders when the value changes**, so it's best for rarely changing data (theme, auth user, locale).
- **Redux Toolkit (RTK)** – a central store with **slices** (state + reducers), immutable updates via Immer, **selectors** that let components subscribe to only the part they need, `createAsyncThunk`, and **RTK Query** for server data.
- **Server state vs client state**: data from APIs (cache, refetch, invalidation) is best handled by TanStack Query / SWR / RTK Query; UI state (modals, filters) by local state, context or a small store.

### Syntax
~~~tsx
const ThemeContext = createContext<"light" | "dark">("light");
function App() { return <ThemeContext.Provider value="dark"><Page /></ThemeContext.Provider>; }
function Button() { const theme = useContext(ThemeContext); return <button className={theme} />; }
~~~

### Examples
**1. Auth context with a custom hook**
~~~tsx
type Auth = { user: User | null; login: (u: User) => void; logout: () => void };
const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const value = useMemo(() => ({ user, login: setUser, logout: () => setUser(null) }), [user]); // stable value
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
~~~

**2. Redux Toolkit cart slice + selector**
~~~ts
import { createSlice, configureStore, type PayloadAction } from "@reduxjs/toolkit";

type CartItem = { id: string; price: number; qty: number };
const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] as CartItem[] },
  reducers: {
    add(state, action: PayloadAction<CartItem>) {
      const existing = state.items.find((i) => i.id === action.payload.id);
      if (existing) existing.qty += action.payload.qty;   // Immer makes this immutable
      else state.items.push(action.payload);
    },
    remove(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
  },
});
export const store = configureStore({ reducer: { cart: cartSlice.reducer } });
export const selectTotal = (s: ReturnType<typeof store.getState>) =>
  s.cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
// component: const total = useSelector(selectTotal);  re-renders only when total changes
~~~

### When to use
- Context: theme, auth, locale, feature flags.
- Redux Toolkit: large apps with complex shared client state, devtools/time-travel needs.
- React Query/SWR/RTK Query: anything fetched from an API.

### Benefits
- No prop drilling; predictable, debuggable state; efficient subscriptions with selectors.

### Common mistakes
- One giant context with frequently changing values; putting server cache in Redux by hand; creating a new context value object every render.

### Interview answer
"Context removes prop drilling but re-renders all consumers on change, so I use it for slow-changing values and split contexts by concern. For complex shared client state I use Redux Toolkit with slices and selectors, and for server data a cache library like React Query or RTK Query, because server state needs caching, refetching and invalidation."

<!-- topic: react-rendering -->
### How it works
1. **Trigger** – state change, parent re-render, or context change.
2. **Render** – React calls your components to produce a new element tree (pure, no DOM yet).
3. **Reconciliation** – diffs the new tree with the previous one: different element type → remount; same type → update props; lists matched by **`key`**.
4. **Commit** – applies the minimal DOM changes, then runs effects.
A re-render is not necessarily a DOM update. Re-render cost matters with large trees.

Techniques: **state colocation** (move state down), **children as props** (lift content up), `React.memo` + stable props, splitting contexts, virtualisation for long lists, the **React Compiler** (automatic memoisation in React 19 setups).

### Syntax
~~~tsx
{items.map((item) => <Row key={item.id} item={item} />)}   // stable, unique key
~~~

### Examples
**1. Why index keys break**
~~~tsx
// Each row has an <input> with local state. Deleting the first item with index keys
// makes React reuse row 0's DOM/state for what used to be row 1 → wrong text in inputs.
{todos.map((t, i) => <TodoRow key={i} todo={t} />)}       // ❌
{todos.map((t) => <TodoRow key={t.id} todo={t} />)}        // ✅
~~~

**2. State colocation**
~~~tsx
// ❌ typing in the search box re-renders the whole page including a heavy chart
function Page() {
  const [query, setQuery] = useState("");
  return <><input value={query} onChange={(e) => setQuery(e.target.value)} /><HeavyChart /></>;
}
// ✅ move the state into its own component
function Search() {
  const [query, setQuery] = useState("");
  return <input value={query} onChange={(e) => setQuery(e.target.value)} />;
}
function Page2() { return <><Search /><HeavyChart /></>; }
~~~

**3. Children as props**
~~~tsx
function ScrollTracker({ children }: { children: React.ReactNode }) {
  const [y, setY] = useState(0);
  useEffect(() => {
    const on = () => setY(window.scrollY);
    window.addEventListener("scroll", on);
    return () => window.removeEventListener("scroll", on);
  }, []);
  return <div data-y={y}>{children}</div>;   // children elements were created by the parent → not re-rendered
}
~~~

### When to use
- When the Profiler shows slow interactions or large re-render counts.

### Benefits
- Responsive UIs, better INP, lower CPU on mobile devices.

### Common mistakes
- Random or index keys; giant components owning all state; creating objects/functions inline as props of memoised children.

### Interview answer
"React re-renders a component when its state, its parent or a consumed context changes, then reconciles the new tree with the old one using element types and keys, and commits only the DOM differences. To reduce work I colocate state, pass children as props, use stable keys, memoise where profiling shows it matters and virtualise long lists."

<!-- topic: react-forms -->
### How it works
- **Controlled input** – value comes from state, `onChange` updates state (React is the source of truth).
- **Uncontrolled input** – the DOM keeps the value; read it via `ref` or `FormData` on submit (fewer re-renders).
- **React Hook Form** uses uncontrolled inputs + validation resolvers (Zod) for performance.
- Always validate **again on the server**. Show errors next to fields and connect them with `aria-describedby`.

### Syntax
~~~tsx
const [email, setEmail] = useState("");
<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
~~~

### Examples
**1. Accessible controlled form with Zod**
~~~tsx
const Signup = z.object({ email: z.string().email("Enter a valid email"), password: z.string().min(10, "At least 10 characters") });

function SignupForm() {
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const r = Signup.safeParse(values);
    if (!r.success) {
      setErrors(Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setPending(true);
    await fetch("/api/signup", { method: "POST", body: JSON.stringify(r.data) });
    setPending(false);
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor="email">Email</label>
      <input id="email" value={values.email} aria-invalid={!!errors.email} aria-describedby="email-err"
        onChange={(e) => setValues({ ...values, email: e.target.value })} />
      {errors.email && <p id="email-err" role="alert">{errors.email}</p>}
      <label htmlFor="pw">Password</label>
      <input id="pw" type="password" value={values.password}
        onChange={(e) => setValues({ ...values, password: e.target.value })} />
      {errors.password && <p role="alert">{errors.password}</p>}
      <button disabled={pending}>{pending ? "Creating…" : "Create account"}</button>
    </form>
  );
}
~~~

**2. React Hook Form + Zod resolver**
~~~tsx
const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof Signup>>({
  resolver: zodResolver(Signup),
});
<form onSubmit={handleSubmit(onValid)}>
  <input {...register("email")} />
  {errors.email?.message}
</form>
~~~

### When to use
- Controlled: small forms, instant formatting/validation. Uncontrolled/RHF: large forms, performance-sensitive inputs.

### Benefits
- Good UX (clear errors, disabled duplicate submits), accessibility, shared schema with the backend.

### Common mistakes
- No server-side validation; errors not linked to inputs; double submissions; placeholder instead of label.

### Interview answer
"Controlled inputs keep the value in React state; uncontrolled ones keep it in the DOM – React Hook Form uses that for performance. I validate with a shared Zod schema on client and server, show accessible field errors linked with aria-describedby, and disable the submit button while pending."

<!-- topic: react-router -->
### How it works
Client-side routing changes the URL with the History API and renders matching components without a full page reload.
- **Nested routes** + `<Outlet />` share layouts.
- **Params** `/bookings/:id` → `useParams()`; **search params** for filters → `useSearchParams()`.
- **Navigation**: `<Link to>`, `useNavigate()`, `<Navigate replace />`.
- **Protected routes** check auth/role and redirect – but this is **UX only**; the API must enforce authorisation.

### Syntax
~~~tsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="bookings/:id" element={<BookingDetail />} />
      <Route path="admin" element={<RequireRole role="admin"><AdminPage /></RequireRole>} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Routes>
</BrowserRouter>
~~~

### Examples
**1. Protected route with returnTo**
~~~tsx
function RequireRole({ role, children }: { role: Role; children: React.ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to={`/login?returnTo=${encodeURIComponent(location.pathname)}`} replace />;
  if (user.role !== role) return <p role="alert">You don't have access to this page.</p>;
  return <>{children}</>;
}
~~~

**2. Filters in the URL (shareable, back-button friendly)**
~~~tsx
function BookingList() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "all";
  return (
    <select value={status} onChange={(e) => setParams({ status: e.target.value, page: "1" })}>
      <option value="all">All</option><option value="paid">Paid</option>
    </select>
  );
}
~~~

**3. Lazy-loaded route**
~~~tsx
const Reports = lazy(() => import("./pages/Reports"));
<Route path="reports" element={<Suspense fallback={<Spinner />}><Reports /></Suspense>} />
~~~

### When to use
- SPAs (Vite/CRA). In Next.js use the file-based App Router instead.

### Benefits
- Fast navigation, nested layouts, deep-linkable state.

### Common mistakes
- Treating route guards as security; storing filter state only in component state (lost on refresh); open redirect via unvalidated `returnTo`.

### Interview answer
"React Router maps URLs to nested components with shared layouts via Outlet. I keep filters in search params so they're shareable, lazy-load heavy routes, and protect routes with a RequireRole wrapper that redirects with a returnTo – while authorisation is still enforced on the server."

<!-- topic: react-api-integration -->
### How it works
**Server state** (data owned by the backend) differs from UI state: it can be stale, shared, needs caching, deduplication, background refetching, retries and invalidation after mutations. Libraries – **TanStack Query**, **SWR**, **RTK Query** – handle this. Pattern **stale-while-revalidate**: show cached data immediately, refetch in the background.

Every request UI needs four states: **loading, error, empty, success**.

### Syntax
~~~tsx
// SWR (used in this app)
const { data, error, isLoading, mutate } = useSWR<Booking[]>("/api/bookings", fetcher);

// TanStack Query
const { data, isPending, isError } = useQuery({ queryKey: ["bookings", page], queryFn: () => getBookings(page) });
~~~

### Examples
**1. All four states**
~~~tsx
function Bookings() {
  const { data, error, isLoading } = useSWR<Booking[]>("/api/bookings", fetcher);
  if (isLoading) return <Skeleton rows={5} />;
  if (error) return <ErrorBox message="Could not load bookings" />;
  if (!data?.length) return <Empty>No bookings yet</Empty>;
  return <ul>{data.map((b) => <li key={b.id}>{b.room}</li>)}</ul>;
}
~~~

**2. Optimistic update with rollback (TanStack Query)**
~~~tsx
const queryClient = useQueryClient();
const like = useMutation({
  mutationFn: (postId: string) => api.post(`/posts/${postId}/like`),
  onMutate: async (postId) => {
    await queryClient.cancelQueries({ queryKey: ["posts"] });
    const previous = queryClient.getQueryData<Post[]>(["posts"]);
    queryClient.setQueryData<Post[]>(["posts"], (old) =>
      old?.map((p) => (p.id === postId ? { ...p, likes: p.likes + 1 } : p)));
    return { previous };                                   // context for rollback
  },
  onError: (_err, _id, ctx) => queryClient.setQueryData(["posts"], ctx?.previous),
  onSettled: () => queryClient.invalidateQueries({ queryKey: ["posts"] }),
});
~~~
The checkbox in this app's "Today" page uses the same optimistic idea.

**3. A typed API client**
~~~ts
export const fetcher = async <T,>(url: string): Promise<T> => {
  const res = await fetch(url, { credentials: "same-origin" });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? res.statusText);
  return res.json();
};
~~~

### When to use
- Any component reading backend data; mutations with feedback.

### Benefits
- Less boilerplate, instant UI from cache, automatic refetching and deduplication.

### Common mistakes
- Fetching in many components without a cache (duplicate requests); missing empty/error states; no rollback for optimistic updates.

### Interview answer
"I treat server data as a cache, managed by SWR or TanStack Query – they deduplicate requests, show cached data instantly and revalidate in the background. Every view handles loading, error, empty and success states, and for snappy UX I use optimistic updates with rollback on error and invalidation afterwards."

<!-- topic: react-error-suspense -->
### How it works
- **Error boundary** – a (class) component with `getDerivedStateFromError` / `componentDidCatch` that catches errors **during rendering** of its children and shows a fallback. It does **not** catch errors in event handlers, async code or effects' callbacks after they run.
- **Suspense** – shows a `fallback` while children are waiting (lazy components, data with Suspense-enabled libraries, Server Components streaming).
- **`React.lazy(() => import(...))`** – code splitting: the component's code downloads on first render.

### Syntax
~~~tsx
const Settings = lazy(() => import("./Settings"));

<ErrorBoundary fallback={<p>Something went wrong.</p>}>
  <Suspense fallback={<Spinner />}>
    <Settings />
  </Suspense>
</ErrorBoundary>
~~~

### Examples
**1. Error boundary with retry**
~~~tsx
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    logToMonitoring(error, info.componentStack);       // e.g. Sentry
  }
  render() {
    if (this.state.error) {
      return (
        <div role="alert">
          <p>This section failed to load.</p>
          <button onClick={() => this.setState({ error: null })}>Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}
~~~

**2. Errors in handlers need try/catch**
~~~tsx
async function onSave() {
  try { await saveProfile(form); toast("Saved"); }
  catch (e) { setError("Saving failed – please retry"); }   // boundaries won't see this
}
~~~

**3. Route-level code splitting**
~~~tsx
const Analytics = lazy(() => import("./routes/Analytics"));   // separate JS chunk
// Initial bundle shrinks → faster LCP; chunk loads when the user opens the route
~~~

### When to use
- Boundaries around independent page sections (widgets, routes); Suspense + lazy for routes, heavy editors, charts, maps.

### Benefits
- One failing widget doesn't blank the whole page; smaller initial bundles.

### Common mistakes
- One boundary at the root only; expecting boundaries to catch async/event errors; lazy-loading tiny components (more requests, no gain).

### Interview answer
"Error boundaries catch rendering errors in their subtree and show a fallback, but not errors in event handlers or async code – those need try/catch. Suspense shows a fallback while children load, which combined with React.lazy gives route-level code splitting and a smaller initial bundle."

<!-- topic: react-accessibility -->
### How it works
Accessibility (a11y) means everyone – keyboard users, screen-reader users, people with low vision – can use the app. Standard: **WCAG 2.2** (levels A/AA). In the EU the **European Accessibility Act** (Germany: **BFSG**, from June 2025) makes it a legal requirement for many digital products.
Core rules:
- Use **semantic HTML** (`button`, `a`, `nav`, `main`, `label`, headings in order).
- Every interactive element is **keyboard reachable** with visible focus.
- Every form field has a **label**; errors are announced.
- Sufficient **colour contrast** (4.5:1 text); never colour alone for meaning.
- **ARIA** only when HTML can't express it ("no ARIA is better than bad ARIA").

### Syntax
~~~tsx
<button onClick={save}>Save</button>                        {/* ✅ focusable, Enter/Space work */}
<div onClick={save}>Save</div>                              {/* ❌ not keyboard accessible */}
<label htmlFor="email">Email</label><input id="email" />
<img src="chart.png" alt="Bookings grew 20% in March" />
<button aria-label="Close dialog">×</button>
~~~

### Examples
**1. Accessible modal essentials**
~~~tsx
function Modal({ open, onClose, title, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) ref.current?.showModal(); else ref.current?.close();   // native dialog traps focus
  }, [open]);
  return (
    <dialog ref={ref} aria-labelledby="modal-title" onClose={onClose}>
      <h2 id="modal-title">{title}</h2>
      {children}
      <button onClick={onClose}>Close</button>
    </dialog>
  );
}
~~~

**2. Live region for async results**
~~~tsx
<div aria-live="polite">{saved ? "Profile saved" : ""}</div>   {/* screen readers announce it */}
~~~

**3. Testing checklist**
~~~text
- Tab through the page: logical order, visible focus, no traps
- Lighthouse / axe DevTools: fix all critical issues
- Zoom to 200 %: nothing overlaps or is cut off
- Screen reader smoke test (NVDA on Windows, VoiceOver on macOS)
~~~

### When to use
- Always – it's cheaper to build in than to retrofit.

### Benefits
- Legal compliance in the EU, larger audience, better SEO, and usually better UX for everyone.

### Common mistakes
- Clickable divs, missing labels, removing focus outlines, icon buttons without names, low-contrast grey text.

### Interview answer
"I start with semantic HTML – real buttons, labels and headings – make everything keyboard-operable with visible focus, keep 4.5:1 contrast and announce dynamic changes with live regions. I only add ARIA when HTML can't express something, and I test with axe, keyboard-only navigation and a screen reader. In the EU this is also a legal requirement under the Accessibility Act."

<!-- topic: react-testing -->
### How it works
**React Testing Library (RTL)** tests components the way users use them: render, find elements by **role/label/text**, interact with **user-event**, assert on visible output. Avoid testing implementation details (state variables, internal methods).
- Queries: `getBy*` (throws if missing), `queryBy*` (returns null – for "not present"), `findBy*` (async, waits).
- Priority: `getByRole` > `getByLabelText` > `getByText` > `getByTestId`.
- Mock the network with **MSW** (Mock Service Worker) rather than mocking fetch per test.
- **React Profiler** (DevTools) records renders and timings for performance work.

### Syntax
~~~tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("shows greeting after login", async () => {
  const user = userEvent.setup();
  render(<Login />);
  await user.type(screen.getByLabelText(/email/i), "a@b.de");
  await user.type(screen.getByLabelText(/password/i), "secret-password");
  await user.click(screen.getByRole("button", { name: /sign in/i }));
  expect(await screen.findByText(/welcome/i)).toBeInTheDocument();
});
~~~

### Examples
**1. Testing an error case with MSW**
~~~tsx
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

const server = setupServer(http.get("/api/bookings", () => HttpResponse.json([{ id: "1", room: "101" }])));
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

test("shows an error message when the API fails", async () => {
  server.use(http.get("/api/bookings", () => new HttpResponse(null, { status: 500 })));
  render(<Bookings />);
  expect(await screen.findByRole("alert")).toHaveTextContent(/could not load/i);
});
~~~

**2. Asserting something is absent**
~~~tsx
expect(screen.queryByText(/admin panel/i)).not.toBeInTheDocument();
~~~

**3. Testing a custom hook**
~~~tsx
import { renderHook, act } from "@testing-library/react";
test("useToggle flips", () => {
  const { result } = renderHook(() => useToggle());
  act(() => result.current[1]());
  expect(result.current[0]).toBe(true);
});
~~~

### When to use
- Every important component: forms, conditional rendering, permission-based UI, error states.

### Benefits
- Tests survive refactors; they double as accessibility checks (role queries); fewer regressions – evidence for your "40% fewer regression bugs" claim.

### Common mistakes
- `getByTestId` everywhere; testing internal state; forgetting `await` with `findBy`; real network calls in tests.

### Interview answer
"I test behaviour, not implementation: render the component, query by role or label, interact with user-event and assert on what the user sees. I mock the network with MSW so I can test success and failure paths, and I use findBy for async UI. Role-based queries also catch accessibility problems."
