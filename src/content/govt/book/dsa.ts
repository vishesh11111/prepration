import type { Chapter } from "./types";

export const DSA_BOOK: Record<string, Chapter> = {
  "ds-linear": {
    intro: "Linear data structures store items one after another. Questions test address calculation, stack/queue behaviour, expression conversion and the cost of each operation.",
    uses: ["Undo/redo and browser back button (stacks)", "Printer and customer-service queues", "Transaction history as a linked list of records"],
    sections: [
      {
        explain: "An array stores elements of the same type in consecutive memory, so any element can be reached in O(1) from its index. For a 2-D array A[rows][cols]:\n• Row-major (C, Java): address of A[i][j] = base + ((i − lr) × number_of_columns + (j − lc)) × element_size.\n• Column-major (Fortran): address = base + ((j − lc) × number_of_rows + (i − lr)) × element_size.\n(lr, lc = lower bounds of the indices, usually 0.)",
        example: "int A[10][20], base 1000, 4 bytes, 0-indexed, row-major: A[2][3] → 1000 + (2 × 20 + 3) × 4 = 1172.",
      },
      {
        explain: "A stack is Last-In-First-Out (LIFO): push adds on top, pop removes from the top, peek reads the top — all O(1). Overflow = push on a full stack; underflow = pop on an empty one.\nUses: function calls/recursion, undo, balanced-bracket checking, DFS, and expressions.\nInfix → postfix: scan left to right; operands go to output; push operators, but first pop operators of higher or equal precedence; '(' is pushed, ')' pops until '('. Postfix evaluation: push operands; on an operator pop two, compute, push the result.",
        example: "A + B * C → A B C * +.  (A + B) * C → A B + C *.  Evaluate 2 3 4 * + → 3 × 4 = 12, 2 + 12 = 14.",
      },
      {
        explain: "A queue is First-In-First-Out (FIFO): enqueue at the rear, dequeue from the front.\n• Circular queue reuses freed space: next index = (i + 1) mod n; full when (rear + 1) mod n == front (one slot kept empty).\n• Deque (double-ended queue): insert/delete at both ends.\n• Priority queue: the highest-priority element leaves first — usually built with a heap.\nUses: BFS, CPU scheduling, buffers, print spooling.",
        example: "Token system at a bank counter = queue; an emergency/senior-citizen counter that serves by priority = priority queue.",
      },
      {
        explain: "A linked list stores nodes (data + pointer) anywhere in memory. Singly linked (next pointer), doubly linked (next and previous), circular (last node points back to the first).\nInsert/delete at the head: O(1). Search or access the k-th element: O(n) — no random access. Extra memory per node for pointers.\nClassic tricks: reverse a list with three pointers; detect a loop with Floyd's slow/fast pointers; find the middle with slow/fast pointers.",
        example: "Reversing 1→2→3: prev = NULL, cur = 1; repeatedly set cur.next = prev and move both forward → 3→2→1.",
      },
      {
        explain: "Cost table to remember:\n• Array: access O(1), search O(n) (O(log n) if sorted, by binary search), insert/delete in the middle O(n).\n• Linked list: access O(n), insert/delete at head O(1).\n• Stack/queue operations: O(1).\nNumber of different output orders (permutations) a stack can produce from n inputs = Catalan number C(2n, n)/(n + 1).",
        example: "n = 3 inputs → C(6,3)/4 = 20/4 = 5 possible stack permutations.",
      },
    ],
  },
  "ds-trees": {
    intro: "Trees store data hierarchically and make searching fast. Expect node-count formulas, traversals, BST/AVL operations and heap facts.",
    uses: ["Database indexes (B/B+ trees)", "File-system folders", "Priority queues for job scheduling (heaps)"],
    sections: [
      {
        explain: "Terms: root, parent, child, leaf (no children), height (longest path from a node down to a leaf), depth (distance from the root), degree (number of children).\nBinary-tree facts (root at height 0):\n• Maximum nodes at level i = 2^i; maximum nodes in a tree of height h = 2^(h+1) − 1.\n• Minimum height of a tree with n nodes = ⌈log₂(n + 1)⌉ − 1.\n• n nodes → n − 1 edges.\n• Leaves = (nodes with two children) + 1.\nA full binary tree: every node has 0 or 2 children; complete: all levels full except possibly the last, filled from the left.",
        example: "Height 3 → at most 15 nodes. A tree with 10 nodes having two children has 11 leaves.",
      },
      {
        explain: "Traversals:\n• Inorder (Left, Node, Right) — gives sorted order for a BST.\n• Preorder (Node, Left, Right) — copies a tree; gives prefix expressions.\n• Postorder (Left, Right, Node) — deletes a tree; gives postfix expressions.\n• Level order — level by level using a queue.\nA binary tree can be rebuilt uniquely from inorder + preorder or inorder + postorder (not from preorder + postorder alone).",
        example: "Tree: root A, left B, right C, B has left D. Inorder: D B A C. Preorder: A B D C. Postorder: D B C A.",
      },
      {
        explain: "A binary search tree (BST): every key in the left subtree is smaller than the node, every key in the right subtree is larger. Search, insert and delete take O(h): O(log n) when balanced, O(n) when skewed (e.g. inserting already sorted keys).\nDeleting a node with two children: replace it with its inorder successor (smallest key in the right subtree) or inorder predecessor.",
        example: "Insert 50, 30, 70, 20, 40: 30 and 20/40 go left of 50; 70 goes right. Inorder → 20, 30, 40, 50, 70.",
      },
      {
        explain: "An AVL tree is a self-balancing BST: for every node the balance factor (height of left − height of right) is −1, 0 or +1. After an insertion that breaks balance, rotations fix it:\n• LL case → single right rotation; RR case → single left rotation.\n• LR case → left rotation then right rotation; RL case → right then left.\nHeight stays O(log n), so all operations stay O(log n). Red-black trees are another balanced BST (used in Java TreeMap).",
        example: "Inserting 10, 20, 30 creates a right-right chain → one left rotation makes 20 the root with children 10 and 30.",
      },
      {
        explain: "A binary heap is a complete binary tree stored in an array. Max-heap: every parent ≥ its children (the maximum is at the root); min-heap: the opposite. In a 0-indexed array the children of i are 2i + 1 and 2i + 2; the parent is ⌊(i − 1)/2⌋.\nInsert and delete-root: O(log n) (bubble up / heapify down). Build a heap from n items: O(n). Heap sort: O(n log n), in place, not stable.\nA B-tree (recap from DBMS) is a balanced multi-way search tree used for disk indexes.",
        example: "Max-heap array [90, 70, 80, 30, 40]: children of 90 (index 0) are 70 and 80; children of 70 (index 1) are 30 and 40.",
      },
      {
        explain: "Hashing stores keys in a table at position h(key), e.g. h(k) = k mod m — average O(1) search. Collisions (two keys, same slot) are handled by:\n• Chaining — each slot holds a list.\n• Open addressing — find another slot: linear probing (h + 1, h + 2 … — causes primary clustering), quadratic probing (h + 1², h + 2² … — secondary clustering), double hashing (a second hash gives the step — best spread).\nLoad factor α = n/m; performance drops as α approaches 1, so tables are resized.",
        example: "m = 10, keys 12, 22, 32 with linear probing: 12 → slot 2, 22 → slot 3, 32 → slot 4.",
      },
    ],
  },
  "ds-graphs": {
    intro: "Graphs model networks of any kind. Exams ask about BFS/DFS, shortest paths, minimum spanning trees and edge-count formulas.",
    uses: ["Shortest routes in maps and network routing (Dijkstra)", "Laying cables/fibre at minimum cost (MST)", "Fraud detection by linking accounts that share devices or phone numbers"],
    sections: [
      {
        explain: "A graph G = (V, E) has vertices and edges; it can be directed or undirected, weighted or unweighted. Degree = edges at a vertex (in-degree/out-degree for directed graphs); the sum of all degrees = 2E.\nRepresentations: adjacency matrix (V × V; edge check O(1); O(V²) memory — good for dense graphs) or adjacency list (O(V + E) memory — good for sparse graphs).",
        example: "A 5-vertex graph with degrees 2, 3, 3, 2, 2 has (2+3+3+2+2)/2 = 6 edges.",
      },
      {
        explain: "Breadth-first search (BFS) visits level by level using a queue; it finds the shortest path (fewest edges) in an unweighted graph. Depth-first search (DFS) goes deep first using a stack or recursion; used for cycle detection, topological sorting and finding connected components. Both take O(V + E) with adjacency lists.",
        example: "From A in A–B, A–C, B–D: BFS order A, B, C, D; DFS order A, B, D, C.",
      },
      {
        explain: "Shortest paths in weighted graphs:\n• Dijkstra — single source, non-negative weights; greedy; O((V + E) log V) with a heap.\n• Bellman-Ford — single source, allows negative weights and detects negative cycles; O(V·E).\n• Floyd-Warshall — all pairs; dynamic programming; O(V³).",
        example: "Routing protocol OSPF runs Dijkstra on the network map to choose routes.",
      },
      {
        explain: "A spanning tree connects all V vertices with exactly V − 1 edges and no cycle. A minimum spanning tree (MST) has the least total weight.\n• Kruskal — sort edges by weight; add the cheapest edge that does not form a cycle (union-find); O(E log E).\n• Prim — grow one tree from a start vertex, always adding the cheapest edge leaving the tree; O(E log V) with a heap.\nBoth are greedy algorithms.",
        example: "Connecting 6 branch offices with leased lines at minimum total cost = MST with 5 links.",
      },
      {
        explain: "Topological sort orders the vertices of a DAG (directed acyclic graph) so every edge goes from earlier to later — possible only if there is no cycle (Kahn's algorithm with in-degrees, or DFS finishing order).\nCounting facts: complete graph Kₙ has n(n−1)/2 edges; it has n^(n−2) labelled spanning trees (Cayley's formula); a directed graph can have at most n(n−1) edges.",
        example: "Course prerequisites (C before Data Structures before Algorithms) → topological order gives a valid study sequence. K5 has 10 edges and 5³ = 125 spanning trees.",
      },
    ],
  },
  "algo-sort": {
    intro: "Complexity analysis and sorting are the base of every algorithms paper. Know the best/average/worst cases, stability and the Master theorem.",
    uses: ["Sorting millions of transactions by date for statements", "Binary search on sorted customer IDs", "Estimating whether a report will finish in seconds or hours"],
    sections: [
      {
        explain: "Asymptotic notation describes growth as input size n increases:\n• O (Big-O) — upper bound (worst-case growth).\n• Ω (Omega) — lower bound.\n• Θ (Theta) — tight bound (both).\nGrowth order: 1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n! < nⁿ.",
        example: "3n² + 5n + 2 = Θ(n²). An O(n log n) sort on 10 lakh items takes ~2 crore steps; an O(n²) sort takes ~10¹² — far too slow.",
      },
      {
        explain: "Recurrences describe recursive algorithms. Master theorem for T(n) = aT(n/b) + f(n), compare f(n) with n^(log_b a):\n• If f(n) is smaller → T(n) = Θ(n^(log_b a)).\n• If equal (up to log factors) → Θ(n^(log_b a) · log n).\n• If larger (and regular) → Θ(f(n)).",
        example: "Merge sort: 2T(n/2) + n → n^(log₂2) = n equals f(n) → Θ(n log n). Binary search: T(n/2) + 1 → Θ(log n).",
      },
      {
        explain: "Simple sorts (all O(n²) in the worst case):\n• Bubble sort — swap adjacent out-of-order items; best case O(n) with an early-exit flag; stable.\n• Selection sort — repeatedly select the minimum; always O(n²) comparisons but only O(n) swaps; not stable.\n• Insertion sort — insert each item into the sorted part; O(n) on nearly sorted data; stable; good for small inputs.\nStable = equal keys keep their original order.",
        example: "Sorting customers by city while keeping the earlier name order inside each city needs a stable sort.",
      },
      {
        explain: "Divide-and-conquer sorts:\n• Merge sort — split, sort halves, merge; always O(n log n); stable; needs O(n) extra space.\n• Quick sort — choose a pivot, partition, recurse; average O(n log n), worst O(n²) (already sorted input with the first/last element as pivot); in place; not stable; fastest in practice with a random or median pivot.",
        example: "Quick sort on [1, 2, 3, 4, 5] choosing the first element as pivot makes partitions of size 0 and n − 1 every time → O(n²).",
      },
      {
        explain: "Heap sort — build a max-heap, then repeatedly move the root to the end: O(n log n) always, in place, not stable.\nComparison-based sorting can never beat Ω(n log n). Non-comparison sorts can be linear for suitable data: counting sort O(n + k) for small integer ranges, radix sort O(d·(n + k)) digit by digit, bucket sort for uniformly distributed values.",
        example: "Sorting 1 crore exam marks (0–100) with counting sort: one pass to count, one to output — linear time.",
      },
      {
        explain: "Linear search checks every element: O(n), works on unsorted data. Binary search halves a sorted array each step: O(log n); maximum comparisons = ⌊log₂ n⌋ + 1.",
        example: "Binary search for 37 in [5, 12, 19, 37, 44, 58, 71]: middle 37 → found in 1 comparison. 1,024 elements need at most 11 comparisons.",
      },
    ],
  },
  "algo-design": {
    intro: "Algorithm-design techniques are about choosing the right strategy: divide and conquer, greedy, dynamic programming or backtracking. NP-completeness facts round off the topic.",
    uses: ["Huffman coding in file compression (ZIP)", "Loan/portfolio optimisation as knapsack-style problems", "Diff tools and DNA matching using LCS"],
    sections: [
      {
        explain: "Divide and conquer: break the problem into independent subproblems, solve them recursively, combine the answers. Examples: merge sort, quick sort, binary search, Strassen's matrix multiplication (O(n^2.81)), closest pair of points.",
        example: "Merge sort splits 8 items → 4 + 4 → 2+2+2+2 → 1s, then merges back up.",
      },
      {
        explain: "Greedy: at each step take the choice that looks best now, never reconsider. It is correct only when the problem has the greedy-choice property.\nCorrect greedy algorithms: fractional knapsack (take by highest value/weight ratio), activity selection (pick the activity that finishes earliest), Huffman coding (merge the two least frequent symbols), Prim, Kruskal, Dijkstra.\nGreedy fails on 0/1 knapsack.",
        example: "Fractional knapsack, capacity 50: items (60, 10), (100, 20), (120, 30) → ratios 6, 5, 4 → take item 1, item 2, then 20/30 of item 3 → value 60 + 100 + 80 = 240.",
      },
      {
        explain: "Dynamic programming (DP) solves problems with optimal substructure and overlapping subproblems by storing answers to subproblems (memoisation top-down or a table bottom-up).\nClassics: 0/1 knapsack O(n·W), longest common subsequence O(m·n), matrix-chain multiplication O(n³), edit distance, Floyd-Warshall, Bellman-Ford, Fibonacci in O(n).",
        example: "LCS of 'ABCBDAB' and 'BDCABA' has length 4 (e.g. 'BCBA'), filled from a 7 × 6 table.",
      },
      {
        explain: "Backtracking builds a solution step by step and undoes a step when it can no longer lead to a valid solution (N-Queens, sum of subsets, graph colouring, Sudoku).\nBranch and bound explores a state-space tree and prunes branches whose best possible value cannot beat the best solution found so far (travelling salesman, 0/1 knapsack).",
        example: "N-Queens for n = 4: place a queen in each row; if no safe column exists in a row, go back and move the previous queen.",
      },
      {
        explain: "Complexity classes: P = solvable in polynomial time; NP = a proposed solution can be verified in polynomial time; P ⊆ NP. NP-hard = at least as hard as every NP problem; NP-complete = in NP and NP-hard.\nSAT was the first problem proved NP-complete (Cook's theorem, 1971). Other NP-complete problems: 3-SAT, vertex cover, clique, Hamiltonian cycle, travelling salesman (decision version), subset sum, graph colouring. If any NP-complete problem is solved in polynomial time, then P = NP.",
        example: "Checking a given Sudoku solution is easy (polynomial) — finding one for a general n × n board is NP-complete.",
      },
    ],
  },
};
