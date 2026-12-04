<!-- topic: dsa-big-o -->
### How it works
**Big-O** वर्णन करता है कि कैसे algorithm का चलने का समय (या memory) input आकार `n` बढ़ने के साथ बढ़ता है, स्थिरांक और निचले क्रम के शब्दों को नजरअंदाज करते हुए।

| बड़े-ओ | नाम | उदाहरण | n = 1,000,000 → संचालन |
|---|---|---|---|
| O(1) | स्थिर | array index, Map प्राप्त करें | 1 |
| O(log n) | लघुगणक | binary search | ~20 |
| O(n) | रेखीय | एक loop | 1,000,000 |
| O(n log n) | रैखिक अंकन | merge sort | ~20,000,000 |
| O(n²) | द्विघात | nested loops | 10¹² (बहुत धीमा) |
| O(2ⁿ) | घातीय | अनुभवहीन recursion उपसमुच्चय पर | असंभव |

नियम: स्थिरांक छोड़ें (`O(2n) → O(n)`), प्रमुख पद रखें (`O(n² + n) → O(n²)`), अलग-अलग inputs अलग-अलग अक्षर प्राप्त करें (`O(a + b)`, `O(a · b)`)। **Space complexity** आपके द्वारा आवंटित अतिरिक्त memory की गणना करता है।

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
**1. एक ही समस्या, दो जटिलताएँ**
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
- साक्षात्कारों में कोडिंग से पहले: state पाशविक-बल जटिलता, फिर अनुकूलन करें।
- code review में जब loops हजारों रिकॉर्ड्स को छूता है (API responses, DB परिणाम)।

### Benefits
- सही चुनें data structure; भविष्यवाणी करें कि क्या कोड स्केल करेगा।

### Common mistakes
- बिल्ट-इन की लागत को भूल जाना (`includes`, `indexOf`, `shift`, `splice` हैं O(एन))।
- recursion (call stack गहराई) में से space complexity को नजरअंदाज करना।

### Interview answer
"बिग-ओ वर्णन करता है कि समय या स्थान input आकार के साथ कैसे बढ़ता है। मैं एक क्रूर बल से शुरू करता हूं, state इसकी जटिलता - अक्सर O(n²) - और फिर data structure जैसे कि hash map या two pointers जैसे पैटर्न का उपयोग करके O(एन) या O(एन log एन) तक पहुंचने के लिए, memory trade-off का उल्लेख करता हूं।"

<!-- topic: dsa-arrays-strings -->
### How it works
Arrays O(1) को index द्वारा पहुंच प्रदान करें; प्रारंभ या मध्य में सम्मिलित करना/हटाना O(n) है। Strings JS में **immutable** हैं - प्रत्येक "change" एक नया string बनाता है। मुख्य तकनीकें:
- आवृत्ति गणना (Map/object/array 26 में से)।
- उपसर्ग योग - `prefix[i] = sum of first i elements`, श्रेणी योग O(1) में।
- कडाने की algorithm - प्रत्येक index पर समाप्त होने वाली सर्वश्रेष्ठ उपसरणी।
- **लिखने के स्थान पर pointer** – compacting arrays without extra memory.

### Syntax
~~~javascript
const chars = [..."hello"];                 // string → array of characters
const reversed = [...str].reverse().join("");
const counts = {};
for (const c of str) counts[c] = (counts[c] ?? 0) + 1;
~~~

### Examples
**1. श्रेणी प्रश्नों के लिए उपसर्ग योग**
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

**2. कडाने - अधिकतम उपसरणी**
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

**3. दो indexes (O(1) स्पेस) के साथ वैध पैलिंड्रोम**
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
- गिनती/एकत्रीकरण कार्य, उपसरणी समस्याएं, पाठ processing, validation।

### Benefits
- अधिकांश साक्षात्कार प्रश्न इनमें से किसी एक पैटर्न पर आधारित होते हैं।

### Common mistakes
- सीमाओं पर एक-एक करके त्रुटियाँ; अनुमति न होने पर input को परिवर्तित करना; building strings के साथ `+=` बड़े पैमाने पर loops।

