<!-- topic: dsa-big-o -->
### How it works
**Big-O** describes how the running time (or memory) of an algorithm grows as the input size `n` grows, ignoring constants and lower-order terms.

| Big-O | Name | Example | n = 1,000,000 → operations |
|---|---|---|---|
| O(1) | constant | array index, Map get | 1 |
| O(log n) | logarithmic | binary search | ~20 |
| O(n) | linear | one loop | 1,000,000 |
| O(n log n) | linearithmic | merge sort | ~20,000,000 |
| O(n²) | quadratic | nested loops | 10¹² (too slow) |
| O(2ⁿ) | exponential | naive recursion on subsets | impossible |

Rules: drop constants (`O(2n) → O(n)`), keep the dominant term (`O(n² + n) → O(n²)`), different inputs get different letters (`O(a + b)`, `O(a · b)`). **Space complexity** counts extra memory you allocate.

### Syntax
~~~javascript
function first(arr) { return arr[0]; }                 // O(1)
function sum(arr) { let s = 0; for (const x of arr) s += x; return s; } // O(n)
function hasPair(arr) {                                // O(n²)
  for (let i = 0; i < arr.length; i++)
    for (let j = i + 1; j < arr.length; j++) if (arr[i] + arr[j] === 0) return true;
  return false;
}
~~~

### Examples
**1. Same problem, two complexities**
~~~javascript
// O(n²) time, O(1) space
function containsDuplicateSlow(nums) {
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++) if (nums[i] === nums[j]) return true;
  return false;
}
// O(n) time, O(n) space – trade memory for speed
function containsDuplicate(nums) {
  const seen = new Set();
  for (const n of nums) { if (seen.has(n)) return true; seen.add(n); }
  return false;
}
~~~

**2. Hidden costs**
~~~javascript
for (const x of arr) {
  if (other.includes(x)) { /* includes is O(m) → whole loop O(n·m) */ }
}
const otherSet = new Set(other);       // O(m) once
for (const x of arr) if (otherSet.has(x)) { /* O(1) → total O(n + m) */ }

let s = ""; for (const w of words) s += w;  // can be O(n²) in some engines; prefer words.join("")
arr.shift();                               // O(n) – re-indexes the whole array
~~~

### When to use
- Before coding in interviews: state the brute-force complexity, then optimise.
- In code review when loops touch thousands of records (API responses, DB results).

### Benefits
- Choose the right data structure; predict whether code will scale.

### Common mistakes
- Forgetting the cost of built-ins (`includes`, `indexOf`, `shift`, `splice` are O(n)).
- Ignoring space complexity of recursion (call stack depth).

### Interview answer
"Big-O describes how time or space grows with input size. I start with a brute force, state its complexity – often O(n²) – and then use a better data structure such as a hash map or a pattern like two pointers to reach O(n) or O(n log n), mentioning the memory trade-off."

<!-- topic: dsa-arrays-strings -->
### How it works
Arrays give O(1) access by index; inserting/removing at the start or middle is O(n). Strings are **immutable** in JS – every "change" creates a new string. Core techniques:
- **Frequency counting** (Map/object/array of 26).
- **Prefix sums** – `prefix[i] = sum of first i elements`, range sum in O(1).
- **Kadane's algorithm** – best subarray ending at each index.
- **In-place with write pointer** – compacting arrays without extra memory.

### Syntax
~~~javascript
const chars = [..."hello"];                 // string → array of characters
const reversed = [...str].reverse().join("");
const counts = {};
for (const c of str) counts[c] = (counts[c] ?? 0) + 1;
~~~

### Examples
**1. Prefix sum for range queries**
~~~javascript
function buildPrefix(nums) {
  const prefix = [0];
  for (const n of nums) prefix.push(prefix.at(-1) + n);
  return prefix;
}
const p = buildPrefix([3, 1, 4, 1, 5]);
const rangeSum = (l, r) => p[r + 1] - p[l];  // sum of nums[l..r] in O(1)
rangeSum(1, 3); // 1 + 4 + 1 = 6
~~~

