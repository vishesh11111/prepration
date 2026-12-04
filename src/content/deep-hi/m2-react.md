<!-- topic: react-components-props-state -->
### How it works
- ए **component** एक function है जो returns UI (JSX) inputs से है।
- **Props** माता-पिता द्वारा पारित inputs हैं - केवल पढ़ने के लिए।
- **State** (`useState`) component के स्वामित्व वाला डेटा है; इसे अपडेट करने से एक **re-render** शेड्यूल होता है।
- डेटा props के माध्यम से नीचे प्रवाहित होता है; events प्रवाह **up** से होकर callback props। साझा state को निकटतम आम माता-पिता के पास ले जाया जाता है।
- व्युत्पन्न state (props/state से गणना योग्य) की गणना render के दौरान की जानी चाहिए, संग्रहीत नहीं।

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
**1. state को ऊपर उठाना**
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

**2. डुप्लिकेट/व्युत्पन्न से बचें state**
~~~tsx
// ❌ filteredItems stored in state – gets out of sync
const [items, setItems] = useState<Item[]>([]);
const [filtered, setFiltered] = useState<Item[]>([]);

// ✅ compute it
const [query, setQuery] = useState("");
const visible = items.filter((i) => i.name.toLowerCase().includes(query.toLowerCase()));
~~~

**3. Immutable state अपडेट**
~~~tsx
setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
setTodos((prev) => [...prev, newTodo]);
setTodos((prev) => prev.filter((t) => t.id !== id));
~~~

### When to use
- प्रत्येक UI टुकड़ा; components को छोटा और केंद्रित रखें (एक जिम्मेदारी)।

### Benefits
- पूर्वानुमान योग्य UI = function का state; पुन: प्रयोज्य building ब्लॉक।

### Common mistakes
- उत्परिवर्तन state (`todos.push(x); setTodos(todos)` - नहीं re-render), व्युत्पन्न डेटा संग्रहीत करना, 5 स्तर गहराई तक प्रोप ड्रिलिंग करना।

### Interview answer
"Props माता-पिता से केवल पढ़ने के लिए हैं inputs; state वह डेटा है जो component के पास है, और इसे सेट करने से re-render ट्रिगर होता है। डेटा नीचे की ओर प्रवाहित होता है और events callbacks के माध्यम से ऊपर की ओर प्रवाहित होता है। मैं state न्यूनतम रखता हूं, render के दौरान व्युत्पन्न गणना values करता हूं, निकटतम आम माता-पिता के लिए साझा की गई लिफ्ट state और हमेशा अपरिवर्तनीय रूप से अपडेट करता हूं।"

<!-- topic: react-hooks-effects -->
### How it works
Hooks state और जीवनचक्र सुविधाओं को function components में जोड़ें। hooks के नियम: उन्हें केवल components/कस्टम hooks के शीर्ष स्तर पर कॉल करें (कभी भी loops, शर्तों या nested functions में नहीं), इसलिए React कॉल ऑर्डर द्वारा उनका मिलान कर सकते हैं।

`useEffect(setup, deps)`:
- browser पेंट के पीछे भागता है।
- जब value में `deps` बदलता है (`[]` = केवल माउंट पर) तब पुनः चलता है।
- क्लीनअप function अगले रन से पहले और अनमाउंट पर चलता है।
- उद्देश्य: बाहरी सिस्टम (सदस्यता, टाइमर, नेटवर्क, DOM APIs) के साथ सिंक्रनाइज़ करना - कंप्यूटिंग के लिए नहीं values।
- विकास में **Strict Mode** माउंट → अनमाउंट → लापता सफाई को प्रकट करने के लिए फिर से माउंट करता है।

### Syntax
~~~tsx
useEffect(() => {
  const id = setInterval(tick, 1000);    // setup
  return () => clearInterval(id);        // cleanup
}, []);                                  // dependencies
~~~

### Examples
**1. दौड़-स्थिति सुरक्षा के साथ प्राप्त करें**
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

**2. browser API की सदस्यता लेना**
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

**3. प्रभाव return या function या कुछ भी नहीं होना चाहिए**
~~~tsx
useEffect(() => ref.current?.focus(), []);   // ⚠️ returns whatever focus() returns
useEffect(() => { ref.current?.focus(); }, []); // ✅ block body returns undefined
// Returning a non-function causes "destroy is not a function" – the bug fixed in this app's chat.
~~~

