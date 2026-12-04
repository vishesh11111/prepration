<!-- topic: js-execution-context -->
### How it works
जब इंजन कोड चलाता है तो यह एक **execution context** बनाता है: कोड के उस टुकड़े के लिए variables, functions, scope श्रृंखला और value का `this` रखने वाला एक रिकॉर्ड।

1. **वैश्विक Execution Context (GEC)** is created once when the script starts. In browsers `this` is `window` (in modules: `undefined`).
2. प्रत्येक function कॉल एक नया **Function Execution Context (FEC)** बनाता है और इसे call stack पर धकेलता है।
3. प्रत्येक context दो चरणों में चलता है:
   - **निर्माण (memory) चरण** – function declarations are stored completely, `var` variables get `undefined`, `let`/`const` are registered but left *uninitialised* (TDZ), `this` is bound.
   - निष्पादन चरण - कोड वास्तविक values असाइन करते हुए लाइन दर लाइन चलता है।

### Syntax
~~~javascript
// Global context: x, greet registered in creation phase
var x = 10;
function greet(name) {          // new Function Execution Context per call
  var message = "Hi " + name;   // local variable environment
  return message;
}
greet("Vishesh");               // FEC pushed → runs → popped
~~~

### Examples
**1. output से दो चरणों को पढ़ना**
~~~javascript
console.log(a);        // undefined  (var allocated in creation phase)
console.log(add(2, 3)); // 5         (function declaration fully hoisted)
var a = 5;
function add(x, y) { return x + y; }
~~~
निर्माण चरण में इंजन पहले से ही `a` (`undefined` के रूप में) और संपूर्ण `add` function को जानता है, इसलिए कोई भी लाइन थ्रो नहीं होती है।

**2. प्रत्येक कॉल को अपना context मिलता है**
~~~javascript
function counter() {
  let count = 0;     // fresh variable in every new execution context
  count++;
  return count;
}
counter(); // 1
counter(); // 1  – a new context, a new `count`
~~~

### When to use this knowledge
- hoisting और `this` के बारे में साक्षात्कार प्रश्नों में output की भविष्यवाणी करना।
- Debugging "undefined" values जो असाइनमेंट से पहले आते हैं।
- closures को समझना (एक closure एक context के variables को जीवित रखता है)।

### Benefits
- आप समझा सकते हैं कि *why* कोड एक निश्चित तरीके से व्यवहार करता है, न कि केवल *what* ऐसा करता है।
- तेज़ debugging आरंभीकरण-क्रम का bugs बड़े पैमाने पर modules।

### Common mistakes
- थिंकिंग कोड को "केवल ऊपर से नीचे तक" निष्पादित किया जाता है - निर्माण चरण पहले चलता है।
- कॉल के बीच function के स्थानीय variables के जीवित रहने की उम्मीद करना (वे ऐसा नहीं करते, जब तक कि closure द्वारा कैप्चर नहीं किया जाता)।

### Interview answer
"एक execution context वह वातावरण है जिसमें कोड चलता है। एक वैश्विक context है और प्रत्येक function कॉल के लिए एक नया है। प्रत्येक में एक निर्माण चरण होता है, जहां घोषणाएं आवंटित की जाती हैं - functions पूरी तरह से, `var` के रूप में `undefined`, `let`/`const` अप्रारंभीकृत - और एक निष्पादन चरण जहां कोड चलता है और values असाइन किया जाता है। Contexts द्वारा प्रबंधित किया जाता है call stack।"

<!-- topic: js-call-stack -->
### How it works
**call stack** एक LIFO संरचना है जो ट्रैक करती है कि कौन सा function वर्तमान में चल रहा है।
- function को कॉल करने से stack frame को धक्का लगता है (यह execution context है)।
- `return` (या function का अंत) इसे पॉप करता है।
- JavaScript में एक call stack है, इसलिए एक समय में कोड का केवल एक टुकड़ा चलता है।
- यदि frames को बिना पॉप किए (अनंत recursion) धकेला जाता रहे तो आपको `RangeError: Maximum call stack size exceeded` मिलता है।

### Syntax
~~~javascript
function first()  { second(); }
function second() { third(); }
function third()  { console.trace("Where am I?"); }
first();
// Stack (top → bottom): third → second → first → (global)
~~~

### Examples
**1. stack trace पढ़ना**
~~~javascript
function parseUser(json) { return JSON.parse(json).name.toUpperCase(); }
function handler() { return parseUser('{"id":1}'); }
try { handler(); } catch (e) { console.log(e.stack); }
// TypeError: Cannot read properties of undefined (reading 'toUpperCase')
//   at parseUser ...   ← where it failed (top of the stack)
//   at handler ...     ← who called it
~~~
ऊपर से stack traces पढ़ें: पहली पंक्ति वह है जहां त्रुटि हुई।

**2. Stack overflow और समाधान**
~~~javascript
function sumTo(n) { return n + sumTo(n - 1); }        // no base case → RangeError
function sumToFixed(n) { return n <= 0 ? 0 : n + sumToFixed(n - 1); }
// For very large n prefer a loop:
function sumLoop(n) { let s = 0; for (let i = 1; i <= n; i++) s += i; return s; }
~~~

### When to use this knowledge
- पढ़ने में त्रुटि logs (Sentry, CloudWatch) जल्दी।
- गहरे inputs के लिए recursion और iteration के बीच चयन करना।
- यह समझना कि synchronous का काम लंबे समय तक क्यों रुका रहता है UI (stack व्यस्त रहता है)।

### Benefits
- production में तेज़ root-cause विश्लेषण।
- asynchronous callbacks के बारे में सही तर्क (वे केवल तभी चलते हैं जब stack खाली होता है)।

### Common mistakes
- गहरा recursion पर user-controlled input (उदाहरण के लिए nested JSON) बिना किसी सीमा के।
- Swallowing errors, जो stack trace खो देता है - हमेशा log `error.stack`।

### Interview answer
"call stack execution contexts की एक LIFO सूची है। प्रत्येक function कॉल एक frame को धक्का देती है और प्रत्येक return इसे पॉप करती है। JavaScript single-threaded है, इसलिए एक stack है; जब यह व्यस्त होता है तो कुछ और नहीं - कोई क्लिक नहीं, कोई टाइमर नहीं - नहीं चल सकता। अनंत recursion इसे भरता है और एक RangeError फेंकता है।"

<!-- topic: js-memory-model -->
### How it works
- आदिम (`number`, `string`, `boolean`, `null`, `undefined`, `bigint`, `symbol`) immutable values हैं। प्रतिलिपियाँ असाइन करना value।
- **Objects** (arrays और functions सहित) **heap** पर रहते हैं; variables उनके पास एक **reference** रखें।
- object को function में पास करने पर *copy of the reference* ("pass by sharing") पास होता है: उत्परिवर्तन बाहर दिखाई देता है, पुनर्निर्धारण नहीं होता है।

### Syntax
~~~javascript
let a = 1;  let b = a;  b = 2;           // a is still 1 (value copied)
const o1 = { n: 1 }; const o2 = o1;      // same object
o2.n = 99;                               // o1.n is 99 too
~~~

### Examples
**1. function के अंदर उत्परिवर्तन बनाम पुनर्निर्धारण**
~~~javascript
function mutate(user)   { user.name = "Changed"; }   // affects caller
function reassign(user) { user = { name: "New" }; }  // only local variable changes

const u = { name: "Vishesh" };
mutate(u);   console.log(u.name); // "Changed"
reassign(u); console.log(u.name); // still "Changed"
~~~

**2. समानता की तुलना references**
~~~javascript
console.log({ a: 1 } === { a: 1 });  // false – two different objects
const x = { a: 1 }; const y = x;
console.log(x === y);                // true – same reference
~~~

### When to use this knowledge
- React state अपडेट (नया objects बनाना चाहिए, म्यूट नहीं करना चाहिए)।
- caches और कॉन्फ़िगरेशन objects में साझा-स्थिति bugs से बचना।

### Benefits
- पूर्वानुमेय कोड, कम "यह परिवर्तन क्यों हुआ?" bugs.

### Common mistakes
- object सामग्री की तुलना करने के लिए `===` का उपयोग करना।
- function arguments को परिवर्तित करना जिसे कॉल करने वाला अभी भी उपयोग करता है।

### Interview answer
"आदिम को value द्वारा कॉपी किया जाता है, objects को reference द्वारा एक्सेस किया जाता है। Functions को reference की एक प्रति प्राप्त होती है, इसलिए वे object को बदल सकते हैं, लेकिन कॉलर के variable को प्रतिस्थापित नहीं कर सकते। यही कारण है कि React को immutable अपडेट की आवश्यकता होती है - एक नया reference एक बदलाव का संकेत देता है।"

<!-- topic: js-var-let-const -->
### How it works
| | `var` | `let` | `const` |
|---|---|---|---|
| Scope | function | ब्लॉक `{}` | ब्लॉक `{}` |
| पुनः घोषित करें | हाँ | नहीं | नहीं |
| पुन: असाइन कर | हाँ | हाँ | नहीं |
| फहराया | हाँ, जैसा कि `undefined` | हाँ, लेकिन TDZ में | हाँ, लेकिन TDZ में |
| वैश्विक object property | हाँ (`window.x`) | नहीं | नहीं |

`const` बाइंडिंग को फ़्रीज़ करता है, न कि value: objects को `const` के साथ घोषित किया गया है जिसे अभी भी उत्परिवर्तित किया जा सकता है।

### Syntax
~~~javascript
var a = 1;     // avoid in modern code
let b = 2;     // value will change
const c = 3;   // default choice
~~~

### Examples
**1. क्लासिक loop प्रश्न**
~~~javascript
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));  // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log(j));  // 0 1 2
~~~
`var` संपूर्ण function के लिए एक साझा `i` बनाता है; `let` प्रत्येक iteration के लिए एक नया बंधन बनाता है, इसलिए प्रत्येक callback अपने आप बंद हो जाता है value।

**2. objects के साथ स्थिरांक**
~~~javascript
const config = { retries: 3 };
config.retries = 5;          // OK – mutation
// config = {};              // TypeError – reassignment
const frozen = Object.freeze({ retries: 3 }); // shallow immutability
~~~

### When to use
- `const` डिफ़ॉल्ट रूप से; `let` जब variable को पुन: असाइन किया जाता है (काउंटर, संचायक); `var` केवल लीगेसी कोड बनाए रखते समय।

### Benefits
- ब्लॉक स्कोपिंग आकस्मिक leaks और loop bugs को रोकता है।
- `const` दस्तावेज़ का आशय: "यह बंधन कभी नहीं बदलता"।

