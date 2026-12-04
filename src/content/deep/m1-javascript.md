<!-- topic: js-execution-context -->
### How it works
When the engine runs code it creates an **execution context**: a record holding the variables, functions, the scope chain and the value of `this` for that piece of code.

1. **Global Execution Context (GEC)** is created once when the script starts. In browsers `this` is `window` (in modules: `undefined`).
2. Every **function call** creates a new **Function Execution Context (FEC)** and pushes it on the call stack.
3. Each context runs in two phases:
   - **Creation (memory) phase** – function declarations are stored completely, `var` variables get `undefined`, `let`/`const` are registered but left *uninitialised* (TDZ), `this` is bound.
   - **Execution phase** – code runs line by line, assigning real values.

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
**1. Reading the two phases from output**
~~~javascript
console.log(a);        // undefined  (var allocated in creation phase)
console.log(add(2, 3)); // 5         (function declaration fully hoisted)
var a = 5;
function add(x, y) { return x + y; }
~~~
In the creation phase the engine already knows `a` (as `undefined`) and the whole `add` function, so neither line throws.

**2. Each call gets its own context**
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
- Predicting output in interview questions about hoisting and `this`.
- Debugging "undefined" values that appear before assignment.
- Understanding closures (a closure keeps a context's variables alive).

### Benefits
- You can explain *why* code behaves a certain way, not just *what* it does.
- Faster debugging of initialisation-order bugs in large modules.

### Common mistakes
- Thinking code is executed "top to bottom only" – the creation phase runs first.
- Expecting a function's local variables to survive between calls (they don't, unless captured by a closure).

### Interview answer
"An execution context is the environment in which code runs. There is one global context and a new one for every function call. Each has a creation phase, where declarations are allocated – functions completely, `var` as `undefined`, `let`/`const` uninitialised – and an execution phase where the code runs and values are assigned. Contexts are managed by the call stack."

<!-- topic: js-call-stack -->
### How it works
The **call stack** is a LIFO structure that tracks which function is currently running.
- Calling a function **pushes** a stack frame (its execution context).
- `return` (or the end of the function) **pops** it.
- JavaScript has **one** call stack, so only one piece of code runs at a time.
- If frames keep being pushed without popping (infinite recursion) you get `RangeError: Maximum call stack size exceeded`.

### Syntax
~~~javascript
function first()  { second(); }
function second() { third(); }
function third()  { console.trace("Where am I?"); }
first();
// Stack (top → bottom): third → second → first → (global)
~~~

### Examples
**1. Reading a stack trace**
~~~javascript
function parseUser(json) { return JSON.parse(json).name.toUpperCase(); }
function handler() { return parseUser('{"id":1}'); }
try { handler(); } catch (e) { console.log(e.stack); }
// TypeError: Cannot read properties of undefined (reading 'toUpperCase')
//   at parseUser ...   ← where it failed (top of the stack)
//   at handler ...     ← who called it
~~~
Read stack traces from the **top**: the first line is where the error happened.

**2. Stack overflow and the fix**
~~~javascript
function sumTo(n) { return n + sumTo(n - 1); }        // no base case → RangeError
function sumToFixed(n) { return n <= 0 ? 0 : n + sumToFixed(n - 1); }
// For very large n prefer a loop:
function sumLoop(n) { let s = 0; for (let i = 1; i <= n; i++) s += i; return s; }
~~~

### When to use this knowledge
- Reading error logs (Sentry, CloudWatch) quickly.
- Choosing between recursion and iteration for deep inputs.
- Understanding why long synchronous work freezes the UI (the stack is busy).

### Benefits
- Faster root-cause analysis in production.
- Correct reasoning about asynchronous callbacks (they run only when the stack is empty).

### Common mistakes
- Deep recursion on user-controlled input (e.g. nested JSON) without limits.
- Swallowing errors, which loses the stack trace – always log `error.stack`.

### Interview answer
"The call stack is a LIFO list of execution contexts. Each function call pushes a frame and each return pops it. JavaScript is single-threaded, so there is one stack; when it's busy nothing else – no clicks, no timers – can run. Infinite recursion fills it and throws a RangeError."

<!-- topic: js-memory-model -->
### How it works
- **Primitives** (`number`, `string`, `boolean`, `null`, `undefined`, `bigint`, `symbol`) are immutable values. Assigning copies the value.
- **Objects** (including arrays and functions) live on the **heap**; variables hold a **reference** to them.
- Passing an object to a function passes a *copy of the reference* ("pass by sharing"): mutation is visible outside, reassignment is not.

### Syntax
~~~javascript
let a = 1;  let b = a;  b = 2;           // a is still 1 (value copied)
const o1 = { n: 1 }; const o2 = o1;      // same object
o2.n = 99;                               // o1.n is 99 too
~~~

### Examples
**1. Mutation vs reassignment inside a function**
~~~javascript
function mutate(user)   { user.name = "Changed"; }   // affects caller
function reassign(user) { user = { name: "New" }; }  // only local variable changes

const u = { name: "Vishesh" };
mutate(u);   console.log(u.name); // "Changed"
reassign(u); console.log(u.name); // still "Changed"
~~~

**2. Equality compares references**
~~~javascript
console.log({ a: 1 } === { a: 1 });  // false – two different objects
const x = { a: 1 }; const y = x;
console.log(x === y);                // true – same reference
~~~

### When to use this knowledge
- React state updates (must create new objects, not mutate).
- Avoiding shared-state bugs in caches and configuration objects.

### Benefits
- Predictable code, fewer "why did this change?" bugs.

### Common mistakes
- Using `===` to compare object contents.
- Mutating function arguments that the caller still uses.

