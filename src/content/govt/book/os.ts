import type { Chapter } from "./types";

export const OS_BOOK: Record<string, Chapter> = {
  "os-process": {
    intro: "The operating system decides which program gets the CPU and when. Process states, threads and scheduling numericals (waiting/turnaround time) are favourites in every CS exam.",
    uses: ["A bank server running thousands of customer requests at once", "Batch jobs (end-of-day interest calculation) scheduled at night", "Mobile phones switching between apps smoothly"],
    sections: [
      {
        explain: "An operating system manages hardware and gives services to programs: process management, memory management, file systems, I/O devices, security.\nA program is a passive file on disk; a process is a program in execution (with its own memory, registers, program counter). Process states: New → Ready → Running → Waiting (for I/O) → Ready … → Terminated.\nThe Process Control Block (PCB) stores everything about a process: process ID, state, program counter, CPU registers, memory limits, open files, scheduling priority.",
        example: "Opening two windows of the same browser = one program, two processes, each with its own PCB.",
      },
      {
        explain: "A thread is the smallest unit of execution inside a process. Threads of a process share code, data, heap and open files, but each has its own stack, registers and program counter — so creating and switching threads is cheaper than processes.\nUser-level threads are managed by a library (fast, but if one blocks on I/O all may block); kernel-level threads are managed by the OS (true parallelism on multi-core CPUs). Models: many-to-one, one-to-one, many-to-many.",
        example: "A web server uses one thread per request: all threads share the same cache and database connection pool.",
      },
      {
        explain: "Schedulers:\n• Long-term (job) scheduler — admits processes into memory; controls the degree of multiprogramming.\n• Short-term (CPU) scheduler — picks the next ready process; runs very often.\n• Medium-term scheduler — swaps processes out of / into memory.\nA context switch saves the state of the running process in its PCB and loads the next one; it is pure overhead (no useful work). The dispatcher performs the switch.",
        example: "If too many programs are admitted, memory fills up and the system thrashes — the long-term scheduler prevents that.",
      },
      {
        explain: "CPU scheduling algorithms:\n• FCFS: in arrival order; non-preemptive; convoy effect (short jobs stuck behind a long one).\n• SJF: shortest burst first; minimum average waiting time; may starve long jobs.\n• SRTF: preemptive SJF — a newly arrived shorter job interrupts.\n• Priority: highest priority first; starvation fixed by ageing (slowly raising priority).\n• Round Robin: each process gets a time quantum in turn; good response time; large quantum → behaves like FCFS, tiny quantum → too many context switches.\n• Multilevel (feedback) queue: separate queues; processes may move between them.",
        example: "Bank servers use priority + round robin: interactive customer requests get higher priority than background report generation.",
      },
      {
        explain: "Solving a scheduling question: draw a Gantt chart, then for each process:\n• Completion time (CT) from the chart.\n• Turnaround time = CT − arrival time.\n• Waiting time = turnaround − burst time.\n• Response time = first time it runs − arrival time.\nAverage = sum / number of processes.",
        example: "P1 (arrival 0, burst 5), P2 (1, 3), P3 (2, 1). FCFS: P1 0–5, P2 5–8, P3 8–9. Waiting: P1 0, P2 4, P3 6 → average 3.33. SJF (non-preemptive): P1 0–5, P3 5–6, P2 6–9 → waiting 0, 5, 3 → average 2.67.",
      },
      {
        explain: "fork() creates a child process that is a copy of the parent; it returns 0 in the child and the child's PID in the parent. If fork() is called n times in sequence, 2^n processes exist in total, i.e. 2^n − 1 new children. exec() replaces a process's program; wait() makes the parent wait for a child.\nZombie: a child that has finished but whose exit status the parent has not yet read. Orphan: a child whose parent ended first (adopted by init/systemd).",
        example: "for (i = 0; i < 3; i++) fork();  → 2^3 = 8 processes in total, 7 new ones.",
      },
    ],
  },
  "os-sync": {
    intro: "When processes share data, the order of their operations can change the result. Synchronisation tools (semaphores, monitors) and deadlock handling (Banker's algorithm) are standard exam topics.",
    uses: ["Two ATMs updating the same balance safely", "Database lock managers", "Printer queues shared by a whole office"],
    sections: [
      {
        explain: "A race condition happens when the result depends on the timing of processes accessing shared data. The code that touches shared data is the critical section.\nA correct solution must give: (1) mutual exclusion — only one process inside at a time; (2) progress — if nobody is inside, a waiting process must be allowed in without unnecessary delay; (3) bounded waiting — there is a limit to how many times others can enter before a waiting process gets its turn.",
        example: "counter++ is really load–add–store; if two processes interleave these steps, one increment is lost.",
      },
      {
        explain: "Peterson's solution (for two processes) uses two shared variables: flag[i] ('I want to enter') and turn ('whose turn it is'). It satisfies all three requirements in software.\nHardware support: atomic instructions such as Test-and-Set and Compare-and-Swap, which read and modify a value in one indivisible step — these are used to build locks. Busy waiting on such a lock is called a spinlock.",
        example: "A spinlock is fine for very short critical sections on multi-core CPUs, wasteful for long ones.",
      },
      {
        explain: "A semaphore S is an integer with two atomic operations: wait/P (S = S − 1; block if the result is negative) and signal/V (S = S + 1; wake a waiting process).\n• Binary semaphore (0/1) — like a mutex lock.\n• Counting semaphore — controls n identical resources.\nClassic problems: Producer–Consumer (bounded buffer: semaphores empty, full, mutex), Readers–Writers (many readers or one writer), Dining Philosophers (deadlock if everyone picks up the left fork first).",
        example: "Counting semaphore S = 7; after 10 P and 4 V operations, S = 7 − 10 + 4 = 1.",
      },
      {
        explain: "A monitor is a high-level construct (a class/module) where only one process can be active at a time — mutual exclusion is automatic. Condition variables inside the monitor (x.wait(), x.signal()) let a process wait for a condition. Java's synchronized methods with wait()/notify() work like monitors.",
        example: "A bank-account object whose deposit() and withdraw() are synchronized: two threads can never run them on the same account at once.",
      },
      {
        explain: "Deadlock: a set of processes each waiting for a resource held by another — nobody can proceed. All four Coffman conditions must hold together: mutual exclusion, hold and wait, no preemption, circular wait.\nResource-allocation graph: with single-instance resources, a cycle means deadlock; with multiple instances, a cycle means deadlock is possible.",
        example: "T1 holds the printer and waits for the scanner; T2 holds the scanner and waits for the printer → circular wait → deadlock.",
      },
      {
        explain: "Handling deadlocks:\n• Prevention — break one condition (e.g. request all resources at once, or number resources and request them in order to stop circular wait).\n• Avoidance — Banker's algorithm: grant a request only if the system remains in a safe state (some order exists in which every process can finish). Need = Max − Allocation.\n• Detection & recovery — detect cycles, then kill or roll back processes.\n• Ignore it (ostrich algorithm) — used by most desktop operating systems.\nFormula: n processes each needing at most k units → deadlock impossible if total units ≥ n(k − 1) + 1.",
        example: "5 processes each need up to 3 printers → 5 × 2 + 1 = 11 printers guarantee no deadlock.",
      },
    ],
  },
  "os-memory": {
    intro: "Memory management decides where programs live in RAM and how virtual memory lets them be bigger than RAM. Paging numericals (page-table size, effective access time, page faults) are very common.",
    uses: ["Running large banking applications on servers with limited RAM", "Isolating processes so one app cannot read another's memory", "Tuning servers to avoid thrashing"],
    sections: [
      {
        explain: "Programs use logical (virtual) addresses; RAM uses physical addresses. The MMU (memory management unit) translates logical → physical at run time. Address binding can happen at compile time, load time or execution time (needed for swapping and paging).",
        example: "Two processes can both use logical address 1000 — the MMU maps each to a different physical frame.",
      },
      {
        explain: "Contiguous allocation gives each process one continuous block.\nPlacement strategies: first fit (first hole big enough — fast), best fit (smallest hole that fits — leaves tiny holes), worst fit (largest hole).\nExternal fragmentation: enough total free memory exists but not in one piece (fixed by compaction or by paging). Internal fragmentation: wasted space inside an allocated block (fixed partitions, the last page of a process).",
        example: "Holes of 100, 500, 200 KB; request 150 KB → first fit uses 500, best fit uses 200, worst fit uses 500.",
      },
      {
        explain: "Paging splits logical memory into fixed-size pages and physical memory into frames of the same size; any page can go into any frame → no external fragmentation. Logical address = page number + offset; the page table maps page → frame.\nThe TLB (translation look-aside buffer) is a small fast cache of page-table entries. Effective memory access time with TLB: EMAT = h(t + m) + (1 − h)(t + 2m), where h = TLB hit ratio, t = TLB time, m = memory time.",
        example: "t = 20 ns, m = 100 ns, h = 0.8 → 0.8 × 120 + 0.2 × 220 = 96 + 44 = 140 ns.",
      },
      {
        explain: "Page-table size = number of pages × entry size; number of pages = virtual address space / page size. With 32-bit addresses and 4 KB (2^12) pages: 2^20 pages; at 4 bytes per entry the table is 4 MB per process — too big, so multi-level page tables (and inverted page tables) are used: only the parts of the table actually needed are kept in memory.\nOffset bits = log₂(page size); page-number bits = address bits − offset bits.",
        example: "Page size 8 KB → 13 offset bits; with a 32-bit address, 19 page-number bits → 2^19 pages.",
      },
      {
        explain: "Segmentation divides a program into variable-size logical units (code, data, stack, functions); address = segment number + offset, checked against the segment's limit. It matches the programmer's view but suffers external fragmentation. Segmented paging divides each segment into pages, combining both benefits (used by x86).",
        example: "A segment-limit violation (offset > limit) causes a segmentation fault — the familiar 'segfault' in C programs.",
      },
      {
        explain: "Virtual memory keeps only the needed pages in RAM (demand paging). Referring to a page not in RAM causes a page fault; the OS loads it from disk, replacing a page if no frame is free.\nReplacement algorithms: FIFO (oldest page out), Optimal (page used furthest in the future — the best possible, but needs future knowledge), LRU (least recently used — a good practical approximation), LFU, Clock/second chance.\nEffective access time = (1 − p) × memory time + p × page-fault service time.",
        example: "Reference string 7,0,1,2,0,3,0,4 with 3 frames, FIFO: faults at 7,0,1,2,3,0,4 → 7 page faults (the second 0 is a hit).",
      },
      {
        explain: "Belady's anomaly: with FIFO, giving a process more frames can sometimes cause MORE page faults. LRU and Optimal are 'stack algorithms' and never show this anomaly.\nThrashing: a process does not have enough frames, so it page-faults constantly and the CPU spends its time swapping instead of working. Remedies: the working-set model (give each process the frames it actively uses), page-fault-frequency control, or reducing the degree of multiprogramming.",
        example: "Reference string 1,2,3,4,1,2,5,1,2,3,4,5 under FIFO: 9 faults with 3 frames but 10 faults with 4 frames.",
      },
    ],
  },
  "os-storage": {
    intro: "File systems organise data on disks, and disk scheduling decides the order of disk requests. Expect allocation-method comparisons, inode facts, seek-time numericals and RAID levels.",
    uses: ["Storing years of transaction logs on servers", "RAID protecting bank data when a disk fails", "Choosing SSD vs HDD for databases"],
    sections: [
      {
        explain: "A file is a named collection of data with attributes (name, type, size, owner, permissions, timestamps). Directories organise files: single-level, two-level, tree (hierarchical — today's normal), acyclic graph (allows shared links).\nAccess methods: sequential (read in order — tapes, logs), direct/random (jump to any block — databases), indexed.",
        example: "Linux permission string rwxr-x--- means owner can read/write/execute, group can read/execute, others nothing.",
      },
      {
        explain: "File allocation on disk:\n• Contiguous — consecutive blocks; fast sequential and random access, but external fragmentation and hard to grow.\n• Linked — each block points to the next; no fragmentation but no random access (FAT keeps the links in a table).\n• Indexed — an index block lists all the file's blocks; supports random access.\nA UNIX inode stores a file's metadata plus 12 direct block pointers and single-, double- and triple-indirect pointers. The file name is NOT in the inode — it is in the directory entry.",
        example: "With 4 KB blocks and 4-byte pointers, one indirect block holds 1,024 pointers → 4 MB of extra file data.",
      },
      {
        explain: "Hard-disk access time = seek time (move the arm to the track) + rotational latency (wait for the sector; average = half a rotation) + transfer time. SSDs have no moving parts, so seek and rotational delays disappear.",
        example: "7,200 RPM → one rotation = 60/7200 s ≈ 8.33 ms → average rotational latency ≈ 4.17 ms.",
      },
      {
        explain: "Disk scheduling orders pending requests to reduce head movement:\n• FCFS — in arrival order.\n• SSTF — nearest request first (may starve far requests).\n• SCAN (elevator) — sweep to one end, then reverse.\n• C-SCAN — sweep in one direction only, jump back to the start (more uniform waiting).\n• LOOK / C-LOOK — like SCAN/C-SCAN but turn around at the last request instead of the disk end.",
        example: "Head at 50, requests 82, 170, 43, 140, 24, 16, 190. SSTF order: 43, 24, 16, 82, 140, 170, 190 → movement 7 + 19 + 8 + 66 + 58 + 30 + 20 = 208 cylinders.",
      },
      {
        explain: "RAID combines disks for speed and/or safety:\n• RAID 0 — striping: fast, no redundancy (one failure loses data).\n• RAID 1 — mirroring: every block on two disks; 50% capacity.\n• RAID 5 — block striping + distributed parity: survives one disk failure; capacity (n − 1) disks.\n• RAID 6 — two parities: survives two failures.\n• RAID 10 — mirrored stripes: fast and safe, popular for databases.",
        example: "Five 2 TB disks in RAID 5 give 8 TB usable and survive one failed disk.",
      },
    ],
  },
};