**4. आपको किसी प्रभाव की आवश्यकता नहीं हो सकती**
~~~tsx
// ❌ effect to derive state
useEffect(() => setFullName(`${first} ${last}`), [first, last]);
// ✅ compute during render
const fullName = `${first} ${last}`;
~~~

### When to use
- टाइमर, सदस्यताएँ, event listeners, मैनुअल DOM कार्य, डेटा प्राप्त करना (या बेहतर: एक डेटा library)।

### Benefits
- घोषणात्मक तुल्यकालन जो स्वचालित रूप से साफ़ हो जाता है।

### Common mistakes
- गुम निर्भरताएं (बासी values), गायब सफाई (leaks, डुप्लिकेट listeners), व्युत्पन्न डेटा के लिए प्रभावों का उपयोग करना, async function को प्रभाव के रूप में callback (`useEffect(async () => …)` returns ए Promise)।

### Interview answer
"Hooks को शीर्ष स्तर पर बिना शर्त बुलाया जाना चाहिए। यूज़इफेक्ट render के बाद एक बाहरी सिस्टम के साथ component को सिंक्रनाइज़ करता है: जब निर्भरता बदलती है तो यह फिर से चलता है और इसका क्लीनअप अगले रन से पहले और अनमाउंट पर चलता है। मैं race conditions से बचने के लिए AbortController के साथ requests को रद्द करता हूं, और I के लिए प्रभावों का उपयोग नहीं करता हूं values I के दौरान गणना कर सकता हूं render।"

<!-- topic: react-memo-hooks -->
### How it works
- `useMemo(fn, deps)` - caches की गणना की जाती है **value** जब तक कि डिपो बदल न जाए।
- `useCallback(fn, deps)` - caches ए function reference (`useMemo(() => fn, deps)` के समान)।
- `React.memo(Component)` - यदि props उथले-बराबर हैं तो re-rendering को छोड़ देता है।
- `useRef(initial)` - एक mutable बॉक्स `{ current }` जो renders पर बना रहता है और re-renders को ट्रिगर नहीं करता है। DOM nodes, टाइमर, पिछले values के लिए प्रयुक्त।
मेमोइज़ेशन केवल तब उपयोगी होता है जब (ए) गणना महंगी होती है, या (बी) संदर्भात्मक स्थिरता मायने रखती है (props मेमोइज़्ड बच्चों की, प्रभाव निर्भरता)।

### Syntax
~~~tsx
const sorted = useMemo(() => [...rows].sort(compare), [rows]);
const handleSelect = useCallback((id: string) => setSelected(id), []);
const inputRef = useRef<HTMLInputElement>(null);
const MemoRow = React.memo(Row);
~~~

### Examples
**1. स्मरणीय सूची के लिए स्थिर callback**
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
`useCallback` के बिना, प्रत्येक अभिभावक render एक नया `onSelect` बनाता है, इसलिए `React.memo` किसी भी row को छोड़ नहीं सकता।

**2. Expensive computation**
~~~tsx
const stats = useMemo(() => {
  // runs only when `orders` changes, not on every keystroke elsewhere
  return orders.reduce((acc, o) => ({ ...acc, [o.status]: (acc[o.status] ?? 0) + 1 }), {} as Record<string, number>);
}, [orders]);
~~~

**3. DOM और mutable values के लिए उपयोग रेफरी**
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
- पहले मापें (React DevTools प्रोफाइलर)। याद रखने योग्य बड़ी सूचियाँ, भारी गणनाएँ, context values, और callbacks याद रखने वाले बच्चों को दी गईं।

### Benefits
- कम बर्बाद renders, चिकनी बड़ी UIs (आपकी 30-40% performance कहानी)।

### Common mistakes
- सब कुछ यूज़मेमो/यूज़कॉलबैक में लपेटना (ओवरहेड, कठिन कोड); गायब निर्भरताएँ; रेफ़र्स में रेंडर-प्रासंगिक डेटा संग्रहीत करना।

### Interview answer
"यूज़मेमो caches ए value, यूज़कॉलबैक caches ए function reference, और React.memo स्किप्स re-rendering जब props उथले-बराबर होते हैं - वे एक साथ काम करते हैं, क्योंकि एक नया callback प्रत्येक render को हराता है React.memo. यूज़रेफ धारण करता है mutable values या DOM nodes बिना किसी कारण के renders। मैं प्रोफाइलिंग के बाद ही कोई समस्या दिखाता हूं।"