### Interview answer
"Primitives are copied by value, objects are accessed by reference. Functions receive a copy of the reference, so they can mutate the object but not replace the caller's variable. That's why React requires immutable updates – a new reference signals a change."

<!-- topic: js-var-let-const -->
### How it works
| | `var` | `let` | `const` |
|---|---|---|---|
| Scope | function | block `{}` | block `{}` |
| Re-declare | yes | no | no |
| Re-assign | yes | yes | no |
| Hoisted | yes, as `undefined` | yes, but in TDZ | yes, but in TDZ |
| Global object property | yes (`window.x`) | no | no |

`const` freezes the **binding**, not the value: objects declared with `const` can still be mutated.

### Syntax
~~~javascript
var a = 1;     // avoid in modern code
let b = 2;     // value will change
const c = 3;   // default choice
~~~

### Examples
**1. The classic loop question**
~~~javascript
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));  // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log(j));  // 0 1 2
~~~
`var` creates one shared `i` for the whole function; `let` creates a new binding for every iteration, so each callback closes over its own value.

**2. const with objects**
~~~javascript
const config = { retries: 3 };
config.retries = 5;          // OK – mutation
// config = {};              // TypeError – reassignment
const frozen = Object.freeze({ retries: 3 }); // shallow immutability
~~~

### When to use
- `const` by default; `let` when the variable is reassigned (counters, accumulators); `var` only when maintaining legacy code.

### Benefits
- Block scoping prevents accidental leaks and loop bugs.
- `const` documents intent: "this binding never changes".

### Common mistakes
- Believing `const` makes objects immutable.
- Using `var` in loops with async callbacks.

### Interview answer
"`var` is function-scoped, can be redeclared and is hoisted as undefined. `let` and `const` are block-scoped and live in the temporal dead zone until declared. `const` prevents reassignment of the binding but not mutation of objects. I use const by default and let when a value must change."

<!-- topic: js-hoisting -->
### How it works
During the creation phase declarations are registered before any code runs:
- **Function declarations** – hoisted with their body (callable before the line).
- **`var`** – hoisted and initialised to `undefined`.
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
**1. Mental model – how the engine "sees" the code**
~~~javascript
// What you write
console.log(total);
var total = 100;

// What effectively happens
var total;              // hoisted, = undefined
console.log(total);     // undefined
total = 100;
~~~

**2. Function declaration vs expression**
~~~javascript
console.log(typeof decl); // "function"
console.log(typeof expr); // "undefined"
function decl() {}
var expr = function () {};
~~~

### When to use
- Structuring files: helper function declarations can live at the bottom and still be called above.
- Explaining surprising `undefined` values in reviews.

### Benefits
- Readable code ("main logic first, helpers below").

### Common mistakes
- Calling a function expression before it is assigned.
- Relying on hoisting of `var` – it hides bugs; use `let`/`const`.

### Interview answer
"Hoisting means declarations are processed in the creation phase before execution. Function declarations are fully hoisted, var is hoisted as undefined, and let, const and class are hoisted but uninitialised, so accessing them early throws a ReferenceError – the temporal dead zone."

<!-- topic: js-tdz -->
### How it works
The **temporal dead zone** is the time between entering a block and the line where a `let`/`const`/`class` variable is declared. The variable exists (it shadows outer variables) but cannot be read or written – any access throws `ReferenceError`.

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
**1. Shadowing + TDZ**
~~~javascript
let user = "global";
function show() {
  console.log(user);  // ReferenceError! inner `user` shadows the outer one
  let user = "local";
}
~~~
Even though an outer `user` exists, the inner declaration is already registered for the whole function block.

**2. typeof is not safe in the TDZ**
~~~javascript
console.log(typeof notDeclared); // "undefined" – fine
// console.log(typeof later);    // ReferenceError
let later = 1;
~~~

### When to use
- Recognising "Cannot access 'x' before initialization" errors (common with circular imports).

### Benefits
- TDZ turns silent `undefined` bugs (`var`) into immediate, visible errors.

### Common mistakes
- Using a variable in a default parameter before it is declared: `function f(a = b, b = 1) {}` throws.

### Interview answer
"The TDZ is the region from the start of a block to a let/const declaration. The binding exists but is uninitialised, so accessing it throws a ReferenceError – which is safer than var's silent undefined."

<!-- topic: js-scope -->
### How it works
**Scope** decides where a variable can be accessed. JavaScript uses **lexical (static) scoping**: the place where code is *written* determines what it can see.
- Types: global scope, function scope, block scope (`let`/`const`), module scope.
- Each scope has a **lexical environment** with a reference to its **outer** environment. Lookup walks this **scope chain** outward until found, otherwise `ReferenceError`.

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
**1. Lexical, not dynamic**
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
- Designing modules: keep variables in the smallest scope that needs them.
- Understanding closures and React hooks (callbacks see the variables from where they were created).

### Benefits
- Encapsulation, fewer naming collisions, easier reasoning.

### Common mistakes
- Accidental globals (assigning without declaration in sloppy mode).
- Expecting a callback to see variables from where it is *called*.

### Interview answer
"JavaScript uses lexical scoping: a function can access variables from the scope where it was defined. Lookups walk the scope chain outward. Block scope comes from let and const, function scope from var, and modules have their own scope."

<!-- topic: js-closures -->
### How it works
A **closure** is a function together with the lexical environment it was created in. When an inner function is returned or passed somewhere, it keeps **live references** to the outer variables – they are not garbage-collected while the closure exists.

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
**1. Private state (encapsulation)**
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

**4. Stale closure in React (pitfall)**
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
- Private state without classes, factories (`createLogger("api")`), memoisation, debounce/throttle, middleware (`authorize("admin")`), event handlers that need context.