### Common mistakes
- `const` पर विश्वास करने से objects immutable बनता है।
- loops में `var` का उपयोग async callbacks के साथ करना।

### Interview answer
"`var` फ़ंक्शन-स्कोप है, इसे पुनः घोषित किया जा सकता है और undefined के रूप में फहराया जा सकता है। `let` और `const` ब्लॉक-स्कोप हैं और घोषित होने तक temporal dead zone में रहते हैं। `const` बाइंडिंग के पुन: असाइनमेंट को रोकता है, लेकिन objects के उत्परिवर्तन को नहीं। मैं डिफ़ॉल्ट रूप से कॉन्स्ट का उपयोग करता हूं और जब value को बदलना चाहिए तो लेट करता हूं।"

<!-- topic: js-hoisting -->
### How it works
निर्माण चरण के दौरान किसी भी कोड के चलने से पहले घोषणाएँ पंजीकृत की जाती हैं:
- Function घोषणाएँ - उनके शरीर के साथ फहराई गईं (पंक्ति से पहले कॉल करने योग्य)।
- `var` - फहराया गया और `undefined` से आरंभ किया गया।
- **`let` / `const` / `class`** – hoisted but **not initialised** (TDZ → ReferenceError).
- **Function expressions / arrow functions** follow the rules of the variable that holds them.

### Syntax
~~~javascript
hello();                       // works
function hello() { console.log("hi"); }

sayBye();                      // TypeError: sayBye is not a function
var sayBye = () => console.log("bye");
~~~

### Examples
**1. मानसिक मॉडल - इंजन कैसे "sees" कोड**
~~~javascript
// What you write
console.log(total);
var total = 100;

// What effectively happens
var total;              // hoisted, = undefined
console.log(total);     // undefined
total = 100;
~~~

**2. Function घोषणा बनाम expression**
~~~javascript
console.log(typeof decl); // "function"
console.log(typeof expr); // "undefined"
function decl() {}
var expr = function () {};
~~~

### When to use
- फ़ाइलों की संरचना: सहायक function घोषणाएँ नीचे रह सकती हैं और फिर भी उन्हें ऊपर बुलाया जा सकता है।
- समीक्षाओं में आश्चर्यजनक `undefined` values समझाते हुए।

### Benefits
- पढ़ने योग्य कोड ("मुख्य तर्क पहले, सहायक नीचे")।

### Common mistakes
- function expression को असाइन करने से पहले कॉल करना।
- `var` में से hoisting पर भरोसा करना - यह bugs को छुपाता है; `let`/`const` का उपयोग करें।

### Interview answer
"Hoisting का अर्थ है कि घोषणाएं निष्पादन से पहले निर्माण चरण में processed हैं। Function घोषणाएं पूरी तरह से फहराई जाती हैं, var को undefined के रूप में फहराया जाता है, और लेट, कॉन्स्ट और class को फहराया जाता है लेकिन अप्रारंभित किया जाता है, इसलिए उन तक जल्दी पहुंचने से एक ReferenceError - temporal dead zone हो जाता है।"

<!-- topic: js-tdz -->
### How it works
**temporal dead zone** एक ब्लॉक और उस लाइन में प्रवेश करने के बीच का समय है जहां `let`/`const`/`class` variable घोषित किया जाता है। variable मौजूद है (यह बाहरी variables को छाया देता है) लेकिन पढ़ा या लिखा नहीं जा सकता - कोई भी एक्सेस `ReferenceError` फेंकता है।

### Syntax
~~~javascript
{
  // TDZ for `price` starts here
  // console.log(price);  // ReferenceError
  let price = 50;         // TDZ ends
  console.log(price);     // 50
}
~~~

### Examples
**1. छाया + TDZ**
~~~javascript
let user = "global";
function show() {
  console.log(user);  // ReferenceError! inner `user` shadows the outer one
  let user = "local";
}
~~~
भले ही एक बाहरी `user` मौजूद है, आंतरिक घोषणा पहले से ही पूरे function ब्लॉक के लिए पंजीकृत है।

**2. टाइपऑफ़ सुरक्षित नहीं है TDZ**
~~~javascript
console.log(typeof notDeclared); // "undefined" – fine
// console.log(typeof later);    // ReferenceError
let later = 1;
~~~

### When to use
- "आरंभीकरण से पहले 'x' तक नहीं पहुंच सकता" त्रुटियों को पहचानना (परिपत्र imports के साथ सामान्य)।

### Benefits
- TDZ मौन `undefined` bugs (`var`) को तत्काल, दृश्यमान त्रुटियों में बदल देता है।

### Common mistakes
- घोषित होने से पहले डिफ़ॉल्ट parameter में variable का उपयोग करना: `function f(a = b, b = 1) {}` फेंकता है।

### Interview answer
"TDZ एक ब्लॉक की शुरुआत से लेट/कॉन्स्ट घोषणा तक का क्षेत्र है। बाइंडिंग मौजूद है लेकिन अप्रारंभीकृत है, इसलिए इसे एक्सेस करने से एक ReferenceError निकलता है - जो कि var के साइलेंट undefined से अधिक सुरक्षित है।"

<!-- topic: js-scope -->
### How it works
**Scope** यह तय करता है कि variable तक कहां पहुंचा जा सकता है। JavaScript लेक्सिकल (स्थैतिक) स्कोपिंग का उपयोग करता है: वह स्थान जहां कोड है *written* यह निर्धारित करता है कि वह क्या देख सकता है।
- Types: वैश्विक scope, function scope, ब्लॉक scope (`let`/`const`), module scope।
- प्रत्येक scope के बाहरी वातावरण में **lexical environment** के साथ reference होता है। लुकअप इस scope श्रृंखला को तब तक बाहर की ओर चलाता है जब तक कि मिल न जाए, अन्यथा `ReferenceError`।

### Syntax
~~~javascript
const appName = "Academy";            // global/module scope
function outer() {
  const level = "outer";              // function scope
  if (true) {
    const block = "block";            // block scope
    console.log(appName, level, block);
  }
  // console.log(block);              // ReferenceError
}
~~~

### Examples
**1. शाब्दिक, गतिशील नहीं**
~~~javascript
const value = "global";
function print() { console.log(value); }
function run() {
  const value = "inside run";
  print();          // "global" – print was *written* in the global scope
}
run();
~~~

**2. Shadowing**
~~~javascript
const id = 1;
function load() {
  const id = 2;     // shadows the outer id inside load
  return id;
}
load(); // 2
~~~

### When to use
- डिज़ाइनिंग modules: variables को सबसे छोटे scope में रखें जिनकी उन्हें आवश्यकता है।
- closures और React hooks को समझना (callbacks देखें variables जहां से वे बनाए गए थे)।

### Benefits
- Encapsulation, कम नामकरण टकराव, आसान तर्क।

### Common mistakes
- एक्सीडेंटल ग्लोबल्स (मैला मोड में घोषणा के बिना असाइन करना)।
- callback से यह अपेक्षा करना कि वह variables को वहां से देखे जहां वह *called* है।

### Interview answer
"JavaScript लेक्सिकल स्कोपिंग का उपयोग करता है: एक function scope से variables तक पहुंच सकता है जहां इसे परिभाषित किया गया था। लुकअप scope श्रृंखला को बाहर की ओर ले जाता है। ब्लॉक scope लेट और कॉन्स्ट से आता है, function scope var से, और modules का अपना scope है।"

<!-- topic: js-closures -->
### How it works
एक **closure** एक function है, जिसमें lexical environment के साथ मिलकर इसे बनाया गया था। जब एक आंतरिक function returned होता है या कहीं गुजरता है, तो यह references से बाहरी variables तक जीवित रहता है - जब तक closure मौजूद होता है, तब तक वे कचरा एकत्र नहीं होते हैं।

### Syntax
~~~javascript
function outer() {
  let secret = 0;                 // captured variable
  return function inner() {       // closure
    secret++;
    return secret;
  };
}
const next = outer();
next(); // 1
next(); // 2 – `secret` survives between calls
~~~

### Examples
**1. निजी state (encapsulation)**
~~~javascript
function createBankAccount(initial) {
  let balance = initial;                 // not reachable from outside
  return {
    deposit(amount) { balance += amount; return balance; },
    withdraw(amount) {
      if (amount > balance) throw new Error("Insufficient funds");
      balance -= amount;
      return balance;
    },
    getBalance: () => balance,
  };
}
const acc = createBankAccount(100);
acc.deposit(50);      // 150
acc.balance;          // undefined – truly private
~~~

**2. Function factory**
~~~javascript
const multiplier = (factor) => (n) => n * factor;
const double = multiplier(2);
const triple = multiplier(3);
double(5); // 10
triple(5); // 15
~~~

**3. Memoisation**
~~~javascript
function memoize(fn) {
  const cache = new Map();               // lives in the closure
  return (arg) => {
    if (cache.has(arg)) return cache.get(arg);
    const result = fn(arg);
    cache.set(arg, result);
    return result;
  };
}
const slowSquare = (n) => { for (let i = 0; i < 1e7; i++); return n * n; };
const fastSquare = memoize(slowSquare);
fastSquare(9); // slow first time
fastSquare(9); // instant – from cache
~~~

**4. बासी closure में React (नुकसान)**
~~~jsx
function Timer() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCount(count + 1), 1000); // ❌ count is always 0 here
    return () => clearInterval(id);
  }, []);
  // ✅ fix: setCount(c => c + 1)  – functional update reads the latest value
}
~~~

### When to use
- निजी state बिना classes, फ़ैक्टरियाँ (`createLogger("api")`), मेमोइज़ेशन, डिबाउंस/थ्रोटल, middleware (`authorize("admin")`), event handlers जिनकी आवश्यकता है context।

### Benefits
- Encapsulation और डेटा छिपाना।
- विन्यास योग्य, पुन: प्रयोज्य functions।
- React hooks, Express middleware और कई पुस्तकालयों की स्थापना।

### Common mistakes
- Memory leaks: closures बड़े पैमाने पर objects (उदाहरण के लिए DOM nodes) को आवश्यकता से अधिक समय तक धारण करना।
- बासी closures में React प्रभाव और अंतराल।
- loops में `var` के साथ closures बनाना।

### Interview answer
"ए closure एक function है जो इसके बाहरी lexical environment के साथ references से जुड़ा हुआ है, इसलिए यह बाहरी function के returned होने के बाद भी उन variables तक पहुंच सकता है। मैं निजी state, कारखानों, मेमोइज़ेशन और डिबाउंस के लिए closures का उपयोग करता हूं। एक आम नुकसान React में बासी closure है, जिसे कार्यात्मक state अपडेट या सही के साथ ठीक किया गया है dependency arrays।"