### Interview answer
"array और string समस्याओं के लिए I पहले बाधाओं को स्पष्ट करें, फिर एक पैटर्न चुनें: गिनती के लिए आवृत्ति maps, श्रेणी प्रश्नों के लिए उपसर्ग योग, Kadane अधिकतम उप-सरणी के लिए, और two pointers इन-प्लेस काम के लिए। मैं हमेशा edge cases पर चर्चा करता हूं जैसे खाली input और एकल तत्व।"

<!-- topic: dsa-hash-maps -->
### How it works
ए **hash map** एक key को array index में बदल देता है, hash function के साथ, O(1) औसत इंसर्ट/लुकअप/डिलीट देता है। टकराव (दो keys एक ही बाल्टी) को आंतरिक रूप से नियंत्रित किया जाता है; सबसे खराब स्थिति O(एन) है लेकिन दुर्लभ है। JS में `Map` (कोई भी key type) या सादा objects (string keys) का उपयोग करें।

क्लासिक पैटर्न: **"Have I seen what I need before?"** - store आपने जो देखा है, उसके पूरक को देखें।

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
**1. O(एन) में दो Sum**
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
पाशविक बल है O(n²); map O(एन) memory का व्यापार O(एन) समय के लिए करता है।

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

**3. सबसे लंबा लगातार अनुक्रम (O(n) एक Set के साथ)**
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
- लुकअप, गिनती, डिडुप्लीकेशन, ग्रुपिंग, caching, आईडी द्वारा दो डेटासेट को जोड़ना।

### Benefits
- कई O(n²) समस्याओं को O(n) में बदल देता है।

### Common mistakes
- objects का उपयोग keys के साथ करना जैसे `"__proto__"`; memory लागत को भूल जाना; Set. के बजाय arrays + `includes` का उपयोग करना

### Interview answer
"Hash maps O(1) औसत लुकअप दें। मेरा मानक कदम store है जो I पहले ही देख चुका है इसलिए प्रत्येक तत्व processed एक बार है - दो योग stores पूरक, समूहीकरण एक सामान्यीकृत key का उपयोग करता है, और लगातार अनुक्रम एक Set. का उपयोग करता है trade-off O(एन) अतिरिक्त memory है।"

<!-- topic: dsa-two-pointers -->
### How it works
nested loops से बचने के लिए दो indexes का उपयोग करें जो डेटा के माध्यम से आगे बढ़ते हैं:
- विपरीत सिरे (`left = 0`, `right = n-1`) अंदर की ओर बढ़ते हैं - आम तौर पर **sorted** arrays पर।
- समान दिशा (धीमी/तेज़ या पढ़ना/लिखना) - इन-प्लेस फ़िल्टरिंग, डुप्लिकेट निष्कासन, चक्र का पता लगाना।
प्रत्येक pointer अधिकतम `n` कदम → O(n) समय, O(1) अतिरिक्त स्थान पर चलता है।

### Syntax
~~~javascript
let left = 0, right = arr.length - 1;
while (left < right) {
  // compare arr[left] and arr[right], then move one pointer
}
~~~

### Examples
**1. sorted array में लक्ष्य योग के साथ युग्मित करें**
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

**2. डुप्लिकेट को उसके स्थान से हटाएं (पढ़ें/लिखें pointers)**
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

**3. Container अधिकांश पानी के साथ**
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
- Sorted arrays, पैलिंड्रोम्स, दो sorted सूचियों का विलय, partitioning, इन-प्लेस कॉम्पैक्शन, लिंक्ड-लिस्ट चक्र (तेज़/धीमा)।

### Benefits
- O(1) memory के साथ ओ(एन) समय।

### Common mistakes
- जहां क्रम मायने रखता है वहां अवर्गीकृत डेटा पर इसका उपयोग करना; अनंत loops जब कोई pointer नहीं चलता।

### Interview answer
"Two pointers replace nested loops by moving indexes intelligently – from both ends on sorted data, or read and write pointers for in-place changes. Each pointer moves at most n times, so it's O(n) time and O(1) space."