**2. Kadane – maximum subarray**
~~~javascript
function maxSubArray(nums) {
  let current = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]); // extend or restart
    best = Math.max(best, current);
  }
  return best;
}
maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]); // 6  ([4, -1, 2, 1])
~~~

**3. Valid palindrome with two indexes (O(1) space)**
~~~javascript
function isPalindrome(s) {
  const ok = (c) => /[a-z0-9]/i.test(c);
  let l = 0, r = s.length - 1;
  while (l < r) {
    while (l < r && !ok(s[l])) l++;
    while (l < r && !ok(s[r])) r--;
    if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;
    l++; r--;
  }
  return true;
}
~~~

### When to use
- Counting/aggregation tasks, subarray problems, text processing, validation.

### Benefits
- Most interview questions reduce to one of these patterns.

### Common mistakes
- Off-by-one errors at boundaries; mutating input when not allowed; building strings with `+=` in large loops.

### Interview answer
"For array and string problems I first clarify constraints, then pick a pattern: frequency maps for counting, prefix sums for range queries, Kadane for maximum subarray, and two pointers for in-place work. I always discuss edge cases like empty input and single elements."

<!-- topic: dsa-hash-maps -->
### How it works
A **hash map** turns a key into an array index with a hash function, giving **O(1) average** insert/lookup/delete. Collisions (two keys same bucket) are handled internally; worst case is O(n) but rare. In JS use `Map` (any key type) or plain objects (string keys).

Classic pattern: **"Have I seen what I need before?"** – store what you've seen, look up the complement.

### Syntax
~~~javascript
const map = new Map();
map.set("js", 1);
map.get("js");                     // 1
map.has("ts");                     // false
map.set("js", (map.get("js") ?? 0) + 1); // counting
for (const [key, value] of map) console.log(key, value);
~~~

### Examples
**1. Two Sum in O(n)**
~~~javascript
function twoSum(nums, target) {
  const indexOf = new Map();               // value → index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (indexOf.has(need)) return [indexOf.get(need), i];
    indexOf.set(nums[i], i);
  }
  return [];
}
twoSum([2, 7, 11, 15], 9); // [0, 1]
~~~
Brute force is O(n²); the map trades O(n) memory for O(n) time.

**2. Group anagrams**
~~~javascript
function groupAnagrams(words) {
  const groups = new Map();
  for (const w of words) {
    const key = [...w].sort().join("");    // "eat" → "aet"
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  return [...groups.values()];
}
~~~

**3. Longest consecutive sequence (O(n) with a Set)**
~~~javascript
function longestConsecutive(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const n of set) {
    if (set.has(n - 1)) continue;          // only start at sequence beginnings
    let len = 1;
    while (set.has(n + len)) len++;
    best = Math.max(best, len);
  }
  return best;
}
~~~

### When to use
- Lookups, counting, deduplication, grouping, caching, joining two datasets by id.

### Benefits
- Turns many O(n²) problems into O(n).

### Common mistakes
- Using objects with keys like `"__proto__"`; forgetting the memory cost; using arrays + `includes` instead of Set.

### Interview answer
"Hash maps give O(1) average lookups. My standard move is to store what I've already seen so each element is processed once – two sum stores complements, grouping uses a normalised key, and consecutive sequences use a Set. The trade-off is O(n) extra memory."

<!-- topic: dsa-two-pointers -->
### How it works
Use two indexes that move through the data to avoid nested loops:
- **Opposite ends** (`left = 0`, `right = n-1`) moving inward – typically on **sorted** arrays.
- **Same direction** (slow/fast or read/write) – in-place filtering, duplicates removal, cycle detection.
Each pointer moves at most `n` steps → **O(n)** time, **O(1)** extra space.

### Syntax
~~~javascript
let left = 0, right = arr.length - 1;
while (left < right) {
  // compare arr[left] and arr[right], then move one pointer
}
~~~

### Examples
**1. Pair with target sum in a sorted array**
~~~javascript
function twoSumSorted(nums, target) {
  let l = 0, r = nums.length - 1;
  while (l < r) {
    const sum = nums[l] + nums[r];
    if (sum === target) return [l + 1, r + 1];
    if (sum < target) l++;      // need bigger → move left forward
    else r--;                   // need smaller → move right back
  }
  return [];
}
~~~