### Benefits
- Encapsulation and data hiding.
- Configurable, reusable functions.
- Foundation of React hooks, Express middleware and many libraries.

### Common mistakes
- Memory leaks: closures holding large objects (e.g. DOM nodes) longer than needed.
- Stale closures in React effects and intervals.
- Creating closures in loops with `var`.

### Interview answer
"A closure is a function bundled with references to its outer lexical environment, so it can access those variables even after the outer function has returned. I use closures for private state, factories, memoisation and debounce. A common pitfall is the stale closure in React, fixed with functional state updates or correct dependency arrays."

<!-- topic: js-this -->
### How it works
`this` is decided **at call time** by *how* a function is called (except arrow functions). Rules in priority order:
1. **`new` binding** – `new Fn()` → `this` is the new object.
2. **Explicit binding** – `fn.call(obj)`, `fn.apply(obj)`, `fn.bind(obj)` → `this` is `obj`.
3. **Implicit binding** – `obj.method()` → `this` is `obj` (the object left of the dot).
4. **Default binding** – plain call `fn()` → `undefined` in strict mode (or `globalThis` in sloppy mode).
- **Arrow functions** have no own `this`; they use `this` of the surrounding scope (lexical `this`).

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
**1. Losing `this` when passing a method**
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

**2. Arrow function inside a method**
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
- Object methods, classes, event handlers, callbacks that need their object.

### Benefits
- One method definition shared by many objects (on the prototype) that still knows which object called it.

### Common mistakes
- Using arrow functions as object methods when you need `this` of the object.
- Passing `obj.method` as a callback without binding.

### Interview answer
"`this` depends on the call site. Priority: new, then explicit binding with call/apply/bind, then implicit binding when called as obj.method(), then default binding which is undefined in strict mode. Arrow functions don't have their own this – they capture it lexically, which is why they're ideal for callbacks inside methods."

<!-- topic: js-call-apply-bind -->
### How it works
All three set `this` explicitly:
- `fn.call(thisArg, a, b)` – calls immediately, arguments listed.
- `fn.apply(thisArg, [a, b])` – calls immediately, arguments as an array.
- `fn.bind(thisArg, a)` – **returns a new function** with `this` (and optionally leading arguments) fixed; does not call.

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

**2. Polyfill for bind (interview classic)**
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
- `bind` for event handlers/callbacks, partial application.
- `call` to invoke with a specific context or borrow methods.
- `apply` when arguments already are an array (less common since spread syntax).

### Benefits
- Reuse functions across objects; precise control over context.

### Common mistakes
- Calling `bind` inside render on every re-render in React (creates new functions → re-renders).
- `bind` on arrow functions has no effect on `this`.

### Interview answer
"call and apply invoke a function immediately with a given this – call takes arguments individually, apply as an array. bind returns a new function with this and optional arguments pre-set, which is useful for callbacks and partial application."

<!-- topic: js-prototype-chain -->
### How it works
Every object has an internal link `[[Prototype]]` (readable via `Object.getPrototypeOf(obj)` or the legacy `__proto__`).
- When you read `obj.prop`, JS looks at `obj`; if missing, it follows the prototype link, and so on until `null`.
- Functions have a `.prototype` property; objects created with `new Fn()` get `Fn.prototype` as their `[[Prototype]]`.
- Writing a property always creates it on the object itself (it can *shadow* a prototype property).

### Syntax
~~~javascript
const animal = { eats: true, describe() { return "I eat: " + this.eats; } };
const dog = Object.create(animal);   // dog → animal → Object.prototype → null
dog.barks = true;
dog.describe();                      // found on animal
Object.getPrototypeOf(dog) === animal; // true
~~~

### Examples
**1. Built-ins use prototypes**
~~~javascript
const arr = [1, 2];
arr.map;  // comes from Array.prototype
Object.getPrototypeOf(arr) === Array.prototype;                     // true
Object.getPrototypeOf(Array.prototype) === Object.prototype;        // true
Object.getPrototypeOf(Object.prototype);                            // null
~~~

**2. Own vs inherited properties**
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
- Understanding classes, method sharing, `instanceof`, and why mutating built-in prototypes is dangerous.

### Benefits
- Memory efficiency: methods stored once on the prototype, shared by all instances.

### Common mistakes
- Modifying `Object.prototype` / `Array.prototype` (breaks libraries, can cause prototype-pollution vulnerabilities).
- Using `for...in` on objects without filtering inherited keys.

### Interview answer
"Each object has a [[Prototype]] link. Property lookups walk this chain until the property is found or the chain ends at null. Constructor functions and classes put shared methods on the prototype, so all instances share one copy."

<!-- topic: js-prototypal-inheritance -->
### How it works
`class` syntax (ES2015) is sugar over prototypes:
- Methods go on `ClassName.prototype`.
- `extends` sets `Child.prototype.[[Prototype]] = Parent.prototype` (and links the constructors for static members).
- `super(...)` calls the parent constructor (must be called before using `this` in a subclass); `super.method()` calls the parent method.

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
**1. Custom error hierarchy (backend use)**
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
- Inheritance for true "is-a" relationships (NotFoundError *is an* AppError).
- Composition for sharing behaviour across unrelated types.

### Benefits
- Clean, readable OOP; `instanceof` checks for error handling.

### Common mistakes
- Deep inheritance trees (fragile base class problem).
- Forgetting `super()` in a subclass constructor (ReferenceError).

### Interview answer
"JavaScript classes are syntax over prototypal inheritance. extends links the prototypes, super calls the parent. I use inheritance for real is-a hierarchies like custom errors, and prefer composition for sharing behaviour."