<!-- topic: react-custom-hooks -->
### How it works
एक कस्टम hook एक function है जो `use` से शुरू होता है जो अन्य hooks को कॉल करता है। यह पुन: प्रयोज्य स्टेटफुल लॉजिक निकालता है; इसका उपयोग करने वाले प्रत्येक component को अपना स्वतंत्र state प्राप्त होता है। यह returns जो कुछ भी API सुविधाजनक है (value, tuple, object)।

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
**1. सुरक्षित फ़ॉलबैक के साथ लोकलस्टोरेज का उपयोग करें**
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

**2. लोडिंग/त्रुटि के साथ उपयोग करें states**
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
- तर्क 2+ में दोहराया गया components: प्रमाणीकरण, प्रपत्र, डेटा फ़ेचिंग, मीडिया क्वेरीज़, डिबाउंसिंग, वेबसॉकेट।

### Benefits
- DRY components, परीक्षण योग्य तर्क, UI और व्यवहार का स्पष्ट पृथक्करण।

### Common mistakes
- components के बीच state साझा करने की उम्मीद है (उसके लिए context/store का उपयोग करें); hooks जो बहुत ज्यादा करते हैं।

### Interview answer
"एक कस्टम hook एक उपयोग-उपसर्ग है function जो स्टेटफुल लॉजिक का पुन: उपयोग करने के लिए अन्य hooks की रचना करता है। प्रत्येक कॉलर स्वतंत्र हो जाता है state - hooks तर्क साझा करता है, डेटा नहीं। मैं hooks लिखता हूं जैसे कि टाइप किए गए return values और उचित सफाई के साथ यूज़डेब्यूज़्डवैल्यू, यूज़फ़ेच और यूज़लोकलस्टोरेज।"

<!-- topic: react-context-redux -->
### How it works
- **Context** बिना प्रोप ड्रिलिंग के सभी वंशजों को value प्रदान करता है: `createContext` → `<Provider value>` → `useContext`। प्रत्येक उपभोक्ता re-renders जब value बदलता है, तो यह डेटा (थीम, ऑथ यूजर, लोकेल) को शायद ही कभी बदलने के लिए सबसे अच्छा है।
- **रिडक्स Toolkit (RTK)** – a central store with **slices** (state + reducers), immutable updates via Immer, **selectors** that let components subscribe to only the part they need, `createAsyncThunk`, and **RTK Query** for server data.
- **Server state बनाम client state**: data from APIs (cache, refetch, invalidation) is best handled by TanStack Query / SWR / RTK Query; UI state (modals, filters) by local state, context or a small store.

### Syntax
~~~tsx
const ThemeContext = createContext<"light" | "dark">("light");
function App() { return <ThemeContext.Provider value="dark"><Page /></ThemeContext.Provider>; }
function Button() { const theme = useContext(ThemeContext); return <button className={theme} />; }
~~~

### Examples
**1. प्रामाणिक context एक प्रथा के साथ hook**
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

**2. Redux Toolkit कार्ट स्लाइस + चयनकर्ता**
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
- Context: थीम, ऑथ, लोकेल, फ़ीचर फ़्लैग।
- Redux Toolkit: जटिल साझा client state, डेवटूल्स/समय-यात्रा आवश्यकताओं वाले बड़े ऐप्स।
- React Query/SWR/RTK Query: API से प्राप्त कुछ भी।

### Benefits
- कोई प्रोप ड्रिलिंग नहीं; पूर्वानुमेय, डिबग करने योग्य state; चयनकर्ताओं के साथ कुशल सदस्यता।

### Common mistakes
- एक विशाल context जो बार-बार बदलता रहता है values; server cache को Redux में हाथ से डालना; प्रत्येक render में एक नया context value object बनाना।

### Interview answer
"Context प्रोप ड्रिलिंग को हटा देता है लेकिन re-renders सभी उपभोक्ता बदल जाते हैं, इसलिए I इसे धीमी गति से बदलने वाले values और चिंता से विभाजित contexts के लिए उपयोग करें। साझा किए गए जटिल client state I के लिए Redux Toolkit का उपयोग स्लाइस और चयनकर्ताओं के साथ करें, और server डेटा के लिए cache library जैसे React Query या RTK Query, क्योंकि server state को caching, रीफ़ेचिंग और अमान्यकरण की आवश्यकता है।"