**2. Remove duplicates in place (read/write pointers)**
~~~javascript
function removeDuplicates(nums) {
  if (!nums.length) return 0;
  let write = 1;
  for (let read = 1; read < nums.length; read++) {
    if (nums[read] !== nums[write - 1]) nums[write++] = nums[read];
  }
  return write;   // first `write` elements are unique
}
~~~

**3. Container with most water**
~~~javascript
function maxArea(height) {
  let l = 0, r = height.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, Math.min(height[l], height[r]) * (r - l));
    if (height[l] < height[r]) l++; else r--;   // move the shorter wall
  }
  return best;
}
~~~

### When to use
- Sorted arrays, palindromes, merging two sorted lists, partitioning, in-place compaction, linked-list cycle (fast/slow).

### Benefits
- O(n) time with O(1) memory.

### Common mistakes
- Using it on unsorted data where order matters; infinite loops when no pointer moves.

### Interview answer
"Two pointers replace nested loops by moving indexes intelligently – from both ends on sorted data, or read and write pointers for in-place changes. Each pointer moves at most n times, so it's O(n) time and O(1) space."

<!-- topic: dsa-sliding-window -->
### How it works
A **window** `[start, end]` slides over the array/string:
- **Fixed size k** – add the new element, remove the one leaving.
- **Variable size** – expand `end`; while the window is invalid, shrink from `start`; record the best valid window.
Each element enters and leaves once → **O(n)**.

### Syntax
~~~javascript
let start = 0;
for (let end = 0; end < s.length; end++) {
  // 1. add s[end] to the window state
  while (/* window invalid */ false) {
    // 2. remove s[start] from state
    start++;
  }
  // 3. update answer with window size end - start + 1
}
~~~

### Examples
**1. Longest substring without repeating characters**
~~~javascript
function lengthOfLongestSubstring(s) {
  const lastSeen = new Map();
  let start = 0, best = 0;
  for (let end = 0; end < s.length; end++) {
    const c = s[end];
    if (lastSeen.has(c) && lastSeen.get(c) >= start) start = lastSeen.get(c) + 1;
    lastSeen.set(c, end);
    best = Math.max(best, end - start + 1);
  }
  return best;
}
lengthOfLongestSubstring("abcabcbb"); // 3 ("abc")
~~~

**2. Fixed window – max sum of k elements**
~~~javascript
function maxSumK(nums, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];
  let best = sum;
  for (let i = k; i < nums.length; i++) {
    sum += nums[i] - nums[i - k];   // slide: add new, drop old
    best = Math.max(best, sum);
  }
  return best;
}
~~~

**3. Real world – sliding-window rate limiter**
~~~javascript
const hits = new Map(); // userId → timestamps
function allow(userId, limit = 100, windowMs = 60_000) {
  const now = Date.now();
  const list = (hits.get(userId) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= limit) return false;
  list.push(now);
  hits.set(userId, list);
  return true;
}
~~~

### When to use
- "Longest/shortest substring/subarray such that…", moving averages, rate limiting.

### Benefits
- Turns O(n²) or O(n·k) into O(n).

### Common mistakes
- Shrinking incorrectly (off-by-one), forgetting to update state when removing elements.

### Interview answer
"Sliding window keeps a range and its state – a sum or a frequency map. I expand the right edge, shrink the left while the window is invalid, and record the best answer. Each element is added and removed once, so it's O(n)."

<!-- topic: dsa-stack-queue -->
### How it works
- **Stack** – LIFO: `push`/`pop` at the end (both O(1) on JS arrays). Uses: undo, parsing, DFS, matching brackets.
- **Queue** – FIFO: add at the back, remove from the front. `array.shift()` is O(n), so use an index pointer or a linked list for big queues. Uses: BFS, job processing.
- **Monotonic stack** – keeps elements in increasing/decreasing order to find the "next greater/smaller element" in O(n).

