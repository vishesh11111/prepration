import type { HinglishTopic } from "./types";

/** हिंदी + English (technical terms English में). */
export const HL_DSA: Record<string, HinglishTopic> = {
  "ds-linear": {
    "notes": [
      "Row-major में A[i][j] का address = base + ((i − lr) × columns + (j − lc)) × element size; column-major में rows और columns का role बदल जाता है।",
      "Stack = LIFO: push, pop, peek — recursion, undo, expression evaluation और conversion, balanced parentheses, DFS में use होता है।",
      "Queue = FIFO; circular queue full तब है जब (rear + 1) mod n == front; deque दोनों ends allow करता है; priority queue आम तौर पर heap होती है। Queues BFS और CPU scheduling में use होती हैं।",
      "Infix → postfix के लिए operator stack; postfix evaluation के लिए operand stack. Prefix = Polish notation, postfix = reverse Polish notation.",
      "Linked lists: singly, doubly, circular. Head पर insert O(1); search O(n); random access नहीं। Cycle Floyd के slow/fast pointers से पकड़ो।",
      "n elements के अलग-अलग stack permutations की गिनती = Catalan number C(2n, n)/(n + 1)."
    ],
    "simple": [
      "Array memory में अगल-बगल रखे डिब्बों की line है, हर डिब्बा same size का। क्योंकि ये अगल-बगल हैं, computer सीधा डिब्बा i पर jump कर सकता है: address = start + i × size.\n\n2-D array (table) भी एक लंबी line में ही store होता है। Row-major (C, Java): पहले पूरी row 0, फिर row 1… Column-major (Fortran, मतलब): पहले पूरा column 0, फिर column 1…",
      "Stack plates का ढेर है: सिर्फ़ ऊपर से डालो (push) और निकालो (pop) — Last In, First Out (LIFO). Undo, browser का back button, function calls, recursion और expression conversion में use होता है।\n\nInfix → postfix rule: operands सीधा output में; operators stack पर wait करते हैं; operator push करने से पहले, उससे ज़्यादा या बराबर precedence वाले सारे operators pop करो (^ को छोड़कर, वो right-associative है); '(' push होता है, ')' '(' तक pop करता है।",
      "Queue ticket counter की line है: REAR पर जुड़ो, FRONT से निकलो — First In, First Out (FIFO).\n• Circular queue: end घूमकर start से जुड़ जाता है, इसलिए आगे ख़ाली हुई जगह दोबारा use होती है।\n• Deque: दोनों ends पर insert/delete.\n• Priority queue: सबसे important element पहले निकलता है (आम तौर पर heap से बनती है).",
      "Linked list nodes की chain है; हर node में data और अगले node का pointer होता है — जैसे treasure hunt जहाँ हर clue अगले clue का पता बताता है। Insertion और deletion आसान हैं (बस pointers बदलो), पर सीधा 50th item पर jump नहीं कर सकते।\n• Singly: सिर्फ़ next pointer.\n• Doubly: next और previous pointers (दोनों तरफ़ जा सकते हो).\n• Circular: आख़िरी node पहले को point करता है।",
      "हर data structure कुछ कामों में fast और कुछ में slow होता है — जैसे dictionary (word ढूँढना fast, बीच में नया page जोड़ना slow) और notes का ढेर (ऊपर डालना आसान, एक ढूँढना slow).\n\nArray किसी भी position तक fast पहुँचता है पर बीच में insert slow है (सब कुछ खिसकता है). Linked list position तक slow पहुँचती है (start से चलना पड़ता है) पर वहाँ पहुँचकर insert जल्दी होता है। Stack और queue सिर्फ़ ends छूते हैं, इसलिए उनके operations हमेशा fast हैं। Exam ये costs सीधा पूछते हैं — नीचे की table याद करो।"
    ],
    "remember": [
      "Row-major: base + (i × cols + j) × size. Column-major: base + (j × rows + i) × size. Index 0 से शुरू न हो तो adjust करो।",
      "Stack = LIFO. Postfix evaluation: number → push; operator → दो pop करो (दूसरा pop हुआ LEFT operand है).",
      "Circular queue की अगली position = (i + 1) mod size. एक common convention: full जब (rear + 1) mod size == front.",
      "Loop: next = curr→next; curr→next = prev; prev = curr; curr = next. End में head = prev.",
      "Array: fast access, slow insert/delete. Linked list: slow access, fast insert/delete (अगर position पता हो)."
    ]
  },
  "ds-trees": {
    "notes": [
      "Height h (root height 0) के binary tree में max 2^(h+1) − 1 nodes; n nodes में n − 1 edges; leaves = दो children वाले nodes + 1.",
      "Traversals: inorder (L-N-R — BST में sorted order), preorder (N-L-R), postorder (L-R-N), level order (queue use करता है). Inorder + preorder (या postorder) से binary tree unique बनता है।",
      "BST search/insert/delete: O(h) — balanced हो तो O(log n), skewed हो तो O(n). AVL trees LL, RR, LR, RL rotations से |balance factor| ≤ 1 रखते हैं।",
      "Binary heap: array में complete binary tree — i के children 2i+1 और 2i+2 (0-indexed). Insert/delete O(log n); build-heap O(n); heap sort O(n log n).",
      "n nodes के अलग binary trees (unlabelled shapes) की गिनती = Catalan number C(2n, n)/(n + 1).",
      "Hashing: collision resolution chaining या open addressing से (linear probing → primary clustering, quadratic probing → secondary clustering, double hashing). Load factor α = n/m."
    ],
    "simple": [
      "Tree उल्टा family tree जैसा है: ऊपर एक root, नीचे children. Binary tree में हर node के max 2 children.\n\nज़रूरी facts:\n• Level i (root = level 0) पर max nodes = 2ⁱ.\n• Height h के tree में max nodes = 2^(h+1) − 1.\n• किसी भी binary tree में: leaves = (2 children वाले nodes) + 1.\n• n nodes के साथ minimum height = ⌈log₂(n + 1)⌉ − 1.",
      "Traversal = हर node को एक बार visit करना। नाम बताता है root कब visit होता है:\n• Pre-order: Root, Left, Right.\n• In-order: Left, Root, Right (BST में sorted order देता है).\n• Post-order: Left, Right, Root.\n• Level-order: level by level (queue use करता है).\n\nUnique tree in-order + pre-order, या in-order + post-order से बनता है (in-order ज़रूरी है).",
      "Binary Search Tree order रखता है: LEFT subtree में सब छोटा, RIGHT में सब बड़ा। Search number-guessing game जैसा है — हर step आधा हटा देता है (balanced हो तो).\n\nDelete: leaf → बस हटा दो। एक child → child को ऊपर जोड़ दो। दो children → in-order successor (right subtree का सबसे छोटा) या predecessor से replace करो।",
      "AVL tree ख़ुद को balance करने वाला BST है: हर node के लिए |height(left) − height(right)| ≤ 1. Insertion ये तोड़ दे तो rotations से ख़ुद ठीक होता है:\n• LL case → एक right rotation.\n• RR case → एक left rotation.\n• LR case → child पर left rotation, फिर right rotation.\n• RL case → child पर right rotation, फिर left rotation.",
      "Heap array में रखा complete binary tree है। Max-heap: हर parent ≥ उसके children, इसलिए सबसे बड़ा हमेशा ऊपर (min-heap: उल्टा).\n• Insert: end में डालो, फिर 'ऊपर bubble' करो — O(log n).\n• Delete max: आख़िरी element root पर लाओ, फिर 'नीचे bubble' करो — O(log n).\n• n items से heap बनाना: O(n).\n• Heap sort: heap बनाओ, फिर बार-बार max निकालो — O(n log n), in place, stable नहीं।\nArray positions (1 से index): i के children 2i और 2i+1; parent ⌊i/2⌋.",
      "Hashing key को position h(key) पर रखता है — जैसे हर student की file roll number के आख़िरी digit वाले drawer में। Collision तब जब दो keys एक ही slot चाहें।\n• Chaining: हर slot में एक छोटी list.\n• Open addressing — linear probing (अगला slot try करो, h+1, h+2…), quadratic probing (h+1², h+2²…), double hashing (step size दूसरे hash से).\nLoad factor α = n / table size."
    ],
    "remember": [
      "n₀ = n₂ + 1. Full binary tree height h: 2^(h+1) − 1 nodes.",
      "PRE = root पहले, POST = root आख़िरी, IN = root बीच में। सिर्फ़ pre/post से unique binary tree नहीं बनता।",
      "BST in-order = sorted. Search: balanced O(log n), worst O(n) (skewed, जैसे sorted input).",
      "Balance factor = h(left) − h(right) ∈ {−1, 0, 1}. सारे AVL operations O(log n). Height h के min nodes: N(h) = N(h−1) + N(h−2) + 1.",
      "Heap height = ⌊log₂ n⌋. Build-heap O(n), heap sort O(n log n). Max-heap में सबसे छोटा किसी leaf में होता है।",
      "Linear probing → primary clustering. Quadratic → secondary clustering. Double hashing → सबसे अच्छा spread."
    ]
  },
  "ds-graphs": {
    "notes": [
      "Representation: adjacency matrix (O(V²) space, O(1) edge check) या adjacency list (O(V + E)).",
      "BFS queue use करता है (unweighted graph में shortest path); DFS stack/recursion use करता है (topological sort, cycle detection, connected components). दोनों O(V + E) में चलते हैं।",
      "Dijkstra: non-negative weights के साथ single-source shortest paths, heap के साथ O((V + E) log V). Bellman-Ford negative weights allow करता है और negative cycles पकड़ता है, O(VE). Floyd-Warshall: all pairs, O(V³).",
      "Minimum spanning tree: Kruskal (edges sort + union-find, O(E log E)), Prim (एक vertex से बढ़ाओ, heap के साथ O(E log V)). Spanning tree में V − 1 edges.",
      "Topological sort सिर्फ़ DAG के लिए होता है (Kahn's algorithm या DFS finishing order).",
      "Complete graph Kₙ में n(n−1)/2 edges और n^(n−2) labelled spanning trees (Cayley's formula). Degrees का sum = 2E."
    ],
    "simple": [
      "Graph points (vertices) का set है जो lines (edges) से जुड़े हैं — जैसे सड़कों से जुड़े शहर। Directed graph = one-way सड़कें। Weighted graph = दूरी वाली सड़कें।\n\nStore करने के तरीक़े:\n• Adjacency matrix: n × n table, edge हो तो 1. Edge check O(1), पर O(n²) space.\n• Adjacency list: हर vertex अपने neighbours की list रखता है। Space O(V + E) — sparse graphs के लिए बेहतर।",
      "BFS (Breadth-First Search) level by level देखता है — पानी की लहरों जैसा। QUEUE use करता है और unweighted graph में shortest path देता है।\n\nDFS (Depth-First Search) पहले जितना गहरा जा सके जाता है, फिर वापस आता है — maze explore करने जैसा। STACK (या recursion) use करता है; cycle detection, topological sort और connected components के लिए।\n\nAdjacency list के साथ दोनों O(V + E) लेते हैं।",
      "Shortest path algorithms सबसे सस्ता रास्ता ढूँढते हैं:\n• Dijkstra: एक source से, greedy — हमेशा सबसे पास वाला अधूरा vertex fix करो। Fast, पर negative edge weights पर FAIL.\n• Bellman-Ford: एक source, सारे edges को V − 1 बार relax करता है; negative weights के साथ चलता है और negative cycles पकड़ता है। O(VE).\n• Floyd-Warshall: सारे pairs के बीच shortest paths, dynamic programming, O(V³).",
      "Minimum spanning tree (MST) सारे vertices को सबसे कम total edge weight से, बिना cycle के जोड़ता है — जैसे सबसे सस्ती cable बिछाना जो फिर भी हर branch office तक पहुँचे। इसमें exactly V − 1 edges होते हैं।\n• Kruskal: सारे edges weight से sort करो; अगला सबसे छोटा edge लो अगर cycle न बने।\n• Prim: किसी भी vertex से शुरू करो; बार-बार वो सबसे सस्ता edge जोड़ो जो नए vertex तक पहुँचे।",
      "Topological sort DAG (directed acyclic graph) के tasks को ऐसे line में लगाता है कि हर arrow आगे point करे — जैसे कपड़े पहनना: जूतों से पहले मोज़े। तरीक़ा (Kahn): बार-बार वो vertex हटाओ जिसमें कोई incoming edge न हो।\n\nगिनती के facts: complete graph Kₙ के n^(n−2) spanning trees (Cayley's formula); n vertices के tree में n − 1 edges."
    ],
    "remember": [
      "Σ degrees = 2E. Max edges (simple, undirected) = n(n−1)/2. Odd-degree vertices की गिनती हमेशा even.",
      "BFS → queue → shortest path (unweighted). DFS → stack → cycles, topological sort.",
      "Dijkstra heap के साथ O((V+E) log V), negative edges नहीं। Bellman-Ford O(VE). Floyd-Warshall O(V³).",
      "MST edges = V − 1. Kruskal O(E log E) (edge-based, union-find). Prim O(E log V) (vertex-based). Distinct weights ⇒ unique MST.",
      "Topological sort सिर्फ़ DAG (बिना cycle) के लिए। Kₙ spanning trees = n^(n−2)."
    ]
  },
  "algo-sort": {
    "notes": [
      "Asymptotic notation: O upper bound, Ω lower bound, Θ tight bound. Order: 1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n! < nⁿ.",
      "Bubble, selection, insertion: worst case O(n²); insertion sort sorted input पर O(n) और stable; selection sort सबसे कम swaps करता है (O(n)).",
      "Merge sort: हमेशा O(n log n), stable, O(n) extra space चाहिए। Quick sort: average O(n log n), worst O(n²) (sorted input + first/last pivot), in-place, stable नहीं। Heap sort: O(n log n), in-place, stable नहीं।",
      "Counting/radix/bucket sort O(n log n) से तेज़ हो सकते हैं — ये comparison sorts नहीं हैं। Comparison sorting का lower bound Ω(n log n) है।",
      "Binary search: sorted data पर O(log n); linear search O(n).",
      "T(n) = aT(n/b) + f(n) के लिए Master theorem: f(n) को n^(log_b a) से compare करो। Examples: merge sort T = 2T(n/2) + n → n log n; binary search T = T(n/2) + 1 → log n."
    ],
    "simple": [
      "Asymptotic notation बताता है input बढ़ने पर running time कितनी तेज़ी से बढ़ता है, constants को ignore करके।\n• Big-O: upper bound (ज़्यादा से ज़्यादा इतना — worst case).\n• Big-Ω: lower bound (कम से कम).\n• Big-Θ: tight bound (constants तक exactly इतना).\n\nGrowth order (धीमा से तेज़): 1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n! < nⁿ.",
      "Recurrence recursive algorithm का time बताती है, जैसे merge sort: T(n) = 2T(n/2) + n (दो halves + merging).\n\nT(n) = aT(n/b) + f(n) के लिए Master theorem: f(n) को n^(log_b a) से compare करो:\n• Case 1: f(n) छोटा → T = Θ(n^(log_b a)).\n• Case 2: बराबर → T = Θ(n^(log_b a) · log n).\n• Case 3: f(n) बड़ा → T = Θ(f(n)).",
      "तीन simple sorts, average case में सब O(n²):\n• Bubble sort: ग़लत order वाले पड़ोसियों को बार-बार swap करो — हर pass में सबसे बड़ा end तक 'bubble' करता है। पहले से sorted हो तो best O(n) (flag के साथ).\n• Selection sort: सबसे छोटा ढूँढो, पहले रखो; repeat. Comparisons हमेशा O(n²) पर swaps सिर्फ़ n − 1.\n• Insertion sort: हाथ में ताश के पत्ते sort करने जैसा — अगला पत्ता लो, सही जगह खिसका दो। Best O(n) — लगभग sorted data के लिए best.\n\nStable sort = बराबर items अपना original order रखते हैं। Bubble और insertion stable; selection नहीं।",
      "दो divide-and-conquer sorts:\n• Merge sort: आधा करो, हर half sort करो, फिर दोनों sorted halves merge करो। हमेशा O(n log n), stable, पर O(n) extra space चाहिए।\n• Quick sort: pivot चुनो, छोटे items left और बड़े right रखो (partition), फिर हर side sort करो। Average O(n log n) और practice में बहुत fast; worst O(n²) जब pivot हमेशा सबसे छोटा/बड़ा हो (जैसे sorted input और पहला element pivot).",
      "Comparison sorts कभी O(n log n) से तेज़ नहीं हो सकते। कुछ sorts compare नहीं करते, इसलिए special data पर तेज़ हो सकते हैं:\n• Counting sort: हर value कितनी बार है गिनो (values छोटे range 0..k में) — O(n + k).\n• Radix sort: digit by digit sort करो, आख़िरी digit से पहले तक, हर बार stable sort से — O(d × (n + k)).\n• Bucket sort: items buckets में बाँटो, हर एक sort करो — बराबर फैले data के लिए अच्छा।",
      "Linear search items एक-एक करके check करता है — किसी भी list पर चलता है, O(n).\n\nBinary search सिर्फ़ SORTED list पर चलता है: बीच में देखो; target छोटा हो तो left जाओ, वरना right — हर बार आधा, O(log n). Dictionary में word ढूँढने जैसा।"
    ],
    "remember": [
      "Constants और छोटे terms हटा दो: 3n² + 5n + 7 = O(n²). किसी भी base का log same order का है।",
      "T(n) = 2T(n/2) + n → n log n (merge sort). T(n) = T(n/2) + 1 → log n (binary search). T(n) = T(n−1) + n → n².",
      "सबसे कम swaps: selection. लगभग sorted के लिए best: insertion. Stable: bubble, insertion, merge. Stable नहीं: selection, quick, heap.",
      "Quick: avg n log n, worst n², in-place, stable नहीं। Merge: हमेशा n log n, stable, O(n) extra space.",
      "Comparison sorting का lower bound = Ω(n log n). Counting sort O(n + k), stable.",
      "Binary search: sorted input, O(log n), max comparisons ⌊log₂ n⌋ + 1. mid = low + (high − low)/2 overflow से बचाता है।"
    ]
  },
  "algo-design": {
    "notes": [
      "Divide & conquer: तोड़ो, recursively solve करो, जोड़ो — merge sort, quick sort, binary search, Strassen's matrix multiplication (O(n^2.81)).",
      "Greedy: हर step पर locally best choice — Huffman coding, fractional knapsack, activity selection, Prim, Kruskal, Dijkstra. Greedy 0/1 knapsack को optimally solve नहीं करता।",
      "Dynamic programming = optimal substructure + overlapping subproblems — 0/1 knapsack O(nW), LCS O(mn), matrix chain multiplication O(n³), Floyd-Warshall, Bellman-Ford, edit distance.",
      "Backtracking: N-Queens, sum of subsets, graph colouring. Branch and bound: travelling salesman, 0/1 knapsack.",
      "P ⊆ NP. NP-complete problems: SAT (सबसे पहला prove हुआ, Cook's theorem), 3-SAT, vertex cover, clique, Hamiltonian cycle, TSP (decision version), subset sum. कोई भी NP-complete problem P में हो, तो P = NP."
    ],
    "simple": [
      "Divide and conquer = problem को छोटी copies में तोड़ो, उन्हें solve करो (अक्सर recursively), और answers जोड़ो — जैसे बड़ा exam syllabus दोस्तों में बाँटना और फिर notes share करना।\n\nExamples: merge sort, quick sort, binary search, Strassen's matrix multiplication (8 की जगह 7 multiplications → O(n^2.81)), max और min साथ ढूँढना (3n/2 − 2 comparisons).",
      "Greedy algorithm हर step पर सबसे अच्छी दिखने वाली choice लेता है और पीछे कभी नहीं देखता — जैसे cashier पहले सबसे बड़ा सिक्का देकर change देता है। Fast है पर सिर्फ़ कुछ problems के लिए सही।\n• Fractional knapsack: best value/weight ratio से items लो; आख़िरी item का हिस्सा भी ले सकते हो।\n• Activity selection: हमेशा वो activity चुनो जो सबसे पहले ख़त्म हो।\n• Huffman coding: बार-बार दो सबसे कम frequency वाले symbols जोड़ो — frequent letters को छोटे codes मिलते हैं।\n• ये भी greedy: Prim, Kruskal, Dijkstra.",
      "Dynamic programming (DP) छोटे sub-problems एक बार solve करके, answers table में save करके, उन्हें दोबारा use करता है — बार-बार calculate करने की जगह। Tab use करो जब sub-problems overlap करें और best answer best sub-answers से बने (optimal substructure).\n• 0/1 knapsack: item पूरा लो या बिल्कुल नहीं — O(nW).\n• LCS (longest common subsequence) — O(mn).\n• Matrix-chain multiplication — best bracket order — O(n³).\n• ये भी: Floyd-Warshall, Bellman-Ford.",
      "Backtracking choices एक-एक करके try करता है और जैसे ही पता चले की choice solution तक नहीं ले जाएगी उसे UNDO करता है — जैसे maze में dead end से पीछे हटना। Examples: N-Queens, Sudoku, subset sum, graph colouring.\n\nBranch and bound मिलता-जुलता है पर optimisation के लिए: अब तक का best answer रखता है और वो branches छोड़ देता है (prune) जिनका best possible result पहले से worse है। Example: travelling salesman, 0/1 knapsack.",
      "Problems उनकी मुश्किल के हिसाब से group होती हैं:\n• P: जल्दी solve हो सकती हैं (polynomial time) — जैसे sorting, shortest path.\n• NP: answer जल्दी CHECK हो सकता है — जैसे Sudoku का solution दिया हो तो check करना आसान।\n• NP-complete: NP की सबसे मुश्किल problems; एक भी जल्दी solve हो जाए तो पूरा NP हो जाए। Examples: SAT (पहली — Cook's theorem), 3-SAT, vertex cover, Hamiltonian cycle, subset sum, 0/1 knapsack (decision), graph colouring, clique.\n• NP-hard: कम से कम NP-complete जितनी मुश्किल, NP में भी न हो सकती है — जैसे TSP optimisation, halting problem.\nP = NP है या नहीं, अभी भी पता नहीं।"
    ],
    "remember": [
      "D&C = Divide, Conquer, Combine. Strassen: 7 multiplications, O(n^log₂7) ≈ O(n^2.81).",
      "Greedy FRACTIONAL knapsack के लिए चलता है, 0/1 knapsack के लिए नहीं (उसमें DP चाहिए).",
      "DP = overlapping sub-problems + optimal substructure. Matrix chain: (p×q)(q×r) multiply करने की cost p·q·r.",
      "Backtracking → state-space tree का DFS. Branch & bound → bounds के साथ BFS/best-first.",
      "P ⊆ NP. NP-complete = NP ∩ NP-hard. 2-SAT P में है; 3-SAT NP-complete है।"
    ]
  }
};