<!-- topic: dsa-sliding-window -->
### How it works
एक विंडो `[start, end]` array/string पर स्लाइड करती है:
- **निश्चित आकार k** – add the new element, remove the one leaving.
- Variable आकार - विस्तार करें `end`; जबकि विंडो अमान्य है, `start` से हटें; सर्वोत्तम वैध विंडो रिकॉर्ड करें.
प्रत्येक तत्व एक बार प्रवेश करता है और एक बार निकलता है → O(n)।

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
**1. वर्णों को दोहराए बिना सबसे लंबी उपस्ट्रिंग**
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

**2. निश्चित विंडो - k तत्वों का अधिकतम योग**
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

**3. वास्तविक दुनिया - स्लाइडिंग-विंडो दर सीमक**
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
- "सबसे लंबी/छोटी सबस्ट्रिंग/उपसरणी ऐसी कि...", चलती औसत, rate limiting।

### Benefits
- O(n²) या O(n·k) को O(n) में बदल देता है।

### Common mistakes
- गलत तरीके से सिकुड़ना (एक-एक करके), तत्वों को हटाते समय state को अपडेट करना भूल जाना।

### Interview answer
"Sliding window एक सीमा रखता है और उसका state - एक योग या एक आवृत्ति map। मैं दाएँ किनारे का विस्तार करता हूँ, विंडो अमान्य होने पर बाएँ को सिकोड़ता हूँ, और सर्वोत्तम उत्तर रिकॉर्ड करता हूँ। प्रत्येक तत्व को एक बार जोड़ा और हटाया जाता है, इसलिए यह O(एन) है।"

<!-- topic: dsa-stack-queue -->
### How it works
- **Stack** - LIFO: `push`/`pop` अंत में (दोनों O(1) पर JS arrays)। उपयोग: पूर्ववत करें, पार्सिंग, DFS, कोष्ठक का मिलान।
- **Queue** - FIFO: पीछे से जोड़ें, सामने से हटा दें। `array.shift()` O(एन) है, इसलिए बड़े queues के लिए index pointer या linked list का उपयोग करें। उपयोग: BFS, कार्य processing।
- मोनोटोनिक stack - O(एन) में "next greater/smaller element" को खोजने के लिए तत्वों को बढ़ते/घटते क्रम में रखता है।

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

**2. दैनिक तापमान (मोनोटोनिक stack)**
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

**3. न्यूनतम stack में O(1)**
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
- Stack: nested संरचनाएं, पूर्ववत करें/फिर से करें, expression मूल्यांकन, DFS।
- Queue: BFS, कार्य शेड्यूलिंग, संदेश processing (BullMQ, SQS)।

### Benefits
- सरल संरचनाएं जो O(एन) में ऑर्डर देने की समस्याओं को हल करती हैं।

### Common mistakes
- गर्म loops में `shift()` का उपयोग करना; बिना जाँच के खाली stack से पॉपिंग।

### Interview answer
"ए stack LIFO है और ब्रैकेट मिलान जैसी नेस्टिंग समस्याओं को हल करता है; एक मोनोटोनिक stack O(एन) में अगले बड़े तत्वों को ढूंढता है। ए queue FIFO है और BFS और नौकरी processing को चलाता है। JavaScript में मैं बड़े queues के लिए शिफ्ट से बचता हूं और इसके बजाय हेड index का उपयोग करता हूं।"

<!-- topic: dsa-recursion -->
### How it works
एक पुनरावर्ती function स्वयं को छोटे input पर कॉल करके एक समस्या का समाधान करता है:
1. **Base case** - रुकता है recursion।
2. पुनरावर्ती मामला - समस्या को कम करता है और परिणामों को जोड़ता है।
प्रत्येक कॉल एक stack frame (स्पेस O(गहराई)) का उपयोग करती है। संस्मरण caches बार-बार उप-समस्याओं के परिणाम। बैकट्रैकिंग विकल्पों का अन्वेषण करता है: चुनें → अन्वेषण करें → अन-चुनें।

### Syntax
~~~javascript
function factorial(n) {
  if (n <= 1) return 1;          // base case
  return n * factorial(n - 1);   // recursive case
}
~~~

