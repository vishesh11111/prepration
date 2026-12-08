/**
 * Government CS/IT exam preparation: subjects, topics and short revision notes.
 * Topic ids are shared by every exam (IBPS SO IT, GATE CSE, ISRO, UGC NET…); each exam assigns its own weightage
 * in ./exams.ts. Notes are exam-oriented summaries — the facts examiners ask about most often.
 */
import { PACK_TOPICS } from "./packs";

export type SubjectId =
  | "dbms" | "cn" | "os" | "ds" | "algo" | "se" | "coa" | "digital" | "sec" | "web" | "prog" | "dwdm" | "cloud"
  | "toc" | "compiler" | "discrete" | "engmath" | "ai" | "graphics"
  | "quant" | "reasoning" | "english" | "paper1" | "ga";

export type Subject = { id: SubjectId; name: string; hi: string; color: string; aptitude?: boolean };

export const SUBJECTS: Subject[] = [
  { id: "dbms", name: "DBMS", hi: "डेटाबेस", color: "#2563eb" },
  { id: "cn", name: "Computer Networks", hi: "कंप्यूटर नेटवर्क", color: "#0891b2" },
  { id: "os", name: "Operating Systems", hi: "ऑपरेटिंग सिस्टम", color: "#7c3aed" },
  { id: "ds", name: "Data Structures", hi: "डेटा स्ट्रक्चर", color: "#059669" },
  { id: "algo", name: "Algorithms", hi: "एल्गोरिदम", color: "#16a34a" },
  { id: "se", name: "Software Engineering", hi: "सॉफ़्टवेयर इंजीनियरिंग", color: "#d97706" },
  { id: "coa", name: "Computer Organisation & Architecture", hi: "कंप्यूटर आर्किटेक्चर", color: "#dc2626" },
  { id: "digital", name: "Digital Logic", hi: "डिजिटल लॉजिक", color: "#e11d48" },
  { id: "sec", name: "Network Security & Cryptography", hi: "नेटवर्क सुरक्षा", color: "#be123c" },
  { id: "web", name: "Web Technology & Internet", hi: "वेब तकनीक", color: "#0d9488" },
  { id: "prog", name: "Programming (C, OOP)", hi: "प्रोग्रामिंग", color: "#4f46e5" },
  { id: "dwdm", name: "Data Warehousing & Mining", hi: "डेटा वेयरहाउसिंग", color: "#9333ea" },
  { id: "cloud", name: "Cloud, IoT & Emerging Tech", hi: "क्लाउड व नई तकनीक", color: "#0284c7" },
  { id: "toc", name: "Theory of Computation", hi: "संगणना का सिद्धांत", color: "#a16207" },
  { id: "compiler", name: "Compiler Design", hi: "कंपाइलर डिज़ाइन", color: "#b45309" },
  { id: "discrete", name: "Discrete Mathematics", hi: "विविक्त गणित", color: "#65a30d" },
  { id: "engmath", name: "Engineering Mathematics", hi: "इंजीनियरिंग गणित", color: "#4d7c0f" },
  { id: "ai", name: "Artificial Intelligence", hi: "कृत्रिम बुद्धिमत्ता", color: "#c026d3" },
  { id: "graphics", name: "Computer Graphics", hi: "कंप्यूटर ग्राफ़िक्स", color: "#db2777" },
  { id: "quant", name: "Quantitative Aptitude", hi: "संख्यात्मक अभियोग्यता", color: "#ea580c", aptitude: true },
  { id: "reasoning", name: "Reasoning Ability", hi: "तर्कशक्ति", color: "#0f766e", aptitude: true },
  { id: "english", name: "English Language", hi: "अंग्रेज़ी भाषा", color: "#475569", aptitude: true },
  { id: "paper1", name: "UGC NET Paper 1", hi: "यूजीसी नेट पेपर 1", color: "#b45309", aptitude: true },
  { id: "ga", name: "General, Banking & Insurance Awareness", hi: "सामान्य, बैंकिंग व बीमा जागरूकता", color: "#0e7490" },
];
export const SUBJECT = Object.fromEntries(SUBJECTS.map((s) => [s.id, s])) as Record<SubjectId, Subject>;

export type Topic = { id: string; subject: SubjectId; name: string; notes: string[]; formulas?: string[] };