<!-- topic: react-rendering -->
### How it works
1. ट्रिगर - state परिवर्तन, मूल re-render, या context परिवर्तन।
2. **Render** - React एक नया तत्व tree उत्पन्न करने के लिए आपके components को कॉल करता है (शुद्ध, अभी तक DOM नहीं)।
3. सुलह - नए tree को पिछले वाले से अलग करता है: अलग तत्व type → रिमाउंट; वही type → अद्यतन props; सूचियाँ `key` से मेल खाती हैं।
4. **Commit** - न्यूनतम DOM परिवर्तन लागू करता है, फिर प्रभाव चलाता है।
एक re-render आवश्यक रूप से एक DOM अद्यतन नहीं है। Re-render बड़ी लागत मायने रखती है trees।

तकनीकें: state कोलोकेशन (state को नीचे ले जाना), बच्चों को props (सामग्री को ऊपर उठाना), `React.memo` + स्थिर props, विभाजन contexts, लंबी सूचियों के लिए वर्चुअलाइजेशन, **React Compiler** (React 19 सेटअप में स्वचालित संस्मरण)।

### Syntax
~~~tsx
{items.map((item) => <Row key={item.id} item={item} />)}   // stable, unique key
~~~

### Examples
**1. क्यों index keys टूटना**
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

**3. बच्चों के रूप में props**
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
- जब Profiler धीमी बातचीत या बड़ी re-render गिनती दिखाता है।

### Benefits
- मोबाइल उपकरणों पर उत्तरदायी UIs, बेहतर INP, कम CPU।

### Common mistakes
- यादृच्छिक या index keys; विशाल components सभी का स्वामी state; याद किए गए बच्चों के objects/functions को props के रूप में इनलाइन बनाना।

### Interview answer
"React re-renders एक component जब इसका state, इसका मूल या उपभोगित context बदलता है, तो तत्व types और keys का उपयोग करके नए tree को पुराने के साथ मिलाता है, और commits केवल DOM मतभेदों को कम करता है। काम को कम करने के लिए I कोलोकेट करें state, बच्चों को props के रूप में पास करें, स्थिर का उपयोग करें keys, जहां प्रोफाइलिंग से पता चलता है कि यह मायने रखता है उसे याद रखें और लंबी सूचियों को वर्चुअलाइज करें।"

<!-- topic: react-forms -->
### How it works
- नियंत्रित input - value state से आता है, `onChange` अपडेट state (React source of truth है)।
- अनियंत्रित input - DOM value रखता है; इसे सबमिट करने पर `ref` या `FormData` के माध्यम से पढ़ें (कम re-renders)।
- **React Hook Form** uses uncontrolled inputs + validation resolvers (Zod) for performance.
- हमेशा server पर दोबारा सत्यापन करें। फ़ील्ड के आगे त्रुटियाँ दिखाएँ और उन्हें `aria-describedby` से जोड़ें।

### Syntax
~~~tsx
const [email, setEmail] = useState("");
<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
~~~

### Examples
**1. Zod के साथ सुलभ नियंत्रित प्रपत्र**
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

**2. React Hook Form + ज़ोड रिज़ॉल्वर**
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
- नियंत्रित: छोटे रूप, त्वरित स्वरूपण/validation। अनियंत्रित/RHF: बड़े रूप, प्रदर्शन-संवेदनशील inputs।

### Benefits
- अच्छा UX (त्रुटियों को साफ़ करें, डुप्लिकेट सबमिट अक्षम करें), पहुंच, schema को backend के साथ साझा करें।

### Common mistakes
- कोई सर्वर-साइड नहीं validation; त्रुटियाँ inputs से जुड़ी नहीं हैं; दोहरा प्रस्तुतीकरण; लेबल के बजाय प्लेसहोल्डर.

### Interview answer
"नियंत्रित inputs value को React state में रखते हैं; अनियंत्रित लोग इसे DOM में रखते हैं - React Hook Form इसका उपयोग performance के लिए करते हैं। मैं client और server पर एक साझा Zod schema के साथ सत्यापन करता हूं, एरिया-वर्णित द्वारा लिंक की गई सुलभ फ़ील्ड त्रुटियों को दिखाता हूं, और सबमिट बटन को अक्षम करता हूं लंबित रहते हुए।"