### Examples
**1. फाइबोनैचि: घातीय बनाम रैखिक**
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

**2. बैकट्रैकिंग - सभी उपसमुच्चय**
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

**3. वास्तविक दुनिया - एक nested टिप्पणी पर चलना tree**
~~~javascript
function countComments(comments) {
  return comments.reduce((total, c) => total + 1 + countComments(c.replies ?? []), 0);
}
~~~

### When to use
- Trees, nested डेटा (JSON, फ़ोल्डर्स, मेनू), विभाजित करें और जीतें, क्रमपरिवर्तन/संयोजन।

### Benefits
- सुंदर कोड जो डेटा की संरचना को प्रतिबिंबित करता है।

### Common mistakes
- गुम/गलत base case (stack overflow), उप-समस्याओं की पुनर्गणना, उपयोगकर्ता पर बहुत गहरी recursion input।

### Interview answer
"Recursion को एक base case और एक कदम की आवश्यकता है जो समस्या को कम करता है। इसकी स्थान लागत कॉल-स्टैक गहराई है। जब उप-समस्याएं दोहराई जाती हैं I मेमोइज़ेशन जोड़ें, घातीय फाइबोनैचि को रैखिक में बदल दें। संयोजनों के लिए I बैकट्रैकिंग का उपयोग करें: चुनें, एक्सप्लोर करें, अन-चुनें।"

<!-- topic: dsa-sorting-searching -->
### How it works
| Algorithm | समय (औसत) | बहुत बुरा | अंतरिक्ष | स्थिर |
|---|---|---|---|---|
| Merge sort | O(n log n) | O(n log n) | O(n) | हाँ |
| त्वरित sort | O(n log n) | O(n²) | O(log n) | नहीं |
| Heap sort | O(n log n) | O(n log n) | O(1) | नहीं |
| निवेशन sort | O(n²) | O(n²) | O(1) | हाँ (लगभग sorted पर तेज़) |
| JS `Array.prototype.sort` | O(n log n) | – | – | हाँ (TimSort में V8) |