<!-- topic: js-this -->
### How it works
`this` का निर्णय कॉल के समय *how* द्वारा किया जाता है और function को कॉल किया जाता है (arrow functions को छोड़कर)। प्राथमिकता क्रम में नियम:
1. `new` बाइंडिंग - `new Fn()` → `this` नया object है।
2. स्पष्ट बंधन - `fn.call(obj)`, `fn.apply(obj)`, `fn.bind(obj)` → `this` `obj` है।
3. अंतर्निहित बंधन - `obj.method()` → `this` है `obj` (बिंदु के बाईं ओर object)।
4. डिफ़ॉल्ट बाइंडिंग - सादा कॉल `fn()` → `undefined` सख्त मोड में (या `globalThis` मैला मोड में)।
- **Arrow functions** का कोई अपना नहीं है `this`; वे आसपास के `this` का उपयोग करते हैं scope (शब्दावली `this`)।

### Syntax
~~~javascript
const user = {
  name: "Vishesh",
  regular() { return this.name; },        // implicit binding
  arrow: () => this?.name,               // lexical – NOT the user object
};
user.regular();  // "Vishesh"
user.arrow();    // undefined
~~~

### Examples
**1. method पास करते समय खोना `this`**
~~~javascript
"use strict";
const timer = {
  seconds: 0,
  tick() { this.seconds++; },
};
const fn = timer.tick;
// fn();                         // TypeError: this is undefined
setTimeout(timer.tick.bind(timer), 100);    // ✅ bind
setTimeout(() => timer.tick(), 100);        // ✅ wrapper keeps implicit binding
~~~

**2. Arrow function के अंदर method**
~~~javascript
const team = {
  name: "Backend",
  members: ["A", "B"],
  list() {
    return this.members.map((m) => `${m} works in ${this.name}`); // arrow uses list()'s this
  },
};
team.list(); // ["A works in Backend", "B works in Backend"]
~~~

**3. Classes**
~~~javascript
class Counter {
  count = 0;
  increment = () => { this.count++; };   // class field arrow: always bound
}
const c = new Counter();
const inc = c.increment;
inc(); // works, c.count === 1
~~~

### When to use
- Object methods, classes, event handlers, callbacks जिन्हें उनकी object की आवश्यकता है।

### Benefits
- एक method परिभाषा कई लोगों द्वारा साझा की गई है objects (prototype पर) जो अभी भी जानते हैं कि object ने इसे क्या कहा है।

### Common mistakes
- जब आपको object में से `this` की आवश्यकता हो तो arrow functions को object methods के रूप में उपयोग करना।
- `obj.method` को बिना किसी बंधन के callback के रूप में पास करना।

### Interview answer
"`this` कॉल साइट पर निर्भर करता है। प्राथमिकता: नया, फिर कॉल/अप्लाई/बाइंड के साथ स्पष्ट बाइंडिंग, फिर ओबीजे के रूप में बुलाए जाने पर अंतर्निहित बाइंडिंग। method(), फिर डिफ़ॉल्ट बाइंडिंग जो undefined सख्त मोड में है। Arrow functions के पास अपना खुद का नहीं है - वे इसे शाब्दिक रूप से पकड़ते हैं, यही कारण है कि वे methods के अंदर callbacks के लिए आदर्श हैं।"

<!-- topic: js-call-apply-bind -->
### How it works
तीनों set `this` स्पष्ट रूप से:
- `fn.call(thisArg, a, b)` - तुरंत कॉल, arguments सूचीबद्ध।
- `fn.apply(thisArg, [a, b])` - तुरंत कॉल करता है, arguments को array के रूप में।
- `fn.bind(thisArg, a)` - returns एक नया function जिसमें `this` (और वैकल्पिक रूप से अग्रणी arguments) तय किया गया है; कॉल नहीं करता.

### Syntax
~~~javascript
function introduce(greeting, punctuation) {
  return `${greeting}, I am ${this.name}${punctuation}`;
}
const dev = { name: "Vishesh" };
introduce.call(dev, "Hello", "!");     // "Hello, I am Vishesh!"
introduce.apply(dev, ["Hi", "."]);     // "Hi, I am Vishesh."
const hey = introduce.bind(dev, "Hey");
hey("?");                              // "Hey, I am Vishesh?"
~~~

### Examples
**1. Borrowing methods**
~~~javascript
function list() {
  return Array.prototype.slice.call(arguments); // arguments is array-like
}
list(1, 2, 3); // [1, 2, 3]
Math.max.apply(null, [3, 9, 2]); // 9 (modern: Math.max(...arr))
~~~

**2. बाइंड के लिए पॉलीफ़िल (साक्षात्कार क्लासिक)**
~~~javascript
Function.prototype.myBind = function (thisArg, ...preset) {
  const fn = this;                               // the function being bound
  return function (...later) {
    return fn.apply(thisArg, [...preset, ...later]);
  };
};
const greet = function (g) { return g + " " + this.name; };
greet.myBind({ name: "Anna" }, "Hallo")();      // "Hallo Anna"
~~~

### When to use
- `bind` के लिए event handlers/callbacks, आंशिक अनुप्रयोग।
- `call` किसी विशिष्ट context के साथ आह्वान करना या उधार लेना methods।
- `apply` जब arguments पहले से ही एक array है (प्रसार के बाद से कम आम है syntax)।

### Benefits
- functions को objects में पुन: उपयोग करें; context पर सटीक नियंत्रण।

### Common mistakes
- React में प्रत्येक re-render पर render के अंदर `bind` को कॉल करने से (नया functions → re-renders बनता है)।
- `bind` का arrow functions पर कोई प्रभाव नहीं पड़ता है `this` पर।

### Interview answer
"कॉल करें और लागू करें, किसी दिए गए के साथ तुरंत function का आह्वान करें - कॉल व्यक्तिगत रूप से arguments लेता है, array के रूप में लागू करें। इसके साथ returns एक नया function बांधें और वैकल्पिक arguments पूर्व-सेट करें, जो callbacks और आंशिक आवेदन के लिए उपयोगी है।"

<!-- topic: js-prototype-chain -->
### How it works
प्रत्येक object में एक आंतरिक लिंक होता है `[[Prototype]]` (`Object.getPrototypeOf(obj)` या विरासत `__proto__` के माध्यम से पढ़ने योग्य)।
- जब आप `obj.prop` पढ़ते हैं, तो JS `obj` को देखता है; यदि गायब है, तो यह prototype लिंक का अनुसरण करता है, और इसी तरह `null` तक।
- Functions के पास `.prototype` property है; objects को `new Fn()` के साथ बनाया गया है और `Fn.prototype` को उनके `[[Prototype]]` के रूप में प्राप्त करें।
- property लिखने से यह हमेशा object पर ही बनता है (यह *shadow* और prototype property हो सकता है)।

### Syntax
~~~javascript
const animal = { eats: true, describe() { return "I eat: " + this.eats; } };
const dog = Object.create(animal);   // dog → animal → Object.prototype → null
dog.barks = true;
dog.describe();                      // found on animal
Object.getPrototypeOf(dog) === animal; // true
~~~

### Examples
**1. अंतर्निर्मित उपयोग prototypes**
~~~javascript
const arr = [1, 2];
arr.map;  // comes from Array.prototype
Object.getPrototypeOf(arr) === Array.prototype;                     // true
Object.getPrototypeOf(Array.prototype) === Object.prototype;        // true
Object.getPrototypeOf(Object.prototype);                            // null
~~~

**2. खुद की बनाम विरासत में मिली संपत्तियां**
~~~javascript
const base = { role: "user" };
const admin = Object.create(base);
admin.name = "A";
Object.hasOwn(admin, "name"); // true
Object.hasOwn(admin, "role"); // false – inherited
for (const k in admin) console.log(k); // name, role (for...in includes inherited)
Object.keys(admin);                    // ["name"] – own only
~~~

### When to use
- classes, method साझा करना, `instanceof` को समझना, और अंतर्निहित prototypes को बदलना खतरनाक क्यों है।

### Benefits
- Memory दक्षता: methods को prototype पर एक बार संग्रहीत किया जाता है, सभी instances द्वारा साझा किया जाता है।

### Common mistakes
- `Object.prototype` / `Array.prototype` को संशोधित करना (पुस्तकालयों को तोड़ता है, प्रोटोटाइप-प्रदूषण कमजोरियों का कारण बन सकता है)।
- विरासत में मिले keys को फ़िल्टर किए बिना objects पर `for...in` का उपयोग करना।

### Interview answer
"प्रत्येक object में एक [[Prototype]] लिंक है। Property लुकअप इस श्रृंखला पर तब तक चलते हैं जब तक कि property नहीं मिल जाता है या श्रृंखला null पर समाप्त नहीं हो जाती है। Constructor functions और classes ने prototype पर साझा methods डाल दिया है, इसलिए सभी instances एक प्रति साझा करते हैं।"

<!-- topic: js-prototypal-inheritance -->
### How it works
`class` syntax (ES2015) prototypes से अधिक चीनी है:
- Methods आगे बढ़ें `ClassName.prototype`।
- `extends` sets `Child.prototype.[[Prototype]] = Parent.prototype` (और स्थिर सदस्यों के लिए constructors को लिंक करता है)।
- `super(...)` पैरेंट को कॉल करता है constructor (उपवर्ग में `this` का उपयोग करने से पहले कॉल किया जाना चाहिए); `super.method()` माता-पिता को कॉल करता है method।

### Syntax
~~~javascript
class Animal {
  constructor(name) { this.name = name; }
  speak() { return `${this.name} makes a sound`; }
  static create(name) { return new this(name); }
}
class Dog extends Animal {
  speak() { return `${super.speak()} – woof`; }
}
new Dog("Rex").speak(); // "Rex makes a sound – woof"
~~~

### Examples
**1. कस्टम त्रुटि पदानुक्रम (backend उपयोग)**
~~~javascript
class AppError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
  }
}
class NotFoundError extends AppError { constructor(what) { super(`${what} not found`, 404); } }
class ValidationError extends AppError { constructor(msg) { super(msg, 422); } }

try { throw new NotFoundError("Booking"); }
catch (e) { console.log(e instanceof AppError, e.status, e.message); } // true 404 "Booking not found"
~~~

**2. Composition alternative**
~~~javascript
const canLog = (obj) => ({ ...obj, log: (m) => console.log(`[${obj.name}] ${m}`) });
const canCache = (obj) => ({ ...obj, cache: new Map() });
const service = canCache(canLog({ name: "UserService" }));
service.log("ready");
~~~

### When to use
- Inheritance सच्चे "is-a" रिश्तों के लिए (NotFoundError *is an* AppError)।
- असंबंधित व्यवहार को साझा करने के लिए रचना types।