<!-- topic: js-objects-arrays -->
### How it works
- Objects store key → value pairs; keys are strings or symbols. Property **descriptors** control `writable`, `enumerable`, `configurable`.
- Arrays are objects with numeric keys and a `length` property that tracks the highest index + 1.
- Useful built-ins: `Object.keys/values/entries`, `Object.fromEntries`, `Object.assign`, `Object.freeze`, `structuredClone`, `Array.from`, `Array.isArray`.

### Syntax
~~~javascript
const user = { id: 1, name: "V", ["dynamic" + "Key"]: true }; // computed key
Object.entries(user);                  // [["id",1],["name","V"],["dynamicKey",true]]
Object.fromEntries([["a", 1]]);        // { a: 1 }
const copy = { ...user, name: "New" }; // shallow copy + override
~~~

### Examples
**1. Transform an API response**
~~~javascript
const prices = { apple: 1.2, banana: 0.5, cherry: 3 };
const withTax = Object.fromEntries(
  Object.entries(prices).map(([k, v]) => [k, +(v * 1.19).toFixed(2)]) // German VAT 19%
);
// { apple: 1.43, banana: 0.6, cherry: 3.57 }
~~~

**2. groupBy (now also built in as Object.groupBy)**
~~~javascript
const orders = [{ id: 1, status: "paid" }, { id: 2, status: "open" }, { id: 3, status: "paid" }];
const byStatus = orders.reduce((acc, o) => {
  (acc[o.status] ??= []).push(o);
  return acc;
}, {});
// Modern runtimes: Object.groupBy(orders, (o) => o.status)
~~~

**3. Array length quirks**
~~~javascript
const a = [1, 2, 3];
a.length = 1;   // truncates → [1]
a[5] = 9;       // sparse → [1, <4 empty items>, 9]
~~~

### When to use
- Shaping data between API and UI, configuration, lookup tables (`{ [id]: item }`).

### Benefits
- Concise data transformations without libraries.

### Common mistakes
- Assuming `Object.freeze` is deep.
- Using objects as maps with user-provided keys (`__proto__` issues) – use `Map`.

### Interview answer
"Objects are key-value stores with property descriptors; arrays are specialised objects with a length. I use Object.entries/fromEntries for transformations, spread for shallow copies and Map when keys are dynamic or non-strings."

<!-- topic: js-destructuring-spread -->
### How it works
- **Destructuring** unpacks values from arrays/objects into variables; supports defaults, renaming and nesting.
- **Spread `...`** expands an iterable/object into elements/properties (copies are shallow).
- **Rest `...`** collects the remaining elements/properties into an array/object (must be last).

### Syntax
~~~javascript
const { name, role = "dev", address: { city } = {} } = user; // default + nested
const { id: userId } = user;                                   // rename
const [first, , third, ...others] = [1, 2, 3, 4, 5];           // skip + rest
const merged = { ...defaults, ...overrides };                  // later wins
function sum(...nums) { return nums.reduce((a, b) => a + b, 0); }
~~~

### Examples
**1. Options object with defaults (clean API design)**
~~~javascript
function createServer({ port = 3000, host = "0.0.0.0", logging = true } = {}) {
  return `listening on ${host}:${port} (logging ${logging ? "on" : "off"})`;
}
createServer({ port: 8080 }); // "listening on 0.0.0.0:8080 (logging on)"
createServer();               // works thanks to `= {}`
~~~

**2. Removing a field immutably**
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
- React props, API payloads, function options, immutable updates.

### Benefits
- Less boilerplate, self-documenting parameters, easy immutable updates.

### Common mistakes
- Defaults apply only to `undefined`, not `null`.
- Destructuring `undefined` throws – give a default (`= {}`).

### Interview answer
"Destructuring extracts values into variables with optional defaults and renaming. Spread copies elements or properties shallowly, rest collects the remainder. I use them for options objects, React props and immutable updates like removing sensitive fields."

<!-- topic: js-array-methods -->
### How it works
Higher-order array methods take a callback `(item, index, array)`:
| Method | Returns | Mutates? |
|---|---|---|
| `map` | new array of same length | no |
| `filter` | new array of matching items | no |
| `reduce` | single accumulated value | no |
| `find` / `findIndex` | first match / its index | no |
| `some` / `every` | boolean | no |
| `flatMap` | mapped + flattened 1 level | no |
| `sort`, `reverse`, `splice` | the same array | **yes** |
| `toSorted`, `toReversed`, `toSpliced` (ES2023) | new array | no |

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

**2. Default sort is a string sort!**
~~~javascript
[10, 9, 1].sort();                 // [1, 10, 9]
[10, 9, 1].sort((a, b) => a - b);  // [1, 9, 10]
users.toSorted((a, b) => a.name.localeCompare(b.name)); // strings, non-mutating
~~~

**3. Implementing map yourself**
~~~javascript
function myMap(arr, fn) {
  const out = [];
  for (let i = 0; i < arr.length; i++) out.push(fn(arr[i], i, arr));
  return out;
}
~~~

### When to use
- `map` to transform, `filter` to select, `reduce` to aggregate, `some/every` for checks, `find` for lookup.
- A plain `for` loop when you need early `break` with complex logic or maximum performance.

### Benefits
- Declarative, chainable, immutable-friendly code.

### Common mistakes
- `reduce` without an initial value on possibly empty arrays (TypeError).
- `[1,2,3].map(parseInt)` → `[1, NaN, NaN]` (index passed as radix).
- Mutating state with `sort()` in React.

### Interview answer
"map transforms, filter selects, reduce aggregates – all return new values without mutating. sort, reverse and splice mutate, so I copy first or use toSorted. I always give reduce an initial value and a numeric comparator to sort."