स्थिर = समान तत्व अपना मूल क्रम बनाए रखते हैं (महत्वपूर्ण जब sorting एकाधिक keys द्वारा।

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

**2. Merge अंतराल (sort पहले, फिर स्वीप करें)**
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
- Sorting कई समस्याओं को सरल बनाता है: अंतराल, डुप्लिकेट, "k-th largest", बैठक कक्ष, समयरेखा merges।

### Benefits
- जटिलता और स्थिरता को जानने से आप सही दृष्टिकोण चुन सकते हैं और उसे समझा सकते हैं।

### Common mistakes
- डिफ़ॉल्ट `sort()` पर numbers; उत्परिवर्तित साझा arrays; यह मानते हुए कि sort की हमेशा आवश्यकता होती है (कभी-कभी heap या hash map बेहतर होता है)।

### Interview answer
"तुलना sorts सर्वश्रेष्ठ O(एन log एन) पर हैं। Merge sort O(एन) अतिरिक्त memory के साथ स्थिर है; त्वरित sort अभ्यास में तेज है लेकिन O(एन²) सबसे खराब स्थिति है। JavaScript का sort स्थिर है TimSort, लेकिन यह डिफ़ॉल्ट रूप से strings की तुलना करता है, इसलिए I हमेशा एक तुलनित्र पास करें और यदि इसे साझा किया गया है तो पहले array को कॉपी करें।"

<!-- topic: dsa-binary-search -->
### How it works
**sorted** (या मोनोटोनिक) search स्थान पर, मध्य से तुलना करें और प्रत्येक चरण का आधा हिस्सा हटा दें → O(log n)। एक स्पष्ट अपरिवर्तनीय रखें (समावेशी `lo..hi` या आधा खुला `lo..hi)`)।

अधिक शक्तिशाली रूप: binary search उत्तर पर - पहला value ढूंढें जिसके लिए हां/नहीं विधेय सत्य हो जाता है (पहला खराब संस्करण, न्यूनतम क्षमता, सबसे छोटी गति)।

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
**1. निचली सीमा - पहले index के साथ value ≥ लक्ष्य**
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

**2. Binary search उत्तर पर (पहला ख़राब संस्करण)**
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
ठीक इसी प्रकार `git bisect` उस commit को ढूंढता है जिसने bug पेश किया है।

### When to use
- Sorted arrays, टाइमस्टैम्प/logs, "न्यूनतम value जो एक शर्त को पूरा करता है", debugging (द्विभाजित)।

### Benefits
- log₂(1,000,000) 1,000,000 के बजाय 20 कदम।

### Common mistakes
- समावेशी/अनन्य सीमाओं का मिश्रण; अनंत loops जब `lo`/`hi` हिलता नहीं है; इसे अवर्गीकृत डेटा पर लागू करना।

### Interview answer
"Binary search प्रत्येक चरण में एक मोनोटोनिक search स्थान को आधा कर देता है, जिससे O(log एन मिलता है)। मैं सीमा के लिए एक सख्त अपरिवर्तनीय रखता हूं, और I इसका उपयोग उत्तर रिक्त स्थान पर भी करता हूं - पहले value को ढूंढना जहां एक विधेय सत्य हो जाता है, जैसे पहला खराब संस्करण या git द्विभाजित।"

<!-- topic: dsa-trees -->
### How it works
एक **tree** के पास nodes बच्चे हैं और उसकी कोई साइकिल नहीं है; एक binary tree के अधिकतम दो बच्चे हैं (`left`, `right`)। ए **BST** `left < node < right` रखता है, इसलिए संतुलित होने पर search/इंसर्ट O(log एन) होते हैं (O(एन) यदि पतित होते हैं)।

ट्रैवर्सल:
- **DFS**: प्रीऑर्डर (node, बाएँ, दाएँ), इनऑर्डर (बाएँ, node, दाएँ - BSTs के लिए sorted), पोस्टऑर्डर (बाएँ, दाएँ, node)।
- **BFS / लेवल ऑर्डर**: queue, level by level.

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
**1. अधिकतम गहराई (DFS)**
~~~javascript
const maxDepth = (root) => (root ? 1 + Math.max(maxDepth(root.left), maxDepth(root.right)) : 0);
~~~

**2. स्तर क्रम (BFS)**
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

**3. BST को सीमाओं के साथ मान्य करें**
~~~javascript
function isValidBST(node, min = -Infinity, max = Infinity) {
  if (!node) return true;
  if (node.val <= min || node.val >= max) return false;
  return isValidBST(node.left, min, node.val) && isValidBST(node.right, node.val, max);
}
~~~
केवल मूल के साथ तुलना करना क्लासिक है bug - सही उपवृक्ष में गहरा एक node अभी भी जड़ से बड़ा होना चाहिए।

### When to use
- पदानुक्रम: DOM, React component trees, फ़ाइल सिस्टम, संगठन चार्ट, श्रेणी मेनू; BSTs और B-trees शक्ति database indexes।

### Benefits
- लघुगणकीय search संतुलित होने पर; प्राकृतिक पुनरावर्ती समाधान.

### Common mistakes
- null चेक भूल जाना; BSTs को केवल माता-पिता के विरुद्ध मान्य करना; गहरा recursion तिरछा trees पर।

### Interview answer
"अधिकांश tree समस्याएं recursion बाईं और दाईं ओर null base case के साथ होती हैं। DFS ऑर्डर तब भिन्न होते हैं जब node का दौरा किया जाता है - इनऑर्डर एक BST के लिए sorted output देता है - और queue के साथ BFS लेवल ऑर्डर देता है। BST को मान्य करने के लिए मैं न्यूनतम और अधिकतम सीमा को पार करता हूं।"

<!-- topic: dsa-graphs -->
### How it works
एक **graph** किनारों से जुड़ा हुआ nodes (शीर्ष) है - निर्देशित या अप्रत्यक्ष, भारित या नहीं। इसे आसन्नता सूची के रूप में प्रस्तुत करें (`Map<node, neighbours[]>`)।
- **BFS** (queue) - स्तर दर स्तर अन्वेषण करता है; अभारित graphs में सबसे छोटा रास्ता देता है।
- **DFS** (stack/recursion) - पहले गहराई से खोज करता है; कनेक्टिविटी, चक्र का पता लगाना।
- टोपोलॉजिकल sort (Kahn का algorithm) - DAG में निर्भरता वाले कार्यों का आदेश देता है; चक्रों का पता लगाता है।
हमेशा विज़िट किया गया ट्रैक करें nodes। जटिलता: O(V + ई)।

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
**1. BFS के साथ सबसे छोटी पथ लंबाई**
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

**2. टोपोलॉजिकल sort - पाठ्यक्रम पूर्वावश्यकताएँ (इस ऐप का पाठ्यक्रम उसी विचार का उपयोग करता है)**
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

**3. Number द्वीपों का (graph, DFS के रूप में ग्रिड)**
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
- निर्भरताएँ (build सिस्टम, पाठ्यक्रम, migrations), रूटिंग, सोशल नेटवर्क, अनुशंसा, maps/ग्रिड।

### Benefits
- एक टूलकिट (BFS/DFS/टोपो sort) वास्तविक समस्याओं की एक विशाल श्रृंखला का समाधान करता है।

### Common mistakes
- भूल जाना `visited` (अनंत loops); जब सबसे छोटे पथ की आवश्यकता हो तो DFS का उपयोग करना; input ग्रिड को अप्रत्याशित रूप से परिवर्तित करना।

### Interview answer
"मैं समस्या को आसन्नता सूची के रूप में मॉडल करता हूं, फिर बिना भारित graphs में सबसे छोटे पथ के लिए BFS, कनेक्टिविटी के लिए DFS और dependency ऑर्डरिंग और चक्र का पता लगाने के लिए Kahn का टोपोलॉजिकल sort चुनता हूं। सभी O(V + ई) विज़िट किए गए set के साथ हैं।"

<!-- topic: proj-js-mini -->
### How it works
तीन छोटी लेकिन उत्पादन-गुणवत्ता वाली परियोजनाएं जो मूल JavaScript कौशल साबित करती हैं। प्रत्येक के लिए: README, tests और साफ़ commits के साथ एक GitHub रेपो।

**प्रोजेक्ट 1 - डिबाउंड search UI**
- Input → डिबाउंस 300 एमएस → `AbortController` के साथ प्राप्त करें (बासी को रद्द करें requests) → render लोडिंग / खाली / त्रुटि / परिणाम।

**प्रोजेक्ट 2 - Promise पूल library**
- `runPool(tasks, limit)` समवर्ती सीमा और returns आदेशित परिणामों के साथ async कार्य चलाता है।

**प्रोजेक्ट 3 - EventEmitter**
- `on`, `off`, `once`, `emit` के साथ tests।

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

**2. Tests के साथ Vitest**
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
- GitHub पोर्टफोलियो साक्ष्य के रूप में और चर्चा के बिंदु के रूप में: "यहां बताया गया है कि I ने इसे कैसे डिज़ाइन किया और tested इसे"।

### Benefits
- जर्मन नियोक्ता अक्सर साक्षात्कार से पहले कोड पढ़ते हैं; छोटे, साफ-सुथरे, tested रिपो आश्वस्त करने वाले हैं।

### Common mistakes
- नहीं README, नहीं tests, एक विशाल commit, बिना समझे कोड की प्रतिलिपि बना रहा है।

### Interview answer
"मैंने कोर का अभ्यास करने के लिए तीन छोटे पुस्तकालय बनाए JavaScript: एक डिबाउंस्ड search के साथ request रद्दीकरण, एक समवर्ती-सीमित promise पूल और एक event एमिटर। प्रत्येक में edge cases के लिए tests और एक README है जो डिज़ाइन को समझाता है - उदाहरण के लिए, एमिटर उत्सर्जन करने से पहले अपनी handler set की प्रतिलिपि बनाता है ताकि listeners सुरक्षित रूप से कर सके event के दौरान सदस्यता समाप्त करें।"
