import type { HinglishTopic } from "./types";

/** हिंदी + English (technical terms English में). */
export const HL_SE_COA: Record<string, HinglishTopic> = {
  "se-sdlc": {
    "notes": [
      "SDLC phases: feasibility → requirements (SRS) → design → coding → testing → deployment → maintenance.",
      "Waterfall: linear, साफ़ और fixed requirements के लिए। V-model: हर development phase के लिए एक testing phase. Prototype: requirements clear न हों tab. Spiral (Boehm): risk-driven, बड़े risky projects के लिए। Incremental/iterative: हिस्सों में deliver करो। Agile (Scrum, XP): छोटे sprints, customer के साथ काम।",
      "Scrum roles: Product Owner, Scrum Master, Development Team; artefacts: product backlog, sprint backlog, increment; sprints आम तौर पर 2–4 हफ़्ते के।",
      "COCOMO (Boehm) KLOC से effort estimate करता है: organic, semi-detached, embedded modes. Function point analysis size को inputs, outputs, inquiries, files और interfaces से estimate करता है।",
      "Cohesion high होनी चाहिए (functional cohesion best, coincidental worst); coupling low होनी चाहिए (data coupling best, content coupling worst).",
      "Maintenance types: corrective (bug fix), adaptive (नया environment), perfective (improvements — सबसे बड़ा हिस्सा), preventive."
    ],
    "simple": [
      "Software stages में बनता है, बिल्कुल घर जैसा: मालिक क्या चाहता है समझो → नक़्शा बनाओ → बनाओ → जाँच करो → सौंप दो → सालों तक repair करो। ये stages SDLC (Software Development Life Cycle) हैं: Requirements → Design → Coding → Testing → Deployment → Maintenance.\n\nSRS (Software Requirements Specification) लिखित agreement है कि software क्या करेगा — functional requirements (features) और non-functional requirements (speed, security, availability). अच्छा SRS correct, complete, unambiguous, consistent और verifiable होता है, और क्या बताता है, कैसे नहीं।",
      "Process models stages से गुज़रने के अलग-अलग तरीक़े हैं:\n• Waterfall: एक stage के बाद दूसरी, वापस जाना नहीं — सिर्फ़ तब अच्छा जब requirements fixed और clear हों।\n• V-model: waterfall जिसमें हर stage के साथ matching test level.\n• Prototype: unclear requirements समझने के लिए पहले जल्दी एक sample बनाओ।\n• Incremental: software को चलने वाले टुकड़ों में deliver करो।\n• Spiral (Boehm): बार-बार loops, हर loop में RISK ANALYSIS — बड़े, risky projects के लिए।\n• RAD: reusable components से बहुत fast delivery, skilled teams चाहिए।",
      "Agile हर 1–4 हफ़्ते में छोटे, चलने वाले हिस्से deliver करता है और changes का स्वागत करता है, customer से क़रीबी संपर्क के साथ — end में एक बड़ी delivery की जगह।\n\nScrum सबसे popular Agile method है:\n• Roles: Product Owner (क्या बनाना है decide करता है, backlog का मालिक), Scrum Master (coach, रुकावटें हटाता है), Development Team.\n• Artefacts: Product backlog, Sprint backlog, Increment.\n• Events: Sprint (1–4 हफ़्ते), Sprint planning, Daily stand-up (15 min), Sprint review (काम दिखाओ), Retrospective (team के काम करने का तरीक़ा सुधारो).",
      "Estimation software बनाने से पहले उसका size, effort और cost predict करता है।\n• LOC: lines of code (KLOC = हज़ारों में).\n• Function points: inputs, outputs, inquiries, internal files और external interfaces गिनो — language से independent.\n• COCOMO (Boehm) KLOC से effort estimate करता है। Basic COCOMO: Effort = a × (KLOC)^b person-months. तीन types: Organic (छोटा, simple), Semi-detached (medium), Embedded (complex, tight constraints).",
      "अच्छा design = ऐसे parts जो अंदर से एक काम पर focused और बाहर से ढीले जुड़े हों।\n• Cohesion (एक module के अंदर) — HIGH अच्छा है। Module एक ही काम करे।\n• Coupling (modules के बीच) — LOW अच्छा है। एक module बदलने से दूसरे न टूटें।\n\nCohesion best → worst: Functional, Sequential, Communicational, Procedural, Temporal, Logical, Coincidental.\nCoupling best → worst: Data (no coupling best), Stamp, Control, External, Common, Content.",
      "Maintenance = delivery के बाद के सारे changes (total cost का सबसे बड़ा हिस्सा):\n• Corrective: bugs ठीक करना।\n• Adaptive: नए environment के लिए बदलना (नया OS, नया क़ानून).\n• Perfective: users के माँगे नए features या बेहतर performance (सबसे बड़ा हिस्सा).\n• Preventive: future problems से बचने के लिए restructuring.\n\nSoftware Configuration Management (SCM) code और documents के changes control करता है: version control, baselines, change requests, release management (जैसे Git)."
    ],
    "remember": [
      "SRS = system क्या करता है, कैसे नहीं। सबसे महँगी ग़लतियाँ requirements phase से आती हैं। Maintenance सबसे लंबा और महँगा phase है।",
      "Spiral = risk. Prototype = unclear requirements. Waterfall = clear requirements. Spiral को 'meta-model' कहते हैं।",
      "Agile Manifesto: individuals > processes, working software > documentation, customer collaboration > contracts, responding to change > following a plan.",
      "Basic COCOMO a/b: Organic 2.4/1.05, Semi-detached 3.0/1.12, Embedded 3.6/1.20. Time = c × Effort^d.",
      "High cohesion + low coupling. Cohesion: 'Fun Sequences Communicate Procedures Temporarily, Logically, Coincidentally'.",
      "Perfective maintenance सबसे बड़ा हिस्सा लेता है। Baseline = approved, reviewed version जो सिर्फ़ formal control से बदलता है।"
    ]
  },
  "se-testing": {
    "notes": [
      "Verification = 'product सही तरह से बनाना' (reviews, static); validation = 'सही product बनाना' (user needs के against testing).",
      "Black-box: equivalence partitioning, boundary value analysis, decision tables, cause-effect graphs. White-box: statement, branch, path coverage, cyclomatic complexity.",
      "Cyclomatic complexity V(G) = E − N + 2P = decision points की गिनती + 1 = independent paths की गिनती।",
      "Levels: unit → integration (top-down stubs के साथ, bottom-up drivers के साथ, big-bang) → system → acceptance (alpha developer site पर, beta customer site पर). Regression testing changes के बाद पुराने features दोबारा check करती है।",
      "Quality models/standards: ISO 9001, CMM/CMMI levels 1–5 (Initial, Managed/Repeatable, Defined, Quantitatively Managed, Optimising), Six Sigma (हर million में 3.4 defects).",
      "UML diagrams — structural: class, object, component, deployment, package; behavioural: use case, sequence, activity, state, collaboration/communication."
    ],
    "simple": [
      "Verification पूछता है 'क्या हम product सही तरह बना रहे हैं?' — documents और code को specification से मिलाना (reviews, walkthroughs, inspections — code चलाया नहीं जाता).\n\nValidation पूछता है 'क्या हम सही product बना रहे हैं?' — software चलाकर check करना की वो सच में user की ज़रूरत पूरी करता है।\n\nTesting principles: testing defects की मौजूदगी दिखाती है, उनकी ग़ैर-मौजूदगी नहीं; exhaustive testing impossible है; जल्दी test करो; defects एक जगह झुंड में होते हैं (Pareto 80/20); same tests दोहराने से bugs मिलना बंद हो जाता है (pesticide paradox).",
      "Black-box testing बाहर से test करती है — सिर्फ़ inputs और outputs, code देखे बिना।\n• Equivalence partitioning: inputs को ऐसे groups में बाँटो जो same behave करते हैं; हर group से एक value test करो।\n• Boundary value analysis: bugs किनारों पर छिपते हैं, इसलिए minimum, minimum से थोड़ा ऊपर, normal value, maximum से थोड़ा नीचे और maximum test करो।",
      "White-box testing code के अंदर देखती है और ensure करती है कि paths चलें। Statement coverage < branch coverage < path coverage (हर एक पिछले से strong).\n\nCyclomatic complexity V(G) = independent paths की गिनती = basis-path testing के लिए minimum test cases. Calculate करने के तीन तरीक़े:\n• V(G) = E − N + 2 (flow graph के edges, nodes)\n• V(G) = decision points की गिनती + 1\n• V(G) = closed regions की गिनती + 1",
      "Testing levels में होती है, छोटे से बड़े तक:\n1. Unit testing: एक function/module (developers करते हैं).\n2. Integration testing: modules जोड़कर। Top-down STUBS use करता है (नक़ली नीचे वाले modules); bottom-up DRIVERS use करता है (नक़ली ऊपर वाले callers).\n3. System testing: पूरा system SRS के against (performance, security, load, stress शामिल).\n4. Acceptance testing: customer करता है। Alpha = developer की site पर; Beta = customer की site पर असली users द्वारा।\nRegression testing = change के बाद पुराने tests दोबारा चलाना ताकि कुछ टूटा न हो।",
      "Quality standards दिखाते हैं कि company के processes कितने mature हैं:\n• ISO 9001: general quality-management certificate (किसी भी industry के लिए).\n• CMMI: 5 maturity levels — 1 Initial (chaotic), 2 Managed (projects planned), 3 Defined (पूरी organisation का standard process), 4 Quantitatively managed (numbers से measure), 5 Optimizing (लगातार सुधार).\n• Six Sigma: हर million opportunities में max 3.4 defects (DMAIC: Define, Measure, Analyse, Improve, Control).",
      "UML software designs draw करने के standard diagrams का set है।\n• Structure diagrams (static): Class (classes और relationships), Object, Component, Deployment (hardware nodes), Package.\n• Behaviour diagrams (dynamic): Use case (users क्या कर सकते हैं), Activity (workflow, flowchart जैसा), State machine (एक object की states), Sequence (time के साथ messages), Communication/Collaboration."
    ],
    "remember": [
      "Verification = static (execution नहीं), सही तरह बना। Validation = dynamic (execution), सही product.",
      "n variables के लिए BVA (single fault): 4n + 1 test cases. Robust BVA: 6n + 1.",
      "V(G) = E − N + 2P (P = connected components, आम तौर पर 1) = predicates + 1. V(G) > 10 → code बहुत complex.",
      "Stub = 'call होने वाला' dummy (top-down). Driver = 'call करने वाला' dummy (bottom-up). Alpha developer site पर, beta user site पर।",
      "CMMI: I-M-D-Q-O (Initial, Managed, Defined, Quantitatively managed, Optimizing). Six Sigma = 3.4 DPMO.",
      "UML 2 में 14 diagrams (7 structural, 7 behavioural). Sequence + communication = interaction diagrams."
    ]
  },
  "digital-logic": {
    "notes": [
      "Conversions: binary ↔ octal (3 bits के groups) ↔ hexadecimal (4 bits के groups). 2's complement = 1's complement + 1; n-bit 2's complement range −2^(n−1) से 2^(n−1) − 1.",
      "Universal gates: NAND और NOR (हर एक से कोई भी circuit बन सकता है). XOR 1 देता है जब inputs अलग हों; XNOR equality gate है।",
      "De Morgan: (A·B)' = A' + B', (A + B)' = A'·B'. Absorption: A + AB = A; A(A + B) = A. Consensus: AB + A'C + BC = AB + A'C.",
      "K-maps 1, 2, 4, 8… adjacent cells (wrap-around के साथ) group करके SOP/POS expressions minimise करते हैं; मदद मिले तो don't-cares use कर सकते हो।",
      "Combinational: half adder (sum = A⊕B, carry = AB), full adder, multiplexer (2^n inputs, n select lines), decoder (n → 2^n), encoder. Sequential: SR, JK (race-around master-slave से fix), D, T flip-flops; counters और shift registers.",
      "Mod-N ripple counter को ⌈log₂ N⌉ flip-flops चाहिए।"
    ],
    "simple": [
      "Computer binary में गिनते हैं (base 2: सिर्फ़ 0 और 1). दूसरे bases: octal (8), decimal (10), hexadecimal (16: 0–9, A–F).\n\nDecimal → binary के लिए 2 से divide करते रहो और remainders नीचे से ऊपर पढ़ो। Binary → hex: 4 bits का group; binary → octal: 3 bits का group.\n\nNegative numbers 2's complement use करते हैं: सारे bits पलटो (1's complement) फिर 1 जोड़ो। n-bit 2's complement number −2ⁿ⁻¹ से 2ⁿ⁻¹ − 1 तक होता है।",
      "Logic gates छोटे switches हैं जो decision लेते हैं:\n• AND: 1 सिर्फ़ तब जब सारे inputs 1 हों।\n• OR: 1 अगर कोई भी input 1 हो।\n• NOT: input पलट देता है।\n• NAND = NOT AND; NOR = NOT OR.\n• XOR: 1 अगर inputs अलग हों। XNOR: 1 अगर same हों।\n\nNAND और NOR universal gates हैं — सिर्फ़ NANDs (या सिर्फ़ NORs) से कोई भी circuit बना सकते हो।",
      "Boolean algebra 0/1 values का algebra है, circuits simplify करने के लिए:\n• A + 0 = A, A · 1 = A, A + 1 = 1, A · 0 = 0\n• A + A = A, A · A = A, A + A' = 1, A · A' = 0\n• Absorption: A + AB = A, A(A + B) = A\n• A + A'B = A + B\n\nDe Morgan's theorem: (A · B)' = A' + B' और (A + B)' = A' · B'. 'Bar तोड़ो, sign बदलो।'",
      "Karnaugh map (K-map) एक grid है जो simplification को visual बना देता है। Minterms के लिए 1 लगाओ; फिर 1, 2, 4, 8 … adjacent 1s के groups circle करो (किनारों पर wrap-around allowed). हर group एक simplified term देता है — group जितना बड़ा, term उतना simple. Don't-cares (X) को 1 मान सकते हो अगर बड़े groups बनाने में मदद करें।",
      "Combinational circuits: output सिर्फ़ अभी के inputs पर depend करता है (memory नहीं).\n• Half adder: Sum = A ⊕ B, Carry = AB.\n• Full adder: 3 bits जोड़ता है (A, B, carry-in): Sum = A ⊕ B ⊕ C.\n• Multiplexer (MUX): selector switch — 2ⁿ inputs, n select lines, 1 output.\n• Demultiplexer: 1 input को 2ⁿ outputs में से एक पर।\n• Decoder: n inputs → 2ⁿ outputs (exactly एक active). Encoder: उल्टा।",
      "Sequential circuits में MEMORY होती है — output inputs और past दोनों पर depend करता है। Basic memory cell flip-flop है (1 bit store करता है):\n• SR: Set/Reset (S = R = 1 invalid).\n• JK: SR जैसा, पर J = K = 1 toggle करता है।\n• D: output input को follow करता है (Data) — registers में use.\n• T: T = 1 पर toggle करता है।\n\nCounters clock pulses गिनते हैं (n flip-flops → 2ⁿ states तक). Ripple (asynchronous) counters slow हैं; synchronous counters सारे flip-flops को एक साथ clock करते हैं। Shift registers bits को left या right खिसकाते हैं।"
    ],
    "remember": [
      "8-bit 2's complement range: −128 से +127. Hex digit = 4 bits, octal digit = 3 bits.",
      "NAND: NOT 1, AND 2, OR 3, XOR 4. NOR: NOT 1, OR 2, AND 3, XOR 5.",
      "De Morgan: bar तोड़ो, AND ↔ OR बदलो। Duality: + ↔ · और 0 ↔ 1 swap करो।",
      "Group size 2ᵏ k variables हटा देता है। Map के किनारों पर Gray-code order 00, 01, 11, 10 use करो।",
      "MUX: 2ⁿ inputs ↔ n select lines. Full adder = 2 half adders + 1 OR gate.",
      "Mod-N counter को ⌈log₂ N⌉ flip-flops चाहिए। Ring = n states, Johnson = 2n states."
    ]
  },
  "coa-arch": {
    "notes": [
      "Memory hierarchy (fast → slow, छोटा → बड़ा): registers → cache (L1/L2/L3) → main memory (RAM) → secondary storage (SSD/HDD).",
      "Cache mapping: direct (block j → line j mod lines), fully associative, set-associative. Address split = tag + index (line/set) + block offset. Misses: compulsory, capacity, conflict.",
      "Average memory access time = hit time + miss rate × miss penalty.",
      "Pipelining: ideal speed-up = stages की गिनती k; n instructions का time = (k + n − 1) cycles. Hazards: structural, data (RAW forwarding/stalls से), control (branch prediction).",
      "Instruction set: RISC (fixed-length, load/store, बहुत registers, hardwired control) vs CISC (variable length, complex instructions, microprogrammed control).",
      "Addressing modes: immediate, direct, indirect, register, register indirect, indexed, relative (PC-relative), base.",
      "I/O transfer: programmed I/O, interrupt-driven, DMA (device कम से कम CPU involvement के साथ data memory में भेजता है; cycle stealing / burst mode)."
    ],
    "simple": [
      "CPU दिमाग़ है: ALU arithmetic और logic करता है, control unit सब कुछ direct करता है, और registers उसके छोटे, super-fast notepads हैं। Buses information ले जाते हैं: address bus (कहाँ), data bus (क्या), control bus (read/write signals).\n\nज़रूरी registers: PC (अगली instruction का address), IR (अभी की instruction), MAR (memory में read/write का address), MDR (memory से आने/जाने वाला data), AC (accumulator).\n\nInstruction cycle: Fetch (instruction लाओ) → Decode → Execute (→ result store करो).",
      "Addressing modes अलग-अलग तरीक़े हैं जिनसे instruction अपने data की तरफ़ point करती है:\n• Immediate: data instruction के अंदर ही है (ADD #5).\n• Direct: instruction में data का memory address है।\n• Indirect: उसमें address का address है।\n• Register: data register में है।\n• Register indirect: register में address है।\n• Indexed / base: address = register + offset (arrays के लिए बढ़िया).\n• Relative: address = PC + offset (branches के लिए).",
      "RISC (Reduced Instruction Set) कम, simple, fixed-length instructions use करता है जो लगभग एक cycle में ख़त्म होती हैं, बहुत registers, और सिर्फ़ LOAD/STORE memory छूते हैं — pipeline करना आसान (phones में ARM).\n\nCISC (Complex) में बहुत powerful, variable-length instructions होती हैं जो सीधा memory पर काम कर सकती हैं (Intel x86).\n\nControl unit: hardwired (logic gates से बना — fast, बदलना मुश्किल, RISC में) vs microprogrammed (instructions control memory में रखे छोटे micro-programs की तरह चलती हैं — flexible, slow, CISC में).",
      "Pipelining instructions की assembly line है: जब एक execute हो रही है, अगली decode हो रही है और एक और fetch हो रही है। k stages के साथ, pipeline भरने के बाद हर cycle एक instruction पूरी होती है।\n\nk-stage pipeline पर n instructions का time = (k + n − 1) cycles. Speed-up = n·k ÷ (k + n − 1) → बड़े n पर k के पास।\n\nHazards (line रोकने वाली चीज़ें): structural (दो को same hardware चाहिए), data (ऐसा result चाहिए जो अभी ready नहीं — forwarding से fix), control (branches — prediction से fix).",
      "Memory hierarchy: registers → cache → RAM → SSD/disk — ऊपर fast और महँगा, नीचे बड़ा और सस्ता। Cache recently use हुआ data CPU के पास रखता है (क्योंकि programs data दोबारा use करते हैं — locality).\n\nCache mapping:\n• Direct: हर memory block exactly एक line में जा सकता है (block mod lines). Simple, पर conflicts.\n• Fully associative: कोई भी block कोई भी line में। Flexible, search महँगी।\n• k-way set associative: block एक SET में जाता है, उसकी k lines में से किसी में — आम समझौता।\n\nAverage access time = hit time + miss rate × miss penalty.",
      "CPU I/O devices से कैसे बात करता है:\n• Programmed I/O: CPU बार-बार device check करता है ('Ready हो? Ready हो?') — CPU time बर्बाद (busy waiting).\n• Interrupt-driven I/O: device ready होने पर CPU को tap करता है; CPU तब तक दूसरा काम करता है।\n• DMA (Direct Memory Access): DMA controller पूरे blocks device और memory के बीच ख़ुद भेजता है; CPU को सिर्फ़ start और end पर बताया जाता है। बड़े transfers के लिए best (disk, network)."
    ],
    "remember": [
      "Fetch: MAR ← PC; MDR ← Memory[MAR]; IR ← MDR; PC ← PC + 1. Address bus n bits → 2ⁿ locations.",
      "Immediate = operand के लिए 0 extra memory access, direct = 1, indirect = 2.",
      "RISC → simple, fixed, registers, hardwired, pipeline. CISC → complex, variable, memory operands, microprogrammed.",
      "Pipeline time = (k + n − 1) × cycle. Max speed-up = k (stages की गिनती). RAW असली data hazard है।",
      "Address = Tag | Line (या Set) | Word offset. Direct: line = block mod L. Set-associative: set = block mod S.",
      "Efficiency में Programmed (polling) < Interrupt < DMA. DMA modes: burst, cycle stealing, transparent."
    ]
  }
};
