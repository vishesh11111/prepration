import type { EasySection } from "./types";

export const OS_EASY: Record<string, EasySection[]> = {
  "os-process": [
    {
      simple: "The operating system is the manager of the computer: it shares the CPU, memory, files and devices between programs and protects them from each other.\n\nA program is a recipe written on paper (a file on disk). A process is the recipe being cooked right now — it has its own memory, its current step (program counter) and its state.\n\nStates: New → Ready (waiting for the CPU) → Running → Waiting (for I/O, e.g. disk) → back to Ready → Terminated. All the details of a process are kept in its PCB (Process Control Block) — its 'ID card'.",
      solved: {
        problem: "A running process asks to read a file from disk. Then the read finishes. Which state changes happen?",
        steps: [
          "It needs I/O and can't continue → Running → Waiting (Blocked).",
          "When the read finishes it does NOT go straight to Running — the CPU may be busy.",
          "It goes Waiting → Ready, and later the scheduler picks it: Ready → Running.",
        ],
        answer: "Running → Waiting → Ready → Running.",
      },
      remember: "PCB holds: PID, state, program counter, registers, memory info, open files, priority. Waiting → Running directly is NEVER allowed.",
    },
    {
      simple: "A thread is a 'worker' inside a process. One process (e.g. a browser) can have many threads: one downloads, one draws the page, one plays video. Threads share the process's code, data and open files, but each has its own stack, registers and program counter.\n\n• User-level threads: managed by a library; fast, but if one blocks, the whole process blocks.\n• Kernel-level threads: managed by the OS; slower to create, but one blocking doesn't stop the others.\nModels: many-to-one, one-to-one (Linux, Windows), many-to-many.",
      solved: {
        problem: "Which of these do threads of the same process share: (a) code (b) stack (c) global variables (d) registers (e) open files?",
        steps: [
          "Shared: code, global data, heap, open files.",
          "Private to each thread: stack, registers, program counter.",
        ],
        answer: "Shared: a, c, e. Private: b, d.",
      },
      remember: "Threads share code + data + files; each has its own stack + registers + PC. Thread switch is cheaper than process switch.",
    },
    {
      simple: "Three schedulers act like managers at a busy office:\n• Long-term scheduler: decides which new jobs are ADMITTED into memory (controls how many programs run — degree of multiprogramming).\n• Short-term scheduler (CPU scheduler): picks which ready process gets the CPU next — runs very often, must be fast.\n• Medium-term scheduler: temporarily moves processes OUT of memory to disk (swapping) and back.\n\nContext switch: saving the state of the current process into its PCB and loading the next one's — pure overhead, no useful work.",
      solved: {
        problem: "Which scheduler: (a) runs every few milliseconds (b) controls degree of multiprogramming (c) does swapping?",
        steps: ["(a) Short-term (CPU) scheduler.", "(b) Long-term scheduler.", "(c) Medium-term scheduler."],
        answer: "Short, long, medium.",
      },
      remember: "Long = admission, Short = CPU, Medium = swapping. Dispatcher does the actual context switch (dispatch latency).",
    },
    {
      simple: "CPU scheduling decides who uses the CPU next — like a doctor deciding which patient to see.\n• FCFS: first come first served (a queue at a counter). Simple, but one long job makes everyone wait (convoy effect).\n• SJF: shortest job first — lowest average waiting time, but long jobs may starve.\n• SRTF: pre-emptive SJF — a newly arrived shorter job can interrupt.\n• Priority: most important first; fix starvation with ageing.\n• Round Robin: everyone gets a fixed time slice (quantum) in turns — fair, good for time-sharing.",
      solved: {
        problem: "Which algorithm: (a) gives minimum average waiting time (b) suffers from convoy effect (c) is best for time-sharing (d) can cause starvation of long jobs?",
        steps: ["(a) SJF (SRTF in the pre-emptive case).", "(b) FCFS.", "(c) Round Robin.", "(d) SJF / SRTF / Priority."],
        answer: "SJF, FCFS, RR, SJF/Priority.",
      },
      remember: "RR with a very large quantum = FCFS. RR with a very small quantum = too many context switches.",
    },
    {
      simple: "For Gantt-chart questions, use three formulas:\n• Turnaround time (TAT) = completion time − arrival time.\n• Waiting time (WT) = TAT − burst time.\n• Response time = time of first run − arrival time.\nDraw the timeline first, then fill a table. Most mistakes come from skipping the drawing.",
      solved: {
        problem: "Round Robin, quantum 2. P1 (arrival 0, burst 5), P2 (arrival 1, burst 3), P3 (arrival 2, burst 1). Find average waiting time.",
        steps: [
          "0–2: P1 runs (left 3). Queue now: P2 (arrived 1), P3 (arrived 2), then P1 goes to the back.",
          "2–4: P2 runs (left 1). Queue: P3, P1, P2.",
          "4–5: P3 runs and finishes (completion 5). Queue: P1, P2.",
          "5–7: P1 runs (left 1). Queue: P2, P1.",
          "7–8: P2 finishes (completion 8). 8–9: P1 finishes (completion 9).",
          "TAT: P1 = 9 − 0 = 9, P2 = 8 − 1 = 7, P3 = 5 − 2 = 3.",
          "WT = TAT − burst: P1 = 4, P2 = 4, P3 = 2. Average = 10 / 3 ≈ 3.33.",
        ],
        answer: "Average waiting time ≈ 3.33 units.",
      },
      remember: "TAT = CT − AT. WT = TAT − BT. RT = first start − AT.",
      traps: ["In RR, when a new process arrives at the same moment a quantum ends, the usual convention puts the NEW arrival in the queue before the pre-empted one."],
    },
    {
      simple: "fork() makes a copy of the running process: after the call, there are two processes running the same code. It returns 0 in the child and the child's PID in the parent.\n\nEach fork() doubles the number of processes. n fork() calls in a row → 2ⁿ processes in total, of which 2ⁿ − 1 are new children.\n\nZombie: the child has finished but the parent hasn't collected its exit status (no wait()). Orphan: the parent died first — init/systemd adopts the child.",
      solved: {
        problem: "How many times is 'Hello' printed?\nfork(); fork(); fork(); printf(\"Hello\");",
        steps: [
          "After 1st fork: 2 processes.",
          "After 2nd fork: each doubles → 4.",
          "After 3rd fork: 8 processes.",
          "Each of the 8 prints once.",
        ],
        answer: "8 times (7 child processes created).",
      },
      remember: "n forks → 2ⁿ processes, 2ⁿ − 1 children. fork() returns 0 to the child, child PID to the parent, −1 on error.",
    },
  ],
  "os-sync": [
    {
      simple: "When two processes change the same shared data at the same time, the result depends on who goes first — a race condition. Example: two ATMs reading the same balance ₹1000, both subtracting ₹500 and writing back ₹500 — ₹500 is lost.\n\nThe code that touches shared data is the critical section. A correct solution must satisfy:\n1. Mutual exclusion — only one at a time inside.\n2. Progress — if nobody is inside, someone who wants to enter must be allowed soon.\n3. Bounded waiting — nobody waits forever.",
      solved: {
        problem: "count = 5. P1 does count++ and P2 does count-- at the same time, without synchronisation. What final values are possible?",
        steps: [
          "count++ is really: read count, add 1, write back (three steps). count-- likewise.",
          "If they don't overlap: 5 + 1 − 1 = 5.",
          "If both read 5, then P1 writes 6 and P2 writes 4 last → 4.",
          "If P2 writes 4 first and P1 writes 6 last → 6.",
        ],
        answer: "4, 5 or 6 — a race condition.",
      },
      remember: "3 requirements: Mutual exclusion, Progress, Bounded waiting (ME-P-BW).",
    },
    {
      simple: "Peterson's solution is a polite two-person rule using two variables: flag[i] = 'I want to enter' and turn = 'whose turn it is'. Each process says 'I want to go, but you go first' (sets turn to the other). Only one can be inside; it satisfies all 3 requirements for 2 processes.\n\nHardware help: Test-and-Set is a special instruction that reads a lock and sets it to true in ONE unbreakable (atomic) step, so two processes can't both grab the lock.",
      solved: {
        problem: "In Peterson's algorithm both P0 and P1 set flag = true at nearly the same time; P0 sets turn = 1, then P1 sets turn = 0. Who enters first?",
        steps: [
          "The last write wins: turn = 0.",
          "P0 waits while (flag[1] && turn == 1) → turn is 0, so P0 does NOT wait → enters.",
          "P1 waits while (flag[0] && turn == 0) → true → P1 waits.",
        ],
        answer: "P0 enters first (the one who wrote 'turn' FIRST gets in).",
      },
      remember: "Peterson = flag + turn, works for 2 processes, busy waiting. Test-and-Set: atomic, but may not give bounded waiting.",
    },
    {
      simple: "A semaphore is a counter that controls entry, like tokens for a parking lot.\n• wait(S) / P(S): take a token — S = S − 1; if no token is left, wait.\n• signal(S) / V(S): give a token back — S = S + 1, wake a waiting process.\nBinary semaphore (0/1) = a lock (mutex). Counting semaphore = for N identical resources.\n\nClassic problems: Producer–Consumer (bounded buffer: semaphores empty, full, mutex), Readers–Writers, Dining Philosophers.",
      solved: {
        problem: "A counting semaphore S = 10. Then 6 P (wait) and 4 V (signal) operations happen. Final value of S?",
        steps: [
          "Each P subtracts 1: 10 − 6 = 4.",
          "Each V adds 1: 4 + 4 = 8.",
        ],
        answer: "S = 8.",
      },
      remember: "Final S = initial − (number of P) + (number of V). Negative S = number of processes waiting.",
      traps: ["In Producer–Consumer, doing wait(mutex) BEFORE wait(empty) can cause deadlock."],
    },
    {
      simple: "A monitor is a 'safe room' provided by the programming language: it contains shared data and the functions that use it, and the language guarantees only ONE process is inside at a time — so you can't forget a lock like with semaphores.\n\nInside, condition variables let a process wait for something (x.wait()) and wake another (x.signal()). If no one is waiting, signal() does nothing (unlike a semaphore's V which always adds 1).",
      solved: {
        problem: "Difference between semaphore V() and monitor x.signal() when no process is waiting?",
        steps: [
          "Semaphore V(): always increments the value — the signal is 'remembered'.",
          "Monitor x.signal(): if no one waits on x, nothing happens — the signal is lost.",
        ],
        answer: "Semaphore remembers the signal; a monitor's signal is lost if nobody waits.",
      },
      remember: "Monitor = high-level, automatic mutual exclusion (Java 'synchronized' works like a monitor).",
    },
    {
      simple: "Deadlock: two or more processes wait for each other forever — like two cars on a one-lane bridge, each waiting for the other to back up.\n\nIt can happen only if ALL FOUR conditions hold:\n1. Mutual exclusion (resource can't be shared)\n2. Hold and wait (holding one, waiting for another)\n3. No pre-emption (can't snatch a resource away)\n4. Circular wait (P1 waits for P2, P2 waits for P1)\n\nResource-allocation graph: with one instance per resource, a cycle = deadlock. With several instances, a cycle means deadlock is only POSSIBLE.",
      solved: {
        problem: "3 processes each need 2 units of a resource to finish. What is the minimum number of units that guarantees no deadlock?",
        steps: [
          "Worst case: each process holds (need − 1) = 1 unit and waits → 3 units given out, nobody can finish.",
          "Add just 1 more unit: some process gets its 2nd unit, finishes and releases.",
          "Minimum = Σ(need − 1) + 1 = 3 + 1 = 4.",
        ],
        answer: "4 units.",
      },
      remember: "Deadlock needs all 4: ME, Hold & wait, No pre-emption, Circular wait. Min resources = Σ(nᵢ − 1) + 1.",
    },
    {
      simple: "Handling deadlock:\n• Prevention: break one of the 4 conditions (e.g. order all resources and request them only in that order → no circular wait).\n• Avoidance: before giving a resource, check that the system stays in a SAFE state — Banker's algorithm.\n• Detection & recovery: let it happen, find it, then kill processes or take resources back.\n• Ignore it (ostrich approach) — what most desktop OSes actually do.\n\nBanker's: Need = Max − Allocation. Find a process whose Need ≤ Available, let it finish, add its Allocation to Available; repeat. If everyone can finish, the state is safe.",
      solved: {
        problem: "Available = 3. P1: allocation 2, max 6. P2: allocation 3, max 5. P3: allocation 1, max 3. Is the state safe?",
        steps: [
          "Need = Max − Allocation: P1 = 4, P2 = 2, P3 = 2.",
          "Available 3 ≥ P2's need 2 → run P2; it releases 3 → Available = 3 + 3 = 6.",
          "Available 6 ≥ P1's need 4 → run P1; releases 2 → Available = 8.",
          "Available 8 ≥ P3's need 2 → run P3; releases 1 → Available = 9.",
        ],
        answer: "Safe; one safe sequence is P2 → P1 → P3.",
      },
      remember: "Need = Max − Allocation. Unsafe ≠ deadlock (unsafe only means deadlock is possible).",
    },
  ],
  "os-memory": [
    {
      simple: "A program uses 'pretend' addresses (logical / virtual addresses) as if it owned all memory starting from 0. The hardware MMU (Memory Management Unit) quietly converts each one into the real location in RAM (physical address).\n\nThe simplest MMU uses a relocation (base) register: physical = logical + base, and a limit register to stop a program reading outside its area.",
      solved: {
        problem: "Base register = 14000, limit = 3000. Translate logical addresses 346 and 3500.",
        steps: [
          "346 < limit 3000 → valid → physical = 14000 + 346 = 14346.",
          "3500 ≥ limit 3000 → outside the program → trap (addressing error).",
        ],
        answer: "346 → 14346; 3500 → error/trap.",
      },
      remember: "CPU makes logical addresses; MMU maps them to physical. Binding can happen at compile, load or execution time.",
    },
    {
      simple: "Contiguous allocation gives each program one continuous block of memory, like seating a group together in a cinema.\n• First fit: the first hole big enough (fast).\n• Best fit: the smallest hole big enough (leaves tiny useless gaps).\n• Worst fit: the biggest hole.\n\nFragmentation = wasted memory. External: free memory exists but in scattered small pieces (fix: compaction or paging). Internal: a block given is bigger than needed, and the extra inside is wasted.",
      solved: {
        problem: "Holes: 100K, 500K, 200K, 300K, 600K (in order). Place a 212K process using first, best and worst fit.",
        steps: [
          "First fit: first hole ≥ 212K is 500K → use 500K (288K left).",
          "Best fit: smallest hole ≥ 212K is 300K → use 300K (88K left).",
          "Worst fit: largest hole is 600K → use 600K (388K left).",
        ],
        answer: "First: 500K, Best: 300K, Worst: 600K.",
      },
      remember: "Paging → no external fragmentation (only a little internal). Segmentation → external fragmentation.",
    },
    {
      simple: "Paging cuts the program into equal pieces called pages and RAM into equal frames of the same size. Any page can go in any free frame — no need for one continuous block. The page table tells which page is in which frame.\n\nLogical address = page number + offset. Physical = frame number + same offset.\n\nLooking up the page table in RAM costs an extra memory access, so a small fast cache called the TLB stores recent translations.\nEAT = h × (TLB + mem) + (1 − h) × (TLB + 2 × mem).",
      solved: {
        problem: "TLB access 20 ns, memory access 100 ns, TLB hit ratio 80%. Find the effective access time.",
        steps: [
          "Hit: TLB + 1 memory access = 20 + 100 = 120 ns.",
          "Miss: TLB + page table in memory + data = 20 + 100 + 100 = 220 ns.",
          "EAT = 0.8 × 120 + 0.2 × 220 = 96 + 44 = 140 ns.",
        ],
        answer: "140 ns.",
      },
      remember: "Number of pages = virtual size / page size. Offset bits = log₂(page size).",
    },
    {
      simple: "With a big address space the page table itself becomes huge, so we page the page table — a multi-level (hierarchical) page table, like a book's index → chapter index → page.\n\nPage table size = number of pages × size of one entry.",
      solved: {
        problem: "32-bit virtual address, page size 4 KB, page-table entry 4 bytes. Find the number of pages and the page-table size.",
        steps: [
          "Offset bits = log₂(4096) = 12.",
          "Page-number bits = 32 − 12 = 20 → number of pages = 2²⁰ ≈ 1 million.",
          "Page-table size = 2²⁰ × 4 B = 4 MB (per process!).",
          "That's why we split it into levels — e.g. 10 + 10 + 12 bits for a 2-level table.",
        ],
        answer: "2²⁰ pages; page table 4 MB.",
      },
      remember: "Pages = 2^(VA bits − offset bits). PT size = pages × PTE size. Inverted page table: one entry per FRAME.",
    },
    {
      simple: "Segmentation divides a program into logical parts of DIFFERENT sizes — code, data, stack, functions — the way a programmer sees it. Each segment has a base and a limit in the segment table. Address = (segment number, offset); it's valid only if offset < limit.\n\nSegmented paging combines both: segments are themselves divided into pages, removing external fragmentation.",
      solved: {
        problem: "Segment 2 has base 4300, limit 400. Translate (2, 53) and (2, 450).",
        steps: [
          "(2, 53): 53 < 400 → valid → 4300 + 53 = 4353.",
          "(2, 450): 450 ≥ 400 → trap (segmentation fault).",
        ],
        answer: "4353; error.",
      },
      remember: "Paging = fixed size, invisible to the programmer. Segmentation = variable size, visible (logical units).",
    },
    {
      simple: "Virtual memory lets a program bigger than RAM run, by keeping only the needed pages in RAM and the rest on disk. A page is loaded only when used (demand paging). If a needed page isn't in RAM → page fault → load it from disk; if RAM is full, a page must be thrown out — the page replacement algorithm chooses which:\n• FIFO: throw out the oldest.\n• Optimal: throw out the one used farthest in the future (best possible — only used for comparison).\n• LRU: throw out the one not used for the longest time.",
      solved: {
        problem: "Reference string 7, 0, 1, 2, 0, 3, 0, 4 with 3 frames. Count page faults with LRU.",
        steps: [
          "7 → fault [7]. 0 → fault [7,0]. 1 → fault [7,0,1].",
          "2 → fault; least recently used is 7 → [2,0,1].",
          "0 → hit.",
          "3 → fault; LRU among 2,0,1 is 1 (used longest ago) → [2,0,3].",
          "0 → hit.",
          "4 → fault; LRU among 2,0,3 is 2 → [4,0,3].",
          "Faults: 7, 0, 1, 2, 3, 4 = 6.",
        ],
        answer: "6 page faults.",
      },
      remember: "Optimal ≤ LRU ≤ FIFO (usually). First k distinct pages are always faults (k = frames).",
    },
    {
      simple: "Belady's anomaly: with FIFO, giving MORE frames can sometimes cause MORE page faults — surprising! LRU and Optimal never show it (they are 'stack algorithms').\n\nThrashing: when too many programs run and each has too few frames, the system spends nearly all its time swapping pages in and out instead of working. CPU use falls sharply. Fix: run fewer programs, use the working-set model or page-fault-frequency control.",
      solved: {
        problem: "String 1,2,3,4,1,2,5,1,2,3,4,5 with FIFO: faults with 3 frames vs 4 frames?",
        steps: [
          "With 3 frames, simulating FIFO gives 9 faults.",
          "With 4 frames, simulating FIFO gives 10 faults.",
          "More frames → more faults → Belady's anomaly.",
        ],
        answer: "9 faults (3 frames) vs 10 faults (4 frames).",
      },
      remember: "Belady → only FIFO (and similar non-stack algorithms). Thrashing → high paging, low CPU utilisation.",
    },
  ],
  "os-storage": [
    {
      simple: "A file is a named collection of data on disk. The OS keeps its attributes (name, size, owner, permissions, dates).\n\nAccess methods: sequential (read in order, like a cassette tape), direct/random (jump to any block, like a CD), indexed (look up the index, then jump).\n\nDirectory structures: single-level (one folder for everything), two-level (one per user), tree (folders inside folders — what we use), acyclic graph (shared files via links).",
      solved: {
        problem: "Which access method suits: (a) a payroll batch run reading every record (b) looking up one account in a large file?",
        steps: ["(a) Every record in order → sequential.", "(b) Jump straight to one record → direct or indexed."],
        answer: "(a) sequential (b) direct/indexed.",
      },
      remember: "Tree directory → absolute path from root, relative path from current folder.",
    },
    {
      simple: "How file blocks are placed on disk:\n• Contiguous: all blocks side by side — fast, but external fragmentation and hard to grow.\n• Linked: each block points to the next — no fragmentation, but only sequential access (FAT keeps the links in a table).\n• Indexed: one index block lists all the block addresses — supports direct access.\n\nUNIX inode: 12 direct pointers + 1 single indirect + 1 double indirect + 1 triple indirect.",
      solved: {
        problem: "Inode with 12 direct pointers, 1 single, 1 double indirect. Block = 1 KB, pointer = 4 bytes. Maximum file size?",
        steps: [
          "Pointers per block = 1024 / 4 = 256.",
          "Direct: 12 blocks.",
          "Single indirect: 256 blocks.",
          "Double indirect: 256 × 256 = 65,536 blocks.",
          "Total = 12 + 256 + 65,536 = 65,804 blocks × 1 KB ≈ 64.26 MB.",
        ],
        answer: "65,804 KB (about 64 MB).",
      },
      remember: "Pointers per block = block size / pointer size. Indirect level k adds (pointers per block)ᵏ blocks.",
    },
    {
      simple: "A hard disk is a stack of spinning platters; an arm moves the read head across tracks. Time to read = seek time (move the arm to the right track) + rotational latency (wait for the sector to come under the head) + transfer time.\n\nAverage rotational latency = half a rotation.",
      solved: {
        problem: "Disk spins at 6000 RPM, average seek 5 ms, and transfers 1 sector in 0.1 ms. Average time to read one sector?",
        steps: [
          "6000 RPM → 100 rotations per second → one rotation = 10 ms.",
          "Average rotational latency = 10 / 2 = 5 ms.",
          "Total = seek 5 + latency 5 + transfer 0.1 = 10.1 ms.",
        ],
        answer: "10.1 ms.",
      },
      remember: "Rotation time = 60 / RPM seconds. Avg latency = ½ rotation. Capacity = surfaces × tracks × sectors × bytes per sector.",
    },
    {
      simple: "Disk scheduling decides the order of disk requests to reduce arm movement — like a lift deciding which floors to stop at.\n• FCFS: in arrival order.\n• SSTF: nearest request next (may starve far requests).\n• SCAN (elevator): go one way to the END, then reverse.\n• C-SCAN: go one way to the end, jump back to the start, serve only in one direction.\n• LOOK / C-LOOK: like SCAN / C-SCAN but turn at the last request instead of the disk end.",
      solved: {
        problem: "Head at 50, requests 82, 170, 43, 140, 24, 16, 190 (tracks 0–199). Total head movement with SSTF?",
        steps: [
          "From 50 the nearest is 43 (7). Then 24 (19). Then 16 (8).",
          "From 16 the nearest is 82 (66). Then 140 (58), 170 (30), 190 (20).",
          "Total = 7 + 19 + 8 + 66 + 58 + 30 + 20 = 208.",
        ],
        answer: "208 tracks.",
      },
      remember: "SCAN = elevator (goes to the end). LOOK = turns at the last request. C- versions serve in one direction only.",
    },
    {
      simple: "RAID combines several disks for speed or safety:\n• RAID 0: striping — data split across disks; fastest, NO protection.\n• RAID 1: mirroring — exact copy on two disks; safe, uses half the space.\n• RAID 5: striping with distributed parity — survives 1 disk failure; usable = (n − 1) disks.\n• RAID 6: double parity — survives 2 disk failures; usable = (n − 2) disks.",
      solved: {
        problem: "5 disks of 2 TB each. Usable capacity with RAID 0, 1 (pairs), 5 and 6?",
        steps: [
          "RAID 0: all 5 × 2 = 10 TB.",
          "RAID 1: half → 5 TB (with 4 disks as 2 mirrored pairs: 4 TB).",
          "RAID 5: (5 − 1) × 2 = 8 TB.",
          "RAID 6: (5 − 2) × 2 = 6 TB.",
        ],
        answer: "10, ~4–5, 8, 6 TB.",
      },
      remember: "0 = speed, 1 = mirror, 5 = 1-disk parity (min 3 disks), 6 = 2-disk parity (min 4 disks).",
    },
  ],
};