<!-- topic: js-map-set-weak -->
### How it works
- **Map** – key → value, keys of any type (objects too), keeps insertion order, `size`, O(1) average `get/set/has/delete`.
- **Set** – unique values (SameValueZero equality, so `NaN` equals `NaN`).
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
**1. Remove duplicates / intersection**
~~~javascript
const unique = [...new Set(["js", "ts", "js"])];  // ["js", "ts"]
const a = new Set([1, 2, 3]), b = new Set([2, 3, 4]);
const intersection = [...a].filter((x) => b.has(x)); // [2, 3]
~~~

**2. LRU cache with Map (insertion order)**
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

**3. WeakMap for private per-object data**
~~~javascript
const clicks = new WeakMap();
function track(el) { clicks.set(el, (clicks.get(el) ?? 0) + 1); }
// When `el` is removed from the DOM and dropped, its entry can be collected automatically.
~~~

### When to use
- Map: caches, counting, keys that are objects or unknown strings.
- Set: dedupe, membership checks, visited sets in graph algorithms.
- WeakMap: metadata for objects you don't own (DOM nodes, request objects).

### Benefits
- Correct semantics and better performance than plain objects for dynamic keys.

### Common mistakes
- Using an object as a key in a plain object (becomes `"[object Object]"`).
- Expecting to iterate a WeakMap.

### Interview answer
"Map allows any key type and preserves insertion order with O(1) operations; Set stores unique values. WeakMap and WeakSet hold object keys weakly so they don't prevent garbage collection – ideal for attaching metadata to DOM nodes without leaks."

<!-- topic: js-copy -->
### How it works
- **Shallow copy** – copies top-level properties; nested objects are still shared. (`{...obj}`, `Object.assign`, `arr.slice()`, `[...arr]`).
- **Deep copy** – copies every level. `structuredClone(value)` (built in) supports Dates, Maps, Sets, typed arrays and circular references, but not functions or DOM nodes.
- `JSON.parse(JSON.stringify(x))` loses `undefined`, functions, `Date` (becomes string), `Map`, `Infinity`, and fails on cycles.
- **Immutability** – never change existing data; create new versions (structural sharing keeps unchanged parts).

### Syntax
~~~javascript
const original = { user: { name: "V" }, tags: ["a"] };
const shallow = { ...original };
const deep = structuredClone(original);
shallow.user.name = "X";   // original.user.name is now "X"!
deep.user.name = "Y";      // original unaffected
~~~

### Examples
**1. Immutable nested update (React/Redux style)**
~~~javascript
const state = { profile: { name: "V", skills: ["JS"] }, theme: "dark" };
const next = {
  ...state,
  profile: { ...state.profile, skills: [...state.profile.skills, "TS"] },
};
state.profile.skills; // ["JS"] – untouched
next.theme === state.theme; // unchanged parts are shared (cheap)
~~~

**2. Deep clone by hand (interview)**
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
- Shallow copy for flat updates; `structuredClone` for snapshots, undo history, worker messages.

### Benefits
- Immutability makes change detection cheap (`prev !== next`) and prevents shared-state bugs.

### Common mistakes
- Thinking spread is deep.
- Using JSON cloning on data with Dates.

### Interview answer
"Spread and Object.assign make shallow copies – nested objects stay shared. For deep copies I use structuredClone, which handles Dates, Maps and cycles. In React I update immutably by copying each level I change, which keeps unchanged references and makes change detection cheap."

<!-- topic: js-event-loop -->
### How it works
JavaScript runs on one thread, but the **runtime** (browser or Node) provides async APIs (timers, network, I/O). The **event loop** coordinates them:
1. Run all synchronous code on the **call stack**.
2. When the stack is empty, run **all microtasks** (Promise callbacks, `queueMicrotask`, `await` continuations).
3. (Browser) possibly **render** (style, layout, paint).
4. Take **one macrotask** (timer callback, I/O, UI event) and run it → back to step 2.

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

**2. Blocking the loop freezes the UI**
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
- Predicting execution order, fixing jank, designing async code, explaining Node.js scalability.

### Benefits
- Non-blocking I/O: one thread can handle thousands of concurrent network requests.

### Common mistakes
- Assuming `setTimeout(fn, 0)` runs immediately.
- Running CPU-heavy work on the main thread / Node event loop.

### Interview answer
"JavaScript has a single call stack. Async operations are handled by the runtime, and their callbacks are queued. The event loop runs when the stack is empty: it drains the whole microtask queue – promises, await continuations – and then takes one macrotask such as a timer or I/O callback. That's why promise callbacks run before setTimeout 0, and why long synchronous code blocks everything."

<!-- topic: js-task-queues -->
### How it works
- **Microtasks**: `Promise.then/catch/finally`, `await` continuations, `queueMicrotask`, `MutationObserver`. The **whole** microtask queue is drained after every macrotask (and new microtasks added during draining also run).
- **Macrotasks (tasks)**: `setTimeout`, `setInterval`, I/O callbacks, UI events, `MessageChannel`, `setImmediate` (Node).
- **Node.js extra**: `process.nextTick` queue runs before promise microtasks.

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
- Writing tests with fake timers, ordering async side effects, batching state updates.

### Benefits
- Promise callbacks run "as soon as possible" without waiting for the next timer tick.

### Common mistakes
- Recursive microtasks that starve rendering.
- Relying on `setTimeout` vs `setImmediate` order in Node's main module.

### Interview answer
"Microtasks – promise callbacks and queueMicrotask – run immediately after the current synchronous code, and the whole microtask queue is drained before the next macrotask such as a timer or I/O event. In Node, process.nextTick runs even before promise microtasks."