<!-- topic: react-router -->
### How it works
क्लाइंट-साइड रूटिंग पूर्ण पृष्ठ पुनः लोड किए बिना History API और renders के मिलान components के साथ URL को बदल देती है।
- Nested routes + `<Outlet />` लेआउट साझा करें।
- पैराम्स `/bookings/:id` → `useParams()`; search फिल्टर के लिए पैरामीटर → `useSearchParams()`।
- नेविगेशन: `<Link to>`, `useNavigate()`, `<Navigate replace />`।
- संरक्षित routes प्रमाणीकरण/भूमिका जांचें और रीडायरेक्ट करें - लेकिन यह **UX only** है; API को प्राधिकरण लागू करना होगा।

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
**1. रिटर्नटू के साथ संरक्षित route**
~~~tsx
function RequireRole({ role, children }: { role: Role; children: React.ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to={`/login?returnTo=${encodeURIComponent(location.pathname)}`} replace />;
  if (user.role !== role) return <p role="alert">You don't have access to this page.</p>;
  return <>{children}</>;
}
~~~

**2. URL में फ़िल्टर (साझा करने योग्य, बैक-बटन अनुकूल)**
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
- SPAs (Vite/CRA)। Next.js में इसके बजाय फ़ाइल-आधारित App Router का उपयोग करें।

### Benefits
- तेज़ नेविगेशन, nested लेआउट, डीप-लिंक करने योग्य state।

### Common mistakes
- route गार्डों को सुरक्षा मानना; फ़िल्टर state को केवल component state में संग्रहित करना (ताज़ा करने पर खो गया); अमान्य `returnTo` के माध्यम से रीडायरेक्ट खोलें।

### Interview answer
"React Router maps URLs से nested components के माध्यम से साझा लेआउट के साथ Outlet. मैं फ़िल्टर को search पैरामीटर्स में रखता हूं ताकि वे साझा करने योग्य हों, आलसी-लोड भारी routes, और routes को एक RequireRole रैपर से सुरक्षित रखें जो रिटर्नटू के साथ रीडायरेक्ट करता है - जबकि प्राधिकरण अभी भी server पर लागू है।"

<!-- topic: react-api-integration -->
### How it works
Server state (backend के स्वामित्व वाला डेटा) UI state से भिन्न है: यह पुराना हो सकता है, साझा किया जा सकता है, caching की आवश्यकता हो सकती है, डिडुप्लीकेशन, बैकग्राउंड रीफ़ेचिंग, पुनः प्रयास और उत्परिवर्तन के बाद अमान्य किया जा सकता है। पुस्तकालय - **TanStack Query**, **SWR**, **RTK Query** - इसे संभालें। पैटर्न बासी-जबकि-पुनर्वैधीकरण: कैश्ड डेटा को तुरंत दिखाएं, पृष्ठभूमि में पुनः प्राप्त करें।

प्रत्येक request UI को चार states की आवश्यकता होती है: लोडिंग, त्रुटि, खाली, सफलता।

### Syntax
~~~tsx
// SWR (used in this app)
const { data, error, isLoading, mutate } = useSWR<Booking[]>("/api/bookings", fetcher);

// TanStack Query
const { data, isPending, isError } = useQuery({ queryKey: ["bookings", page], queryFn: () => getBookings(page) });
~~~

### Examples
**1. सभी चार states**
~~~tsx
function Bookings() {
  const { data, error, isLoading } = useSWR<Booking[]>("/api/bookings", fetcher);
  if (isLoading) return <Skeleton rows={5} />;
  if (error) return <ErrorBox message="Could not load bookings" />;
  if (!data?.length) return <Empty>No bookings yet</Empty>;
  return <ul>{data.map((b) => <li key={b.id}>{b.room}</li>)}</ul>;
}
~~~

**2. रोलबैक के साथ आशावादी अद्यतन (TanStack Query)**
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
इस ऐप के "Today" पृष्ठ में चेकबॉक्स उसी आशावादी विचार का उपयोग करता है।

**3. एक टाइप किया हुआ API client**
~~~ts
export const fetcher = async <T,>(url: string): Promise<T> => {
  const res = await fetch(url, { credentials: "same-origin" });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? res.statusText);
  return res.json();
};
~~~

### When to use
- कोई भी component पढ़ना backend डेटा; प्रतिक्रिया के साथ उत्परिवर्तन.

### Benefits
- कम बॉयलरप्लेट, त्वरित UI से cache, स्वचालित रीफ़ेचिंग और डिडुप्लीकेशन।