### Syntax
~~~javascript
const stack = []; stack.push(1); stack.pop(); stack.at(-1); // peek
class Queue {
  #items = []; #head = 0;
  enqueue(x) { this.#items.push(x); }
  dequeue() { return this.#items[this.#head++]; }   // O(1)
  get size() { return this.#items.length - this.#head; }
}
~~~

### Examples
**1. Valid parentheses**
~~~javascript
function isValid(s) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const c of s) {
    if ("([{".includes(c)) stack.push(c);
    else if (stack.pop() !== pairs[c]) return false;
  }
  return stack.length === 0;
}
~~~

**2. Daily temperatures (monotonic stack)**
~~~javascript
function dailyTemperatures(t) {
  const answer = new Array(t.length).fill(0);
  const stack = [];                                  // indexes, temps decreasing
  for (let i = 0; i < t.length; i++) {
    while (stack.length && t[stack.at(-1)] < t[i]) {
      const j = stack.pop();
      answer[j] = i - j;                             // days until warmer
    }
    stack.push(i);
  }
  return answer;
}
~~~

**3. Min stack in O(1)**
~~~javascript
class MinStack {
  stack = []; mins = [];
  push(x) { this.stack.push(x); this.mins.push(Math.min(x, this.mins.at(-1) ?? Infinity)); }
  pop() { this.stack.pop(); this.mins.pop(); }
  top() { return this.stack.at(-1); }
  getMin() { return this.mins.at(-1); }
}
~~~

### When to use
- Stack: nested structures, undo/redo, expression evaluation, DFS.
- Queue: BFS, task scheduling, message processing (BullMQ, SQS).

### Benefits
- Simple structures that solve ordering problems in O(n).

### Common mistakes
- Using `shift()` in hot loops; popping from an empty stack without checks.

### Interview answer
"A stack is LIFO and solves nesting problems like bracket matching; a monotonic stack finds next greater elements in O(n). A queue is FIFO and drives BFS and job processing. In JavaScript I avoid shift for large queues and use a head index instead."

<!-- topic: dsa-recursion -->
### How it works
A recursive function solves a problem by calling itself on a **smaller** input:
1. **Base case** – stops recursion.
2. **Recursive case** – reduces the problem and combines results.
Every call uses a stack frame (space O(depth)). **Memoisation** caches results of repeated sub-problems. **Backtracking** explores choices: choose → explore → un-choose.

### Syntax
~~~javascript
function factorial(n) {
  if (n <= 1) return 1;          // base case
  return n * factorial(n - 1);   // recursive case
}
~~~

### Examples
**1. Fibonacci: exponential vs linear**
~~~javascript
const fibSlow = (n) => (n < 2 ? n : fibSlow(n - 1) + fibSlow(n - 2)); // O(2^n)

function fib(n, memo = new Map()) {                                    // O(n)
  if (n < 2) return n;
  if (memo.has(n)) return memo.get(n);
  const v = fib(n - 1, memo) + fib(n - 2, memo);
  memo.set(n, v);
  return v;
}
fib(50); // 12586269025 instantly
~~~

**2. Backtracking – all subsets**
~~~javascript
function subsets(nums) {
  const result = [];
  const current = [];
  function backtrack(i) {
    if (i === nums.length) { result.push([...current]); return; }
    current.push(nums[i]); backtrack(i + 1);   // choose
    current.pop();         backtrack(i + 1);   // un-choose
  }
  backtrack(0);
  return result;
}
subsets([1, 2]); // [[1,2],[1],[2],[]]
~~~

**3. Real world – walking a nested comment tree**
~~~javascript
function countComments(comments) {
  return comments.reduce((total, c) => total + 1 + countComments(c.replies ?? []), 0);
}
~~~

### When to use
- Trees, nested data (JSON, folders, menus), divide and conquer, permutations/combinations.

### Benefits
- Elegant code that mirrors the structure of the data.

### Common mistakes
- Missing/incorrect base case (stack overflow), recomputing sub-problems, very deep recursion on user input.

### Interview answer
"Recursion needs a base case and a step that shrinks the problem. Its space cost is the call-stack depth. When sub-problems repeat I add memoisation, turning exponential fibonacci into linear. For combinations I use backtracking: choose, explore, un-choose."

<!-- topic: dsa-sorting-searching -->
### How it works
| Algorithm | Time (avg) | Worst | Space | Stable |
|---|---|---|---|---|
| Merge sort | O(n log n) | O(n log n) | O(n) | yes |
| Quick sort | O(n log n) | O(n²) | O(log n) | no |
| Heap sort | O(n log n) | O(n log n) | O(1) | no |
| Insertion sort | O(n²) | O(n²) | O(1) | yes (fast on nearly sorted) |
| JS `Array.prototype.sort` | O(n log n) | – | – | yes (TimSort in V8) |

**Stable** = equal elements keep their original order (important when sorting by multiple keys).

### Syntax
~~~javascript
const byAge = [...users].sort((a, b) => a.age - b.age);              // numbers
const byName = [...users].sort((a, b) => a.name.localeCompare(b.name)); // strings
const multi = [...users].sort((a, b) => a.city.localeCompare(b.city) || b.age - a.age);
~~~

### Examples
**1. Merge sort**
~~~javascript
function mergeSort(arr) {
  if (arr.length < 2) return arr;
  const mid = arr.length >> 1;
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  return out.concat(left.slice(i), right.slice(j));
}
~~~

**2. Merge intervals (sort first, then sweep)**
~~~javascript
function merge(intervals) {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [start, end] of sorted) {
    const last = out.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}
merge([[1, 3], [2, 6], [8, 10]]); // [[1,6],[8,10]] – e.g. merging booked time slots
~~~

### When to use
- Sorting simplifies many problems: intervals, duplicates, "k-th largest", meeting rooms, timeline merges.

### Benefits
- Knowing complexity and stability lets you pick the right approach and explain it.

### Common mistakes
- Default `sort()` on numbers; mutating shared arrays; assuming sort is always needed (sometimes a heap or hash map is better).

### Interview answer
"Comparison sorts are at best O(n log n). Merge sort is stable with O(n) extra memory; quick sort is fast in practice but O(n²) worst case. JavaScript's sort is stable TimSort, but it compares strings by default, so I always pass a comparator and copy the array first if it's shared."

<!-- topic: dsa-binary-search -->
### How it works
On a **sorted** (or monotonic) search space, compare with the middle and discard half each step → **O(log n)**. Keep a clear **invariant** (inclusive `lo..hi` or half-open `lo..hi)`).

The more powerful form: **binary search on the answer** – find the first value for which a yes/no predicate becomes true (first bad version, minimum capacity, smallest speed).

### Syntax
~~~javascript
function binarySearch(nums, target) {
  let lo = 0, hi = nums.length - 1;          // inclusive bounds
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);       // avoids overflow in other languages
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}
~~~