<!-- topic: js-promises -->
### How it works
A **Promise** represents a value available now, later or never. States: `pending` → `fulfilled` (value) or `rejected` (reason); once settled it never changes.
- `.then(onFulfilled, onRejected)` returns a **new** promise → chaining.
- Returning a value from `then` fulfils the next promise; throwing rejects it; returning a promise "adopts" its state.
- Combinators:
| Method | Resolves when | Rejects when |
|---|---|---|
| `Promise.all` | all fulfil (array of values) | **first** rejection |
| `Promise.allSettled` | all settle (status objects) | never |
| `Promise.race` | first settles (fulfil *or* reject) | first settles with rejection |
| `Promise.any` | first fulfils | all reject (AggregateError) |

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
**1. Promisify a callback API**
~~~javascript
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
await sleep(500);
~~~

**2. Parallel requests with partial failure tolerance**
~~~javascript
const [profile, orders] = await Promise.allSettled([fetchProfile(), fetchOrders()]);
if (profile.status === "fulfilled") render(profile.value);
if (orders.status === "rejected") showWarning("Orders unavailable");
~~~

**3. Timeout wrapper with race**
~~~javascript
function withTimeout(promise, ms) {
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), ms));
  return Promise.race([promise, timeout]);
}
await withTimeout(fetch("/api/slow"), 3000);
~~~

**4. Concurrency limit (pool)**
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
- Any async operation: HTTP, DB queries, file I/O, timers.
- `all` when everything is required, `allSettled` for dashboards with independent widgets, `race` for timeouts, `any` for fastest mirror.

### Benefits
- Composable async code, centralised error handling, parallelism.

### Common mistakes
- Forgetting to `return` inside `then` (breaks the chain).
- Unhandled rejections (crash Node processes).
- Creating promises in a loop and awaiting each one sequentially when they could run in parallel.

### Interview answer
"A promise is a placeholder for a future value with three states. then returns a new promise, enabling chains, and errors propagate to the next catch. I use Promise.all for required parallel work, allSettled when partial failure is fine, race for timeouts and any for the first success."

<!-- topic: js-async-await -->
### How it works
- `async function` always returns a Promise (return value → fulfilled, thrown error → rejected).
- `await expr` pauses **that function** until the promise settles, then resumes as a microtask. The thread is not blocked.
- Errors are handled with normal `try/catch/finally`.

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
**1. Sequential vs parallel**
~~~javascript
// ❌ ~2 s – second request waits for the first
const user = await getUser();
const posts = await getPosts();

// ✅ ~1 s – both start immediately
const [user2, posts2] = await Promise.all([getUser(), getPosts()]);
~~~

**2. await in loops**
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
- Most async code today – it reads like synchronous code.

### Benefits
- Readability, natural try/catch, easier debugging (clean stack traces).

### Common mistakes
- Accidental sequential awaits, `forEach` with async callbacks, missing `try/catch`, forgetting `await` (you get a Promise instead of the value).

### Interview answer
"async/await is syntax over promises: an async function returns a promise and await pauses only that function until the promise settles. I handle errors with try/catch, and I run independent operations in parallel with Promise.all instead of awaiting them one after another."

<!-- topic: js-error-handling -->
### How it works
- `throw` any value, but always throw `Error` objects (they carry `message`, `name`, `stack`, optional `cause`).
- `try { } catch (err) { } finally { }` handles synchronous errors and `await`ed rejections.
- Errors in callbacks that run later (timers, event handlers) are **not** caught by an outer try/catch.
- Global safety nets: `window.onerror` / `unhandledrejection` (browser), `process.on("unhandledRejection")` (Node).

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
**1. Wrapping low-level errors with context**
~~~javascript
async function saveOrder(order) {
  try {
    await db.order.create({ data: order });
  } catch (err) {
    throw new Error(`Could not save order ${order.id}`, { cause: err });
  }
}
~~~

**2. Result tuple helper (no try/catch everywhere)**
~~~javascript
async function safe(promise) {
  try { return [null, await promise]; }
  catch (err) { return [err, null]; }
}
const [err, user] = await safe(fetchUser(1));
if (err) return showError(err);
~~~

**3. What is NOT caught**
~~~javascript
try {
  setTimeout(() => { throw new Error("later"); }, 0);
} catch (e) {
  // never reached – the callback runs on a different stack
}
~~~

### When to use
- At boundaries: API handlers, UI event handlers, background jobs. Handle where you can *do something* (retry, fallback, user message).

### Benefits
- Robust apps, meaningful logs, graceful degradation.

### Common mistakes
- Empty catch blocks, throwing strings, catching too broadly, leaking stack traces to API clients.

### Interview answer
"I throw Error objects with context and a cause, catch errors at boundaries where I can act – retry, fallback or show a message – and let others propagate to a central handler. I remember that try/catch only catches synchronous code and awaited promises, not callbacks scheduled later."

<!-- topic: js-modules -->
### How it works
- **ES Modules (ESM)**: `import`/`export`, static structure (analysed before running), live bindings, strict mode by default, top-level `await`, `import()` for lazy loading. Enables **tree shaking**.
- **CommonJS (CJS)**: `require()`/`module.exports`, synchronous, evaluated at runtime – Node's original system.
- In Node: `"type": "module"` in package.json or `.mjs` files enable ESM.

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
**1. Lazy-load a heavy feature**
~~~javascript
button.addEventListener("click", async () => {
  const { exportPdf } = await import("./pdf-export.js"); // downloaded only when needed
  exportPdf(report);
});
~~~

**2. __dirname in ESM**
~~~javascript
import { fileURLToPath } from "node:url";
import path from "node:path";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
~~~

### When to use
- ESM for all new code; dynamic import for rarely used, heavy modules; CJS only in legacy Node projects.

### Benefits
- Smaller bundles (tree shaking), clear dependencies, lazy loading.

