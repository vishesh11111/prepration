import type { EasySection } from "./types";

export const DSA_EASY: Record<string, EasySection[]> = {
  "ds-linear": [
    {
      simple: "An array is a row of boxes side by side in memory, each the same size. Because they are side by side, the computer can jump straight to box i: address = start + i × size.\n\nA 2-D array (a table) is still stored in one long line. Row-major (C, Java): row 0 fully, then row 1… Column-major (Fortran, MATLAB): column 0 fully, then column 1…",
      solved: {
        problem: "int A[10][20] (rows 0–9, columns 0–19), base address 1000, each element 4 bytes, row-major. Address of A[5][7]?",
        steps: [
          "Row-major: before row 5 there are 5 full rows × 20 elements = 100 elements.",
          "Inside row 5, 7 elements come before column 7.",
          "Elements before A[5][7] = 100 + 7 = 107.",
          "Address = 1000 + 107 × 4 = 1000 + 428 = 1428.",
        ],
        answer: "1428.",
      },
      remember: "Row-major: base + (i × cols + j) × size. Column-major: base + (j × rows + i) × size. Adjust if indexes don't start at 0.",
      traps: ["If the array starts at A[1][1], subtract the lower bounds first: (i − 1) and (j − 1)."],
    },
    {
      simple: "A stack is a pile of plates: you add (push) and remove (pop) only from the TOP — Last In, First Out (LIFO). Used for undo, browser back button, function calls, recursion and expression conversion.\n\nInfix → postfix rule: operands go straight to the output; operators wait on the stack; before pushing an operator, pop all operators of higher or equal precedence (except ^, which is right-associative); '(' is pushed, ')' pops until '('.",
      solved: {
        problem: "Convert A + B * C − D / E to postfix, then evaluate it for A=2, B=3, C=4, D=10, E=5.",
        steps: [
          "B * C is done first → B C *. Then A + (that) → A B C * +.",
          "D / E → D E /. Then subtract: A B C * + D E / −.",
          "Evaluate with a stack: push 2, 3, 4 → '*' gives 12 → stack 2, 12.",
          "'+' gives 14. Push 10, 5 → '/' gives 2 → stack 14, 2.",
          "'−' gives 14 − 2 = 12.",
        ],
        answer: "Postfix: A B C * + D E / − ; value 12.",
      },
      remember: "Stack = LIFO. Postfix evaluation: number → push; operator → pop two (second popped is the LEFT operand).",
      traps: ["When popping for '−' or '/', the order matters: result = (second popped) op (first popped)."],
    },
    {
      simple: "A queue is a line at a ticket counter: join at the REAR, leave from the FRONT — First In, First Out (FIFO).\n• Circular queue: the end wraps around to the start, so freed space at the front is reused.\n• Deque: insert/delete at BOTH ends.\n• Priority queue: the most important element leaves first (usually built with a heap).",
      solved: {
        problem: "Circular queue of size 5 (indexes 0–4). front = 3, rear = 1 (front points to the first element). How many elements are in it?",
        steps: [
          "Elements are at 3, 4, then wrap to 0, 1.",
          "Count = (rear − front + size) mod size + 1 = (1 − 3 + 5) mod 5 + 1 = 3 + 1 = 4.",
        ],
        answer: "4 elements.",
      },
      remember: "Circular queue next position = (i + 1) mod size. One common convention: full when (rear + 1) mod size == front.",
    },
    {
      simple: "A linked list is a chain of nodes; each node holds data and a pointer to the next node — like a treasure hunt where each clue tells you where the next one is. Insertion and deletion are easy (just change pointers), but you can't jump directly to the 50th item.\n• Singly: next pointer only.\n• Doubly: next and previous pointers (go both ways).\n• Circular: the last node points back to the first.",
      solved: {
        problem: "Reverse the singly linked list 1 → 2 → 3 → NULL using three pointers prev, curr, next.",
        steps: [
          "Start: prev = NULL, curr = 1.",
          "Save next = 2; point 1 → NULL; move prev = 1, curr = 2.",
          "Save next = 3; point 2 → 1; prev = 2, curr = 3.",
          "Save next = NULL; point 3 → 2; prev = 3, curr = NULL → stop.",
          "New head = prev = 3.",
        ],
        answer: "3 → 2 → 1 → NULL.",
      },
      remember: "Loop: next = curr→next; curr→next = prev; prev = curr; curr = next. Head = prev at the end.",
    },
    {
      simple: "Every data structure is fast at some jobs and slow at others — like a dictionary (fast to look up a word, slow to add a new page in the middle) versus a pile of notes (easy to add on top, slow to find one).\n\nAn array is fast to reach any position but slow to insert in the middle (everything shifts). A linked list is slow to reach a position (walk from the start) but quick to insert once you are there. Stacks and queues only touch the ends, so their operations are always quick. Exams ask these costs directly — learn the table below.",
      solved: {
        problem: "Give the time for: array access by index, array search (unsorted), insert at head of a linked list, search in a linked list, stack push/pop, queue enqueue/dequeue.",
        steps: [
          "Array access by index: O(1) — direct address calculation.",
          "Search in an unsorted array or a linked list: O(n).",
          "Insert at the head of a linked list: O(1).",
          "Insert at the end of a singly linked list without a tail pointer: O(n).",
          "Stack push/pop and queue enqueue/dequeue: O(1).",
        ],
        answer: "As above.",
      },
      remember: "Array: fast access, slow insert/delete. Linked list: slow access, fast insert/delete (if you have the position).",
    },
  ],
  "ds-trees": [
    {
      simple: "A tree is like a family tree upside down: one root at the top, children below. A binary tree allows at most 2 children per node.\n\nKey facts:\n• Max nodes at level i (root = level 0) = 2ⁱ.\n• Max nodes in a tree of height h = 2^(h+1) − 1.\n• In any binary tree: leaves = (nodes with 2 children) + 1.\n• Minimum height with n nodes = ⌈log₂(n + 1)⌉ − 1.",
      solved: {
        problem: "A binary tree has 20 nodes with two children. How many leaves? What is the maximum number of nodes in a binary tree of height 4?",
        steps: [
          "Leaves = (nodes with 2 children) + 1 = 20 + 1 = 21.",
          "Max nodes for height 4 = 2^(4+1) − 1 = 32 − 1 = 31.",
        ],
        answer: "21 leaves; 31 nodes.",
      },
      remember: "n₀ = n₂ + 1. Full binary tree height h: 2^(h+1) − 1 nodes.",
      traps: ["Check whether the question counts height from 0 or from 1 — the formulas shift by one."],
    },
    {
      simple: "Traversal = visiting every node once. The name tells you WHEN the root is visited:\n• Pre-order: Root, Left, Right.\n• In-order: Left, Root, Right (gives sorted order in a BST).\n• Post-order: Left, Right, Root.\n• Level-order: level by level (uses a queue).\n\nA unique tree can be built from in-order + pre-order, or in-order + post-order (in-order is required).",
      solved: {
        problem: "Pre-order: A B D E C F. In-order: D B E A F C. Build the tree and give the post-order.",
        steps: [
          "First in pre-order is the root: A.",
          "In in-order, left of A = D B E (left subtree), right = F C (right subtree).",
          "Left subtree: next in pre-order is B → root B; D left, E right.",
          "Right subtree: next is C → root C; in-order 'F C' puts F on the left of C.",
          "Post-order (L, R, Root): D E B F C A.",
        ],
        answer: "Post-order: D E B F C A.",
      },
      remember: "PRE = root first, POST = root last, IN = root in the middle. Pre/post alone can't fix a unique binary tree.",
    },
    {
      simple: "A Binary Search Tree keeps order: everything in the LEFT subtree is smaller, everything in the RIGHT is bigger. Searching is like the number-guessing game — each step throws away half (when balanced).\n\nDelete: a leaf → just remove. One child → link the child up. Two children → replace with the in-order successor (smallest in the right subtree) or predecessor.",
      solved: {
        problem: "Insert 50, 30, 70, 20, 40, 60, 80 into an empty BST. Then delete 50. What is the new root (using in-order successor)?",
        steps: [
          "50 root; 30 left; 70 right; 20 under 30 left; 40 under 30 right; 60 under 70 left; 80 under 70 right.",
          "50 has two children → in-order successor = smallest in the right subtree = 60.",
          "Copy 60 into the root and delete the old 60 leaf.",
        ],
        answer: "New root = 60.",
      },
      remember: "BST in-order = sorted. Search: O(log n) balanced, O(n) worst (skewed, e.g. sorted input).",
    },
    {
      simple: "An AVL tree is a self-balancing BST: for every node, |height(left) − height(right)| ≤ 1. After an insertion breaks this, it fixes itself with rotations:\n• LL case → one right rotation.\n• RR case → one left rotation.\n• LR case → left rotation on the child, then right rotation.\n• RL case → right rotation on the child, then left rotation.",
      solved: {
        problem: "Insert 10, 20, 30 into an empty AVL tree. What rotation happens and what is the result?",
        steps: [
          "10 → root. 20 → right of 10. 30 → right of 20.",
          "Node 10: left height 0, right height 2 → balance −2 → unbalanced.",
          "The path is Right-Right (RR case) → single LEFT rotation at 10.",
          "20 becomes the root, 10 its left child, 30 its right child.",
        ],
        answer: "RR case → left rotation → root 20 (10, 30 as children).",
      },
      remember: "Balance factor = h(left) − h(right) ∈ {−1, 0, 1}. All AVL operations O(log n). Min nodes of height h: N(h) = N(h−1) + N(h−2) + 1.",
    },
    {
      simple: "A heap is a complete binary tree stored in an array. Max-heap: every parent ≥ its children, so the biggest is always at the top (min-heap: the reverse).\n• Insert: put at the end, then 'bubble up' — O(log n).\n• Delete max: move the last element to the root, then 'bubble down' — O(log n).\n• Build a heap from n items: O(n).\n• Heap sort: build a heap, then repeatedly remove the max — O(n log n), in place, not stable.\nArray positions (index from 1): children of i are 2i and 2i+1; parent is ⌊i/2⌋.",
      solved: {
        problem: "Insert 15, 10, 20, 5, 30 one by one into an empty max-heap. Final array?",
        steps: [
          "15 → [15].",
          "10 → [15, 10] (10 < 15, fine).",
          "20 → at index 3, parent 15 is smaller → swap → [20, 10, 15].",
          "5 → index 4, parent 10 ≥ 5 → [20, 10, 15, 5].",
          "30 → index 5, parent (index 2) 10 → swap → index 2; parent 20 → swap → root. [30, 20, 15, 5, 10].",
        ],
        answer: "[30, 20, 15, 5, 10].",
      },
      remember: "Heap height = ⌊log₂ n⌋. Build-heap O(n), heap sort O(n log n). In a max-heap the smallest is in a leaf.",
    },
    {
      simple: "Hashing stores a key at position h(key) — like putting each student's file in the drawer numbered by their roll number's last digit. A collision is when two keys want the same slot.\n• Chaining: each slot holds a small list.\n• Open addressing — linear probing (try the next slot, h+1, h+2…), quadratic probing (h+1², h+2²…), double hashing (step size from a second hash).\nLoad factor α = n / table size.",
      solved: {
        problem: "Table size 7, h(k) = k mod 7, linear probing. Insert 50, 700, 76, 85, 92. Where does 92 go?",
        steps: [
          "50 mod 7 = 1 → slot 1.",
          "700 mod 7 = 0 → slot 0.",
          "76 mod 7 = 6 → slot 6.",
          "85 mod 7 = 1 → slot 1 taken → try 2 → slot 2.",
          "92 mod 7 = 1 → slots 1, 2 taken → slot 3.",
        ],
        answer: "92 goes to slot 3.",
      },
      remember: "Linear probing → primary clustering. Quadratic → secondary clustering. Double hashing → best spread.",
    },
  ],
  "ds-graphs": [
    {
      simple: "A graph is a set of points (vertices) joined by lines (edges) — like cities joined by roads. Directed graph = one-way roads. Weighted graph = roads with distances.\n\nStore it as:\n• Adjacency matrix: an n × n table, 1 if there is an edge. Checking an edge is O(1), but it takes O(n²) space.\n• Adjacency list: each vertex keeps a list of its neighbours. Space O(V + E) — better for sparse graphs.",
      solved: {
        problem: "An undirected graph has 6 vertices with degrees 2, 3, 3, 2, 3, 3. How many edges?",
        steps: [
          "Handshaking lemma: sum of degrees = 2 × edges.",
          "Sum = 2 + 3 + 3 + 2 + 3 + 3 = 16.",
          "Edges = 16 / 2 = 8.",
        ],
        answer: "8 edges.",
      },
      remember: "Σ degrees = 2E. Max edges (simple, undirected) = n(n−1)/2. Number of odd-degree vertices is always even.",
    },
    {
      simple: "BFS (Breadth-First Search) explores level by level — like ripples in water. It uses a QUEUE and finds the shortest path in an unweighted graph.\n\nDFS (Depth-First Search) goes as deep as possible first, then backtracks — like exploring a maze. It uses a STACK (or recursion) and is used for cycle detection, topological sort and connected components.\n\nBoth take O(V + E) with an adjacency list.",
      solved: {
        problem: "Graph edges: A–B, A–C, B–D, C–D, D–E. Give the BFS order from A (neighbours in alphabetical order).",
        steps: [
          "Start: visit A, queue [A].",
          "Take A → visit B, C → queue [B, C].",
          "Take B → neighbour D not visited → visit D → queue [C, D].",
          "Take C → D already visited. Take D → visit E.",
        ],
        answer: "A, B, C, D, E.",
      },
      remember: "BFS → queue → shortest path (unweighted). DFS → stack → cycles, topological sort.",
    },
    {
      simple: "Shortest path algorithms find the cheapest route:\n• Dijkstra: from one source, greedy — always fix the nearest unfinished vertex. Fast, but FAILS with negative edge weights.\n• Bellman-Ford: one source, relaxes all edges V − 1 times; works with negative weights and detects negative cycles. O(VE).\n• Floyd-Warshall: shortest paths between ALL pairs, dynamic programming, O(V³).",
      solved: {
        problem: "Edges: S→A 4, S→B 1, B→A 2, A→C 1, B→C 5. Dijkstra from S: shortest distance to C?",
        steps: [
          "Start: S = 0; A = 4, B = 1 (direct).",
          "Fix the nearest: B (1). Via B: A = min(4, 1 + 2) = 3; C = 1 + 5 = 6.",
          "Fix A (3). Via A: C = min(6, 3 + 1) = 4.",
          "Fix C (4).",
        ],
        answer: "Distance to C = 4 (S → B → A → C).",
      },
      remember: "Dijkstra O((V+E) log V) with a heap, no negative edges. Bellman-Ford O(VE). Floyd-Warshall O(V³).",
    },
    {
      simple: "A minimum spanning tree (MST) connects all vertices with the least total edge weight and no cycles — like laying the cheapest cable that still reaches every branch office. It has exactly V − 1 edges.\n• Kruskal: sort all edges by weight; take the next smallest edge if it doesn't make a cycle.\n• Prim: start from any vertex; repeatedly add the cheapest edge that reaches a new vertex.",
      solved: {
        problem: "Edges: A–B 1, B–C 3, A–C 4, C–D 2, B–D 5. Find the MST weight using Kruskal.",
        steps: [
          "Sort: A–B 1, C–D 2, B–C 3, A–C 4, B–D 5.",
          "Take A–B (1). Take C–D (2). Take B–C (3) — connects the two groups, no cycle.",
          "We now have 3 edges for 4 vertices (V − 1) → done.",
          "Weight = 1 + 2 + 3 = 6.",
        ],
        answer: "MST weight = 6.",
      },
      remember: "MST edges = V − 1. Kruskal O(E log E) (edge-based, union-find). Prim O(E log V) (vertex-based). Distinct weights ⇒ unique MST.",
    },
    {
      simple: "Topological sort lines up the tasks of a directed acyclic graph (DAG) so every arrow points forward — like getting dressed: socks before shoes. Method (Kahn): repeatedly remove a vertex with no incoming edges.\n\nCounting facts: a complete graph Kₙ has n^(n−2) spanning trees (Cayley's formula); a tree with n vertices has n − 1 edges.",
      solved: {
        problem: "Tasks with edges A→C, B→C, C→D. Give a topological order. How many spanning trees does K₄ have?",
        steps: [
          "No incoming edges: A and B → take A, then B.",
          "Now C has no incoming edges → C, then D.",
          "Order: A, B, C, D (B, A, C, D also valid).",
          "Cayley: n^(n−2) = 4² = 16.",
        ],
        answer: "A B C D (or B A C D); 16 spanning trees.",
      },
      remember: "Topological sort exists only for a DAG (no cycles). Kₙ spanning trees = n^(n−2).",
    },
  ],
  "algo-sort": [
    {
      simple: "Asymptotic notation describes how fast running time grows as the input grows, ignoring constants.\n• Big-O: upper bound (at most this fast-growing — worst case).\n• Big-Ω: lower bound (at least).\n• Big-Θ: tight bound (exactly this, up to constants).\n\nGrowth order (slowest to fastest): 1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n! < nⁿ.",
      solved: {
        problem: "Arrange: n², 2ⁿ, n log n, log n, n!, √n.",
        steps: [
          "Smallest: log n, then √n.",
          "Then n log n, then n².",
          "Exponential 2ⁿ grows faster than any polynomial.",
          "n! grows faster still.",
        ],
        answer: "log n < √n < n log n < n² < 2ⁿ < n!",
      },
      remember: "Drop constants and lower terms: 3n² + 5n + 7 = O(n²). log of any base is the same order.",
    },
    {
      simple: "A recurrence describes a recursive algorithm's time, e.g. merge sort: T(n) = 2T(n/2) + n (two halves + merging).\n\nMaster theorem for T(n) = aT(n/b) + f(n): compare f(n) with n^(log_b a):\n• Case 1: f(n) smaller → T = Θ(n^(log_b a)).\n• Case 2: equal → T = Θ(n^(log_b a) · log n).\n• Case 3: f(n) bigger → T = Θ(f(n)).",
      solved: {
        problem: "Solve T(n) = 4T(n/2) + n.",
        steps: [
          "a = 4, b = 2 → n^(log₂ 4) = n².",
          "f(n) = n, which is smaller than n² → Case 1.",
          "T(n) = Θ(n²).",
        ],
        answer: "Θ(n²).",
      },
      remember: "T(n) = 2T(n/2) + n → n log n (merge sort). T(n) = T(n/2) + 1 → log n (binary search). T(n) = T(n−1) + n → n².",
    },
    {
      simple: "Three simple sorts, all O(n²) in the average case:\n• Bubble sort: repeatedly swap neighbours that are in the wrong order — the biggest 'bubbles' to the end each pass. Best O(n) if already sorted (with a flag).\n• Selection sort: find the smallest, put it first; repeat. Always O(n²) comparisons but only n − 1 swaps.\n• Insertion sort: like sorting playing cards in your hand — take the next card, slide it into place. Best O(n) — excellent for nearly-sorted data.\n\nStable sort = equal items keep their original order. Bubble and insertion are stable; selection is not.",
      solved: {
        problem: "Sort [5, 2, 4, 1] with insertion sort. Show the array after each step.",
        steps: [
          "Take 2: insert before 5 → [2, 5, 4, 1].",
          "Take 4: goes between 2 and 5 → [2, 4, 5, 1].",
          "Take 1: goes to the front → [1, 2, 4, 5].",
        ],
        answer: "[1, 2, 4, 5] after 3 passes.",
      },
      remember: "Fewest swaps: selection. Best for nearly sorted: insertion. Stable: bubble, insertion, merge. Not stable: selection, quick, heap.",
    },
    {
      simple: "Two divide-and-conquer sorts:\n• Merge sort: split in half, sort each half, then merge the two sorted halves. Always O(n log n), stable, but needs O(n) extra space.\n• Quick sort: pick a pivot, put smaller items left and bigger right (partition), then sort each side. Average O(n log n) and very fast in practice; worst O(n²) when the pivot is always the smallest/largest (e.g. already sorted input with the first element as pivot).",
      solved: {
        problem: "Number of comparisons in the worst case of quick sort for n = 6? And merge sort's recurrence?",
        steps: [
          "Worst case: each partition removes only the pivot → comparisons = (n−1) + (n−2) + … + 1 = n(n−1)/2.",
          "For n = 6: 6 × 5 / 2 = 15.",
          "Merge sort: T(n) = 2T(n/2) + n → Θ(n log n) in all cases.",
        ],
        answer: "15 comparisons; Θ(n log n).",
      },
      remember: "Quick: avg n log n, worst n², in-place, not stable. Merge: always n log n, stable, O(n) extra space.",
    },
    {
      simple: "Comparison sorts can never beat O(n log n). Some sorts don't compare items, so they can be faster for special data:\n• Counting sort: count how many of each value (values in a small range 0..k) — O(n + k).\n• Radix sort: sort digit by digit, from the last digit to the first, using a stable sort each time — O(d × (n + k)).\n• Bucket sort: spread items into buckets, sort each — good for uniformly spread data.",
      solved: {
        problem: "Radix sort [170, 45, 75, 90] — show the order after sorting by the units digit.",
        steps: [
          "Units digits: 170 → 0, 45 → 5, 75 → 5, 90 → 0.",
          "Stable sort by that digit: 0s first in original order (170, 90), then 5s (45, 75).",
          "After pass 1: [170, 90, 45, 75]. (Continue with tens and hundreds digits.)",
        ],
        answer: "[170, 90, 45, 75] after the first pass; final [45, 75, 90, 170].",
      },
      remember: "Lower bound for comparison sorting = Ω(n log n). Counting sort O(n + k), stable.",
    },
    {
      simple: "Linear search checks items one by one — works on any list, O(n).\n\nBinary search works only on a SORTED list: look at the middle; if the target is smaller go left, else go right — halving every time, O(log n). Like finding a word in a dictionary.",
      solved: {
        problem: "Maximum comparisons for binary search in a sorted array of 1000 elements?",
        steps: [
          "Each comparison halves the search space.",
          "2⁹ = 512 < 1000 ≤ 1024 = 2¹⁰.",
          "Max comparisons = ⌊log₂ 1000⌋ + 1 = 9 + 1 = 10.",
        ],
        answer: "10 comparisons.",
      },
      remember: "Binary search: sorted input, O(log n), max comparisons ⌊log₂ n⌋ + 1. mid = low + (high − low)/2 avoids overflow.",
    },
  ],
  "algo-design": [
    {
      simple: "Divide and conquer = break the problem into smaller copies, solve them (often recursively), and combine the answers — like dividing a big exam syllabus among friends and then sharing notes.\n\nExamples: merge sort, quick sort, binary search, Strassen's matrix multiplication (7 multiplications instead of 8 → O(n^2.81)), finding max and min together (3n/2 − 2 comparisons).",
      solved: {
        problem: "Binary search as divide and conquer: write its recurrence and solve it.",
        steps: [
          "Divide: compare with the middle (constant work).",
          "Conquer: search only ONE half → T(n/2).",
          "T(n) = T(n/2) + 1 → a = 1, b = 2 → n^(log₂1) = n⁰ = 1, equal to f(n) → Case 2.",
          "T(n) = Θ(log n).",
        ],
        answer: "T(n) = T(n/2) + 1 = Θ(log n).",
      },
      remember: "D&C = Divide, Conquer, Combine. Strassen: 7 multiplications, O(n^log₂7) ≈ O(n^2.81).",
    },
    {
      simple: "A greedy algorithm takes the best-looking choice at each step and never looks back — like a cashier giving change with the biggest coin first. It's fast but only correct for certain problems.\n• Fractional knapsack: take items by best value/weight ratio; you may take a fraction of the last one.\n• Activity selection: always pick the activity that finishes earliest.\n• Huffman coding: repeatedly merge the two least frequent symbols — frequent letters get short codes.\n• Also greedy: Prim, Kruskal, Dijkstra.",
      solved: {
        problem: "Knapsack capacity 50. Items (value, weight): A (60, 10), B (100, 20), C (120, 30). Max value with fractional knapsack?",
        steps: [
          "Ratios: A = 6, B = 5, C = 4 per kg.",
          "Take A fully: weight 10, value 60 (40 kg left).",
          "Take B fully: weight 20, value 100 (20 kg left).",
          "Take 20/30 of C: value 120 × 2/3 = 80.",
          "Total = 60 + 100 + 80 = 240.",
        ],
        answer: "240.",
      },
      remember: "Greedy works for FRACTIONAL knapsack, not 0/1 knapsack (that needs DP).",
    },
    {
      simple: "Dynamic programming (DP) solves a problem by solving small sub-problems once, saving the answers in a table, and reusing them — instead of recalculating again and again. Use it when sub-problems overlap and the best answer is built from best sub-answers (optimal substructure).\n• 0/1 knapsack: take an item whole or not at all — O(nW).\n• LCS (longest common subsequence) — O(mn).\n• Matrix-chain multiplication — the best bracket order — O(n³).\n• Also: Floyd-Warshall, Bellman-Ford.",
      solved: {
        problem: "Find the length of the LCS of 'ABCB' and 'BDCAB'.",
        steps: [
          "Look for the longest sequence appearing in both, in order (not necessarily side by side).",
          "Try 'BCB': in ABCB → B, C, B ✓; in BDCAB → B(1), C(3), B(5) ✓.",
          "Any of length 4? ABCB itself is not in BDCAB in order (no A before the first B followed by C, B). So no.",
        ],
        answer: "LCS length 3 ('BCB').",
      },
      remember: "DP = overlapping sub-problems + optimal substructure. Matrix chain: multiplying (p×q)(q×r) costs p·q·r.",
    },
    {
      simple: "Backtracking tries choices one by one and UNDOES a choice as soon as it can't lead to a solution — like solving a maze by stepping back from dead ends. Examples: N-Queens, Sudoku, subset sum, graph colouring.\n\nBranch and bound is similar but for optimisation: it keeps the best answer so far and skips (prunes) branches whose best possible result is already worse. Example: travelling salesman, 0/1 knapsack.",
      solved: {
        problem: "How many solutions does the 4-Queens problem have? Give one.",
        steps: [
          "Place one queen per row, no two in the same column or diagonal.",
          "Row 1 col 2, Row 2 col 4, Row 3 col 1, Row 4 col 3 → check diagonals: all safe.",
          "Its mirror (3, 1, 4, 2) is the only other one.",
        ],
        answer: "2 solutions: (2, 4, 1, 3) and (3, 1, 4, 2).",
      },
      remember: "Backtracking → DFS of the state-space tree. Branch & bound → BFS/best-first with bounds.",
    },
    {
      simple: "Problems are grouped by how hard they are:\n• P: solvable quickly (polynomial time) — e.g. sorting, shortest path.\n• NP: an answer can be CHECKED quickly — e.g. given a Sudoku solution, checking it is easy.\n• NP-complete: the hardest problems in NP; if any one is solved quickly, all of NP is. Examples: SAT (first one — Cook's theorem), 3-SAT, vertex cover, Hamiltonian cycle, subset sum, 0/1 knapsack (decision), graph colouring, clique.\n• NP-hard: at least as hard as NP-complete, may not even be in NP — e.g. TSP optimisation, the halting problem.\nWhether P = NP is still unknown.",
      solved: {
        problem: "Problem X is NP-complete, and we show X reduces to Y in polynomial time. What can we say about Y?",
        steps: [
          "'X reduces to Y' means solving Y lets us solve X.",
          "So Y is at least as hard as X → Y is NP-hard.",
          "If Y is also in NP, then Y is NP-complete.",
        ],
        answer: "Y is NP-hard (NP-complete if Y ∈ NP).",
      },
      remember: "P ⊆ NP. NP-complete = NP ∩ NP-hard. 2-SAT is in P; 3-SAT is NP-complete.",
      traps: ["Reduce FROM the known hard problem TO the new problem to prove the new one is hard."],
    },
  ],
};