### Examples
**1. Lower bound – first index with value ≥ target**
~~~javascript
function lowerBound(nums, target) {
  let lo = 0, hi = nums.length;              // half-open [lo, hi)
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] < target) lo = mid + 1; else hi = mid;
  }
  return lo;
}
lowerBound([1, 3, 3, 5], 3); // 1
~~~

**2. Binary search on the answer (first bad version)**
~~~javascript
function firstBad(n, isBad) {
  let lo = 1, hi = n;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (isBad(mid)) hi = mid; else lo = mid + 1;
  }
  return lo;   // ~20 checks for n = 1,000,000
}
~~~
This is exactly how `git bisect` finds the commit that introduced a bug.

### When to use
- Sorted arrays, timestamps/logs, "minimum value that satisfies a condition", debugging (bisect).

### Benefits
- log₂(1,000,000) ≈ 20 steps instead of 1,000,000.

### Common mistakes
- Mixing inclusive/exclusive bounds; infinite loops when `lo`/`hi` don't move; applying it to unsorted data.

### Interview answer
"Binary search halves a monotonic search space each step, giving O(log n). I keep a strict invariant for the bounds, and I also use it on answer spaces – finding the first value where a predicate becomes true, like first bad version or git bisect."

<!-- topic: dsa-trees -->
### How it works
A **tree** has nodes with children and no cycles; a **binary tree** has at most two children (`left`, `right`). A **BST** keeps `left < node < right`, so search/insert are O(log n) when balanced (O(n) if degenerate).