### Common mistakes
- Mixing default and named exports inconsistently; circular imports causing `undefined`/TDZ errors; using `require` in ESM files.

### Interview answer
"ES modules are static – imports are resolved before execution – which enables tree shaking and lazy loading with dynamic import. CommonJS require is synchronous and dynamic. In Node I enable ESM with type: module and derive __dirname from import.meta.url."

<!-- topic: js-iterators-generators -->
### How it works
- An **iterable** has a `[Symbol.iterator]()` method returning an **iterator**.
- An iterator has `next()` returning `{ value, done }`.
- `for...of`, spread, destructuring and `Array.from` all use this protocol.
- **Generators** (`function*`) create iterators easily; `yield` pauses and returns a value, execution resumes on the next `next()`. **Async generators** (`async function*`) work with `for await...of`.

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
**1. Custom iterable class**
~~~javascript
class Range {
  constructor(start, end) { this.start = start; this.end = end; }
  *[Symbol.iterator]() {
    for (let i = this.start; i < this.end; i++) yield i;
  }
}
[...new Range(1, 4)]; // [1, 2, 3]
~~~

**2. Paginated API with an async generator**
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
- Lazy/infinite sequences, streaming large data, pagination, custom collections.

### Benefits
- Memory efficiency (values produced on demand), clean consumer code.

### Common mistakes
- Spreading an infinite generator (`[...idGenerator()]` hangs).

### Interview answer
"The iterator protocol is an object with next() returning value and done; iterables expose Symbol.iterator. Generators make iterators simple with yield and are lazy, which I use for large or infinite sequences, and async generators for paginated APIs consumed with for await."

<!-- topic: js-memory-gc -->
### How it works
- Engines allocate memory automatically and free it with **garbage collection** based on **reachability**: anything reachable from roots (globals, the current stack, closures in use) survives.
- V8 uses a **generational** collector: short-lived objects in the young generation (fast scavenges), long-lived objects promoted to the old generation (mark-sweep-compact).
- A **memory leak** = memory that is still reachable but no longer needed.

### Syntax
~~~javascript
let data = { big: new Array(1e6).fill(0) };
data = null;   // no references left → eligible for GC
~~~

### Examples
**1. Typical leaks and fixes**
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

**2. Finding a leak in Chrome DevTools**
~~~text
1. Memory tab → take Heap snapshot (baseline)
2. Perform the action several times (open/close a modal)
3. Take another snapshot → "Comparison" view
4. Look for growing counts (Detached HTMLDivElement, your objects) → "Retainers" shows who holds them
~~~

### When to use
- Long-running SPAs, Node servers with growing RSS, dashboards with polling.

### Benefits
- Stable performance, no crashes after hours of use.

### Common mistakes
- Global variables, detached DOM nodes kept in arrays, closures capturing large objects, unbounded caches/queues.

### Interview answer
"JavaScript uses reachability-based garbage collection – V8's is generational mark-and-sweep. Leaks happen when we keep references we no longer need: listeners, intervals, closures and unbounded caches. I find them with heap snapshot comparisons and fix them with cleanup functions and bounded or weak caches."

<!-- topic: js-debounce-throttle -->
### How it works
- **Debounce**: wait until events *stop* for `ms`, then run once (with the last arguments). Timer is reset on every call.
- **Throttle**: run at most once every `ms` regardless of how often the event fires.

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
**1. Search box (debounce + cancel stale requests)**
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

**2. Scroll position tracking (throttle)**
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
- Debounce: search-as-you-type, auto-save, window resize end, form validation.
- Throttle: scroll, mousemove, drag, analytics events, rate-limited buttons.

### Benefits
- Fewer API calls (often 80–90% fewer for search), smoother UI, lower server load.

### Common mistakes
- Creating a new debounced function on every React render (use `useMemo`/`useRef` or a hook).
- Not cancelling in-flight requests → stale results overwrite newer ones.

### Interview answer
"Debounce delays execution until events stop for a given time – ideal for search inputs. Throttle guarantees at most one execution per interval – ideal for scroll. Both are closures over a timer or timestamp. In React I implement them as hooks and clean up timers on unmount."

<!-- topic: js-dom-browser -->
### How it works
**Critical rendering path**: HTML → **DOM**, CSS → **CSSOM** → render tree → **layout** (geometry) → **paint** → **composite**.
- Changing geometry (width, position) triggers **reflow**; changing colours triggers **repaint**; `transform`/`opacity` can be done by the compositor (cheapest).
- **Events** go through capture (window → target) then bubble (target → window). `addEventListener(type, fn, { capture, once, passive })`.
- **Event delegation**: one listener on a parent handles events from many children via `event.target`.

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
One listener works for items added later and uses less memory than one listener per item.

**2. Avoid layout thrashing**
~~~javascript
// ❌ read-write-read-write forces a layout each iteration
for (const box of boxes) box.style.width = box.offsetWidth + 10 + "px";

// ✅ batch reads, then writes
const widths = boxes.map((b) => b.offsetWidth);
boxes.forEach((b, i) => { b.style.width = widths[i] + 10 + "px"; });
~~~

**3. Batch DOM insertions**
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
- Performance tuning, vanilla JS widgets, understanding what React does for you.

### Benefits
- Faster pages (better Core Web Vitals), fewer listeners, less jank.

### Common mistakes
- `innerHTML` with user data (XSS), reading layout in loops, animating `top/left` instead of `transform`.

### Interview answer
"The browser builds the DOM and CSSOM, combines them into a render tree, then does layout, paint and composite. Geometry changes cause reflow, so I batch reads and writes and animate transform and opacity. Events capture down and bubble up, which enables event delegation – one listener on a parent for many children."