export const TOPICS: Topic[] = [
  // ---------------------------------------------------------------- DBMS
  { id: "dbms-er", subject: "dbms", name: "ER model, keys & relational model", notes: [
    "Entity = real-world object; attribute types: simple/composite, single/multi-valued (double ellipse), derived (dashed ellipse), key (underlined). Weak entity = double rectangle, identified through an identifying relationship (double diamond) + partial key (dashed underline).",
    "Super key: any attribute set that uniquely identifies a tuple. Candidate key: a minimal super key. Primary key: the chosen candidate key (cannot be NULL). Alternate keys: the other candidate keys. Foreign key: refers to the primary key of another (or the same) relation.",
    "Cardinality ratios: 1:1, 1:N, M:N. Participation: total (double line) or partial. An M:N relationship needs its own table when converted to relations; 1:N is merged into the N side.",
    "Integrity constraints: domain, entity integrity (PK not NULL), referential integrity (FK value must exist or be NULL), key constraints.",
    "Number of super keys of R with n attributes and one candidate key of k attributes = 2^(n−k).",
    "Degree = number of attributes (columns); cardinality = number of tuples (rows).",
  ] },
  { id: "dbms-normal", subject: "dbms", name: "Functional dependency & normalisation", notes: [
    "Functional dependency X → Y: equal X values imply equal Y values. Armstrong's axioms: reflexivity, augmentation, transitivity (sound and complete); derived rules: union, decomposition, pseudo-transitivity.",
    "Attribute closure X⁺ finds candidate keys: X is a super key if X⁺ contains all attributes.",
    "1NF: atomic values. 2NF: 1NF + no partial dependency (non-prime attribute depending on part of a candidate key). 3NF: 2NF + no transitive dependency — for every X → A, X is a super key or A is prime. BCNF: for every non-trivial X → A, X is a super key.",
    "4NF removes multivalued dependencies; 5NF (PJNF) removes join dependencies.",
    "Decomposition goals: lossless join (R1 ∩ R2 must be a key of R1 or R2) and dependency preservation. 3NF always achieves both; BCNF is always lossless but may lose dependency preservation.",
    "Every BCNF relation is in 3NF; every relation with only two attributes is in BCNF.",
  ] },
  { id: "dbms-sql", subject: "dbms", name: "SQL & relational algebra", notes: [
    "DDL: CREATE, ALTER, DROP, TRUNCATE, RENAME. DML: SELECT, INSERT, UPDATE, DELETE. DCL: GRANT, REVOKE. TCL: COMMIT, ROLLBACK, SAVEPOINT.",
    "DELETE removes rows (can have WHERE, can be rolled back); TRUNCATE removes all rows quickly (DDL, resets storage); DROP removes the table itself.",
    "Order of evaluation: FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY. WHERE filters rows, HAVING filters groups.",
    "Aggregates COUNT, SUM, AVG, MIN, MAX ignore NULLs, except COUNT(*). Any comparison with NULL gives UNKNOWN — use IS NULL.",
    "Joins: INNER, LEFT/RIGHT/FULL OUTER, CROSS (Cartesian product, m×n rows), NATURAL (on common attribute names), SELF join.",
    "Relational algebra: σ selection (rows), π projection (columns, removes duplicates), ⨯ product, ⋈ join, ∪, −, ∩, ρ rename, ÷ division ('for all' queries). Basic set: σ, π, ∪, −, ⨯, ρ.",
    "Views are virtual tables; a view with GROUP BY, DISTINCT or aggregates is generally not updatable.",
  ] },
  { id: "dbms-txn", subject: "dbms", name: "Transactions, concurrency & recovery", notes: [
    "ACID: Atomicity (all or nothing — recovery manager), Consistency (programmer + constraints), Isolation (concurrency control), Durability (recovery manager / logs).",
    "Conflicting operations: same data item, different transactions, at least one write (R-W, W-R, W-W). Conflict serialisable ⇔ the precedence graph has no cycle.",
    "Problems: lost update (W-W), dirty read (reading uncommitted data), unrepeatable read, phantom read.",
    "Two-phase locking (2PL): growing then shrinking phase; guarantees conflict serialisability but not freedom from deadlock. Strict 2PL holds exclusive locks until commit (avoids cascading rollback).",
    "Timestamp ordering: older transaction wins; Thomas write rule ignores obsolete writes. Deadlock prevention: wait-die (non-preemptive, older waits) and wound-wait (preemptive, older wounds younger).",
    "Recovery: write-ahead logging (log before data), deferred vs immediate update, checkpoints; schedules: recoverable ⊃ cascadeless ⊃ strict.",
    "SQL isolation levels: Read Uncommitted, Read Committed, Repeatable Read, Serializable.",
  ] },
  { id: "dbms-index", subject: "dbms", name: "Indexing, B/B+ trees & file organisation", notes: [
    "Primary index: on the ordering key field of a sorted file (sparse). Clustering index: on an ordering non-key field. Secondary index: on a non-ordering field (dense).",
    "Dense index: an entry for every record; sparse index: an entry for some records (one per block).",
    "B-tree of order p: every node except the root has at least ⌈p/2⌉ children; data pointers are in all nodes.",
    "B+ tree: data pointers only in leaves; leaves are linked for range queries; internal nodes hold more keys, so the tree is shallower — the standard DBMS index.",
    "Hashing: static (overflow chains) vs dynamic — extendible hashing (directory doubles) and linear hashing. Hashing is best for equality search, B+ trees for range search.",
    "Blocking factor = ⌊block size / record size⌋; number of blocks = ⌈records / blocking factor⌉; binary search on a sorted file costs ⌈log₂ b⌉ block accesses.",
  ] },
  // ---------------------------------------------------------------- Networks
  { id: "cn-models", subject: "cn", name: "OSI & TCP/IP models, devices, topology", notes: [
    "OSI (top→bottom): Application, Presentation, Session, Transport, Network, Data Link, Physical — mnemonic 'All People Seem To Need Data Processing'.",
    "PDUs: data (application), segment (transport), packet/datagram (network), frame (data link), bits (physical).",
    "Devices: hub & repeater — physical layer; switch & bridge — data link (MAC addresses); router — network layer (IP addresses); gateway — all layers / protocol conversion.",
    "TCP/IP model: Application, Transport, Internet, Network Access (Link). Presentation tasks (encryption, compression, translation) and session tasks (dialogue control, sync points) are in the application layer.",
    "Topologies: bus, star (needs a central hub/switch), ring, mesh (full mesh needs n(n−1)/2 links), tree, hybrid.",
    "Transmission modes: simplex (keyboard), half-duplex (walkie-talkie), full-duplex (telephone). Guided media: twisted pair, coaxial, optical fibre; unguided: radio, microwave, infrared.",
    "Network types by area: PAN < LAN < MAN < WAN.",
  ] },
  { id: "cn-ip", subject: "cn", name: "IP addressing, subnetting & routing", notes: [
    "IPv4 = 32 bits. Classes by first octet: A 1–126 (/8), B 128–191 (/16), C 192–223 (/24), D 224–239 (multicast), E 240–255 (reserved). 127.x.x.x is loopback.",
    "Private ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. APIPA: 169.254.0.0/16.",
    "A /n subnet has 2^(32−n) addresses and 2^(32−n) − 2 usable hosts (network and broadcast addresses excluded).",
    "Subnet mask /26 = 255.255.255.192 (64 addresses, 62 hosts); /27 = .224 (30 hosts); /28 = .240 (14 hosts); /30 = .252 (2 hosts — point-to-point links).",
    "IPv6 = 128 bits written as 8 groups of hex; no broadcast (multicast/anycast instead); header has no checksum.",
    "Routing: distance vector (RIP — hop count, max 15, Bellman-Ford, count-to-infinity problem), link state (OSPF — Dijkstra), path vector (BGP — between autonomous systems).",
    "Helper protocols: ARP (IP → MAC), RARP (MAC → IP), ICMP (errors, ping, traceroute), DHCP (automatic IP, UDP 67/68), NAT (private ↔ public addresses).",
  ] },
  { id: "cn-transport", subject: "cn", name: "TCP, UDP, flow & congestion control", notes: [
    "TCP: connection-oriented, reliable, ordered byte stream, flow + congestion control; 3-way handshake SYN → SYN-ACK → ACK; connection close uses FIN/ACK (4 segments).",
    "UDP: connectionless, unreliable, 8-byte header, low overhead — used by DNS, DHCP, SNMP, TFTP, VoIP and video streaming.",
    "TCP header is 20–60 bytes; sequence numbers count bytes; the receiver advertises a window for flow control.",
    "Sliding window: Stop-and-Wait (window 1), Go-Back-N (sender window ≤ 2^m − 1, resend everything after a loss), Selective Repeat (window ≤ 2^(m−1), resend only lost frames).",
    "Congestion control: slow start (cwnd doubles each RTT until ssthresh), congestion avoidance (+1 MSS per RTT), on timeout ssthresh = cwnd/2 and cwnd = 1 MSS; fast retransmit after 3 duplicate ACKs.",
    "Efficiency of Stop-and-Wait = 1 / (1 + 2a), where a = propagation delay / transmission delay.",
    "Socket = IP address + port. Well-known ports: 0–1023; registered: 1024–49151; dynamic: 49152–65535.",
  ] },
  { id: "cn-datalink", subject: "cn", name: "Data link layer, MAC & Ethernet", notes: [
    "Functions: framing, error control, flow control, MAC addressing (48-bit, written in hex).",
    "Error detection: parity, checksum, CRC (polynomial division — detects all burst errors of length ≤ r). Error correction: Hamming code needs 2^r ≥ m + r + 1 parity bits; minimum distance d corrects ⌊(d−1)/2⌋ errors and detects d−1.",
    "Multiple access: ALOHA (pure max throughput 18.4% = 1/(2e); slotted 36.8% = 1/e), CSMA/CD (Ethernet; minimum frame size so that transmission time ≥ 2 × propagation time), CSMA/CA (Wi-Fi 802.11).",
    "Ethernet (IEEE 802.3): minimum frame 64 bytes, maximum 1518 bytes, MTU 1500 bytes. Token ring is 802.5, Wi-Fi 802.11, Bluetooth 802.15.1.",
    "Switches learn MAC addresses into a table; each switch port is its own collision domain, while a router port separates broadcast domains. VLANs split one switch into several broadcast domains.",
  ] },
  { id: "cn-app", subject: "cn", name: "Application layer protocols & ports", notes: [
    "Ports: FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, TFTP 69, HTTP 80, POP3 110, NTP 123, IMAP 143, SNMP 161, LDAP 389, HTTPS 443, SMTPS 465, RDP 3389.",
    "DNS maps names to IP addresses using a hierarchy (root → TLD → authoritative servers); usually UDP, TCP for zone transfers. Records: A (IPv4), AAAA (IPv6), MX (mail), CNAME (alias), NS, PTR (reverse lookup).",
    "Email: SMTP sends/pushes mail; POP3 downloads (usually deletes from server); IMAP keeps mail on the server and syncs folders. MIME allows attachments and non-ASCII content.",
    "HTTP is stateless (cookies/sessions add state). Methods: GET, POST, PUT, DELETE, HEAD, OPTIONS, PATCH. Status codes: 1xx info, 2xx success (200 OK), 3xx redirect (301, 302), 4xx client error (404 Not Found, 403 Forbidden), 5xx server error (500).",
    "FTP uses two connections: control (21, out-of-band) and data (20). TFTP uses UDP with no authentication.",
  ] },
  // ---------------------------------------------------------------- OS
  { id: "os-process", subject: "os", name: "Processes, threads & CPU scheduling", notes: [
    "Process states: new → ready → running → waiting → terminated. The PCB stores PID, state, program counter, registers, memory and I/O information. A context switch saves and restores PCBs.",
    "Threads share code, data and files but have their own stack, registers and program counter. User-level threads are fast but one blocking call blocks all; kernel-level threads are scheduled by the OS.",
    "Scheduling: FCFS (non-preemptive, convoy effect), SJF (optimal average waiting time, may starve long jobs), SRTF (preemptive SJF), Priority (starvation → fixed by ageing), Round Robin (time quantum; too large → FCFS, too small → overhead), multilevel (feedback) queues.",
    "Turnaround time = completion − arrival; waiting time = turnaround − burst; response time = first run − arrival.",
    "Long-term scheduler controls the degree of multiprogramming; short-term (CPU) scheduler is the most frequent; medium-term handles swapping.",
    "fork() creates a child process: n fork calls in sequence create 2^n − 1 new processes. Zombie: finished but not yet reaped by its parent; orphan: parent ended first.",
  ] },
  { id: "os-sync", subject: "os", name: "Synchronisation & deadlocks", notes: [
    "A critical-section solution must give mutual exclusion, progress and bounded waiting. Peterson's solution works for two processes.",
    "Semaphore: wait (P) decrements, signal (V) increments. A binary semaphore works like a mutex; a counting semaphore controls n resources. Classic problems: producer–consumer, readers–writers, dining philosophers.",
    "Deadlock needs all four Coffman conditions: mutual exclusion, hold-and-wait, no preemption, circular wait.",
    "Handling: prevention (break a condition), avoidance (Banker's algorithm — stay in a safe state), detection & recovery, ignorance (ostrich algorithm — used by most OSs).",
    "With n processes each needing at most k instances of a resource, deadlock is impossible if total resources ≥ n(k − 1) + 1.",
    "Monitors give mutual exclusion automatically, with condition variables for waiting. Busy waiting = spinlock.",
  ] },
  { id: "os-memory", subject: "os", name: "Memory management & virtual memory", notes: [
    "Contiguous allocation: first fit, best fit, worst fit; external fragmentation (solved by compaction or paging); internal fragmentation in fixed partitions and pages.",
    "Paging: logical address = page number + offset; page table maps pages to frames. A TLB caches entries: EMAT = h(t + m) + (1 − h)(t + 2m) for TLB time t, memory time m, hit ratio h.",
    "Page table size = number of pages × entry size; number of pages = virtual address space / page size. Multi-level page tables save space.",
    "Segmentation: variable-size logical units (code, stack…) and has external fragmentation; segmented paging combines both.",
    "Page replacement: FIFO (suffers Belady's anomaly — more frames can cause more faults), Optimal (replace the page used furthest in future; theoretical best), LRU, LFU, Clock / second chance. LRU and Optimal are stack algorithms (no Belady's anomaly).",
    "Thrashing: the system spends more time paging than executing; controlled with the working-set model or page-fault-frequency.",
    "Effective access time with page faults = (1 − p) × memory access + p × page-fault service time.",
  ] },
  { id: "os-storage", subject: "os", name: "File systems & disk scheduling", notes: [
    "File allocation: contiguous (fast, external fragmentation), linked (no random access, like FAT), indexed (index block — used by UNIX inodes).",
    "A UNIX inode holds metadata plus direct, single-, double- and triple-indirect block pointers; the file name is stored in the directory entry, not the inode.",
    "Disk access time = seek time + rotational latency (average = half a rotation) + transfer time.",
    "Disk scheduling: FCFS, SSTF (shortest seek first — may starve), SCAN (elevator — goes to the end), C-SCAN (one direction, jumps back), LOOK / C-LOOK (turn at the last request instead of the disk end).",
    "RAID 0 striping (no redundancy), RAID 1 mirroring, RAID 5 block striping with distributed parity (survives one disk failure), RAID 6 double parity (two failures).",
    "Free-space management: bit vector, linked list, grouping, counting.",
  ] },
  // ---------------------------------------------------------------- Data structures & algorithms
  { id: "ds-linear", subject: "ds", name: "Arrays, stacks, queues & linked lists", notes: [
    "Row-major address of A[i][j] = base + ((i − lr) × columns + (j − lc)) × element size; column-major swaps the roles of rows and columns.",
    "Stack = LIFO: push, pop, peek — used for recursion, undo, expression evaluation and conversion, balanced parentheses, DFS.",
    "Queue = FIFO; circular queue is full when (rear + 1) mod n == front; deque allows both ends; priority queue is usually a heap. Queues are used in BFS and CPU scheduling.",
    "Infix → postfix uses an operator stack; postfix evaluation uses an operand stack. Prefix = Polish notation, postfix = reverse Polish notation.",
    "Linked lists: singly, doubly, circular. Insert at head O(1); search O(n); no random access. Detect a cycle with Floyd's slow/fast pointers.",
    "Number of distinct stack permutations of n elements = Catalan number C(2n, n)/(n + 1).",
  ] },
  { id: "ds-trees", subject: "ds", name: "Trees, BST, heaps & hashing", notes: [
    "A binary tree of height h (root at height 0) has at most 2^(h+1) − 1 nodes; n nodes give n − 1 edges; leaves = nodes with two children + 1.",
    "Traversals: inorder (L-N-R — sorted order for a BST), preorder (N-L-R), postorder (L-R-N), level order (uses a queue). Inorder + preorder (or postorder) uniquely determines a binary tree.",
    "BST search/insert/delete: O(h) — O(log n) when balanced, O(n) when skewed. AVL trees keep |balance factor| ≤ 1 using LL, RR, LR, RL rotations.",
    "Binary heap: complete binary tree in an array — children of i are 2i+1 and 2i+2 (0-indexed). Insert/delete O(log n); build-heap O(n); heap sort O(n log n).",
    "Number of distinct binary trees (unlabelled shapes) with n nodes = Catalan number C(2n, n)/(n + 1).",
    "Hashing: collision resolution by chaining or open addressing (linear probing → primary clustering, quadratic probing → secondary clustering, double hashing). Load factor α = n/m.",
  ] },
  { id: "ds-graphs", subject: "ds", name: "Graphs: traversal, shortest path & MST", notes: [
    "Representation: adjacency matrix (O(V²) space, O(1) edge check) or adjacency list (O(V + E)).",
    "BFS uses a queue (shortest path in unweighted graphs); DFS uses a stack/recursion (topological sort, cycle detection, connected components). Both run in O(V + E).",
    "Dijkstra: single-source shortest paths with non-negative weights, O((V + E) log V) with a heap. Bellman-Ford allows negative weights and detects negative cycles, O(VE). Floyd-Warshall: all pairs, O(V³).",
    "Minimum spanning tree: Kruskal (sort edges + union-find, O(E log E)), Prim (grow from a vertex, O(E log V) with a heap). A spanning tree has V − 1 edges.",
    "Topological sort exists only for DAGs (Kahn's algorithm or DFS finishing order).",
    "A complete graph Kₙ has n(n−1)/2 edges and n^(n−2) labelled spanning trees (Cayley's formula). Sum of degrees = 2E.",
  ] },
  { id: "algo-sort", subject: "algo", name: "Sorting, searching & complexity", notes: [
    "Asymptotic notation: O upper bound, Ω lower bound, Θ tight bound. Order: 1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < n! < nⁿ.",
    "Bubble, selection, insertion: O(n²) worst case; insertion sort is O(n) on sorted input and stable; selection sort makes the fewest swaps (O(n)).",
    "Merge sort: O(n log n) always, stable, needs O(n) extra space. Quick sort: average O(n log n), worst O(n²) (sorted input with first/last pivot), in-place, not stable. Heap sort: O(n log n), in-place, not stable.",
    "Counting/radix/bucket sort can beat O(n log n) — they are not comparison sorts. Comparison sorting has a lower bound of Ω(n log n).",
    "Binary search: O(log n) on sorted data; linear search O(n).",
    "Master theorem for T(n) = aT(n/b) + f(n): compare f(n) with n^(log_b a). Examples: merge sort T = 2T(n/2) + n → n log n; binary search T = T(n/2) + 1 → log n.",
  ] },
  { id: "algo-design", subject: "algo", name: "Greedy, dynamic programming & divide-and-conquer", notes: [
    "Divide & conquer: split, solve recursively, combine — merge sort, quick sort, binary search, Strassen's matrix multiplication (O(n^2.81)).",
    "Greedy: locally optimal choices — Huffman coding, fractional knapsack, activity selection, Prim, Kruskal, Dijkstra. Greedy does NOT solve 0/1 knapsack optimally.",
    "Dynamic programming = optimal substructure + overlapping subproblems — 0/1 knapsack O(nW), LCS O(mn), matrix chain multiplication O(n³), Floyd-Warshall, Bellman-Ford, edit distance.",
    "Backtracking: N-Queens, sum of subsets, graph colouring. Branch and bound: travelling salesman, 0/1 knapsack.",
    "P ⊆ NP. NP-complete problems: SAT (first proved, Cook's theorem), 3-SAT, vertex cover, clique, Hamiltonian cycle, TSP (decision version), subset sum. If any NP-complete problem is in P, then P = NP.",
  ] },
  // ---------------------------------------------------------------- Software engineering
  { id: "se-sdlc", subject: "se", name: "SDLC models & project management", notes: [
    "SDLC phases: feasibility → requirements (SRS) → design → coding → testing → deployment → maintenance.",
    "Waterfall: linear, for clear fixed requirements. V-model: a testing phase for each development phase. Prototype: unclear requirements. Spiral (Boehm): risk-driven, for large risky projects. Incremental/iterative: deliver in parts. Agile (Scrum, XP): short sprints, customer collaboration.",
    "Scrum roles: Product Owner, Scrum Master, Development Team; artefacts: product backlog, sprint backlog, increment; sprints are usually 2–4 weeks.",
    "COCOMO (Boehm) estimates effort from KLOC: organic, semi-detached, embedded modes. Function point analysis estimates size from inputs, outputs, inquiries, files and interfaces.",
    "Cohesion should be high (functional cohesion best, coincidental worst); coupling should be low (data coupling best, content coupling worst).",
    "Maintenance types: corrective (bug fixes), adaptive (new environment), perfective (improvements — the largest share), preventive.",
  ] },
  { id: "se-testing", subject: "se", name: "Testing, quality & UML", notes: [
    "Verification = 'building the product right' (reviews, static); validation = 'building the right product' (testing against user needs).",
    "Black-box: equivalence partitioning, boundary value analysis, decision tables, cause-effect graphs. White-box: statement, branch, path coverage, cyclomatic complexity.",
    "Cyclomatic complexity V(G) = E − N + 2P = number of decision points + 1 = number of independent paths.",
    "Levels: unit → integration (top-down with stubs, bottom-up with drivers, big-bang) → system → acceptance (alpha at developer site, beta at customer site). Regression testing re-checks old features after changes.",
    "Quality models/standards: ISO 9001, CMM/CMMI levels 1–5 (Initial, Managed/Repeatable, Defined, Quantitatively Managed, Optimising), Six Sigma (3.4 defects per million).",
    "UML diagrams — structural: class, object, component, deployment, package; behavioural: use case, sequence, activity, state, collaboration/communication.",
  ] },
  // ---------------------------------------------------------------- COA & digital
  { id: "digital-logic", subject: "digital", name: "Number systems, gates & Boolean algebra", notes: [
    "Conversions: binary ↔ octal (groups of 3 bits) ↔ hexadecimal (groups of 4 bits). 2's complement = 1's complement + 1; n-bit 2's complement range is −2^(n−1) to 2^(n−1) − 1.",
    "Universal gates: NAND and NOR (each can build any circuit). XOR outputs 1 when the inputs differ; XNOR is the equality gate.",
    "De Morgan: (A·B)' = A' + B', (A + B)' = A'·B'. Absorption: A + AB = A; A(A + B) = A. Consensus: AB + A'C + BC = AB + A'C.",
    "K-maps group 1, 2, 4, 8… adjacent cells (wrapping around) to minimise SOP/POS expressions; don't-cares may be used if helpful.",
    "Combinational: half adder (sum = A⊕B, carry = AB), full adder, multiplexer (2^n inputs, n select lines), decoder (n → 2^n), encoder. Sequential: SR, JK (race-around fixed by master-slave), D, T flip-flops; counters and shift registers.",
    "A mod-N ripple counter needs ⌈log₂ N⌉ flip-flops.",
  ] },
  { id: "coa-arch", subject: "coa", name: "CPU, pipelining, cache & memory hierarchy", notes: [
    "Memory hierarchy (fast → slow, small → big): registers → cache (L1/L2/L3) → main memory (RAM) → secondary storage (SSD/HDD).",
    "Cache mapping: direct (block j → line j mod lines), fully associative, set-associative. Address split = tag + index (line/set) + block offset. Misses: compulsory, capacity, conflict.",
    "Average memory access time = hit time + miss rate × miss penalty.",
    "Pipelining: ideal speed-up = number of stages k; time for n instructions = (k + n − 1) cycles. Hazards: structural, data (RAW handled by forwarding/stalls), control (branch prediction).",
    "Instruction set: RISC (fixed-length, load/store, many registers, hardwired control) vs CISC (variable length, complex instructions, microprogrammed control).",
    "Addressing modes: immediate, direct, indirect, register, register indirect, indexed, relative (PC-relative), base.",
    "I/O transfer: programmed I/O, interrupt-driven, DMA (the device moves data to memory with minimal CPU involvement; cycle stealing / burst mode).",
  ] },
  // ---------------------------------------------------------------- Security
  { id: "sec-crypto", subject: "sec", name: "Cryptography & authentication", notes: [
    "Security goals (CIA): Confidentiality (encryption), Integrity (hashing/MAC), Availability; plus authentication and non-repudiation (digital signatures).",
    "Symmetric (one shared key): DES (56-bit key, 64-bit block), 3DES, AES (128-bit block; 128/192/256-bit keys), Blowfish, RC4 (stream). Asymmetric (public/private pair): RSA, Diffie-Hellman (key exchange only), ECC, DSA.",
    "n users need n(n−1)/2 keys with symmetric cryptography but only 2n keys with public-key cryptography.",
    "RSA: n = p × q, φ(n) = (p−1)(q−1), choose e with gcd(e, φ) = 1, d = e⁻¹ mod φ(n); encrypt C = M^e mod n, decrypt M = C^d mod n.",
    "Hash functions (one-way, fixed length): MD5 (128-bit, broken), SHA-1 (160-bit, deprecated), SHA-256. A digital signature = hash of the message encrypted with the sender's private key, verified with the sender's public key.",
    "PKI: a Certificate Authority issues X.509 digital certificates. SSL/TLS secures HTTPS; IPsec (AH = authentication, ESP = encryption) secures the network layer; Kerberos uses tickets from a KDC.",
  ] },
  { id: "sec-threats", subject: "sec", name: "Attacks, malware, firewalls & cyber security", notes: [
    "Malware: virus (attaches to files, needs a host), worm (self-replicates over networks), Trojan (pretends to be useful), ransomware (encrypts data for ransom), spyware, adware, rootkit, keylogger, logic bomb.",
    "Attacks: phishing (fake emails/sites), spear phishing (targeted), vishing (voice), smishing (SMS), DoS/DDoS (botnets), man-in-the-middle, SQL injection, cross-site scripting (XSS), CSRF, brute force, IP spoofing, session hijacking, zero-day.",
    "Passive attacks (eavesdropping, traffic analysis) threaten confidentiality; active attacks (modification, masquerade, replay, DoS) threaten integrity and availability.",
    "Firewalls: packet filtering (network layer), stateful inspection, application-level gateway/proxy. IDS detects intrusions; IPS also blocks them. A DMZ hosts public-facing servers.",
    "Defences: multi-factor authentication, patching, least privilege, encryption, backups, input validation / prepared statements (against SQL injection), CAPTCHA (against bots).",
    "India: IT Act 2000 (amended 2008; e.g. Section 66 computer offences, 66C identity theft, 66D cheating by personation), CERT-In is the national incident response agency.",
  ] },
  // ---------------------------------------------------------------- Web & programming
  { id: "web-basics", subject: "web", name: "Internet, HTML, XML & web technologies", notes: [
    "WWW was invented by Tim Berners-Lee (1989, CERN); the Internet grew out of ARPANET (1969). A URL = protocol://domain:port/path?query#fragment.",
    "HTML is a markup language: <a> hyperlink (href), <img> (src, alt), <table>/<tr>/<td>, <form> with GET (data in URL) or POST (data in body). HTML5 added <video>, <audio>, <canvas>, semantic tags (<header>, <nav>, <article>), local storage.",
    "CSS styles pages: inline > internal (<style>) > external (.css) in priority; selectors: element, .class, #id. JavaScript adds behaviour on the client side; the DOM represents the page as a tree.",
    "XML stores and transports data with user-defined tags (must be well-formed); DTD/XSD define validity. JSON is the lighter alternative used by most web APIs.",
    "Client-side: HTML, CSS, JavaScript. Server-side: PHP, ASP.NET, JSP/Java Servlets, Python, Node.js. Web services: SOAP (XML, WSDL) and REST (HTTP verbs, often JSON).",
    "Cookies store small data in the browser; sessions are stored on the server. A web browser renders pages; a search engine crawls, indexes and ranks them.",
  ] },
  { id: "prog-c", subject: "prog", name: "C programming", notes: [
    "Data type sizes are compiler-dependent; typical 32/64-bit: char 1, short 2, int 4, float 4, double 8 bytes; pointer 8 bytes on 64-bit systems.",
    "Storage classes: auto (default local), register, static (keeps its value between calls; file scope when global), extern (defined in another file).",
    "Operator notes: ++i increments before use, i++ after use; integer division truncates (7/2 = 3); % works only on integers; precedence: unary > multiplicative > additive > relational > equality > && > || > ?: > assignment.",
    "Pointers: & gives the address, * dereferences; an array name decays to a pointer to its first element; a[i] ≡ *(a + i). Dynamic memory: malloc (uninitialised), calloc (zero-initialised), realloc, free.",
    "Strings end with '\\0'; strlen excludes it, sizeof of a char array includes it. Parameters are passed by value; pass a pointer to modify the caller's variable.",
    "Structures allocate memory for all members (with padding); a union's size = its largest member (members share memory).",
  ] },
  { id: "prog-oop", subject: "prog", name: "Object-oriented programming (C++/Java)", notes: [
    "Four pillars: encapsulation (bundling data + methods, data hiding), abstraction (showing only essentials — abstract classes, interfaces), inheritance (reuse — single, multiple, multilevel, hierarchical, hybrid), polymorphism.",
    "Compile-time polymorphism: function/operator overloading. Run-time polymorphism: overriding with virtual functions (C++) — every non-static, non-final Java method is virtual by default.",
    "Constructors have the class name and no return type; destructors (~Class) run in reverse order of construction. A copy constructor is called when an object is initialised from another object.",
    "Access specifiers: private (class only), protected (class + subclasses), public (everyone). C++ class members are private by default; struct members are public.",
    "Java: no multiple inheritance of classes (use interfaces), no pointers, automatic garbage collection; JVM runs platform-independent bytecode. 'final' prevents overriding/inheritance; 'static' belongs to the class.",
    "C++ multiple inheritance can cause the diamond problem — solved with virtual base classes. A pure virtual function (= 0) makes a class abstract.",
  ] },
  // ---------------------------------------------------------------- DW/DM & cloud
  { id: "dwdm", subject: "dwdm", name: "Data warehousing & data mining", notes: [
    "A data warehouse (Bill Inmon) is subject-oriented, integrated, time-variant and non-volatile. Data flows in through ETL: Extract, Transform, Load.",
    "OLTP: day-to-day transactions, normalised, many short updates. OLAP: analysis, denormalised, read-heavy, multidimensional. OLAP operations: roll-up, drill-down, slice, dice, pivot.",
    "Schemas: star (one fact table + denormalised dimension tables), snowflake (normalised dimensions), fact constellation / galaxy (several fact tables). A data mart is a subject-specific subset of a warehouse.",
    "KDD process: data cleaning → integration → selection → transformation → data mining → pattern evaluation → knowledge presentation.",
    "Mining tasks: classification (supervised — decision tree ID3/C4.5, Naive Bayes, SVM, k-NN), clustering (unsupervised — k-means, hierarchical, DBSCAN), association rules (Apriori, FP-growth; support and confidence), regression, outlier detection.",
    "Support(A → B) = P(A ∪ B); confidence(A → B) = support(A ∪ B) / support(A). Big data is described by the Vs: volume, velocity, variety (veracity, value). Hadoop = HDFS + MapReduce (+ YARN).",
  ] },
  { id: "cloud", subject: "cloud", name: "Cloud computing, IoT, AI & emerging tech", notes: [
    "NIST cloud characteristics: on-demand self-service, broad network access, resource pooling, rapid elasticity, measured service.",
    "Service models: IaaS (virtual machines — AWS EC2), PaaS (platforms — Google App Engine, Heroku), SaaS (applications — Gmail, Office 365). Deployment: public, private, community, hybrid.",
    "Virtualisation: a hypervisor runs virtual machines — Type 1 bare-metal (VMware ESXi, Hyper-V, Xen) vs Type 2 hosted (VirtualBox, VMware Workstation). Containers (Docker) share the host OS kernel and are lighter than VMs.",
    "IoT: sensors + connectivity + processing; protocols MQTT, CoAP, Zigbee, RFID/NFC, LoRaWAN. Edge/fog computing processes data near the source.",
    "AI ⊃ machine learning ⊃ deep learning. ML types: supervised, unsupervised, reinforcement. Blockchain: distributed, immutable ledger of hash-linked blocks — Bitcoin uses proof-of-work.",
    "Banking IT in India: UPI and IMPS (by NPCI), NEFT and RTGS (by RBI), Aadhaar-based e-KYC, Core Banking Solution (CBS), digital rupee (e₹, CBDC).",
  ] },
  // ---------------------------------------------------------------- Theory (GATE / ISRO / NET)
  { id: "toc", subject: "toc", name: "Automata, grammars & computability", notes: [
    "Chomsky hierarchy: Type 3 regular (finite automata) ⊂ Type 2 context-free (pushdown automata) ⊂ Type 1 context-sensitive (linear bounded automata) ⊂ Type 0 recursively enumerable (Turing machines).",
    "DFA and NFA are equally powerful (subset construction may need up to 2^n DFA states). The minimal DFA is unique. Regular languages are closed under union, concatenation, star, complement, intersection and reversal.",
    "Pumping lemmas prove non-regularity (e.g. aⁿbⁿ is not regular) and non-context-freeness (aⁿbⁿcⁿ is not CFL).",
    "CFLs are closed under union, concatenation and star, but NOT under intersection or complement. DCFLs are closed under complement. Deterministic PDAs are less powerful than non-deterministic PDAs.",
    "Decidable for regular languages: emptiness, finiteness, membership, equivalence. For CFLs, equivalence and ambiguity are undecidable. The halting problem for Turing machines is undecidable.",
    "Recursive languages are closed under complement; if L and L' are both recursively enumerable then L is recursive.",
  ] },
  { id: "compiler", subject: "compiler", name: "Compiler phases & parsing", notes: [
    "Phases: lexical analysis (tokens, regular expressions/DFA) → syntax analysis (parse tree, CFG) → semantic analysis (type checking) → intermediate code (three-address code) → optimisation → code generation. The symbol table is used by all phases.",
    "Top-down parsing: recursive descent, LL(1) (needs no left recursion and no ambiguity — uses FIRST and FOLLOW sets). Bottom-up (shift-reduce): LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1) in power; LALR is used by YACC/Bison.",
    "Left recursion A → Aα | β is removed as A → βA', A' → αA' | ε. Left factoring removes common prefixes for predictive parsers.",
    "Syntax-directed translation: S-attributed definitions use only synthesised attributes (evaluated bottom-up); L-attributed allow inherited attributes from the left.",
    "Optimisations: constant folding, constant propagation, common sub-expression elimination, dead code elimination, loop-invariant code motion, strength reduction, loop unrolling, peephole optimisation.",
    "Translators: compiler (whole program → machine code), interpreter (line by line), assembler (assembly → machine code), linker (joins object files), loader (loads into memory).",
  ] },
  { id: "discrete", subject: "discrete", name: "Logic, sets, relations, graphs & combinatorics", notes: [
    "Propositional logic: p → q ≡ ¬p ∨ q; contrapositive ¬q → ¬p is equivalent; converse and inverse are not. Tautology: always true; contradiction: always false.",
    "Relations on a set of n elements: 2^(n²) relations, 2^(n(n−1)) reflexive, 2^(n(n+1)/2) symmetric. Equivalence relation = reflexive + symmetric + transitive (gives a partition); partial order = reflexive + antisymmetric + transitive.",
    "Functions from A (m elements) to B (n elements): n^m total; one-to-one possible only if m ≤ n, count n!/(n−m)!.",
    "Counting: permutations nPr = n!/(n−r)!, combinations nCr = n!/(r!(n−r)!), pigeonhole principle, inclusion–exclusion |A ∪ B| = |A| + |B| − |A ∩ B|.",
    "Graph theory: Euler circuit ⇔ connected and every vertex has even degree; a planar graph satisfies V − E + F = 2; chromatic number of a planar graph ≤ 4; a tree with n vertices has n − 1 edges.",
    "Group theory: closure, associativity, identity, inverse (+ commutativity for abelian groups). Lagrange: the order of a subgroup divides the order of the group.",
  ] },
  { id: "engmath", subject: "engmath", name: "Linear algebra, probability & calculus", notes: [
    "Sum of eigenvalues = trace; product of eigenvalues = determinant. A matrix is singular ⇔ det = 0 ⇔ 0 is an eigenvalue. Eigenvalues of a triangular matrix are its diagonal entries.",
    "Rank = number of linearly independent rows; Ax = b is consistent ⇔ rank(A) = rank([A|b]); unique solution if that rank equals the number of unknowns.",
    "Probability: P(A ∪ B) = P(A) + P(B) − P(A ∩ B); conditional P(A|B) = P(A ∩ B)/P(B); Bayes' theorem; independent ⇔ P(A ∩ B) = P(A)P(B).",
    "Distributions: binomial mean np, variance np(1−p); Poisson mean = variance = λ; uniform(a, b) mean (a+b)/2, variance (b−a)²/12; exponential mean 1/λ.",
    "Expectation is linear: E[X + Y] = E[X] + E[Y]; Var(aX + b) = a²Var(X).",
    "Calculus: limits (L'Hôpital's rule for 0/0 and ∞/∞), maxima/minima (f'(x) = 0, f''(x) < 0 for a maximum), standard integrals and the mean value theorem.",
  ] },
  { id: "ai-basics", subject: "ai", name: "Artificial intelligence & machine learning", notes: [
    "Search: uninformed — BFS (complete, optimal for equal costs), DFS (low memory, not complete for infinite depth), uniform cost, iterative deepening. Informed — greedy best-first, A* (f = g + h; optimal with an admissible heuristic that never overestimates).",
    "Game playing: minimax with alpha–beta pruning (does not change the result; best case examines about b^(d/2) nodes).",
    "Knowledge representation: propositional and first-order logic, resolution, semantic networks, frames, production rules. Forward chaining is data-driven; backward chaining is goal-driven.",
    "Uncertainty: Bayesian networks, fuzzy logic (membership values in [0, 1]), certainty factors.",
    "Machine learning: supervised (classification, regression), unsupervised (clustering), reinforcement (agent, reward). Overfitting = good on training data, poor on test data — fix with more data, regularisation, cross-validation.",
    "Neural networks: perceptron (can only solve linearly separable problems — not XOR), multilayer networks trained by back-propagation; activation functions sigmoid, tanh, ReLU.",
  ] },
  // ---------------------------------------------------------------- Aptitude (bank exams, GATE GA)
  { id: "quant-arith", subject: "quant", name: "Arithmetic: %, profit, interest, ratio, averages", notes: [
    "Percentage change = (change / original) × 100. Successive changes a% and b% give a + b + ab/100 %.",
    "Profit% = (profit / cost price) × 100. Discount is calculated on the marked price. SP = CP × (100 + profit%) / 100.",
    "Simple interest = P × R × T / 100. Compound amount = P(1 + R/100)^T; difference between CI and SI for 2 years = P(R/100)².",
    "Average = sum / count. Ratio a : b with total T → parts aT/(a+b) and bT/(a+b).",
    "Mixtures/alligation: (dearer − mean) : (mean − cheaper) = quantity of cheaper : quantity of dearer.",
  ] },
  { id: "quant-tsd", subject: "quant", name: "Time & work, speed-distance, pipes", notes: [
    "If A finishes a job in a days and B in b days, together they take ab/(a+b) days.",
    "Speed = distance / time; km/h × 5/18 = m/s. Average speed for equal distances = 2xy/(x+y).",
    "Trains: time to cross a pole = length / speed; to cross a platform = (train + platform length) / speed. Relative speed: add for opposite directions, subtract for the same direction.",
    "Boats: downstream = boat + stream, upstream = boat − stream; boat speed = (down + up)/2.",
    "Pipes: a filling pipe adds 1/a of the tank per hour, an emptying pipe subtracts 1/b.",
  ] },
  { id: "quant-di", subject: "quant", name: "Number series, simplification, quadratics & DI", notes: [
    "Number series patterns: differences (or differences of differences), ×/÷ with +/−, squares and cubes ± k, primes, alternating series.",
    "Simplification uses BODMAS; approximation questions — round to convenient numbers and choose the closest option.",
    "Quadratic equations comparison (bank exams): solve both equations, compare every root of x with every root of y — answer x > y, x < y, x ≥ y, x ≤ y or 'relationship cannot be established'.",
    "Data interpretation (tables, bar, line, pie charts): the largest block of IBPS-pattern quant — practise percentage change, ratio and average calculations quickly.",
  ] },
  { id: "reason-puzzle", subject: "reasoning", name: "Puzzles, seating arrangement & syllogism", notes: [
    "Puzzles and seating arrangements (linear, circular, floor, box, scheduling) carry the most marks in bank reasoning — draw a table, start from the most definite clue.",
    "Circular seating: decide whether people face the centre (then their left is clockwise) or outside.",
    "Syllogism: use Venn diagrams; 'Some A are B' is reversible; 'All A are B' does not mean 'All B are A'; possibility questions — check if a case can be true without contradicting the statements.",
    "Inequalities: combine statements along a common term; A ≥ B > C gives A > C; opposite signs (A > B < C) give no conclusion.",
  ] },
  { id: "reason-verbal", subject: "reasoning", name: "Coding-decoding, blood relations, direction & series", notes: [
    "Letter positions: A=1 … Z=26; reverse position = 27 − position. Learn 'EJOTY' (5, 10, 15, 20, 25) for quick counting.",
    "Coding-decoding: look for shifts (+1, −2…), reversal, or position-based codes.",
    "Blood relations: draw a family tree with symbols (+ male, − female, = couple).",
    "Direction sense: north at the top; turning right from north faces east; use Pythagoras for the shortest distance.",
    "Alphanumeric series: count positions from the left/right carefully; '7th to the right of the 12th from the left' = 19th from the left.",
  ] },
  { id: "eng-grammar", subject: "english", name: "Grammar, error spotting & fillers", notes: [
    "Subject–verb agreement: 'Each/every/either/neither + singular verb'; 'The number of + singular'; 'A number of + plural'.",
    "Tenses: no future tense after 'if/when/unless' in time and condition clauses ('If it rains, we will stay').",
    "Articles: 'an' before vowel sounds (an hour, an MBA), 'a' before consonant sounds (a university, a one-rupee coin).",
    "Prepositions & idioms: 'comply with', 'prefer to', 'senior to', 'abstain from', 'insist on'.",
    "Fillers and cloze tests: read the whole sentence, check tone and grammar of every blank.",
  ] },
  { id: "eng-rc", subject: "english", name: "Reading comprehension & vocabulary", notes: [
    "RC carries the most marks in bank English — read the questions first, then scan for keywords; answer from the passage, not general knowledge.",
    "Synonyms/antonyms: learn roots — 'bene' (good), 'mal' (bad), 'chron' (time), 'ver' (truth).",
    "Para-jumbles: find the opening sentence (introduces the subject, no pronoun referring back), then link pairs by pronouns and connectors (however, therefore).",
    "Daily habit: read one editorial (The Hindu / Indian Express) and note 5 new words with their usage.",
  ] },
];
TOPICS.push(...PACK_TOPICS);
export const TOPIC = Object.fromEntries(TOPICS.map((t) => [t.id, t])) as Record<string, Topic>;