Traversals:
- **DFS**: preorder (node, left, right), inorder (left, node, right – sorted for BSTs), postorder (left, right, node).
- **BFS / level order**: queue, level by level.

### Syntax
~~~javascript
class TreeNode {
  constructor(val, left = null, right = null) { this.val = val; this.left = left; this.right = right; }
}
function inorder(node, out = []) {
  if (!node) return out;
  inorder(node.left, out); out.push(node.val); inorder(node.right, out);
  return out;
}
~~~

### Examples
**1. Maximum depth (DFS)**
~~~javascript
const maxDepth = (root) => (root ? 1 + Math.max(maxDepth(root.left), maxDepth(root.right)) : 0);
~~~

**2. Level order (BFS)**
~~~javascript
function levelOrder(root) {
  if (!root) return [];
  const result = [], queue = [root];
  while (queue.length) {
    const levelSize = queue.length, level = [];
    for (let i = 0; i < levelSize; i++) {
      const node = queue.shift();
      level.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    result.push(level);
  }
  return result;
}
~~~

**3. Validate a BST with bounds**
~~~javascript
function isValidBST(node, min = -Infinity, max = Infinity) {
  if (!node) return true;
  if (node.val <= min || node.val >= max) return false;
  return isValidBST(node.left, min, node.val) && isValidBST(node.right, node.val, max);
}
~~~
Comparing only with the parent is the classic bug – a node deep in the right subtree must still be larger than the root.

### When to use
- Hierarchies: DOM, React component trees, file systems, org charts, category menus; BSTs and B-trees power database indexes.

### Benefits
- Logarithmic search when balanced; natural recursive solutions.

### Common mistakes
- Forgetting null checks; validating BSTs only against the parent; deep recursion on skewed trees.

### Interview answer
"Most tree problems are recursion on left and right with a null base case. DFS orders differ in when the node is visited – inorder gives sorted output for a BST – and BFS with a queue gives level order. To validate a BST I pass down min and max bounds."

<!-- topic: dsa-graphs -->
### How it works
A **graph** is nodes (vertices) connected by edges – directed or undirected, weighted or not. Represent it as an **adjacency list** (`Map<node, neighbours[]>`).
- **BFS** (queue) – explores level by level; gives the shortest path in unweighted graphs.
- **DFS** (stack/recursion) – explores deep first; connectivity, cycle detection.
- **Topological sort** (Kahn's algorithm) – orders tasks with dependencies in a DAG; detects cycles.
Always track **visited** nodes. Complexity: O(V + E).

### Syntax
~~~javascript
function buildGraph(edges, directed = false) {
  const g = new Map();
  for (const [a, b] of edges) {
    if (!g.has(a)) g.set(a, []);
    if (!g.has(b)) g.set(b, []);
    g.get(a).push(b);
    if (!directed) g.get(b).push(a);
  }
  return g;
}
~~~

### Examples
**1. Shortest path length with BFS**
~~~javascript
function shortestPath(graph, start, goal) {
  const queue = [[start, 0]], visited = new Set([start]);
  while (queue.length) {
    const [node, dist] = queue.shift();
    if (node === goal) return dist;
    for (const next of graph.get(node) ?? []) {
      if (!visited.has(next)) { visited.add(next); queue.push([next, dist + 1]); }
    }
  }
  return -1;
}
~~~

**2. Topological sort – course prerequisites (this app's curriculum uses the same idea)**
~~~javascript
function topoOrder(numCourses, prerequisites) {
  const indegree = new Array(numCourses).fill(0);
  const adj = Array.from({ length: numCourses }, () => []);
  for (const [course, pre] of prerequisites) { adj[pre].push(course); indegree[course]++; }
  const queue = indegree.flatMap((d, i) => (d === 0 ? [i] : []));
  const order = [];
  while (queue.length) {
    const c = queue.shift();
    order.push(c);
    for (const next of adj[c]) if (--indegree[next] === 0) queue.push(next);
  }
  return order.length === numCourses ? order : null;   // null → cycle
}
~~~

**3. Number of islands (grid as a graph, DFS)**
~~~javascript
function numIslands(grid) {
  let count = 0;
  const sink = (r, c) => {
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] !== "1") return;
    grid[r][c] = "0";
    sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);
  };
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[0].length; c++)
      if (grid[r][c] === "1") { count++; sink(r, c); }
  return count;
}
~~~