<!-- topic: js-browser-network-storage -->
### How it works
- **fetch** returns a Promise of a `Response`; it only rejects on network errors – HTTP 404/500 still resolve, so check `res.ok`.
- **CORS**: browsers block cross-origin reads unless the server sends `Access-Control-Allow-Origin`. "Non-simple" requests (JSON body, custom headers, PUT/DELETE) send a **preflight** `OPTIONS` first.
- **Storage options**:
| | Size | API | Sent to server | JS readable | Use for |
|---|---|---|---|---|---|
| Cookie | ~4 KB | header | yes (automatic) | not if `HttpOnly` | sessions |
| localStorage | ~5 MB | sync | no | yes | preferences |
| sessionStorage | ~5 MB | sync, per tab | no | yes | tab-specific drafts |
| IndexedDB | large | async | no | yes | offline data |
| Cache API | large | async | no | yes | PWA offline assets |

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
**1. Typed fetch wrapper with timeout**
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

**2. Secure session cookie (server side)**
~~~javascript
res.cookie("session", token, {
  httpOnly: true,     // not readable by JS → XSS can't steal it
  secure: true,       // HTTPS only
  sameSite: "lax",    // CSRF mitigation
  maxAge: 7 * 24 * 3600 * 1000,
});
~~~

### When to use
- Cookies (HttpOnly) for auth; localStorage for non-sensitive UI preferences; IndexedDB/Cache API for offline PWAs.

### Benefits
- Correct choice = better security and offline capability.

### Common mistakes
- Storing JWTs in localStorage (readable by any XSS).
- Thinking CORS protects the server (it only restricts browsers reading responses).
- Not checking `res.ok`.

### Interview answer
"fetch only rejects on network failure, so I check res.ok. CORS is a browser policy enforced through response headers, with preflight for non-simple requests. For auth I prefer HttpOnly, Secure, SameSite cookies; localStorage is for non-sensitive preferences and IndexedDB for offline data."

<!-- topic: js-security -->
### How it works
- **XSS (Cross-Site Scripting)**: attacker-controlled input is executed as script in your page. Types: stored, reflected, DOM-based. Defence: escape output, avoid raw HTML sinks, Content Security Policy (CSP), sanitise when HTML is required (DOMPurify).
- **CSRF (Cross-Site Request Forgery)**: another site makes the browser send an authenticated request with your cookies. Defence: `SameSite` cookies, CSRF tokens, checking `Origin`.
- **Prototype pollution**: merging untrusted JSON into objects with keys like `__proto__`.
- **Supply chain**: vulnerable/malicious npm packages – use lockfiles, `npm audit`, minimal dependencies.

### Syntax
~~~javascript
element.textContent = userInput;          // ✅ treated as text
// element.innerHTML = userInput;         // ❌ XSS sink
// React: {userInput} is escaped automatically
// <div dangerouslySetInnerHTML={{ __html: userInput }} />  ❌ unless sanitised
~~~

### Examples
**1. Dangerous link attributes**
~~~jsx
// ❌ href="javascript:alert(1)" executes on click
const safeUrl = (url) => (/^https?:\/\//i.test(url) ? url : "#");
<a href={safeUrl(profile.website)} rel="noopener noreferrer" target="_blank">Website</a>
~~~

**2. Content Security Policy header**
~~~http
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'
~~~

**3. Prototype pollution guard**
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
- Every app that renders user content, handles auth, or accepts JSON.

### Benefits
- Protects users and data; required for GDPR/DSGVO compliance and enterprise customers.

### Common mistakes
- Trusting client-side validation; storing tokens in localStorage; using `eval`/`new Function` on input.

### Interview answer
"For XSS I never inject untrusted HTML – React escapes by default, I avoid dangerouslySetInnerHTML or sanitise with DOMPurify, validate URLs and add a CSP. For CSRF I use SameSite cookies plus tokens for sensitive actions. I also guard against prototype pollution and audit dependencies."

<!-- topic: js-debugging-performance -->
### How it works
- **Debugging tools**: breakpoints, conditional breakpoints, logpoints, `debugger` statement, watch expressions, call stack panel, network panel (timings, payloads), Node `--inspect`.
- **Performance**: measure first. Chrome Performance panel (flame chart: long tasks > 50 ms), Lighthouse, React Profiler.
- **Core Web Vitals**: **LCP** (largest contentful paint, < 2.5 s), **INP** (interaction to next paint, < 200 ms), **CLS** (layout shift, < 0.1).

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
**1. Typical performance fixes**
~~~text
Problem                              Fix
Large JS bundle → slow LCP           code splitting, lazy routes, tree shaking
Huge images                          next/image, WebP/AVIF, width/height set (also fixes CLS)
Slow list rendering                  virtualisation (react-window), memoisation
Long tasks on input → bad INP        debounce, Web Worker, split work
Waterfall requests                   parallel fetch, prefetch, caching
~~~

**2. Measuring a before/after for your CV claim**
~~~text
1. Lighthouse (mobile, throttled) – record LCP / TBT / INP before.
2. Apply one change at a time.
3. Re-run 3 times, take the median.
4. Write: "Reduced LCP from 4.1 s to 2.6 s (-37%) by lazy-loading the editor and compressing images."
~~~

### When to use
- Before optimising anything; when users report slowness; in code review of heavy features.

### Benefits
- Evidence-based optimisation; credible, measurable achievements for interviews.

### Common mistakes
- Optimising without measuring; measuring only on a fast developer laptop; one-off measurements.

### Interview answer
"I measure before optimising: Lighthouse and Core Web Vitals for page-level metrics, the Performance panel for long tasks, and the React Profiler for re-renders. Then I apply targeted fixes – code splitting, image optimisation, memoisation, virtualisation – and verify with repeated measurements."