### Benefits
- स्वच्छ, पठनीय OOP; `instanceof` error handling की जाँच करता है।

### Common mistakes
- गहरी inheritance trees (नाजुक आधार class समस्या)।
- एक उपवर्ग में `super()` को भूलना constructor (ReferenceError)।

### Interview answer
"JavaScript classes प्रोटोटाइप inheritance के ऊपर syntax हैं। prototypes लिंक का विस्तार करता है, सुपर पैरेंट को कॉल करता है। मैं कस्टम त्रुटियों की तरह वास्तविक पदानुक्रम के लिए inheritance का उपयोग करता हूं, और व्यवहार साझा करने के लिए संरचना को प्राथमिकता देता हूं।"

<!-- topic: js-objects-arrays -->
### How it works
- Objects store key → value जोड़े; keys strings या प्रतीक हैं। Property वर्णनकर्ता `writable`, `enumerable`, `configurable` को नियंत्रित करते हैं।
- Arrays संख्यात्मक keys के साथ objects हैं और एक `length` property है जो उच्चतम index + 1 को ट्रैक करता है।
- उपयोगी बिल्ट-इन: `Object.keys/values/entries`, `Object.fromEntries`, `Object.assign`, `Object.freeze`, `structuredClone`, `Array.from`, `Array.isArray`।

### Syntax
~~~javascript
const user = { id: 1, name: "V", ["dynamic" + "Key"]: true }; // computed key
Object.entries(user);                  // [["id",1],["name","V"],["dynamicKey",true]]
Object.fromEntries([["a", 1]]);        // { a: 1 }
const copy = { ...user, name: "New" }; // shallow copy + override
~~~

### Examples
**1. एक API response को रूपांतरित करें**
~~~javascript
const prices = { apple: 1.2, banana: 0.5, cherry: 3 };
const withTax = Object.fromEntries(
  Object.entries(prices).map(([k, v]) => [k, +(v * 1.19).toFixed(2)]) // German VAT 19%
);
// { apple: 1.43, banana: 0.6, cherry: 3.57 }
~~~

**2. ग्रुपबाय (अब Object.groupBy के रूप में भी निर्मित)**
~~~javascript
const orders = [{ id: 1, status: "paid" }, { id: 2, status: "open" }, { id: 3, status: "paid" }];
const byStatus = orders.reduce((acc, o) => {
  (acc[o.status] ??= []).push(o);
  return acc;
}, {});
// Modern runtimes: Object.groupBy(orders, (o) => o.status)
~~~

**3. Array लंबाई की विचित्रता**
~~~javascript
const a = [1, 2, 3];
a.length = 1;   // truncates → [1]
a[5] = 9;       // sparse → [1, <4 empty items>, 9]
~~~

### When to use
- API और UI के बीच डेटा को आकार देना, कॉन्फ़िगरेशन, लुकअप tables (`{ [id]: item }`)।

### Benefits
- पुस्तकालयों के बिना संक्षिप्त डेटा परिवर्तन।

### Common mistakes
- यह मानते हुए कि `Object.freeze` गहरा है।
- उपयोगकर्ता द्वारा प्रदत्त keys (`__proto__` मुद्दों) के साथ objects को maps के रूप में उपयोग करना - `Map` का उपयोग करें।

### Interview answer
"Objects मुख्य-मान हैं stores के साथ property वर्णनकर्ता; arrays लंबाई के साथ विशिष्ट हैं objects। मैं परिवर्तनों के लिए Object.entries/fromEntries का उपयोग करता हूं, उथली प्रतियों के लिए फैलता हूं और Map जब keys गतिशील या गैर-स्ट्रिंग होते हैं।"

<!-- topic: js-destructuring-spread -->
### How it works
- डिस्ट्रक्टिंग अनपॅक्स values को arrays/objects से variables में; डिफ़ॉल्ट, नाम बदलने और नेस्टिंग का समर्थन करता है।
- स्प्रेड `...` एक पुनरावर्तनीय/object को तत्वों/गुणों में विस्तारित करता है (प्रतियां उथली हैं)।
- Rest `...` शेष तत्वों/गुणों को array/object में एकत्रित करता है (अंतिम होना चाहिए)।

### Syntax
~~~javascript
const { name, role = "dev", address: { city } = {} } = user; // default + nested
const { id: userId } = user;                                   // rename
const [first, , third, ...others] = [1, 2, 3, 4, 5];           // skip + rest
const merged = { ...defaults, ...overrides };                  // later wins
function sum(...nums) { return nums.reduce((a, b) => a + b, 0); }
~~~

### Examples
**1. विकल्प object डिफ़ॉल्ट के साथ (स्वच्छ API डिज़ाइन)**
~~~javascript
function createServer({ port = 3000, host = "0.0.0.0", logging = true } = {}) {
  return `listening on ${host}:${port} (logging ${logging ? "on" : "off"})`;
}
createServer({ port: 8080 }); // "listening on 0.0.0.0:8080 (logging on)"
createServer();               // works thanks to `= {}`
~~~

**2. किसी फ़ील्ड को अपरिवर्तनीय रूप से हटाना**
~~~javascript
const user = { id: 1, email: "a@b.de", passwordHash: "xyz" };
const { passwordHash, ...safeUser } = user;  // safeUser has no passwordHash
res.json(safeUser);
~~~

**3. Swapping**
~~~javascript
let a = 1, b = 2;
[a, b] = [b, a];  // a = 2, b = 1
~~~

### When to use
- React props, API payloads, function विकल्प, immutable अपडेट।

### Benefits
- कम बॉयलरप्लेट, स्व-दस्तावेजीकरण parameters, आसान immutable अपडेट।

### Common mistakes
- डिफ़ॉल्ट केवल `undefined` पर लागू होते हैं, `null` पर नहीं।
- `undefined` थ्रो को नष्ट करना - एक डिफ़ॉल्ट दें (`= {}`)।

### Interview answer
"वैकल्पिक डिफॉल्ट और नाम बदलने के साथ अर्क को values को variables में नष्ट करना। तत्वों या गुणों को उथले रूप से फैलाना, rest शेष को एकत्रित करता है। मैं उनका उपयोग विकल्पों objects, React props और immutable अपडेट के लिए करता हूं जैसे संवेदनशील फ़ील्ड को हटाना।"

<!-- topic: js-array-methods -->
### How it works
उच्च-क्रम array methods एक callback `(item, index, array)` लें:
| Method | Returns | उत्परिवर्तित? |
|---|---|---|
| `map` | नया array समान लंबाई का | नहीं |
| `filter` | नए array मेल खाने वाले आइटम | नहीं |
| `reduce` | एकल संचित value | नहीं |
| `find` / `findIndex` | पहला मैच / इसका index | नहीं |
| `some` / `every` | boolean | नहीं |
| `flatMap` | mapped + 1 स्तर चपटा | नहीं |
| `sort`, `reverse`, `splice` | वही array | हाँ |
| `toSorted`, `toReversed`, `toSpliced` (ES2023) | नया array | नहीं |

### Syntax
~~~javascript
const nums = [5, 1, 10];
nums.map((n) => n * 2);           // [10, 2, 20]
nums.filter((n) => n > 2);        // [5, 10]
nums.reduce((sum, n) => sum + n, 0); // 16
[...nums].sort((a, b) => a - b);  // [1, 5, 10] (copy first!)
~~~

### Examples
**1. Dashboard aggregation**
~~~javascript
const orders = [
  { customer: "A", amount: 120, paid: true },
  { customer: "B", amount: 80,  paid: false },
  { customer: "A", amount: 60,  paid: true },
];
const revenueByCustomer = orders
  .filter((o) => o.paid)
  .reduce((acc, o) => ({ ...acc, [o.customer]: (acc[o.customer] ?? 0) + o.amount }), {});
// { A: 180 }
~~~

**2. डिफ़ॉल्ट sort एक string sort है!**
~~~javascript
[10, 9, 1].sort();                 // [1, 10, 9]
[10, 9, 1].sort((a, b) => a - b);  // [1, 9, 10]
users.toSorted((a, b) => a.name.localeCompare(b.name)); // strings, non-mutating
~~~

**3. map को स्वयं क्रियान्वित करना**
~~~javascript
function myMap(arr, fn) {
  const out = [];
  for (let i = 0; i < arr.length; i++) out.push(fn(arr[i], i, arr));
  return out;
}
~~~

### When to use
- `map` रूपांतरित करने के लिए, `filter` चयन करने के लिए, `reduce` एकत्रित करने के लिए, `some/every` जांच के लिए, `find` लुकअप के लिए।
- एक सादा `for` loop जब आपको जटिल तर्क या अधिकतम performance के साथ प्रारंभिक `break` की आवश्यकता होती है।

### Benefits
- घोषणात्मक, श्रृंखलाबद्ध, अपरिवर्तनीय-अनुकूल कोड।

### Common mistakes
- `reduce` प्रारंभिक value के बिना संभवतः खाली arrays (TypeError)।
- `[1,2,3].map(parseInt)` → `[1, NaN, NaN]` (index मूलांक के रूप में पारित)।
- state को `sort()` के साथ React. में परिवर्तित करना

### Interview answer
"map रूपांतरित करता है, फ़िल्टर का चयन करता है, समुच्चय को कम करता है - सभी return नए values बिना उत्परिवर्तन के। sort, रिवर्स और स्प्लिस म्यूटेट, इसलिए I पहले कॉपी करें या सॉर्टेड का उपयोग करें। मैं हमेशा एक प्रारंभिक value और एक संख्यात्मक तुलनित्र को sort में कम करता हूं।"

<!-- topic: js-map-set-weak -->
### How it works
- **Map** - key → value, keys किसी भी type (objects का भी), सम्मिलन क्रम रखता है, `size`, O(1) औसत `get/set/has/delete`।
- **Set** - अद्वितीय values (SameValueZero समानता, इसलिए `NaN` बराबर है `NaN`)।
- **WeakMap / WeakSet** – keys must be objects and are held **weakly**: if nothing else references the key, it can be garbage-collected and the entry disappears. Not iterable, no `size`.

### Syntax
~~~javascript
const m = new Map([["a", 1]]);
m.set({ id: 1 }, "object key");
m.get("a");           // 1
const s = new Set([1, 1, 2]); // {1, 2}
s.has(2);             // true
const wm = new WeakMap();
~~~

### Examples
**1. डुप्लिकेट / इंटरसेक्शन हटाएं**
~~~javascript
const unique = [...new Set(["js", "ts", "js"])];  // ["js", "ts"]
const a = new Set([1, 2, 3]), b = new Set([2, 3, 4]);
const intersection = [...a].filter((x) => b.has(x)); // [2, 3]
~~~

