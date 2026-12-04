import { AR_OPTIONS, type Pack } from "../types";

/** SE, digital logic, COA, security, web, programming, DW/DM, cloud. */
export const QB_CORE2: Pack = {
  questions: [
    // SDLC
    ["se-sdlc", "Which process model explicitly includes risk analysis in every cycle?", ["Waterfall", "Spiral", "V-model", "RAD"], 1, "Boehm's spiral model has a risk-analysis quadrant in each loop."],
    ["se-sdlc", "Basic COCOMO effort for an organic project of 10 KLOC (a = 2.4, b = 1.05) is about:", ["24 PM", "26.9 PM", "30 PM", "36 PM"], 1, "2.4 × 10^1.05 = 2.4 × 11.22 ≈ 26.9 person-months.", "num"],
    ["se-sdlc", "Arrange cohesion from best to worst:\n1. Logical  2. Functional  3. Coincidental  4. Sequential", ["2, 4, 1, 3", "4, 2, 1, 3", "2, 1, 4, 3", "2, 4, 3, 1"], 0, "Functional > sequential > communicational > procedural > temporal > logical > coincidental.", "order"],
    ["se-sdlc", "Match the maintenance type:\n(a) Fixing a reported bug (b) Updating for a new OS version (c) Adding a feature users asked for (d) Refactoring to avoid future problems\n(i) Adaptive (ii) Preventive (iii) Corrective (iv) Perfective", ["a-iii, b-i, c-iv, d-ii", "a-i, b-iii, c-iv, d-ii", "a-iii, b-iv, c-i, d-ii", "a-iii, b-i, c-ii, d-iv"], 0, "Bug fix = corrective; environment change = adaptive; enhancement = perfective; future-proofing = preventive.", "match"],
    ["se-sdlc", "Consider the statements:\nI. The SRS describes WHAT the system must do.\nII. Low coupling and high cohesion are desirable.\nIII. The waterfall model handles changing requirements well.\nWhich are correct?", ["I and II only", "II and III only", "I and III only", "All three"], 0, "Waterfall is rigid; it suits stable requirements only.", "stmt"],
    ["se-sdlc", `Assertion (A): Prototyping is useful when requirements are unclear.\nReason (R): Users can react to a working model and clarify what they need.`, AR_OPTIONS, 0, "Feedback on the prototype clarifies requirements — R explains A.", "ar"],
    ["se-sdlc", "In Scrum, who owns and prioritises the product backlog?", ["Scrum Master", "Product Owner", "Development team", "Project manager"], 1, "The Product Owner maximises product value via the backlog."],
    ["se-sdlc", "Which coupling is considered the WORST?", ["Data coupling", "Stamp coupling", "Control coupling", "Content coupling"], 3, "Content coupling (one module modifying another's internals) is the worst."],
    ["se-sdlc", "Function points measure software size based on:", ["Lines of code", "User-visible functionality (inputs, outputs, inquiries, files, interfaces)", "Number of developers", "Execution time"], 1, "FP is language-independent and based on functionality."],
    ["se-sdlc", "Which phase usually has the highest share of total life-cycle cost?", ["Design", "Coding", "Testing", "Maintenance"], 3, "Maintenance typically takes the largest share of total cost."],

    // testing
    ["se-testing", "A control-flow graph has 11 edges and 9 nodes. Its cyclomatic complexity is:", ["2", "3", "4", "20"], 2, "V(G) = E − N + 2 = 11 − 9 + 2 = 4.", "num"],
    ["se-testing", "A function has 3 'if' statements and one 'while' loop (no compound conditions). Cyclomatic complexity:", ["3", "4", "5", "6"], 2, "Decision points + 1 = 4 + 1 = 5.", "num"],
    ["se-testing", "Boundary value analysis (single-fault, normal BVA) for a function of 2 input variables needs how many test cases?", ["5", "8", "9", "13"], 2, "4n + 1 = 9.", "num"],
    ["se-testing", "Match the test level with who usually performs it:\n(a) Unit (b) Integration (c) System (d) Acceptance\n(i) Customer / end users (ii) Developer (iii) Independent test team on the full product (iv) Developers/testers combining modules", ["a-ii, b-iv, c-iii, d-i", "a-iv, b-ii, c-iii, d-i", "a-ii, b-iii, c-iv, d-i", "a-i, b-iv, c-iii, d-ii"], 0, "Unit by developers, integration combines modules, system by a test team, acceptance by the customer.", "match"],
    ["se-testing", "Consider the statements:\nI. Stubs are used in top-down integration.\nII. Drivers are used in bottom-up integration.\nIII. Beta testing is done at the developer's site.\nWhich are correct?", ["I and II only", "II and III only", "I and III only", "All three"], 0, "Beta testing is at the customer's site; alpha at the developer's.", "stmt"],
    ["se-testing", `Assertion (A): Exhaustive testing is usually impossible.\nReason (R): The number of input combinations and paths in real programs is practically infinite.`, AR_OPTIONS, 0, "Combinatorial explosion makes testing everything impossible — R explains A.", "ar"],
    ["se-testing", "Arrange the CMMI maturity levels from 1 to 5:\n1. Defined  2. Optimizing  3. Initial  4. Managed  5. Quantitatively managed", ["3, 4, 1, 5, 2", "3, 1, 4, 5, 2", "4, 3, 1, 5, 2", "3, 4, 5, 1, 2"], 0, "Initial → Managed → Defined → Quantitatively Managed → Optimizing.", "order"],
    ["se-testing", "Which UML diagram shows the time-ordered exchange of messages between objects?", ["Class diagram", "Sequence diagram", "Use-case diagram", "Deployment diagram"], 1, "Sequence diagrams show interactions along lifelines over time."],
    ["se-testing", "Re-running earlier tests after a change to check nothing broke is called:", ["Smoke testing", "Regression testing", "Stress testing", "Alpha testing"], 1, "Regression testing protects against side effects of changes."],
    ["se-testing", "'Are we building the product right?' describes:", ["Validation", "Verification", "Certification", "Acceptance"], 1, "Verification checks conformance to the specification; validation checks user needs."],

    // digital logic
    ["digital-logic", "(10110.101)₂ in decimal is:", ["22.625", "22.5", "21.625", "26.625"], 0, "10110 = 22; .101 = 0.5 + 0.125 = 0.625.", "num"],
    ["digital-logic", "The 8-bit 2's complement representation of −20 is:", ["11101100", "11101011", "10010100", "01101100"], 0, "+20 = 00010100 → invert 11101011 → +1 = 11101100.", "num"],
    ["digital-logic", "The range of an 8-bit 2's complement number is:", ["−127 to +127", "−128 to +127", "−128 to +128", "0 to 255"], 1, "−2⁷ to 2⁷ − 1.", "num"],
    ["digital-logic", "Simplify F(A, B, C) = Σm(1, 3, 5, 7).", ["A", "B", "C", "A'C"], 2, "All minterms have C = 1, so F = C.", "num"],
    ["digital-logic", "Match the gate with the minimum number of NAND gates needed:\n(a) NOT (b) AND (c) OR (d) XOR\n(i) 3 (ii) 1 (iii) 4 (iv) 2", ["a-ii, b-iv, c-i, d-iii", "a-iv, b-ii, c-i, d-iii", "a-ii, b-i, c-iv, d-iii", "a-ii, b-iv, c-iii, d-i"], 0, "NOT 1, AND 2, OR 3, XOR 4.", "match"],
    ["digital-logic", "Consider the statements:\nI. NAND and NOR are universal gates.\nII. A + A'B = A + B.\nIII. (AB)' = A' · B'.\nWhich are correct?", ["I and II only", "II and III only", "I and III only", "All three"], 0, "De Morgan: (AB)' = A' + B', so III is false.", "stmt"],
    ["digital-logic", "How many select lines does a 64-to-1 multiplexer need?", ["4", "5", "6", "8"], 2, "2ⁿ = 64 → n = 6.", "num"],
    ["digital-logic", `Assertion (A): A level-triggered JK flip-flop with J = K = 1 can suffer from the race-around condition.\nReason (R): While the clock stays high, the output keeps toggling many times.`, AR_OPTIONS, 0, "Repeated toggling during a long clock pulse IS the race-around condition (fixed by master–slave or edge triggering) — R explains A.", "ar"],
    ["digital-logic", "Minimum number of flip-flops for a mod-12 counter:", ["3", "4", "6", "12"], 1, "2⁴ = 16 ≥ 12 > 2³.", "num"],
    ["digital-logic", "(3F)₁₆ in octal is:", ["77", "63", "75", "37"], 0, "3F = 0011 1111 = 111 111 (grouping in 3s) = 77₈.", "num"],

    // COA
    ["coa-arch", "A 4-stage pipeline (1 ns per stage) executes 100 instructions. Total time with pipelining:", ["100 ns", "103 ns", "104 ns", "400 ns"], 1, "(k + n − 1) = 4 + 100 − 1 = 103 cycles.", "num"],
    ["coa-arch", "Cache hit time 5 ns, miss penalty 100 ns, hit rate 95%. Average memory access time:", ["10 ns", "9.75 ns", "15 ns", "5.25 ns"], 0, "5 + 0.05 × 100 = 10 ns.", "num"],
    ["coa-arch", "Direct-mapped cache with 64 lines. Memory block 200 maps to line:", ["8", "12", "3", "136"], 0, "200 mod 64 = 8.", "num"],
    ["coa-arch", "Match the addressing mode:\n(a) MOV R1, #5 (b) MOV R1, 5000 (c) MOV R1, @5000 (d) MOV R1, (R2)\n(i) Indirect (ii) Immediate (iii) Register indirect (iv) Direct", ["a-ii, b-iv, c-i, d-iii", "a-iv, b-ii, c-i, d-iii", "a-ii, b-i, c-iv, d-iii", "a-ii, b-iv, c-iii, d-i"], 0, "#5 immediate; 5000 direct; @5000 memory indirect; (R2) register indirect.", "match"],
    ["coa-arch", "Consider the statements:\nI. RISC processors usually use hardwired control.\nII. CISC instructions are fixed-length.\nIII. Pipelining is easier in RISC.\nWhich are correct?", ["I and II only", "I and III only", "II and III only", "All three"], 1, "CISC instructions are variable-length.", "stmt"],
    ["coa-arch", `Assertion (A): DMA improves performance for large data transfers.\nReason (R): The CPU is interrupted only at the start and end of a block transfer.`, AR_OPTIONS, 0, "The DMA controller moves the block itself — R explains A.", "ar"],
    ["coa-arch", "Arrange the instruction cycle:\n1. Execute  2. Decode  3. Fetch  4. Store result", ["3, 2, 1, 4", "2, 3, 1, 4", "3, 1, 2, 4", "1, 3, 2, 4"], 0, "Fetch → decode → execute → write back.", "order"],
    ["coa-arch", "A system with a 24-bit address bus (byte-addressable) can address:", ["16 KB", "16 MB", "4 GB", "24 MB"], 1, "2²⁴ bytes = 16 MB.", "num"],
    ["coa-arch", "A read-after-write (RAW) hazard is a:", ["Structural hazard", "Data hazard", "Control hazard", "Branch hazard"], 1, "An instruction needs a result not yet produced — data dependence."],
    ["coa-arch", "The register that holds the address of the next instruction is the:", ["MAR", "MDR", "IR", "PC"], 3, "Program Counter."],

    // crypto
    ["sec-crypto", "RSA with p = 5, q = 11, e = 3. The private key d is:", ["7", "27", "13", "23"], 1, "n = 55, φ = 40; 3 × 27 = 81 ≡ 1 (mod 40) → d = 27.", "num"],
    ["sec-crypto", "For n users communicating pairwise with symmetric keys, how many keys are needed for n = 20?", ["40", "190", "380", "20"], 1, "n(n − 1)/2 = 20 × 19 / 2 = 190.", "num"],
    ["sec-crypto", "Match the algorithm with its type:\n(a) AES (b) RSA (c) SHA-256 (d) Diffie-Hellman\n(i) Key exchange (ii) Symmetric block cipher (iii) Hash function (iv) Asymmetric encryption", ["a-ii, b-iv, c-iii, d-i", "a-iv, b-ii, c-iii, d-i", "a-ii, b-iii, c-iv, d-i", "a-ii, b-iv, c-i, d-iii"], 0, "AES symmetric, RSA public-key, SHA-256 hash, Diffie-Hellman key exchange.", "match"],
    ["sec-crypto", "Consider the statements:\nI. A digital signature provides non-repudiation.\nII. A hash function is reversible.\nIII. AES supports 128, 192 and 256-bit keys.\nWhich are correct?", ["I and II only", "I and III only", "II and III only", "All three"], 1, "Hash functions are one-way.", "stmt"],
    ["sec-crypto", `Assertion (A): HTTPS uses both asymmetric and symmetric cryptography.\nReason (R): Asymmetric cryptography is used to set up a session key, and symmetric cryptography encrypts the bulk data efficiently.`, AR_OPTIONS, 0, "Hybrid design — R explains A.", "ar"],
    ["sec-crypto", "DES uses a key of effective length:", ["40 bits", "56 bits", "64 bits", "128 bits"], 1, "64-bit key with 8 parity bits → 56 effective bits."],
    ["sec-crypto", "To verify Alice's digital signature, Bob uses:", ["Bob's private key", "Alice's private key", "Alice's public key", "Bob's public key"], 2, "Signatures are created with the sender's private key and verified with her public key."],
    ["sec-crypto", "Which component issues digital certificates in a PKI?", ["Registration server", "Certificate Authority", "Key Distribution Centre", "Firewall"], 1, "The CA signs certificates binding identities to public keys."],
    ["sec-crypto", "Kerberos authentication is based on:", ["Public-key certificates", "Tickets issued by a trusted KDC using symmetric keys", "Biometrics", "One-time passwords only"], 1, "Kerberos uses an Authentication Server and Ticket-Granting Server."],
    ["sec-crypto", "The number of rounds in AES-128 is:", ["10", "12", "14", "16"], 0, "AES-128: 10 rounds; 192: 12; 256: 14.", "num"],

    // threats
    ["sec-threats", "Match the malware with its behaviour:\n(a) Worm (b) Trojan (c) Ransomware (d) Rootkit\n(i) Hides deep in the system to keep control (ii) Self-replicates across networks (iii) Disguises as useful software (iv) Encrypts files for a payment", ["a-ii, b-iii, c-iv, d-i", "a-iii, b-ii, c-iv, d-i", "a-ii, b-iv, c-iii, d-i", "a-ii, b-iii, c-i, d-iv"], 0, "Worm spreads itself; Trojan disguises; ransomware extorts; rootkit hides.", "match"],
    ["sec-threats", "Which defence best prevents SQL injection?", ["Longer passwords", "Parameterised (prepared) queries", "Antivirus software", "Disabling cookies"], 1, "Parameters keep user input as data, never as SQL code."],
    ["sec-threats", "Consider the statements:\nI. A passive attack modifies data in transit.\nII. Traffic analysis is a passive attack.\nIII. A replay attack is an active attack.\nWhich are correct?", ["I and II only", "II and III only", "I and III only", "All three"], 1, "Passive attacks only observe; modification is active.", "stmt"],
    ["sec-threats", `Assertion (A): An IPS can block attacks automatically, unlike a basic IDS.\nReason (R): An IPS sits inline in the traffic path.`, AR_OPTIONS, 0, "Being inline lets it drop malicious traffic — R explains A.", "ar"],
    ["sec-threats", "Which section of the IT Act 2000 deals with identity theft?", ["Section 43", "Section 66C", "Section 66F", "Section 67"], 1, "66C identity theft; 66D cheating by personation; 66F cyber terrorism."],
    ["sec-threats", "Phishing through SMS messages is called:", ["Vishing", "Smishing", "Whaling", "Pharming"], 1, "SMS phishing = smishing; voice = vishing; targeting executives = whaling."],
    ["sec-threats", "A network zone that hosts public servers between the internet and the internal LAN is a:", ["VPN", "DMZ", "VLAN", "Honeypot"], 1, "The demilitarised zone isolates public-facing servers."],
    ["sec-threats", "Arrange the firewall types roughly by depth of inspection (least to most):\n1. Application-level gateway  2. Packet filter  3. Stateful inspection", ["2, 3, 1", "3, 2, 1", "2, 1, 3", "1, 3, 2"], 0, "Packet filter (headers) → stateful (connection state) → application gateway (content).", "order"],
    ["sec-threats", "Indian government agency that responds to cyber-security incidents:", ["NCIIPC", "CERT-In", "NIC", "UIDAI"], 1, "CERT-In (Indian Computer Emergency Response Team) under MeitY."],
    ["sec-threats", "A DDoS attack mainly affects:", ["Confidentiality", "Integrity", "Availability", "Non-repudiation"], 2, "It overwhelms services so legitimate users cannot reach them."],

    // web
    ["web-basics", "Which CSS selector has the highest specificity?", ["p", ".note", "#main", "div p"], 2, "ID selectors beat class and element selectors."],
    ["web-basics", "Match:\n(a) <ol> (b) <a> (c) <img> (d) <table>\n(i) Hyperlink (ii) Ordered list (iii) Tabular data (iv) Image", ["a-ii, b-i, c-iv, d-iii", "a-i, b-ii, c-iv, d-iii", "a-ii, b-iv, c-i, d-iii", "a-iii, b-i, c-iv, d-ii"], 0, "<ol> numbered list, <a> link, <img> image, <table> table.", "match"],
    ["web-basics", "Consider the statements:\nI. XML tags are user-defined.\nII. HTML is case-sensitive in tag names.\nIII. JSON is commonly used by REST APIs.\nWhich are correct?", ["I and II only", "I and III only", "II and III only", "All three"], 1, "HTML tag names are not case-sensitive; XML is.", "stmt"],
    ["web-basics", `Assertion (A): REST services are generally lighter than SOAP services.\nReason (R): REST uses plain HTTP methods and lightweight formats such as JSON instead of XML envelopes.`, AR_OPTIONS, 0, "Less wrapping and simpler messages — R explains A.", "ar"],
    ["web-basics", "In the URL https://bank.in:8443/loans?type=home#rates, the query string is:", ["/loans", "type=home", "rates", "8443"], 1, "The query follows '?'.", "output"],
    ["web-basics", "Which HTML5 element is used for drawing graphics with JavaScript?", ["<svg> only", "<canvas>", "<draw>", "<graphic>"], 1, "<canvas> provides a scriptable bitmap surface."],
    ["web-basics", "JavaScript code runs mainly on the:", ["Database server", "Client browser (and also on servers with Node.js)", "DNS server", "Router"], 1, "JavaScript is client-side scripting; Node.js also runs it on servers."],
    ["web-basics", "The DOM represents a web page as a:", ["Flat string", "Tree of objects", "Relational table", "Queue"], 1, "Document Object Model = tree of nodes scripts can modify."],
    ["web-basics", "SOAP web services describe their interface using:", ["WSDL", "JSON Schema", "CSS", "UDDI only"], 0, "Web Services Description Language."],
    ["web-basics", "The World Wide Web was invented by:", ["Vint Cerf", "Tim Berners-Lee", "Bill Gates", "Marc Andreessen"], 1, "Tim Berners-Lee at CERN, 1989."],

    // C
    ["prog-c", "What is printed?\nint x = 5;\nprintf(\"%d %d\", x++, ++x);", ["5 7", "6 6", "Undefined behaviour", "5 6"], 2, "Modifying x twice without a sequence point between the arguments is undefined behaviour in C.", "output"],
    ["prog-c", "What is printed?\nint a[] = {1, 2, 3, 4, 5};\nint *p = a + 2;\nprintf(\"%d %d\", *p, *(p - 1));", ["3 2", "2 1", "3 4", "4 3"], 0, "p points to a[2] = 3; p − 1 points to a[1] = 2.", "output"],
    ["prog-c", "What is printed?\nint i;\nfor (i = 0; i < 5; i++);\nprintf(\"%d\", i);", ["4", "5", "0 1 2 3 4", "Compile error"], 1, "The semicolon makes the loop body empty; i ends at 5.", "output"],
    ["prog-c", "What is printed?\nint f(int n) { return n <= 1 ? 1 : n * f(n - 1); }\nprintf(\"%d\", f(5));", ["24", "120", "5", "720"], 1, "Factorial of 5 = 120.", "output"],
    ["prog-c", "Consider the statements:\nI. A static local variable keeps its value between calls.\nII. calloc initialises memory to zero.\nIII. The size of a union is the sum of its members' sizes.\nWhich are correct?", ["I and II only", "II and III only", "I and III only", "All three"], 0, "A union's size is that of its largest member (plus padding).", "stmt"],
    ["prog-c", "Match:\n(a) malloc (b) calloc (c) realloc (d) free\n(i) Resizes a block (ii) Releases memory (iii) Allocates uninitialised memory (iv) Allocates zero-initialised memory", ["a-iii, b-iv, c-i, d-ii", "a-iv, b-iii, c-i, d-ii", "a-iii, b-i, c-iv, d-ii", "a-iii, b-iv, c-ii, d-i"], 0, "malloc uninitialised, calloc zeroed, realloc resizes, free releases.", "match"],
    ["prog-c", "What is printed?\nchar s[] = \"exam\";\nprintf(\"%d %d\", (int)sizeof(s), (int)strlen(s));", ["4 4", "5 4", "4 5", "5 5"], 1, "sizeof counts the terminating '\\0' (5); strlen does not (4).", "output"],
    ["prog-c", `Assertion (A): In C, arguments are passed by value.\nReason (R): A function receives a copy of each argument, so changes to the parameter do not affect the caller's variable.`, AR_OPTIONS, 0, "R describes exactly what call-by-value means — R explains A.", "ar"],
    ["prog-c", "What is printed?\nint x = 10;\nprintf(\"%d\", x > 5 ? x < 8 ? 1 : 2 : 3);", ["1", "2", "3", "10"], 1, "x > 5 is true → evaluate x < 8 ? 1 : 2 → false → 2.", "output"],
    ["prog-c", "What is printed?\nint i = 0;\nwhile (i < 10) { i += 3; }\nprintf(\"%d\", i);", ["9", "10", "12", "3"], 2, "i: 3, 6, 9, 12 — the loop stops once i = 12.", "output"],

    // OOP
    ["prog-oop", "Which feature allows the same function name with different parameter lists in one class?", ["Overriding", "Overloading", "Encapsulation", "Inheritance"], 1, "Function overloading = compile-time polymorphism."],
    ["prog-oop", "Match:\n(a) Encapsulation (b) Abstraction (c) Inheritance (d) Polymorphism\n(i) One interface, many forms (ii) Reusing a parent class (iii) Hiding implementation complexity (iv) Bundling data with methods and hiding data", ["a-iv, b-iii, c-ii, d-i", "a-iii, b-iv, c-ii, d-i", "a-iv, b-ii, c-iii, d-i", "a-iv, b-iii, c-i, d-ii"], 0, "Standard definitions of the four OOP pillars.", "match"],
    ["prog-oop", "Consider the statements:\nI. Java supports multiple inheritance of classes.\nII. A Java class can implement several interfaces.\nIII. C++ resolves the diamond problem with virtual inheritance.\nWhich are correct?", ["I and II only", "II and III only", "I and III only", "All three"], 1, "Java does not allow a class to extend more than one class.", "stmt"],
    ["prog-oop", `Assertion (A): An abstract class cannot be instantiated.\nReason (R): It may contain abstract (pure virtual) methods without implementations.`, AR_OPTIONS, 0, "Objects need implementations of all methods — R explains A.", "ar"],
    ["prog-oop", "What is printed (C++)?\nclass A { public: A(){cout<<\"A\";} ~A(){cout<<\"a\";} };\nclass B : public A { public: B(){cout<<\"B\";} ~B(){cout<<\"b\";} };\nint main(){ B obj; }", ["ABba", "BAab", "ABab", "BAba"], 0, "Base constructor first, derived destructor first: A B b a.", "output"],
    ["prog-oop", "In C++, the default access specifier for members of a class is:", ["public", "private", "protected", "friend"], 1, "class defaults to private; struct defaults to public."],
    ["prog-oop", "Runtime polymorphism in C++ is achieved through:", ["Function overloading", "Operator overloading", "Virtual functions", "Templates"], 2, "Virtual functions are resolved at run time via the vtable."],
    ["prog-oop", "Which Java component converts bytecode into machine code at run time for speed?", ["javac", "JIT compiler", "Classloader", "Garbage collector"], 1, "The Just-In-Time compiler inside the JVM."],
    ["prog-oop", "Arrange from outermost to innermost:\n1. JVM  2. JDK  3. JRE", ["2, 3, 1", "3, 2, 1", "1, 3, 2", "2, 1, 3"], 0, "JDK contains the JRE, which contains the JVM.", "order"],
    ["prog-oop", "A constructor that creates an object from another object of the same class is a:", ["Default constructor", "Copy constructor", "Parameterised constructor", "Destructor"], 1, "Copy constructor: ClassName(const ClassName&)."],

    // DW/DM
    ["dwdm", "100 transactions: 25 contain milk, 10 contain milk and bread. Confidence of milk → bread:", ["10%", "25%", "40%", "60%"], 2, "Confidence = 10/25 = 40%; support = 10%.", "num"],
    ["dwdm", "Match the OLAP operation:\n(a) Roll-up (b) Drill-down (c) Slice (d) Pivot\n(i) Rotate the view (ii) Summarise to a higher level (iii) Fix one dimension (iv) Go to finer detail", ["a-ii, b-iv, c-iii, d-i", "a-iv, b-ii, c-iii, d-i", "a-ii, b-iii, c-iv, d-i", "a-ii, b-iv, c-i, d-iii"], 0, "Standard OLAP operation definitions.", "match"],
    ["dwdm", "Consider the statements:\nI. A data warehouse is non-volatile.\nII. OLTP systems store mostly historical data.\nIII. A snowflake schema normalises dimension tables.\nWhich are correct?", ["I and II only", "I and III only", "II and III only", "All three"], 1, "OLTP holds current operational data; OLAP/warehouses hold history.", "stmt"],
    ["dwdm", `Assertion (A): Clustering is unsupervised learning.\nReason (R): Clustering groups data without predefined class labels.`, AR_OPTIONS, 0, "No labels = unsupervised — R explains A.", "ar"],
    ["dwdm", "Arrange the KDD process:\n1. Data mining  2. Data cleaning  3. Pattern evaluation  4. Data transformation", ["2, 4, 1, 3", "4, 2, 1, 3", "2, 1, 4, 3", "1, 2, 4, 3"], 0, "Cleaning → (integration, selection) → transformation → mining → evaluation → presentation.", "order"],
    ["dwdm", "Min-max normalise 30 to [0, 1] when the data range is 10 to 60:", ["0.3", "0.4", "0.5", "0.6"], 1, "(30 − 10)/(60 − 10) = 20/50 = 0.4.", "num"],
    ["dwdm", "Apriori's key property is:", ["Every superset of a frequent itemset is frequent", "Every subset of a frequent itemset is frequent", "All itemsets are frequent", "Confidence is always 100%"], 1, "Anti-monotone (downward closure) property."],
    ["dwdm", "k-means clustering requires as input:", ["Class labels", "The number of clusters k", "A decision tree", "Association rules"], 1, "k must be chosen in advance."],
    ["dwdm", "HDFS default replication factor is:", ["1", "2", "3", "4"], 2, "Each block is stored on 3 DataNodes by default."],
    ["dwdm", "Which is a supervised classification algorithm?", ["k-means", "Apriori", "Decision tree (ID3)", "DBSCAN"], 2, "Decision trees learn from labelled data."],

    // cloud
    ["cloud", "Match the example with its model:\n(a) Gmail (b) AWS EC2 virtual machine (c) Google App Engine (d) Servers in the bank's own data centre, bought and run by the bank\n(i) IaaS (ii) PaaS (iii) SaaS (iv) On-premises (not cloud)", ["a-iii, b-i, c-ii, d-iv", "a-i, b-iii, c-ii, d-iv", "a-iii, b-ii, c-i, d-iv", "a-ii, b-i, c-iii, d-iv"], 0, "Gmail SaaS; EC2 IaaS; App Engine PaaS; own hardware = on-premises.", "match"],
    ["cloud", "Consider the statements:\nI. A Type 1 hypervisor runs directly on hardware.\nII. Containers share the host OS kernel.\nIII. VirtualBox is a Type 1 hypervisor.\nWhich are correct?", ["I and II only", "II and III only", "I and III only", "All three"], 0, "VirtualBox is a Type 2 (hosted) hypervisor.", "stmt"],
    ["cloud", `Assertion (A): RTGS is suitable for large-value urgent transfers.\nReason (R): RTGS settles each transaction individually in real time with a minimum of ₹2 lakh.`, AR_OPTIONS, 0, "Real-time gross settlement for high values — R explains A.", "ar"],
    ["cloud", "Which cloud characteristic lets resources scale up and down automatically with demand?", ["Resource pooling", "Rapid elasticity", "Measured service", "Broad network access"], 1, "Rapid elasticity (NIST)."],
    ["cloud", "UPI was developed by:", ["RBI", "NPCI", "SBI", "SEBI"], 1, "National Payments Corporation of India launched UPI in 2016."],
    ["cloud", "Arrange by amount of infrastructure the customer manages (most to least):\n1. SaaS  2. IaaS  3. PaaS", ["2, 3, 1", "1, 3, 2", "3, 2, 1", "2, 1, 3"], 0, "IaaS (customer manages OS and apps) → PaaS (apps) → SaaS (nothing).", "order"],
    ["cloud", "Which deployment model is shared by several organisations with common concerns?", ["Public", "Private", "Community", "Hybrid"], 2, "Community cloud (e.g. a government cloud)."],
    ["cloud", "In blockchain, each block stores the hash of:", ["The next block", "The previous block", "All transactions ever", "The miner's password"], 1, "Hash-chaining links each block to the previous one."],
    ["cloud", "NEFT settles transactions:", ["In real time individually", "In half-hourly batches", "Only on weekdays", "Only above ₹2 lakh"], 1, "NEFT is batch-settled (24×7 since December 2019)."],
    ["cloud", "Lightweight publish/subscribe protocol widely used in IoT:", ["SMTP", "MQTT", "FTP", "SNMP"], 1, "MQTT runs over TCP with brokers and topics."],
  ],
};