### Common mistakes
- cache के बिना कई components में लाया जा रहा है (डुप्लिकेट requests); गुम खाली/त्रुटि states; आशावादी अपडेट के लिए कोई रोलबैक नहीं।

### Interview answer
"मैं server डेटा को cache मानता हूं, जिसे SWR या TanStack Query द्वारा प्रबंधित किया जाता है - वे requests को डीडुप्लिकेट करते हैं, कैश्ड डेटा को तुरंत दिखाते हैं और पृष्ठभूमि में पुनः मान्य करते हैं। प्रत्येक दृश्य लोडिंग, त्रुटि, खाली और सफलता को संभालता है states, और त्वरित UX के लिए मैं त्रुटि पर रोलबैक और बाद में अमान्य होने के साथ आशावादी अपडेट का उपयोग करता हूं।"

<!-- topic: react-error-suspense -->
### How it works
- त्रुटि सीमा - एक (class) component के साथ `getDerivedStateFromError` / `componentDidCatch` जो अपने बच्चों के rendering के दौरान त्रुटियों को पकड़ता है और फ़ॉलबैक दिखाता है। यह event handlers, async कोड या प्रभाव' callbacks चलने के बाद त्रुटियों को नहीं पकड़ता है।
- सस्पेंस - एक `fallback` दिखाता है जबकि बच्चे प्रतीक्षा कर रहे हैं (आलसी components, Suspense-enabled पुस्तकालयों वाला डेटा, Server Components स्ट्रीमिंग)।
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
**1. पुनः प्रयास के साथ त्रुटि सीमा**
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

**2. handlers में त्रुटियों को आज़माने/पकड़ने की आवश्यकता है**
~~~tsx
async function onSave() {
  try { await saveProfile(form); toast("Saved"); }
  catch (e) { setError("Saving failed – please retry"); }   // boundaries won't see this
}
~~~

**3. रूट-स्तरीय कोड विभाजन**
~~~tsx
const Analytics = lazy(() => import("./routes/Analytics"));   // separate JS chunk
// Initial bundle shrinks → faster LCP; chunk loads when the user opens the route
~~~

### When to use
- स्वतंत्र पृष्ठ अनुभागों के चारों ओर की सीमाएँ (विजेट, routes); Suspense + routes के लिए आलसी, भारी संपादक, चार्ट, maps।

### Benefits
- एक विफल विजेट पूरे पृष्ठ को खाली नहीं करता है; छोटे प्रारंभिक बंडल।

### Common mistakes
- जड़ पर केवल एक सीमा; सीमाओं से async/event त्रुटियों को पकड़ने की अपेक्षा करना; आलसी-लोडिंग छोटे components (अधिक requests, कोई लाभ नहीं)।

### Interview answer
"त्रुटि सीमाएँ अपने उपवृक्ष में rendering त्रुटियों को पकड़ती हैं और फ़ॉलबैक दिखाती हैं, लेकिन event handlers या async कोड में त्रुटियाँ नहीं - जिन्हें प्रयास/पकड़ने की आवश्यकता होती है। बच्चों के लोड होने के दौरान सस्पेंस फ़ॉलबैक दिखाता है, जो React.lazy के साथ मिलकर रूट-स्तरीय कोड विभाजन और एक छोटा प्रारंभिक बंडल देता है।"

<!-- topic: react-accessibility -->
### How it works
एक्सेसिबिलिटी (ए11वाई) का मतलब है कि हर कोई - कीबोर्ड उपयोगकर्ता, स्क्रीन-रीडर उपयोगकर्ता, कम दृष्टि वाले लोग - ऐप का उपयोग कर सकते हैं। मानक: **WCAG 2.2** (स्तर A/AA)। EU में **European Accessibility Act** (Germany: **BFSG**, June 2025 से) इसे कई डिजिटल उत्पादों के लिए कानूनी आवश्यकता बनाता है।
मुख्य नियम:
- **semantic HTML** (`button`, `a`, `nav`, `main`, `label`, शीर्षकों का क्रम से उपयोग करें)।
- प्रत्येक इंटरैक्टिव तत्व दृश्य फोकस के साथ कीबोर्ड पर उपलब्ध है।
- प्रत्येक प्रपत्र फ़ील्ड में एक लेबल होता है; त्रुटियों की घोषणा की जाती है।
- पर्याप्त रंग कंट्रास्ट (4.5:1 पाठ); कभी भी अर्थ के लिए अकेले रंग न भरें।
- **ARIA** केवल जब HTML ऐसा नहीं कर सकता express ("नहीं ARIA बुरे से बेहतर है ARIA")।