**2. LRU cache के साथ Map (प्रविष्टि क्रम)**
~~~javascript
class LRU {
  constructor(limit) { this.limit = limit; this.map = new Map(); }
  get(key) {
    if (!this.map.has(key)) return undefined;
    const v = this.map.get(key);
    this.map.delete(key); this.map.set(key, v); // move to "most recent"
    return v;
  }
  set(key, value) {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.limit) this.map.delete(this.map.keys().next().value); // oldest
  }
}
~~~

**3. WeakMap निजी प्रति-ऑब्जेक्ट डेटा के लिए**
~~~javascript
const clicks = new WeakMap();
function track(el) { clicks.set(el, (clicks.get(el) ?? 0) + 1); }
// When `el` is removed from the DOM and dropped, its entry can be collected automatically.
~~~

### When to use
- Map: caches, गिनती, keys जो कि objects या अज्ञात strings हैं।
- Set: डिडुपे, सदस्यता जांच, graph algorithms में sets का दौरा किया।
- WeakMap: objects के लिए मेटाडेटा आपके पास नहीं है (DOM nodes, request objects)।

### Benefits
- गतिशील keys के लिए सादे objects की तुलना में सही शब्दार्थ और बेहतर performance।

### Common mistakes
- एक सादे object में object को key के रूप में उपयोग करना (`"[object Object]"` हो जाता है)।
- WeakMap को दोहराने की उम्मीद है।

### Interview answer
"Map किसी भी key type को अनुमति देता है और O(1) संचालन के साथ सम्मिलन क्रम को संरक्षित करता है; Set stores अद्वितीय values। WeakMap और WeakSet object keys को कमजोर रूप से पकड़ते हैं ताकि वे garbage collection को रोक न सकें - DOM nodes के बिना मेटाडेटा संलग्न करने के लिए आदर्श leaks।"

<!-- topic: js-copy -->
### How it works
- उथली प्रतिलिपि - शीर्ष-स्तरीय गुणों की प्रतिलिपि बनाता है; nested objects अभी भी साझा हैं। (`{...obj}`, `Object.assign`, `arr.slice()`, `[...arr]`)।
- डीप कॉपी - हर स्तर की कॉपी। `structuredClone(value)` (अंतर्निहित) Dates, Maps, Sets, टाइप किए गए arrays और गोलाकार references को सपोर्ट करता है, लेकिन functions या DOM nodes को नहीं।
- `JSON.parse(JSON.stringify(x))` हार जाता है `undefined`, functions, `Date` (बन जाता है string), `Map`, `Infinity`, और चक्रों में विफल रहता है।
- अपरिवर्तनीयता - मौजूदा डेटा को कभी न बदलें; नए संस्करण बनाएं (संरचनात्मक साझाकरण भागों को अपरिवर्तित रखता है)।

### Syntax
~~~javascript
const original = { user: { name: "V" }, tags: ["a"] };
const shallow = { ...original };
const deep = structuredClone(original);
shallow.user.name = "X";   // original.user.name is now "X"!
deep.user.name = "Y";      // original unaffected
~~~

### Examples
**1. Immutable nested अद्यतन (React/Redux शैली)**
~~~javascript
const state = { profile: { name: "V", skills: ["JS"] }, theme: "dark" };
const next = {
  ...state,
  profile: { ...state.profile, skills: [...state.profile.skills, "TS"] },
};
state.profile.skills; // ["JS"] – untouched
next.theme === state.theme; // unchanged parts are shared (cheap)
~~~

**2. हाथ से गहरा क्लोन (साक्षात्कार)**
~~~javascript
function deepClone(value, seen = new Map()) {
  if (value === null || typeof value !== "object") return value;
  if (value instanceof Date) return new Date(value.getTime());
  if (seen.has(value)) return seen.get(value);          // circular reference
  const copy = Array.isArray(value) ? [] : {};
  seen.set(value, copy);
  for (const key of Object.keys(value)) copy[key] = deepClone(value[key], seen);
  return copy;
}
~~~

### When to use
- फ्लैट अपडेट के लिए उथली प्रतिलिपि; `structuredClone` स्नैपशॉट, पूर्ववत इतिहास, कार्यकर्ता संदेशों के लिए।

### Benefits
- अपरिवर्तनीयता परिवर्तन का पता लगाना सस्ता बनाती है (`prev !== next`) और साझा-स्थिति bugs को रोकती है।

### Common mistakes
- सोच का फैलाव गहरा है.
- Dates. के साथ डेटा पर JSON क्लोनिंग का उपयोग करना

### Interview answer
"प्रसार करें और Object.assign उथली प्रतियां बनाएं - nested objects साझा रहें। गहरी प्रतियों के लिए I संरचित क्लोन का उपयोग करें, जो Dates, Maps और चक्र को संभालता है। React I में प्रत्येक स्तर I परिवर्तन की प्रतिलिपि बनाकर अपरिवर्तनीय रूप से अद्यतन करें, जो अपरिवर्तित रहता है references और परिवर्तन का पता लगाना सस्ता बनाता है।"

<!-- topic: js-event-loop -->
### How it works
JavaScript एक thread पर चलता है, लेकिन **runtime** (browser या Node) async APIs (टाइमर, नेटवर्क, I/O) प्रदान करता है। **event loop** उनका समन्वय करता है:
1. **call stack** पर सभी synchronous कोड चलाएँ।
2. जब stack खाली हो, तो सभी माइक्रोटास्क (Promise callbacks, `queueMicrotask`, `await` निरंतरता) चलाएँ।
3. (Browser) संभवतः **render** (शैली, लेआउट, पेंट)।
4. एक मैक्रोटास्क (टाइमर callback, I/O, UI event) लें और इसे चलाएं → वापस चरण 2 पर।

### Syntax
~~~javascript
console.log("1: sync");
setTimeout(() => console.log("4: macrotask (timer)"), 0);
Promise.resolve().then(() => console.log("3: microtask"));
console.log("2: sync");
// 1, 2, 3, 4
~~~

### Examples
**1. async/await ordering**
~~~javascript
async function main() {
  console.log("A");
  await null;               // rest of the function becomes a microtask
  console.log("C");
}
main();
console.log("B");
// A, B, C
~~~

**2. loop को अवरुद्ध करने से UI रुक जाता है**
~~~javascript
button.onclick = () => {
  const end = Date.now() + 3000;
  while (Date.now() < end) {}   // ❌ 3 s of busy work – page can't repaint or respond
};
// ✅ Fix: split work into chunks with setTimeout, or move it to a Web Worker
function processInChunks(items, chunk = 500) {
  let i = 0;
  function next() {
    const stop = Math.min(i + chunk, items.length);
    for (; i < stop; i++) heavy(items[i]);
    if (i < items.length) setTimeout(next, 0);  // yield to the event loop
  }
  next();
}
~~~

**3. Interview puzzle**
~~~javascript
setTimeout(() => console.log("t1"), 0);
Promise.resolve().then(() => {
  console.log("p1");
  setTimeout(() => console.log("t2"), 0);
}).then(() => console.log("p2"));
console.log("s");
// s, p1, p2, t1, t2
~~~

### When to use
- निष्पादन आदेश की भविष्यवाणी करना, जंक को ठीक करना, async कोड को डिजाइन करना, Node.js scalability को समझाना।

### Benefits
- गैर-अवरुद्ध I/O: एक thread हजारों समवर्ती नेटवर्क को संभाल सकता है requests।

### Common mistakes
- यह मानते हुए कि `setTimeout(fn, 0)` तुरंत चलता है।
- रनिंग CPU-मुख्य पर भारी काम thread / Node event loop।

### Interview answer
"JavaScript में एक एकल call stack है। Async परिचालन को runtime द्वारा नियंत्रित किया जाता है, और उनके callbacks को कतारबद्ध किया जाता है। event loop तब चलता है जब stack खाली होता है: यह पूरे माइक्रोटास्क को हटा देता है queue - promises, await निरंतरता - और फिर एक मैक्रोटास्क लेता है जैसे कि टाइमर या I/O callback। यही कारण है कि promise callbacks सेटटाइमआउट 0 से पहले चलता है, और क्यों लंबा synchronous कोड सब कुछ ब्लॉक कर देता है।"

<!-- topic: js-task-queues -->
### How it works
- सूक्ष्म कार्य: `Promise.then/catch/finally`, `await` निरंतरता, `queueMicrotask`, `MutationObserver`। संपूर्ण माइक्रोटास्क queue प्रत्येक मैक्रोटास्क के बाद समाप्त हो जाता है (और ड्रेनिंग के दौरान जोड़े गए नए माइक्रोटास्क भी चलते हैं)।
- मैक्रोटास्क (कार्य): `setTimeout`, `setInterval`, I/O callbacks, UI events, `MessageChannel`, `setImmediate` (Node)।
- **Node.js extra**: `process.nextTick` queue promise माइक्रोटास्क से पहले चलता है।

### Syntax
~~~javascript
setTimeout(() => console.log("macrotask"));
queueMicrotask(() => console.log("microtask 1"));
Promise.resolve().then(() => console.log("microtask 2"));
// microtask 1, microtask 2, macrotask
~~~

### Examples
**1. Microtask starvation**
~~~javascript
function loop() { Promise.resolve().then(loop); }  // ❌ never yields to macrotasks/rendering
// loop();  → the page freezes; timers never fire
~~~

**2. Node.js ordering**
~~~javascript
setTimeout(() => console.log("timeout"), 0);
setImmediate(() => console.log("immediate"));
Promise.resolve().then(() => console.log("promise"));
process.nextTick(() => console.log("nextTick"));
// nextTick, promise, then timeout/immediate (order of these two can vary in the main module)
~~~

### When to use
- नकली टाइमर के साथ tests लिखना, async side effects ऑर्डर करना, state अपडेट बैच करना।

### Benefits
- Promise callbacks अगले टाइमर टिक की प्रतीक्षा किए बिना "जितनी जल्दी हो सके" चलाएं।

### Common mistakes
- पुनरावर्ती सूक्ष्म कार्य जो भूखा रखते हैं rendering।
- Node के मुख्य module में `setTimeout` बनाम `setImmediate` क्रम पर भरोसा करना।

### Interview answer
"माइक्रोटास्क - promise callbacks और क्यूमाइक्रोटास्क - वर्तमान synchronous कोड के तुरंत बाद चलता है, और संपूर्ण माइक्रोटास्क queue अगले मैक्रोटास्क जैसे टाइमर या I/O event से पहले खत्म हो जाता है। Node में, process.नेक्स्टटिक promise माइक्रोटास्क से पहले भी चलता है।"