### When to use
- Dependencies (build systems, curricula, migrations), routing, social networks, recommendation, maps/grids.

### Benefits
- One toolkit (BFS/DFS/topo sort) solves a huge range of real problems.

### Common mistakes
- Forgetting `visited` (infinite loops); using DFS when shortest path is required; mutating input grids unexpectedly.

### Interview answer
"I model the problem as an adjacency list, then choose BFS for shortest paths in unweighted graphs, DFS for connectivity, and Kahn's topological sort for dependency ordering and cycle detection. All are O(V + E) with a visited set."

<!-- topic: proj-js-mini -->
### How it works
Three small but production-quality projects that prove core JavaScript skills. For each: a GitHub repo with README, tests and clean commits.

**Project 1 – Debounced search UI**
- Input → debounce 300 ms → fetch with `AbortController` (cancel stale requests) → render loading / empty / error / results.

**Project 2 – Promise pool library**
- `runPool(tasks, limit)` runs async tasks with a concurrency limit and returns ordered results.

**Project 3 – EventEmitter**
- `on`, `off`, `once`, `emit` with tests.

### Syntax
~~~text
mini-projects/
├─ debounced-search/   index.html, app.js, README.md
├─ promise-pool/       src/pool.js, test/pool.test.js, package.json
└─ event-emitter/      src/emitter.js, test/emitter.test.js
~~~

### Examples
**1. EventEmitter implementation**
~~~javascript
export class EventEmitter {
  #listeners = new Map();                  // event → Set of handlers
  on(event, handler) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, new Set());
    this.#listeners.get(event).add(handler);
    return () => this.off(event, handler); // return an unsubscribe function
  }
  off(event, handler) { this.#listeners.get(event)?.delete(handler); }
  once(event, handler) {
    const wrapper = (...args) => { this.off(event, wrapper); handler(...args); };
    return this.on(event, wrapper);
  }
  emit(event, ...args) {
    const handlers = this.#listeners.get(event);
    if (!handlers?.size) return false;
    [...handlers].forEach((h) => h(...args));   // copy: handlers may unsubscribe while emitting
    return true;
  }
}
~~~

**2. Tests with Vitest**
~~~javascript
import { describe, it, expect, vi } from "vitest";
import { EventEmitter } from "../src/emitter.js";

describe("EventEmitter", () => {
  it("calls once-listeners only once", () => {
    const e = new EventEmitter();
    const fn = vi.fn();
    e.once("ready", fn);
    e.emit("ready"); e.emit("ready");
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it("returns false when nobody listens", () => {
    expect(new EventEmitter().emit("nothing")).toBe(false);
  });
});
~~~

**3. README template**
~~~markdown
# promise-pool
Run async tasks with a concurrency limit.
## Usage
const results = await runPool(urls.map((u) => () => fetch(u)), 3);
## Design
- N workers pull the next index from a shared counter → results stay in task order.
## Tests
npm test  (covers ordering, limit, empty input, rejection)
~~~

### When to use
- As GitHub portfolio evidence and as talking points: "Here is how I designed and tested it".

### Benefits
- German employers often read code before interviews; small, clean, tested repos are convincing.

### Common mistakes
- No README, no tests, one giant commit, copying code without understanding it.

### Interview answer
"I built three small libraries to practise core JavaScript: a debounced search with request cancellation, a concurrency-limited promise pool and an event emitter. Each has tests for edge cases and a README explaining the design – for example, the emitter copies its handler set before emitting so listeners can safely unsubscribe during an event."