### Syntax
~~~tsx
<button onClick={save}>Save</button>                        {/* ✅ focusable, Enter/Space work */}
<div onClick={save}>Save</div>                              {/* ❌ not keyboard accessible */}
<label htmlFor="email">Email</label><input id="email" />
<img src="chart.png" alt="Bookings grew 20% in March" />
<button aria-label="Close dialog">×</button>
~~~

### Examples
**1. सुलभ मोडल अनिवार्यताएँ**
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

**2. async परिणामों के लिए लाइव क्षेत्र**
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
- हमेशा - इसे दोबारा लगाने की तुलना में build करना सस्ता है।

### Benefits
- EU में कानूनी अनुपालन, बड़े दर्शक वर्ग, बेहतर SEO, और आमतौर पर सभी के लिए बेहतर UX।

### Common mistakes
- क्लिक करने योग्य डिव, गायब लेबल, फोकस रूपरेखा हटाना, नाम के बिना आइकन बटन, कम-कंट्रास्ट ग्रे टेक्स्ट।

### Interview answer
"मैं सिमेंटिक HTML से शुरू करता हूं - वास्तविक बटन, लेबल और शीर्षक - दृश्य फोकस के साथ सब कुछ कीबोर्ड-ऑपरेट करने योग्य बनाता हूं, 4.5:1 कंट्रास्ट रखता हूं और लाइव क्षेत्रों के साथ गतिशील परिवर्तनों की घोषणा करता हूं। मैं केवल ARIA जोड़ता हूं जब HTML कुछ नहीं कर सकता express, और I test एक्स, कीबोर्ड-केवल नेविगेशन और एक स्क्रीन रीडर के साथ। EU के तहत यह एक कानूनी आवश्यकता भी है Accessibility Act."

<!-- topic: react-testing -->
### How it works
**React Testing Library (RTL)** tests components the way users use them: render, find elements by **role/label/text**, interact with **user-event**, assert on visible output. Avoid testing implementation details (state variables, internal methods).
- प्रश्न: `getBy*` (गायब होने पर फेंकता है), `queryBy*` (returns null - "not present" के लिए), `findBy*` (async, प्रतीक्षा करता है)।
- प्राथमिकता: `getByRole` > `getByLabelText` > `getByText` > `getByTestId`।
- Mock mocking प्रति test लाने के बजाय **MSW** (Mock Service Worker) वाला नेटवर्क।
- **React Profiler** (DevTools) रिकॉर्ड renders और performance कार्य का समय।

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
**1. Testing के साथ एक त्रुटि मामला MSW**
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

**2. किसी बात पर जोर देना अनुपस्थित है**
~~~tsx
expect(screen.queryByText(/admin panel/i)).not.toBeInTheDocument();
~~~

**3. Testing एक प्रथा hook**
~~~tsx
import { renderHook, act } from "@testing-library/react";
test("useToggle flips", () => {
  const { result } = renderHook(() => useToggle());
  act(() => result.current[1]());
  expect(result.current[0]).toBe(true);
});
~~~

### When to use
- प्रत्येक महत्वपूर्ण component: फॉर्म, सशर्त rendering, अनुमति-आधारित UI, त्रुटि states।

### Benefits
- Tests जीवित रहें refactors; वे पहुंच-योग्यता जांच (भूमिका संबंधी प्रश्न) के रूप में दोगुने हो जाते हैं; कम प्रतिगमन - आपके "40% कम प्रतिगमन bugs" दावे का प्रमाण।

### Common mistakes
- `getByTestId` हर जगह; testing आंतरिक state; `await` को `findBy` के साथ भूलना; tests में वास्तविक नेटवर्क कॉल।

### Interview answer
"मैं test व्यवहार, कार्यान्वयन नहीं: render component, query भूमिका या लेबल द्वारा, उपयोगकर्ता-घटना के साथ बातचीत करता हूं और उपयोगकर्ता जो देखता है उस पर जोर देता हूं। मैं mock नेटवर्क MSW के साथ इसलिए I सफलता और विफलता पथ test कर सकता हूं, और I async UI के लिए फाइंडबाय का उपयोग करता हूं। भूमिका-आधारित प्रश्न भी पहुंच समस्याओं को पकड़ते हैं।"