<!-- topic: js-promises -->
### How it works
ए **Promise** एक value का प्रतिनिधित्व करता है जो अभी, बाद में या कभी नहीं उपलब्ध है। States: `pending` → `fulfilled` (value) या `rejected` (कारण); एक बार तय हो जाने पर यह कभी नहीं बदलता।
- `.then(onFulfilled, onRejected)` returns एक नया promise → चेनिंग।
- Returning एक value से `then` अगले promise को पूरा करता है; फेंकना इसे अस्वीकार करता है; returning एक promise "adopts" यह state है।
- संयोजक:
| Method | कब सुलझता है | जब अस्वीकार करता है |
|---|---|---|
| `Promise.all` | सभी (array का values) पूरा करते हैं | पहली अस्वीकृति |
| `Promise.allSettled` | सभी व्यवस्थित (स्थिति objects) | कभी नहीं |
| `Promise.race` | पहले निपटान (पूरा करें *or* अस्वीकार करें) | सबसे पहले अस्वीकृति के साथ समझौता होता है |
| `Promise.any` | पहले पूरा करता है | सभी अस्वीकार करते हैं (AggregateError) |

### Syntax
~~~javascript
const p = new Promise((resolve, reject) => {
  setTimeout(() => resolve("done"), 100);
});
p.then((v) => v.toUpperCase())
 .then((v) => console.log(v))        // "DONE"
 .catch((err) => console.error(err))
 .finally(() => console.log("cleanup"));
~~~

### Examples
**1. callback API का वादा करें**
~~~javascript
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
await sleep(500);
~~~

**2. समानांतर requests आंशिक विफलता सहनशीलता के साथ**
~~~javascript
const [profile, orders] = await Promise.allSettled([fetchProfile(), fetchOrders()]);
if (profile.status === "fulfilled") render(profile.value);
if (orders.status === "rejected") showWarning("Orders unavailable");
~~~

**3. रेस के साथ टाइमआउट रैपर**
~~~javascript
function withTimeout(promise, ms) {
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), ms));
  return Promise.race([promise, timeout]);
}
await withTimeout(fetch("/api/slow"), 3000);
~~~

**4. समवर्ती सीमा (पूल)**
~~~javascript
async function runPool(tasks, limit) {
  const results = [];
  let next = 0;
  async function worker() {
    while (next < tasks.length) {
      const i = next++;
      results[i] = await tasks[i]();
    }
  }
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}
~~~

### When to use
- कोई भी async ऑपरेशन: HTTP, DB प्रश्न, फ़ाइल I/O, टाइमर।
- `all` जब सब कुछ आवश्यक हो, `allSettled` स्वतंत्र विजेट वाले डैशबोर्ड के लिए, `race` टाइमआउट के लिए, `any` सबसे तेज़ दर्पण के लिए।

### Benefits
- रचनायोग्य async कोड, केंद्रीकृत error handling, समानता।

### Common mistakes
- `return` को `then` के अंदर भूल जाना (श्रृंखला को तोड़ता है)।
- अनियंत्रित अस्वीकरण (दुर्घटना Node processes)।
- promises को loop और awaiting में से प्रत्येक को क्रमिक रूप से बनाना, जब वे समानांतर में चल सकें।

### Interview answer
"ए promise भविष्य के लिए एक प्लेसहोल्डर है value तीन states के साथ। फिर returns एक नया promise, श्रृंखलाओं को सक्षम करता है, और त्रुटियां अगले कैच तक फैलती हैं। मैं आवश्यक समानांतर कार्य के लिए Promise.all का उपयोग करता हूं, आंशिक विफलता ठीक होने पर सभी व्यवस्थित, टाइमआउट के लिए दौड़ और पहली सफलता के लिए कोई भी।"

<!-- topic: js-async-await -->
### How it works
- `async function` हमेशा returns एक Promise (return value → पूर्ण, त्रुटि उत्पन्न → अस्वीकृत)।
- `await expr` उस function को तब तक रोकता है जब तक कि promise व्यवस्थित न हो जाए, फिर एक माइक्रोटास्क के रूप में फिर से शुरू होता है। thread अवरुद्ध नहीं है।
- त्रुटियों को सामान्य `try/catch/finally` से नियंत्रित किया जाता है।

