import type { Chapter } from "./types";

export const SE_COA_BOOK: Record<string, Chapter> = {
  "se-sdlc": {
    intro: "Software engineering is about building software in a planned, measurable way. For IBPS SO it is a scoring area: questions are mostly definitions, model comparisons, cohesion/coupling order and COCOMO facts.",
    uses: ["A bank's IT team running a new mobile-banking release as Scrum sprints", "Estimating cost and team size for a core-banking upgrade", "Keeping modules independent so a change in loans does not break deposits"],
    sections: [
      {
        explain: "The Software Development Life Cycle (SDLC): feasibility study → requirement analysis → design → coding → testing → deployment → maintenance.\nThe output of requirement analysis is the SRS (Software Requirements Specification): functional requirements (what the system does) and non-functional requirements (performance, security, usability). A good SRS is correct, complete, unambiguous, consistent, verifiable and traceable.",
        example: "Functional: 'customer can transfer up to ₹1 lakh per day'. Non-functional: 'a transfer completes within 3 seconds; data is encrypted'.",
      },
      {
        explain: "Process models:\n• Waterfall — linear phases, each finished before the next; good when requirements are fixed and clear; late feedback.\n• V-model — every development phase has a matching testing phase (verification and validation).\n• Prototype — build a quick working model to clarify unclear requirements.\n• Incremental / iterative — deliver in working pieces.\n• Spiral (Barry Boehm) — iterations with risk analysis in every loop; for large, high-risk projects.\n• RAD — rapid development using reusable components, for short deadlines.",
        example: "A government payroll system with fixed rules → waterfall; a new app where the bank is unsure what customers want → prototype; a high-risk national payment switch → spiral.",
      },
      {
        explain: "Agile (Agile Manifesto, 2001) values working software, customer collaboration and responding to change, delivered in short iterations. Scrum is the most used agile framework:\n• Roles: Product Owner (owns and prioritises the product backlog), Scrum Master (removes obstacles, coaches the process), Development Team.\n• Artefacts: product backlog, sprint backlog, increment.\n• Events: sprint (usually 2–4 weeks), sprint planning, daily stand-up (15 min), sprint review, retrospective.\nXP (Extreme Programming) adds pair programming, test-driven development and continuous integration.",
        example: "A UPI-app feature team plans 2-week sprints; every morning a 15-minute stand-up: what I did, what I will do, what blocks me.",
      },
      {
        explain: "Estimation:\n• LOC (lines of code) — simple size measure.\n• Function points — size from the user's view: external inputs, outputs, inquiries, internal logical files, external interface files (independent of language).\n• COCOMO (Boehm) — effort = a × (KLOC)^b person-months; three modes: organic (small team, familiar problem), semi-detached (medium), embedded (tight hardware/real-time constraints). Basic, intermediate and detailed COCOMO add cost drivers.",
        example: "A small in-house reporting tool built by an experienced team → organic mode; ATM controller software with hardware constraints → embedded mode.",
      },
      {
        explain: "Good design = high cohesion + low coupling.\nCohesion (how related the work inside one module is), best → worst: functional, sequential, communicational, procedural, temporal, logical, coincidental.\nCoupling (how dependent modules are on each other), best (lowest) → worst: data, stamp, control, external, common, content.\nOther design ideas: modularity, abstraction, information hiding, top-down/bottom-up design; DFDs (level 0 = context diagram) model data flow.",
        example: "A 'calculate EMI' module that does only EMI = functional cohesion. Two modules sharing a global variable = common coupling (bad).",
      },
      {
        explain: "Maintenance usually costs more than development. Types: corrective (fix bugs), adaptive (fit a new environment — new OS, new RBI rule format), perfective (improve or add features — the largest share), preventive (restructure to prevent future problems).\nSoftware configuration management controls versions and changes: version control (Git), baselines, change-control boards, release management.",
        example: "Changing the system because RBI introduced a new reporting format = adaptive maintenance.",
      },
    ],
  },
  "se-testing": {
    intro: "Testing proves software works and finds defects before customers do. Typical questions: black-box vs white-box techniques, cyclomatic complexity, levels of testing, alpha vs beta, CMMI levels and UML diagrams.",
    uses: ["Testing a new net-banking feature before release", "Regression testing after every RBI-mandated change", "CMMI-rated vendors chosen by banks for critical projects"],
    sections: [
      {
        explain: "Verification asks 'Are we building the product right?' — reviews, walkthroughs, inspections, static checks (no execution). Validation asks 'Are we building the right product?' — executing the software against user needs.\nTesting principles: testing shows the presence of defects, not their absence; exhaustive testing is impossible; test early; defects cluster in a few modules; the pesticide paradox (repeating the same tests finds fewer new bugs).\nTerms: error (human mistake) → fault/defect/bug (in the code) → failure (wrong behaviour at run time).",
        example: "A code review finding a wrong interest formula = verification. A user acceptance test confirming the statement looks right = validation.",
      },
      {
        explain: "Black-box testing designs tests from the specification, without looking at code:\n• Equivalence partitioning — split inputs into classes that behave alike; test one value per class.\n• Boundary value analysis — test at and around the edges (errors cluster there).\n• Decision tables and cause-effect graphs — combinations of conditions.\n• State-transition testing.",
        example: "Withdrawal allowed for ₹100–₹20,000: partitions <100, 100–20,000, >20,000; boundary values 99, 100, 101, 19,999, 20,000, 20,001.",
      },
      {
        explain: "White-box (structural) testing uses the code: statement coverage, branch/decision coverage, condition coverage, path coverage.\nCyclomatic complexity V(G) (McCabe) = number of independent paths = minimum number of test cases for basis-path testing:\nV(G) = E − N + 2P (edges, nodes, connected components) = number of decision points + 1 = number of regions of the flow graph.",
        example: "A function with two if-statements and one while-loop → 3 decisions + 1 = V(G) = 4 independent paths.",
      },
      {
        explain: "Levels of testing:\n• Unit testing — single functions/modules (by developers).\n• Integration testing — modules together: top-down (uses stubs to stand in for lower modules), bottom-up (uses drivers to call lower modules), big-bang (everything at once), sandwich.\n• System testing — the whole system, including performance, load, stress, security and usability testing.\n• Acceptance testing — by the customer: alpha (at the developer's site with users) and beta (real users in their own environment).\nRegression testing re-runs old tests after a change; smoke testing is a quick check that the build basically works.",
        example: "A bank pilots a new app with 1,000 real customers before full launch = beta testing.",
      },
      {
        explain: "Quality standards and models:\n• ISO 9001 — quality management system (ISO/IEC 25010 describes product-quality characteristics).\n• CMMI maturity levels: 1 Initial, 2 Managed, 3 Defined, 4 Quantitatively Managed, 5 Optimising.\n• Six Sigma — at most 3.4 defects per million opportunities.\nQuality assurance (QA) improves the process; quality control (QC) checks the product.",
        example: "Banks often require CMMI level 3 or higher from IT vendors handling core systems.",
      },
      {
        explain: "UML diagrams (Unified Modeling Language):\n• Structural: class (classes, attributes, relationships), object, component, deployment (hardware nodes), package, composite structure.\n• Behavioural: use case (actors and system functions), activity (workflow), state machine (states and transitions), and interaction diagrams — sequence (messages in time order) and communication/collaboration (messages between linked objects), timing.",
        example: "Customer and ATM performing 'withdraw cash' = use case diagram; the order of messages card → ATM → bank server → ATM = sequence diagram.",
      },
    ],
  },
  "digital-logic": {
    intro: "Digital logic is how hardware computes with 0s and 1s. Questions are quick conversions, gate behaviour, Boolean simplification and identifying circuits — good speed marks.",
    uses: ["How a CPU's adder computes balances", "Encoders/decoders in keyboards and memory chips", "Counters and registers inside every processor"],
    sections: [
      {
        explain: "Number systems: binary (base 2), octal (8), decimal (10), hexadecimal (16; A–F = 10–15). Binary → octal: group 3 bits from the right; binary → hex: group 4 bits.\nSigned numbers: sign-magnitude, 1's complement (flip all bits) and 2's complement (flip + 1 — used by all computers). n-bit 2's complement range: −2^(n−1) to 2^(n−1) − 1. Subtraction A − B = A + (2's complement of B).",
        example: "(45)₁₀ = (101101)₂ = (55)₈ = (2D)₁₆. 8-bit 2's complement of 00101101 is 11010011 (= −45).",
      },
      {
        explain: "Logic gates: AND (1 only if all inputs 1), OR (1 if any input 1), NOT (inverts), NAND (NOT-AND), NOR (NOT-OR), XOR (1 when inputs differ — used in adders and parity), XNOR (1 when inputs are equal).\nNAND and NOR are universal gates: any circuit can be built using only one of them.",
        example: "NOT from NAND: connect both inputs together → (A·A)' = A'.",
      },
      {
        explain: "Boolean algebra laws: identity (A + 0 = A, A·1 = A), null (A + 1 = 1, A·0 = 0), idempotent (A + A = A), complement (A + A' = 1, A·A' = 0), absorption (A + AB = A, A(A + B) = A), distributive (A + BC = (A + B)(A + C)).\nDe Morgan's theorems: (A·B)' = A' + B' and (A + B)' = A'·B'.\nConsensus: AB + A'C + BC = AB + A'C.",
        example: "Simplify AB + AB' = A(B + B') = A·1 = A.",
      },
      {
        explain: "Karnaugh maps (K-maps) simplify Boolean functions visually. Cells are arranged in Gray-code order so neighbours differ in one variable. Group adjacent 1s in rectangles of 1, 2, 4, 8… (groups may wrap around the edges); each group becomes one product term (SOP). Larger groups = simpler terms. Don't-care cells (X) may be included if they make a group bigger. POS form is obtained by grouping 0s.",
        example: "F(A, B, C) = Σm(1, 3, 5, 7) → all cells with C = 1 form a group of 4 → F = C.",
      },
      {
        explain: "Combinational circuits (output depends only on current inputs):\n• Half adder: sum = A ⊕ B, carry = A·B. Full adder adds three bits (A, B, carry-in).\n• Multiplexer (MUX): 2^n inputs, n select lines, one output (a data selector). Demultiplexer: the reverse.\n• Decoder: n inputs → 2^n outputs (exactly one active). Encoder: the reverse; a priority encoder handles several active inputs.\n• Comparators, code converters.",
        example: "An 8-to-1 MUX needs 3 select lines; a 3-to-8 decoder selects one of 8 memory chips.",
      },
      {
        explain: "Sequential circuits have memory (output depends on inputs and the previous state) and use flip-flops:\n• SR (S = R = 1 is invalid), JK (J = K = 1 toggles; a level-triggered JK suffers the race-around condition, fixed by master-slave or edge triggering), D (output follows D — data latch), T (toggles when T = 1).\nRegisters store bits; shift registers move them (SISO, SIPO, PISO, PIPO). Counters: asynchronous/ripple (flip-flops clocked one after another) and synchronous (common clock). A mod-N counter needs ⌈log₂ N⌉ flip-flops.",
        example: "A mod-10 (decade) counter needs ⌈log₂ 10⌉ = 4 flip-flops.",
      },
    ],
  },
  "coa-arch": {
    intro: "Computer organisation and architecture explains how the CPU runs instructions and how memory is arranged. Expect addressing modes, RISC vs CISC, pipelining formulas and cache numericals.",
    uses: ["Why data-centre servers have large caches", "Choosing ARM (RISC) vs x86 (CISC) processors", "DMA letting disk/network cards move data without slowing the CPU"],
    sections: [
      {
        explain: "Basic computer: CPU (ALU + control unit + registers), memory, I/O, connected by buses (address bus — where; data bus — what; control bus — read/write signals). Important registers: PC (program counter — next instruction's address), IR (instruction register), MAR (memory address register), MDR/MBR (memory data register), accumulator.\nInstruction cycle: fetch → decode → (fetch operands) → execute → (store result); interrupts are checked at the end of each cycle.",
        example: "Fetch: MAR ← PC; MDR ← memory[MAR]; IR ← MDR; PC ← PC + 1. Then decode IR and execute.",
      },
      {
        explain: "An instruction has an opcode and operands (instruction formats: 0-, 1-, 2-, 3-address). Addressing modes — how the operand is found:\n• Immediate: the value is in the instruction (MOV R1, #5).\n• Direct: the instruction holds the operand's memory address.\n• Indirect: the instruction holds the address of the address.\n• Register / register indirect: operand in a register / at the address in a register.\n• Indexed / base: address = register + constant (arrays).\n• Relative: address = PC + offset (branches).\n• Auto-increment/decrement: pointer moves after/before use.",
        example: "Accessing A[i] in a loop uses indexed addressing: base address of A + i × element size.",
      },
      {
        explain: "RISC (Reduced Instruction Set Computer): few simple fixed-length instructions, one cycle each, load/store architecture (only loads and stores touch memory), many registers, hardwired control, pipeline-friendly — e.g. ARM, RISC-V.\nCISC (Complex Instruction Set Computer): many complex variable-length instructions, memory operands in many instructions, fewer registers, microprogrammed control — e.g. x86.\nHardwired control is fast but hard to change; microprogrammed control is flexible but slower.",
        example: "Mobile phones use ARM (RISC) for power efficiency; most PCs and servers use x86 (CISC).",
      },
      {
        explain: "Pipelining overlaps instruction stages (fetch, decode, execute, memory, write-back) like an assembly line. With k stages and n instructions: time = (k + n − 1) cycles instead of n·k; ideal speed-up approaches k.\nHazards: structural (two stages need the same hardware), data (an instruction needs a result not yet written — RAW; solved by operand forwarding or stalls), control (branches — solved by branch prediction or delayed branch).",
        example: "5-stage pipeline, 100 instructions: 5 + 100 − 1 = 104 cycles versus 500 without pipelining → speed-up ≈ 4.8.",
      },
      {
        explain: "Memory hierarchy (fast/small/expensive → slow/large/cheap): registers → cache (L1, L2, L3) → main memory (RAM) → SSD/HDD → tape/backup. It works because of locality of reference (temporal — reuse soon; spatial — nearby addresses).\nCache mapping: direct (block j → line j mod number_of_lines), fully associative (any line), k-way set-associative (any line within one set). Address = tag + index + block offset. Average memory access time = hit time + miss rate × miss penalty. Write policies: write-through vs write-back.",
        example: "Hit time 2 ns, miss rate 5%, miss penalty 100 ns → AMAT = 2 + 0.05 × 100 = 7 ns.",
      },
      {
        explain: "I/O data transfer methods:\n• Programmed I/O — the CPU keeps checking (polling) the device; wastes CPU time.\n• Interrupt-driven I/O — the device interrupts the CPU when ready; the CPU runs an interrupt service routine.\n• DMA (Direct Memory Access) — a DMA controller moves whole blocks between the device and memory, interrupting the CPU only at the end (modes: burst, cycle stealing).",
        example: "A network card receiving a 1 GB backup uses DMA so the CPU can keep serving customers.",
      },
    ],
  },
};
