import type { EasySection } from "./types";

export const SE_COA_EASY: Record<string, EasySection[]> = {
  "se-sdlc": [
    {
      simple: "Software is built in stages, just like a house: understand what the owner wants → draw the plan → build → inspect → hand over → repair over the years. These stages are the SDLC (Software Development Life Cycle): Requirements → Design → Coding → Testing → Deployment → Maintenance.\n\nThe SRS (Software Requirements Specification) is the written agreement of WHAT the software must do — functional requirements (features) and non-functional requirements (speed, security, availability). A good SRS is correct, complete, unambiguous, consistent and verifiable, and says WHAT, not HOW.",
      solved: {
        problem: "Functional or non-functional? (a) The app must let users transfer money. (b) A page must load within 2 seconds. (c) Passwords must be encrypted. (d) The user can download a statement.",
        steps: ["(a) A feature → functional.", "(b) Speed → non-functional (performance).", "(c) Security → non-functional.", "(d) A feature → functional."],
        answer: "Functional: a, d. Non-functional: b, c.",
      },
      remember: "SRS = WHAT the system does, not HOW. Most costly errors come from the requirements phase. Maintenance is the longest and costliest phase.",
    },
    {
      simple: "Process models are different ways of moving through the stages:\n• Waterfall: one stage after another, no going back — good only when requirements are fixed and clear.\n• V-model: waterfall with a matching test level for each stage.\n• Prototype: build a quick sample first to understand unclear requirements.\n• Incremental: deliver the software in working pieces.\n• Spiral (Boehm): repeated loops with RISK ANALYSIS in each loop — for large, risky projects.\n• RAD: very fast delivery using reusable components, needs skilled teams.",
      solved: {
        problem: "Which model? (a) The customer is unsure what the screens should look like. (b) A huge, high-risk defence project. (c) Requirements are fully known and stable. (d) Every development phase has a matching testing phase.",
        steps: ["(a) Unclear requirements → Prototype.", "(b) Risk-driven → Spiral.", "(c) Stable and clear → Waterfall.", "(d) Verification–validation pairs → V-model."],
        answer: "Prototype, Spiral, Waterfall, V-model.",
      },
      remember: "Spiral = risk. Prototype = unclear requirements. Waterfall = clear requirements. Spiral is called a 'meta-model'.",
    },
    {
      simple: "Agile delivers small, working pieces every 1–4 weeks and welcomes changes, with close customer contact — instead of one big delivery at the end.\n\nScrum is the most popular Agile method:\n• Roles: Product Owner (decides WHAT to build, owns the backlog), Scrum Master (coach, removes obstacles), Development Team.\n• Artefacts: Product backlog, Sprint backlog, Increment.\n• Events: Sprint (1–4 weeks), Sprint planning, Daily stand-up (15 min), Sprint review (show the work), Retrospective (improve the team's way of working).",
      solved: {
        problem: "Who or what? (a) Prioritises the product backlog. (b) The 15-minute daily meeting. (c) Meeting to discuss how the team can work better. (d) Removes blockers for the team.",
        steps: ["(a) Product Owner.", "(b) Daily Scrum / stand-up.", "(c) Sprint Retrospective.", "(d) Scrum Master."],
        answer: "Product Owner; daily stand-up; retrospective; Scrum Master.",
      },
      remember: "Agile Manifesto: individuals > processes, working software > documentation, customer collaboration > contracts, responding to change > following a plan.",
    },
    {
      simple: "Estimation predicts the size, effort and cost of software before building it.\n• LOC: lines of code (KLOC = thousands).\n• Function points: count inputs, outputs, inquiries, internal files and external interfaces — independent of language.\n• COCOMO (Boehm) estimates effort from KLOC. Basic COCOMO: Effort = a × (KLOC)^b person-months. Three types: Organic (small, simple), Semi-detached (medium), Embedded (complex, tight constraints).",
      solved: {
        problem: "Organic project of 32 KLOC; basic COCOMO a = 2.4, b = 1.05. Estimate the effort.",
        steps: [
          "Effort = 2.4 × 32^1.05.",
          "32^1.05 = 32 × 32^0.05 ≈ 32 × 1.19 ≈ 38.1.",
          "Effort ≈ 2.4 × 38.1 ≈ 91 person-months.",
        ],
        answer: "About 91 person-months.",
      },
      remember: "Basic COCOMO a/b: Organic 2.4/1.05, Semi-detached 3.0/1.12, Embedded 3.6/1.20. Time = c × Effort^d.",
    },
    {
      simple: "Good design = parts that are strongly focused inside and loosely connected outside.\n• Cohesion (inside one module) — HIGH is good. A module should do one job.\n• Coupling (between modules) — LOW is good. Changing one module shouldn't break others.\n\nCohesion best → worst: Functional, Sequential, Communicational, Procedural, Temporal, Logical, Coincidental.\nCoupling best → worst: Data (no coupling best), Stamp, Control, External, Common, Content.",
      solved: {
        problem: "Name the type: (a) Module A passes a flag telling module B which branch to run. (b) Two modules share a global variable. (c) One module jumps into the middle of another's code.",
        steps: ["(a) Passing control information → Control coupling.", "(b) Shared global data → Common coupling.", "(c) Modifying / jumping into another's internals → Content coupling (worst)."],
        answer: "Control, Common, Content.",
      },
      remember: "High cohesion + low coupling. Cohesion: 'Fun Sequences Communicate Procedures Temporarily, Logically, Coincidentally'.",
    },
    {
      simple: "Maintenance = all changes after delivery (the biggest share of total cost):\n• Corrective: fixing bugs.\n• Adaptive: changing for a new environment (new OS, new law).\n• Perfective: new features or better performance requested by users (largest share).\n• Preventive: restructuring to avoid future problems.\n\nSoftware Configuration Management (SCM) controls changes to code and documents: version control, baselines, change requests, release management (e.g. Git).",
      solved: {
        problem: "Which maintenance? (a) Updating the app for GST rule changes. (b) Fixing a crash. (c) Adding dark mode on user demand. (d) Cleaning messy code to avoid future bugs.",
        steps: ["(a) New external environment/regulation → Adaptive.", "(b) Bug fix → Corrective.", "(c) User-requested enhancement → Perfective.", "(d) Future-proofing → Preventive."],
        answer: "Adaptive, Corrective, Perfective, Preventive.",
      },
      remember: "Perfective maintenance takes the largest share. Baseline = an approved, reviewed version that changes only through formal control.",
    },
  ],
  "se-testing": [
    {
      simple: "Verification asks 'Are we building the product RIGHT?' — checking documents and code against the specification (reviews, walkthroughs, inspections — no running of code).\n\nValidation asks 'Are we building the RIGHT product?' — running the software to check it really meets the user's needs.\n\nTesting principles: testing shows the presence of defects, not their absence; exhaustive testing is impossible; test early; defects cluster together (Pareto 80/20); repeating the same tests stops finding bugs (pesticide paradox).",
      solved: {
        problem: "Verification or validation? (a) Code review (b) User acceptance testing (c) SRS inspection (d) System testing.",
        steps: ["(a) Static check → verification.", "(b) Running with real users → validation.", "(c) Document review → verification.", "(d) Running the whole system → validation."],
        answer: "Verification: a, c. Validation: b, d.",
      },
      remember: "Verification = static (no execution), built right. Validation = dynamic (execution), right product.",
    },
    {
      simple: "Black-box testing tests from the OUTSIDE — inputs and outputs only, without looking at the code.\n• Equivalence partitioning: divide inputs into groups that behave the same; test one value from each group.\n• Boundary value analysis: bugs hide at the edges, so test the minimum, just above minimum, a normal value, just below maximum and the maximum.",
      solved: {
        problem: "Age field accepts 18 to 60. Give the equivalence classes and the boundary values to test.",
        steps: [
          "Classes: invalid < 18, valid 18–60, invalid > 60 → test e.g. 10, 35, 70.",
          "Boundaries (with invalid neighbours): 17, 18, 19, 59, 60, 61.",
        ],
        answer: "Classes: <18, 18–60, >60. Boundaries: 17, 18, 19, 59, 60, 61.",
      },
      remember: "BVA for n variables (single fault): 4n + 1 test cases. Robust BVA: 6n + 1.",
    },
    {
      simple: "White-box testing looks INSIDE the code and makes sure paths are exercised. Statement coverage < branch coverage < path coverage (each stronger than the previous).\n\nCyclomatic complexity V(G) = the number of independent paths = the minimum number of test cases for basis-path testing. Three ways to calculate:\n• V(G) = E − N + 2 (edges, nodes of the flow graph)\n• V(G) = number of decision points + 1\n• V(G) = number of closed regions + 1",
      solved: {
        problem: "A flow graph has 9 edges and 7 nodes. Find V(G). How many decisions does the code have?",
        steps: [
          "V(G) = E − N + 2 = 9 − 7 + 2 = 4.",
          "V(G) = decisions + 1 → decisions = 3.",
        ],
        answer: "V(G) = 4; 3 decision points; at least 4 test cases.",
      },
      remember: "V(G) = E − N + 2P (P = connected components, usually 1) = predicates + 1. V(G) > 10 → code is too complex.",
    },
    {
      simple: "Testing happens in levels, from small to big:\n1. Unit testing: one function/module (by developers).\n2. Integration testing: modules joined together. Top-down uses STUBS (fake lower modules); bottom-up uses DRIVERS (fake upper callers).\n3. System testing: the whole system against the SRS (includes performance, security, load, stress).\n4. Acceptance testing: by the customer. Alpha = at the developer's site; Beta = at the customer's site by real users.\nRegression testing = re-running old tests after a change to make sure nothing broke.",
      solved: {
        problem: "Top-down integration: the main module is ready but lower modules are not. What do you write? And for bottom-up?",
        steps: ["Top-down: lower modules are missing → write stubs (they act as called modules).", "Bottom-up: upper modules are missing → write drivers (they call the module under test)."],
        answer: "Top-down → stubs; bottom-up → drivers.",
      },
      remember: "Stub = 'called' dummy (top-down). Driver = 'calling' dummy (bottom-up). Alpha at developer site, beta at user site.",
    },
    {
      simple: "Quality standards show how mature a company's processes are:\n• ISO 9001: a general quality-management certificate (any industry).\n• CMMI: 5 maturity levels — 1 Initial (chaotic), 2 Managed (projects planned), 3 Defined (organisation-wide standard process), 4 Quantitatively managed (measured with numbers), 5 Optimizing (continuous improvement).\n• Six Sigma: at most 3.4 defects per million opportunities (DMAIC: Define, Measure, Analyse, Improve, Control).",
      solved: {
        problem: "A company uses statistics to control its process but is not yet focused on continuous improvement. Which CMMI level?",
        steps: ["Measured / statistically controlled process = Level 4 (Quantitatively Managed).", "Continuous improvement would be Level 5."],
        answer: "CMMI Level 4.",
      },
      remember: "CMMI: I-M-D-Q-O (Initial, Managed, Defined, Quantitatively managed, Optimizing). Six Sigma = 3.4 DPMO.",
    },
    {
      simple: "UML is a standard set of diagrams to draw software designs.\n• Structure diagrams (static): Class (classes and relationships), Object, Component, Deployment (hardware nodes), Package.\n• Behaviour diagrams (dynamic): Use case (what the users can do), Activity (workflow, like a flowchart), State machine (states of one object), Sequence (messages over time), Communication/Collaboration.",
      solved: {
        problem: "Which UML diagram? (a) Customer, ATM and bank server messages in time order. (b) What an actor can do with the system. (c) States of an Order: placed → shipped → delivered. (d) Which software runs on which server.",
        steps: ["(a) Time-ordered messages → Sequence diagram.", "(b) Actors and goals → Use-case diagram.", "(c) Object states → State machine diagram.", "(d) Hardware mapping → Deployment diagram."],
        answer: "Sequence, Use case, State machine, Deployment.",
      },
      remember: "UML 2 has 14 diagrams (7 structural, 7 behavioural). Sequence + communication = interaction diagrams.",
    },
  ],
  "digital-logic": [
    {
      simple: "Computers count in binary (base 2: only 0 and 1). Other bases: octal (8), decimal (10), hexadecimal (16: 0–9, A–F).\n\nTo convert decimal → binary, keep dividing by 2 and read the remainders bottom-up. Binary → hex: group 4 bits; binary → octal: group 3 bits.\n\nNegative numbers use 2's complement: flip all bits (1's complement) then add 1. An n-bit 2's complement number ranges from −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1.",
      solved: {
        problem: "(a) Convert 45 to binary and hex. (b) Write −6 in 8-bit 2's complement.",
        steps: [
          "45 ÷ 2: remainders 1, 0, 1, 1, 0, 1 → read bottom-up: 101101.",
          "Group in 4s: 0010 1101 → 2D (hex).",
          "+6 in 8 bits = 00000110 → flip = 11111001 → add 1 = 11111010.",
        ],
        answer: "(a) 101101₂ = 2D₁₆ (b) 11111010.",
      },
      remember: "8-bit 2's complement range: −128 to +127. Hex digit = 4 bits, octal digit = 3 bits.",
    },
    {
      simple: "Logic gates are tiny switches that make decisions:\n• AND: 1 only if ALL inputs are 1.\n• OR: 1 if ANY input is 1.\n• NOT: flips the input.\n• NAND = NOT AND; NOR = NOT OR.\n• XOR: 1 if inputs are DIFFERENT. XNOR: 1 if they are the same.\n\nNAND and NOR are universal gates — you can build ANY circuit using only NANDs (or only NORs).",
      solved: {
        problem: "How many NAND gates are needed to make (a) NOT (b) AND (c) OR?",
        steps: [
          "(a) NOT: connect both inputs of one NAND together → 1 gate.",
          "(b) AND = NAND followed by NOT → 2 gates.",
          "(c) OR: invert each input (2 NANDs), then NAND them (De Morgan) → 3 gates.",
        ],
        answer: "NOT 1, AND 2, OR 3 (XOR needs 4).",
      },
      remember: "NAND: NOT 1, AND 2, OR 3, XOR 4. NOR: NOT 1, OR 2, AND 3, XOR 5.",
    },
    {
      simple: "Boolean algebra is algebra for 0/1 values, used to simplify circuits:\n• A + 0 = A, A · 1 = A, A + 1 = 1, A · 0 = 0\n• A + A = A, A · A = A, A + A' = 1, A · A' = 0\n• Absorption: A + AB = A, A(A + B) = A\n• A + A'B = A + B\n\nDe Morgan's theorem: (A · B)' = A' + B' and (A + B)' = A' · B'. 'Break the bar, change the sign.'",
      solved: {
        problem: "Simplify F = AB + AB' + A'B.",
        steps: [
          "AB + AB' = A(B + B') = A · 1 = A.",
          "F = A + A'B.",
          "Use A + A'B = A + B.",
        ],
        answer: "F = A + B.",
      },
      remember: "De Morgan: break the bar, change AND ↔ OR. Duality: swap + ↔ · and 0 ↔ 1.",
    },
    {
      simple: "A Karnaugh map (K-map) is a grid that makes simplification visual. Put 1s for the minterms; then circle groups of 1, 2, 4, 8 … adjacent 1s (wrapping around the edges is allowed). Each group gives one simplified term — the bigger the group, the simpler the term. Don't-cares (X) can be counted as 1 if they help make bigger groups.",
      solved: {
        problem: "Simplify F(A, B, C) = Σm(0, 2, 4, 6).",
        steps: [
          "These minterms are 000, 010, 100, 110 — all have C = 0.",
          "On the 3-variable K-map they form one group of 4 (the C = 0 column, wrapping).",
          "A and B change inside the group, so they drop out; only C' remains.",
        ],
        answer: "F = C'.",
      },
      remember: "Group size 2ᵏ removes k variables. Use the Gray-code order 00, 01, 11, 10 on the map edges.",
    },
    {
      simple: "Combinational circuits: output depends only on the current inputs (no memory).\n• Half adder: Sum = A ⊕ B, Carry = AB.\n• Full adder: adds 3 bits (A, B, carry-in): Sum = A ⊕ B ⊕ C.\n• Multiplexer (MUX): a selector switch — 2ⁿ inputs, n select lines, 1 output.\n• Demultiplexer: 1 input to one of 2ⁿ outputs.\n• Decoder: n inputs → 2ⁿ outputs (exactly one active). Encoder: the reverse.",
      solved: {
        problem: "How many select lines for a 32-to-1 MUX? How many 4-to-1 MUXes are needed to build a 16-to-1 MUX?",
        steps: [
          "2ⁿ = 32 → n = 5 select lines.",
          "First level: 16 inputs ÷ 4 = 4 MUXes.",
          "Second level: combine 4 outputs → 1 MUX.",
          "Total = 4 + 1 = 5.",
        ],
        answer: "5 select lines; 5 MUXes.",
      },
      remember: "MUX: 2ⁿ inputs ↔ n select lines. Full adder = 2 half adders + 1 OR gate.",
    },
    {
      simple: "Sequential circuits have MEMORY — the output depends on inputs AND the past. The basic memory cell is a flip-flop (stores 1 bit):\n• SR: Set/Reset (S = R = 1 is invalid).\n• JK: like SR, but J = K = 1 toggles.\n• D: output follows the input (Data) — used in registers.\n• T: toggles when T = 1.\n\nCounters count clock pulses (n flip-flops → up to 2ⁿ states). Ripple (asynchronous) counters are slow; synchronous counters clock all flip-flops together. Shift registers move bits left or right.",
      solved: {
        problem: "How many flip-flops are needed for a mod-10 (decade) counter? A 4-bit ring counter has how many states?",
        steps: [
          "Need 2ⁿ ≥ 10 → n = 4 (2³ = 8 is too small).",
          "Ring counter with n flip-flops has n states → 4.",
          "(Johnson counter with n flip-flops has 2n states → 8.)",
        ],
        answer: "4 flip-flops; 4 states.",
      },
      remember: "Mod-N counter needs ⌈log₂ N⌉ flip-flops. Ring = n states, Johnson = 2n states.",
    },
  ],
  "coa-arch": [
    {
      simple: "The CPU is the brain: the ALU does arithmetic and logic, the control unit directs everything, and registers are its tiny, super-fast notepads. Buses carry information: address bus (where), data bus (what), control bus (read/write signals).\n\nImportant registers: PC (address of the next instruction), IR (the current instruction), MAR (address to read/write in memory), MDR (the data going to/from memory), AC (accumulator).\n\nInstruction cycle: Fetch (get the instruction) → Decode → Execute (→ store the result).",
      solved: {
        problem: "Address bus 32 bits, data bus 16 bits. How much memory can be addressed (byte-addressable), and how many bits move per transfer?",
        steps: ["Addresses = 2³² = 4 G locations → 4 GB if each address is one byte.", "Data bus 16 bits → 16 bits (2 bytes) per transfer."],
        answer: "4 GB; 16 bits per transfer.",
      },
      remember: "Fetch: MAR ← PC; MDR ← Memory[MAR]; IR ← MDR; PC ← PC + 1. Address bus n bits → 2ⁿ locations.",
    },
    {
      simple: "Addressing modes are the different ways an instruction can point to its data:\n• Immediate: the data is inside the instruction (ADD #5).\n• Direct: the instruction has the memory address of the data.\n• Indirect: it has the address of the address.\n• Register: data is in a register.\n• Register indirect: a register holds the address.\n• Indexed / base: address = register + offset (great for arrays).\n• Relative: address = PC + offset (used for branches).",
      solved: {
        problem: "Which mode suits: (a) a constant (b) array elements (c) a branch/jump (d) pointers?",
        steps: ["(a) Constant → immediate.", "(b) Arrays → indexed.", "(c) Branch → PC-relative.", "(d) Pointers → indirect / register indirect."],
        answer: "Immediate, indexed, relative, indirect.",
      },
      remember: "Immediate = 0 extra memory accesses for the operand, direct = 1, indirect = 2.",
    },
    {
      simple: "RISC (Reduced Instruction Set) uses few, simple, fixed-length instructions that each finish in about one cycle, many registers, and only LOAD/STORE touch memory — easy to pipeline (ARM in phones).\n\nCISC (Complex) has many powerful, variable-length instructions that can work directly on memory (Intel x86).\n\nControl unit: hardwired (built from logic gates — fast, hard to change, used in RISC) vs microprogrammed (instructions run as small micro-programs stored in control memory — flexible, slower, used in CISC).",
      solved: {
        problem: "Which matches RISC: (a) variable-length instructions (b) many registers (c) memory operands in ALU instructions (d) easy pipelining (e) hardwired control?",
        steps: ["RISC: fixed length, many registers, load/store only, easy pipelining, hardwired control.", "So b, d, e are RISC; a and c are CISC."],
        answer: "RISC: b, d, e.",
      },
      remember: "RISC → simple, fixed, registers, hardwired, pipeline. CISC → complex, variable, memory operands, microprogrammed.",
    },
    {
      simple: "Pipelining is an assembly line for instructions: while one is executing, the next is being decoded and another fetched. With k stages, after the pipeline fills up, one instruction completes every cycle.\n\nTime for n instructions on a k-stage pipeline = (k + n − 1) cycles. Speed-up = n·k ÷ (k + n − 1) → approaches k for large n.\n\nHazards (things that stall the line): structural (two need the same hardware), data (needs a result not ready yet — fix with forwarding), control (branches — fix with prediction).",
      solved: {
        problem: "5-stage pipeline, 100 instructions, each stage 1 ns. Time with and without pipelining, and the speed-up?",
        steps: [
          "Without: 100 × 5 = 500 ns.",
          "With: (k + n − 1) = 5 + 100 − 1 = 104 cycles = 104 ns.",
          "Speed-up = 500 / 104 ≈ 4.8.",
        ],
        answer: "500 ns vs 104 ns; speed-up ≈ 4.8.",
      },
      remember: "Pipeline time = (k + n − 1) × cycle. Max speed-up = k (number of stages). RAW is the true data hazard.",
    },
    {
      simple: "Memory hierarchy: registers → cache → RAM → SSD/disk — faster and costlier at the top, bigger and cheaper at the bottom. A cache keeps recently used data close to the CPU (because programs reuse data — locality).\n\nCache mapping:\n• Direct: each memory block can go in exactly ONE line (block mod lines). Simple, but conflicts.\n• Fully associative: any block in any line. Flexible, costly search.\n• k-way set associative: a block goes into one SET, any of its k lines — the usual compromise.\n\nAverage access time = hit time + miss rate × miss penalty.",
      solved: {
        problem: "Cache hit time 2 ns, hit rate 90%, main memory 100 ns. Average access time (simple formula)? Also: direct-mapped cache with 128 lines — which line does block 300 go to?",
        steps: [
          "AMAT = hit time + miss rate × penalty = 2 + 0.1 × 100 = 12 ns.",
          "Direct mapping: line = block mod lines = 300 mod 128 = 44.",
        ],
        answer: "12 ns; line 44.",
      },
      remember: "Address = Tag | Line (or Set) | Word offset. Direct: line = block mod L. Set-associative: set = block mod S.",
    },
    {
      simple: "How the CPU talks to I/O devices:\n• Programmed I/O: the CPU keeps checking the device ('Are you ready? Are you ready?') — wastes CPU time (busy waiting).\n• Interrupt-driven I/O: the device taps the CPU when ready; the CPU does other work meanwhile.\n• DMA (Direct Memory Access): a DMA controller moves whole blocks between the device and memory by itself; the CPU is only told at the start and the end. Best for large transfers (disk, network).",
      solved: {
        problem: "Which method suits copying a 1 GB file from disk to memory? Why?",
        steps: ["Interrupting the CPU for every byte would be far too slow.", "DMA moves the whole block itself and interrupts once at the end."],
        answer: "DMA.",
      },
      remember: "Programmed (polling) < Interrupt < DMA in efficiency. DMA modes: burst, cycle stealing, transparent.",
    },
  ],
};