### Syntax
~~~javascript
async function loadUser(id) {
  try {
    const res = await fetch(`/api/users/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("loadUser failed", err);
    throw err;               // let the caller decide
  } finally {
    console.log("done");
  }
}
~~~

### Examples
**1. अनुक्रमिक बनाम समानांतर**
~~~javascript
// ❌ ~2 s – second request waits for the first
const user = await getUser();
const posts = await getPosts();

// ✅ ~1 s – both start immediately
const [user2, posts2] = await Promise.all([getUser(), getPosts()]);
~~~

**2. await में loops**
~~~javascript
for (const id of ids) await save(id);                 // sequential (when order/rate matters)
await Promise.all(ids.map((id) => save(id)));          // parallel
// ⚠️ forEach does NOT wait:
ids.forEach(async (id) => await save(id));             // fire-and-forget
~~~

**3. Express route handler**
~~~javascript
app.get("/bookings/:id", async (req, res, next) => {
  try {
    const booking = await bookingService.get(req.user, req.params.id);
    res.json(booking);
  } catch (err) {
    next(err);            // centralised error middleware
  }
});
~~~

### When to use
- आज अधिकांश async कोड - यह synchronous कोड की तरह पढ़ता है।

### Benefits
- पठनीयता, स्वाभाविक प्रयास/पकड़, आसान debugging (स्वच्छ stack traces)।

### Common mistakes
- आकस्मिक अनुक्रमिक awaits, `forEach` के साथ async callbacks, गायब `try/catch`, भूल जाना `await` (आपको value के बजाय Promise मिलता है)।

### Interview answer
"async/await syntax से अधिक promises है: एक async function returns एक promise और await केवल function को तब तक रोकता है जब तक कि promise व्यवस्थित न हो जाए। मैं कोशिश/पकड़ के साथ त्रुटियों को संभालता हूं, और I एक के बाद एक awaiting के बजाय Promise.all के समानांतर स्वतंत्र संचालन चलाता हूं।"

<!-- topic: js-error-handling -->
### How it works
- `throw` कोई भी value, लेकिन हमेशा `Error` objects फेंकें (वे `message`, `name`, `stack`, वैकल्पिक `cause` रखते हैं)।
- `try { } catch (err) { } finally { }` synchronous त्रुटियों और `await` एड अस्वीकृतियों को संभालता है।
- callbacks में त्रुटियां जो बाद में चलती हैं (टाइमर, event handlers) बाहरी प्रयास/पकड़ द्वारा नहीं पकड़ी जाती हैं।
- वैश्विक सुरक्षा जाल: `window.onerror` / `unhandledrejection` (browser), `process.on("unhandledRejection")` (Node)।

### Syntax
~~~javascript
try {
  riskyOperation();
} catch (err) {
  if (err instanceof TypeError) { /* handle */ }
  else throw err;                       // rethrow what you can't handle
} finally {
  release();                            // always runs
}
throw new Error("Payment failed", { cause: originalError });
~~~

### Examples
**1. context के साथ निम्न-स्तरीय त्रुटियों को लपेटना**
~~~javascript
async function saveOrder(order) {
  try {
    await db.order.create({ data: order });
  } catch (err) {
    throw new Error(`Could not save order ${order.id}`, { cause: err });
  }
}
~~~

**2. परिणाम tuple सहायक (हर जगह कोई प्रयास/पकड़ नहीं)**
~~~javascript
async function safe(promise) {
  try { return [null, await promise]; }
  catch (err) { return [err, null]; }
}
const [err, user] = await safe(fetchUser(1));
if (err) return showError(err);
~~~

**3. NOT क्या पकड़ा गया है**
~~~javascript
try {
  setTimeout(() => { throw new Error("later"); }, 0);
} catch (e) {
  // never reached – the callback runs on a different stack
}
~~~

### When to use
- सीमाओं पर: API handlers, UI event handlers, पृष्ठभूमि नौकरियां। जहां आप संभाल सकते हैं वहां संभालें *do something* (पुनः प्रयास करें, फ़ॉलबैक, उपयोगकर्ता संदेश)।

### Benefits
- मजबूत ऐप्स, सार्थक logs, सुंदर गिरावट।

### Common mistakes
- कैच ब्लॉक खाली करना, strings फेंकना, बहुत व्यापक रूप से पकड़ना, leaking stack traces से API clients।

### Interview answer
"मैं Error objects को context और एक कारण के साथ फेंकता हूं, सीमाओं पर त्रुटियों को पकड़ता हूं जहां I कार्य कर सकता है - पुनः प्रयास कर सकता है, वापस आ सकता है या एक संदेश दिखा सकता है - और दूसरों को एक केंद्रीय handler तक प्रचारित करने देता है। मुझे याद है कि ट्राई/कैच केवल synchronous कोड और awaited promises को पकड़ता है, न कि बाद में निर्धारित callbacks को।"

<!-- topic: js-modules -->
### How it works
- **ES Modules (ESM)**: `import`/`export`, static structure (analysed before running), live bindings, strict mode by default, top-level `await`, `import()` for lazy loading. Enables **tree shaking**.
- **CommonJS (CJS)**: `require()`/`module.exports`, synchronous, runtime - Node की मूल प्रणाली पर मूल्यांकन किया गया।
- Node में: `"type": "module"` में package.json या `.mjs` फ़ाइलें ESM को सक्षम करती हैं।

### Syntax
~~~javascript
// math.js
export const add = (a, b) => a + b;          // named export
export default function multiply(a, b) { return a * b; } // default export

// app.js
import multiply, { add } from "./math.js";
import * as math from "./math.js";
const { heavyChart } = await import("./chart.js"); // dynamic import (code splitting)

// CommonJS
const fs = require("fs");
module.exports = { add };
~~~

### Examples
**1. आलसी-लोड एक भारी सुविधा**
~~~javascript
button.addEventListener("click", async () => {
  const { exportPdf } = await import("./pdf-export.js"); // downloaded only when needed
  exportPdf(report);
});
~~~

**2. ESM में __dirname**
~~~javascript
import { fileURLToPath } from "node:url";
import path from "node:path";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
~~~

### When to use
- ESM सभी नए कोड के लिए; गतिशील import शायद ही कभी उपयोग किए जाने वाले, भारी modules; CJS केवल विरासती Node परियोजनाओं में।

### Benefits
- छोटे बंडल (tree हिलना), स्पष्ट निर्भरता, आलसी लोडिंग।

### Common mistakes
- डिफ़ॉल्ट को मिलाकर असंगत रूप से exports नाम दिया गया; परिपत्र imports के कारण `undefined`/TDZ त्रुटियां; ESM फ़ाइलों में `require` का उपयोग करना।

### Interview answer
"ES modules स्थिर हैं - imports निष्पादन से पहले हल किए जाते हैं - जो गतिशील import के साथ tree हिलाने और आलसी लोडिंग को सक्षम बनाता है। CommonJS की आवश्यकता है synchronous और गतिशील है। Node I में type के साथ ESM सक्षम करें: module और से __dirname प्राप्त करें import.मेटा.url।"

<!-- topic: js-iterators-generators -->
### How it works
- एक पुनरावर्तनीय में एक `[Symbol.iterator]()` method returning एक पुनरावर्तक होता है।
- एक पुनरावर्तक के पास `next()` returning `{ value, done }` है।
- `for...of`, प्रसार, विध्वंस और `Array.from` सभी इस प्रोटोकॉल का उपयोग करते हैं।
- जेनरेटर (`function*`) आसानी से पुनरावर्तक बनाते हैं; `yield` रुकता है और returns एक value, निष्पादन अगले `next()` पर फिर से शुरू होता है। Async जनरेटर (`async function*`) `for await...of` के साथ काम करते हैं।

### Syntax
~~~javascript
function* idGenerator() {
  let id = 1;
  while (true) yield id++;      // infinite but lazy
}
const ids = idGenerator();
ids.next().value; // 1
ids.next().value; // 2
~~~

### Examples
**1. कस्टम पुनरावर्तनीय class**
~~~javascript
class Range {
  constructor(start, end) { this.start = start; this.end = end; }
  *[Symbol.iterator]() {
    for (let i = this.start; i < this.end; i++) yield i;
  }
}
[...new Range(1, 4)]; // [1, 2, 3]
~~~

**2. async जनरेटर के साथ पृष्ठांकित API**
~~~javascript
async function* fetchAllPages(url) {
  let next = url;
  while (next) {
    const res = await fetch(next);
    const page = await res.json();
    yield* page.items;          // yield each item
    next = page.nextUrl;        // null on last page
  }
}
for await (const item of fetchAllPages("/api/orders?page=1")) {
  process(item);
}
~~~

### When to use
- आलसी/अनंत अनुक्रम, बड़े डेटा की स्ट्रीमिंग, पेजिनेशन, कस्टम संग्रह।

### Benefits
- Memory दक्षता (values मांग पर उत्पादन), स्वच्छ उपभोक्ता कोड।

### Common mistakes
- एक अनंत जनरेटर का प्रसार (`[...idGenerator()]` हैंग हो जाता है)।

### Interview answer
"पुनरावर्तक प्रोटोकॉल एक object है जिसमें next() returning value और हो गया; पुनरावर्तनीय एक्सपोज़ Symbol.iterator. जेनरेटर पुनरावर्तक को उपज के साथ सरल बनाते हैं और आलसी होते हैं, जो I बड़े या अनंत अनुक्रमों के लिए उपयोग करते हैं, और async पेजिनेटेड के लिए जनरेटर APIs का उपयोग await के लिए किया जाता है।"

<!-- topic: js-memory-gc -->
### How it works
- इंजन स्वचालित रूप से memory आवंटित करते हैं और इसे रीचैबिलिटी के आधार पर **garbage collection** से मुक्त करते हैं: जड़ों (ग्लोबल्स, वर्तमान stack, closures उपयोग में) से पहुंच योग्य कुछ भी जीवित रहता है।
- V8 एक पीढ़ीगत संग्राहक का उपयोग करता है: युवा पीढ़ी में अल्पकालिक objects (तेजी से सफाई करने वाला), पुरानी पीढ़ी में लंबे समय तक जीवित रहने वाला objects (मार्क-स्वीप-कॉम्पैक्ट)।
- एक memory leak = memory जो अभी भी पहुंच योग्य है लेकिन अब इसकी आवश्यकता नहीं है।

### Syntax
~~~javascript
let data = { big: new Array(1e6).fill(0) };
data = null;   // no references left → eligible for GC
~~~

### Examples
**1. विशिष्ट leaks और सुधार**
~~~javascript
// ❌ listener never removed
window.addEventListener("resize", onResize);
// ✅ cleanup (React)
useEffect(() => {
  window.addEventListener("resize", onResize);
  return () => window.removeEventListener("resize", onResize);
}, []);

// ❌ unbounded cache
const cache = new Map();
function get(key) { if (!cache.has(key)) cache.set(key, compute(key)); return cache.get(key); }
// ✅ bound it (LRU) or use WeakMap when keys are objects

// ❌ forgotten interval
const id = setInterval(poll, 1000);   // ✅ clearInterval(id) on unmount
~~~

**2. Chrome DevTools में leak ढूँढना**
~~~text
1. Memory tab → take Heap snapshot (baseline)
2. Perform the action several times (open/close a modal)
3. Take another snapshot → "Comparison" view
4. Look for growing counts (Detached HTMLDivElement, your objects) → "Retainers" shows who holds them
~~~

### When to use
- लंबे समय से चल रहे SPAs, Node servers बढ़ते हुए RSS, मतदान के साथ डैशबोर्ड।

### Benefits
- स्थिर performance, घंटों के उपयोग के बाद कोई क्रैश नहीं।

### Common mistakes
- वैश्विक variables, अलग DOM nodes को arrays में रखा गया, closures बड़े पैमाने पर कब्जा कर लिया गया objects, असीमित caches/queues।

### Interview answer
"JavaScript रीचैबिलिटी-आधारित का उपयोग करता है garbage collection - वी8 जेनरेशनल मार्क-एंड-स्वीप है। Leaks तब होता है जब हम references रखते हैं, हमें अब इसकी आवश्यकता नहीं है: listeners, अंतराल, closures और अनबाउंडेड caches। मैं उन्हें heap स्नैपशॉट तुलनाओं के साथ ढूंढता हूं और उन्हें क्लीनअप functions और बाउंडेड या कमजोर caches के साथ ठीक करता हूं।"

<!-- topic: js-debounce-throttle -->
### How it works
- डिबाउंस: `ms` के लिए events *stop* तक प्रतीक्षा करें, फिर एक बार चलाएं (अंतिम arguments के साथ)। प्रत्येक कॉल पर टाइमर रीसेट हो जाता है।
- थ्रॉटल: प्रत्येक `ms` में अधिकतम एक बार चलाएं, भले ही event कितनी बार फायर हो।

~~~text
events:   x x x x x       x x
debounce:           ↑ (after quiet period)   ↑
throttle: ↑     ↑     ↑   ↑
~~~

### Syntax
~~~javascript
function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}

function throttle(fn, ms) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= ms) {
      last = now;
      fn.apply(this, args);
    }
  };
}
~~~

### Examples
**1. Search बॉक्स (बहस + पुराना रद्द करें requests)**
~~~javascript
let controller;
const search = debounce(async (term) => {
  controller?.abort();                      // cancel the previous request
  controller = new AbortController();
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.signal });
    renderResults(await res.json());
  } catch (e) {
    if (e.name !== "AbortError") showError(e);
  }
}, 300);
input.addEventListener("input", (e) => search(e.target.value));
~~~

**2. स्क्रॉल स्थिति ट्रैकिंग (थ्रॉटल)**
~~~javascript
window.addEventListener("scroll", throttle(() => {
  saveScrollPosition(window.scrollY);
}, 200));
~~~

**3. React hook**
~~~jsx
function useDebouncedValue(value, ms = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);   // cleanup resets the timer
  }, [value, ms]);
  return debounced;
}
~~~

### When to use
- डिबाउंस: जैसा आप टाइप करते हैं वैसा खोजें, ऑटो-सेव, विंडो का आकार बदलने का अंत, फॉर्म validation।
- थ्रॉटल: स्क्रॉल, माउसमूव, ड्रैग, एनालिटिक्स events, रेट-सीमित बटन।

### Benefits
- कम API कॉल (अक्सर search के लिए 80-90% कम), सहज UI, कम server लोड।

### Common mistakes
- प्रत्येक React render पर एक नया डिबाउंस्ड function बनाना (`useMemo`/`useRef` या hook का उपयोग करें)।
- उड़ान के दौरान रद्द न करना requests → पुराने परिणाम नए परिणामों को अधिलेखित कर देते हैं।

### Interview answer
"डेबाउंस निष्पादन में देरी करता है जब तक कि events एक निश्चित समय के लिए रुक न जाए - search inputs के लिए आदर्श। थ्रॉटल प्रति अंतराल में अधिकतम एक निष्पादन की गारंटी देता है - स्क्रॉल के लिए आदर्श। दोनों closures एक टाइमर या टाइमस्टैम्प पर हैं। React I में उन्हें hooks के रूप में लागू करें और अनमाउंट पर टाइमर साफ़ करें।"

<!-- topic: js-dom-browser -->
### How it works
**महत्वपूर्ण rendering पथ**: HTML → **DOM**, CSS → **CSSOM** → render tree → **layout** (geometry) → **paint** → **composite**.
- ज्यामिति (चौड़ाई, स्थिति) बदलने से पुनर्प्रवाह शुरू हो जाता है; रंग बदलने से दोबारा रंगाई शुरू हो जाती है; `transform`/`opacity` कंपोजिटर द्वारा किया जा सकता है (सबसे सस्ता)।
- **Events** कैप्चर (विंडो → लक्ष्य) से गुजरें और फिर बबल (लक्ष्य → विंडो) से गुजरें। `addEventListener(type, fn, { capture, once, passive })`.
- Event प्रतिनिधिमंडल: माता-पिता पर एक listener `event.target` के माध्यम से कई बच्चों से events संभालता है।

### Syntax
~~~javascript
const list = document.querySelector("#todos");
const li = document.createElement("li");
li.textContent = "Learn the DOM";        // safe (no HTML parsing)
li.dataset.id = "42";
list.append(li);
list.addEventListener("click", (e) => { /* delegation */ });
~~~

### Examples
**1. Event delegation**
~~~javascript
document.querySelector("#todos").addEventListener("click", (event) => {
  const item = event.target.closest("li[data-id]");
  if (!item) return;
  if (event.target.matches(".delete")) removeTodo(item.dataset.id);
  else toggleTodo(item.dataset.id);
});
~~~
एक listener बाद में जोड़े गए आइटम के लिए काम करता है और प्रति आइटम एक listener से कम memory का उपयोग करता है।

**2. लेआउट थ्रैशिंग से बचें**
~~~javascript
// ❌ read-write-read-write forces a layout each iteration
for (const box of boxes) box.style.width = box.offsetWidth + 10 + "px";

// ✅ batch reads, then writes
const widths = boxes.map((b) => b.offsetWidth);
boxes.forEach((b, i) => { b.style.width = widths[i] + 10 + "px"; });
~~~

**3. बैच DOM सम्मिलन**
~~~javascript
const frag = document.createDocumentFragment();
for (const item of items) {
  const li = document.createElement("li");
  li.textContent = item.name;
  frag.append(li);
}
list.append(frag); // one reflow instead of hundreds
~~~

### When to use
- Performance ट्यूनिंग, वेनिला JS विजेट, यह समझना कि React आपके लिए क्या करता है।

### Benefits
- तेज़ पृष्ठ (बेहतर Core Web Vitals), कम listeners, कम जानक।

### Common mistakes
- `innerHTML` उपयोगकर्ता डेटा के साथ (XSS), loops में लेआउट पढ़ना, `transform` के बजाय `top/left` को एनिमेट करना।

### Interview answer
"browser builds DOM और CSSOM, उन्हें एक render tree में जोड़ता है, फिर लेआउट, पेंट और कंपोजिट करता है। ज्यामिति परिवर्तन के कारण रिफ्लो होता है, इसलिए I बैच पढ़ता है और लिखता है और परिवर्तन और अस्पष्टता को चेतन करता है। Events कैप्चर डाउन और बबल अप करता है, जो कई बच्चों के लिए माता-पिता पर event प्रतिनिधिमंडल - एक listener को सक्षम बनाता है।"

<!-- topic: js-browser-network-storage -->
### How it works
- returns का Promise का `Response` प्राप्त करें; यह केवल नेटवर्क त्रुटियों पर अस्वीकार करता है - HTTP 404/500 अभी भी हल होता है, इसलिए जांचें `res.ok`।
- **CORS**: browsers ब्लॉक क्रॉस-ओरिजिन पढ़ता है जब तक कि server `Access-Control-Allow-Origin` नहीं भेजता। "Non-simple" requests (JSON बॉडी, कस्टम headers, PUT/DELETE) पहले एक प्रीफ्लाइट भेजें `OPTIONS`।
- भंडारण विकल्प:
| | आकार | API | server को भेजा गया | JS पठनीय | के लिए उपयोग करें |
|---|---|---|---|---|---|
| Cookie | ~4 KB | header | हाँ (स्वचालित) | नहीं यदि `HttpOnly` | sessions |
| स्थानीय भंडारण | ~5 MB | साथ-साथ करना | नहीं | हाँ | प्राथमिकताएँ |
| सेशनस्टोरेज | ~5 MB | सिंक, प्रति टैब | नहीं | हाँ | टैब-विशिष्ट ड्राफ्ट |
| IndexedDB | बड़ा | async | नहीं | हाँ | ऑफ़लाइन डेटा |
| Cache API | बड़ा | async | नहीं | हाँ | PWA ऑफ़लाइन संपत्ति |

### Syntax
~~~javascript
const res = await fetch("/api/items", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  credentials: "include",          // send cookies cross-origin (needs CORS credentials)
  body: JSON.stringify({ name: "Laptop" }),
});
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const data = await res.json();
~~~

### Examples
**1. टाइमआउट के साथ टाइप किया गया फ़ेच रैपर**
~~~javascript
async function http(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const body = await res.json().catch(() => null);
    if (!res.ok) throw Object.assign(new Error(body?.error ?? res.statusText), { status: res.status });
    return body;
  } finally {
    clearTimeout(t);
  }
}
~~~

**2. सुरक्षित session cookie (server पक्ष)**
~~~javascript
res.cookie("session", token, {
  httpOnly: true,     // not readable by JS → XSS can't steal it
  secure: true,       // HTTPS only
  sameSite: "lax",    // CSRF mitigation
  maxAge: 7 * 24 * 3600 * 1000,
});
~~~

### When to use
- Cookies (HttpOnly) प्रमाणीकरण के लिए; गैर-संवेदनशील UI प्राथमिकताओं के लिए लोकलस्टोरेज; IndexedDB/Cache API ऑफ़लाइन के लिए PWAs।

### Benefits
- सही विकल्प = बेहतर सुरक्षा और ऑफ़लाइन क्षमता।

### Common mistakes
- JWTs को लोकलस्टोरेज में संग्रहीत करना (किसी भी XSS द्वारा पढ़ने योग्य)।
- सोचना CORS server की रक्षा करता है (यह केवल browsers पढ़ने responses को प्रतिबंधित करता है)।
- जाँच नहीं की जा रही है `res.ok`।

### Interview answer
"फ़ेच केवल नेटवर्क विफलता पर अस्वीकार करता है, इसलिए I res.ok जांचें। CORS एक browser नीति है जिसे response headers के माध्यम से लागू किया जाता है, गैर-सरल requests के लिए प्रीफ़्लाइट के साथ। प्रमाणीकरण के लिए I पसंद करते हैं HttpOnly, Secure, SameSite cookies; लोकलस्टोरेज गैर-संवेदनशील प्राथमिकताओं के लिए है और IndexedDB ऑफ़लाइन डेटा के लिए।"

<!-- topic: js-security -->
### How it works
- **XSS (Cross-Site Scripting)**: attacker-controlled input is executed as script in your page. Types: stored, reflected, DOM-based. Defence: escape output, avoid raw HTML sinks, Content Security Policy (CSP), sanitise when HTML is required (DOMPurify).
- **CSRF (Cross-Site Request Forgery)**: another site makes the browser send an authenticated request with your cookies. Defence: `SameSite` cookies, CSRF tokens, checking `Origin`.
- Prototype प्रदूषण: अविश्वसनीय JSON को objects में keys जैसे `__proto__` में मिलाना।
- आपूर्ति श्रृंखला: असुरक्षित/दुर्भावनापूर्ण npm packages - लॉकफ़ाइल्स का उपयोग करें, `npm audit`, न्यूनतम निर्भरताएँ।

### Syntax
~~~javascript
element.textContent = userInput;          // ✅ treated as text
// element.innerHTML = userInput;         // ❌ XSS sink
// React: {userInput} is escaped automatically
// <div dangerouslySetInnerHTML={{ __html: userInput }} />  ❌ unless sanitised
~~~

### Examples
**1. खतरनाक लिंक विशेषताएँ**
~~~jsx
// ❌ href="javascript:alert(1)" executes on click
const safeUrl = (url) => (/^https?:\/\//i.test(url) ? url : "#");
<a href={safeUrl(profile.website)} rel="noopener noreferrer" target="_blank">Website</a>
~~~

**2. सामग्री Security Policy header**
~~~http
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'
~~~

**3. Prototype प्रदूषण रक्षक**
~~~javascript
function safeMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
    target[key] = source[key];
  }
  return target;
}
~~~

### When to use
- प्रत्येक ऐप जो renders उपयोगकर्ता की सामग्री को संभालता है, या JSON को स्वीकार करता है।

### Benefits
- उपयोगकर्ताओं और डेटा की सुरक्षा करता है; GDPR/DSGVO अनुपालन और उद्यम ग्राहकों के लिए आवश्यक है।

### Common mistakes
- ग्राहक-पक्ष पर भरोसा करना validation; लोकलस्टोरेज में tokens संग्रहीत करना; input पर `eval`/`new Function` का उपयोग करना।

### Interview answer
"XSS के लिए मैं कभी भी अविश्वसनीय इंजेक्शन नहीं लगाता HTML - React डिफ़ॉल्ट रूप से बच जाता है, I खतरनाक तरीके से सेटइनर HTML से बचें या DOMPurify के साथ सैनिटाइज करें, URLs को मान्य करें और एक CSP जोड़ें। CSRF के लिए मैं संवेदनशील कार्यों के लिए SameSite cookies प्लस tokens का उपयोग करता हूं। मैं prototype प्रदूषण और ऑडिट निर्भरता से भी बचाव करता हूं।"

<!-- topic: js-debugging-performance -->
### How it works
- Debugging उपकरण: ब्रेकप्वाइंट, सशर्त ब्रेकप्वाइंट, लॉगप्वाइंट, `debugger` statement, घड़ी expressions, call stack पैनल, नेटवर्क पैनल (समय, payloads), Node `--inspect`।
- **Performance**: पहले मापें। क्रोम Performance पैनल (फ्लेम चार्ट: लंबे कार्य > 50 एमएस), Lighthouse, React Profiler.
- **कोर Web Vitals**: **LCP** (largest contentful paint, < 2.5 s), **INP** (interaction to next paint, < 200 ms), **CLS** (layout shift, < 0.1).

### Syntax
~~~javascript
performance.mark("filter-start");
const result = expensiveFilter(data);
performance.mark("filter-end");
performance.measure("filter", "filter-start", "filter-end");
console.table(performance.getEntriesByName("filter"));

console.time("render"); render(); console.timeEnd("render");
~~~

### Examples
**1. विशिष्ट performance सुधार**
~~~text
Problem                              Fix
Large JS bundle → slow LCP           code splitting, lazy routes, tree shaking
Huge images                          next/image, WebP/AVIF, width/height set (also fixes CLS)
Slow list rendering                  virtualisation (react-window), memoisation
Long tasks on input → bad INP        debounce, Web Worker, split work
Waterfall requests                   parallel fetch, prefetch, caching
~~~

**2. आपके CV दावे के लिए पहले/बाद का मापन**
~~~text
1. Lighthouse (mobile, throttled) – record LCP / TBT / INP before.
2. Apply one change at a time.
3. Re-run 3 times, take the median.
4. Write: "Reduced LCP from 4.1 s to 2.6 s (-37%) by lazy-loading the editor and compressing images."
~~~

### When to use
- किसी भी चीज़ को अनुकूलित करने से पहले; जब उपयोगकर्ता धीमेपन की रिपोर्ट करते हैं; code review भारी सुविधाओं में।

### Benefits
- साक्ष्य-आधारित अनुकूलन; साक्षात्कार के लिए विश्वसनीय, मापने योग्य उपलब्धियाँ।

### Common mistakes
- बिना मापे अनुकूलन करना; केवल तेज़ डेवलपर लैपटॉप पर मापना; एकबारगी माप.

### Interview answer
"मैं अनुकूलन से पहले मापता हूं: Lighthouse और Core Web Vitals पेज-स्तरीय मेट्रिक्स के लिए, Performance पैनल लंबे कार्यों के लिए, और React Profiler re-renders के लिए। फिर I लक्षित सुधार लागू करें - कोड विभाजन, छवि अनुकूलन, मेमोइज़ेशन, वर्चुअलाइजेशन - और बार-बार माप के साथ सत्यापित करें।"
