import type { EasySection } from "./types";

export const SEC_WEB_EASY: Record<string, EasySection[]> = {
  "sec-crypto": [
    {
      simple: "Security has three goals — the CIA triad:\n• Confidentiality: only the right people can read it (your account balance).\n• Integrity: nobody can secretly change it (the amount in a transfer).\n• Availability: it works when needed (net banking at midnight).\nAlso: authentication (proving who you are), non-repudiation (you can't deny you sent it).\n\nAttacks break one of these: eavesdropping hits confidentiality, tampering hits integrity, DoS hits availability.",
      solved: {
        problem: "Which goal is attacked? (a) A hacker reads customer emails. (b) A fraudster changes a transfer from ₹1,000 to ₹10,000. (c) The bank website is flooded and goes down.",
        steps: ["(a) Data seen by an outsider → Confidentiality.", "(b) Data altered → Integrity.", "(c) Service unusable → Availability."],
        answer: "C, I, A.",
      },
      remember: "Interception → confidentiality, modification/fabrication → integrity/authenticity, interruption → availability.",
    },
    {
      simple: "Symmetric encryption uses ONE shared secret key to lock and unlock — like one key for a house that both of you have. Fast, used for bulk data. The problem: how to share the key safely.\n• DES: 56-bit key, 64-bit block, 16 rounds — now broken.\n• 3DES: DES three times (112/168-bit key).\n• AES: 128-bit block, 128/192/256-bit keys (10/12/14 rounds) — today's standard.\nBlock cipher = encrypts fixed-size blocks (AES). Stream cipher = encrypts bit by bit / byte by byte (RC4).",
      solved: {
        problem: "How many keys are needed for 10 people to talk privately in pairs using symmetric keys? Using asymmetric keys?",
        steps: [
          "Symmetric: one key per pair = n(n − 1)/2 = 10 × 9 / 2 = 45.",
          "Asymmetric: each person needs one key pair = 2n = 20 keys.",
        ],
        answer: "45 symmetric keys; 20 asymmetric keys (10 pairs).",
      },
      remember: "DES 56-bit key / 64-bit block / 16 rounds. AES block 128, keys 128/192/256, rounds 10/12/14.",
    },
    {
      simple: "Asymmetric encryption uses a PAIR of keys: a public key (share with everyone — like an open letterbox slot) and a private key (only you — the letterbox key). Anything locked with the public key can be opened only with the private key.\n\nRSA steps: choose primes p, q → n = p·q → φ = (p−1)(q−1) → choose e coprime to φ → find d with e·d ≡ 1 (mod φ). Public key (e, n), private key (d, n). Encrypt C = Mᵉ mod n; decrypt M = Cᵈ mod n.\n\nDiffie-Hellman lets two people agree on a shared secret over an open channel (key exchange, not encryption).",
      solved: {
        problem: "RSA with p = 3, q = 11, e = 7. Find d and encrypt M = 5.",
        steps: [
          "n = 3 × 11 = 33. φ = 2 × 10 = 20.",
          "Find d with 7d ≡ 1 (mod 20): 7 × 3 = 21 ≡ 1 → d = 3.",
          "C = 5⁷ mod 33. 5² = 25; 5⁴ = 625 mod 33 = 625 − 594 = 31; 5⁷ = 5⁴ × 5² × 5 = 31 × 25 × 5 = 3875; 3875 mod 33 = 3875 − 3861 = 14.",
          "Check: 14³ = 2744; 2744 mod 33 = 2744 − 2739 = 5 ✓.",
        ],
        answer: "d = 3; ciphertext C = 14.",
      },
      remember: "Encrypt with the receiver's PUBLIC key; sign with your own PRIVATE key. RSA security = difficulty of factoring n.",
    },
    {
      simple: "A hash function turns any data into a short fixed-size 'fingerprint'. Change one letter and the fingerprint changes completely; you can't go back from the hash to the data. Used to check integrity and store passwords. MD5 (128-bit) and SHA-1 (160-bit) are broken; use SHA-256.\n\nMAC = hash + a secret key → proves integrity AND that it came from someone with the key (HMAC).\n\nDigital signature: hash the message, then encrypt the hash with your PRIVATE key. Anyone can verify with your public key → gives authentication, integrity and non-repudiation.",
      solved: {
        problem: "Alice signs a message for Bob. Which key does Alice use, and which key does Bob use to verify?",
        steps: [
          "Signing must be something only Alice can do → Alice's private key.",
          "Verifying must be possible for anyone → Alice's public key.",
        ],
        answer: "Sign with Alice's private key; verify with Alice's public key.",
      },
      remember: "Hash = integrity. MAC = integrity + authentication (shared key). Signature = integrity + authentication + non-repudiation.",
    },
    {
      simple: "PKI (Public Key Infrastructure) answers: 'Is this public key really the bank's?' A trusted Certificate Authority (CA) signs a digital certificate (X.509) that binds a name to a public key — like a passport issued by the government.\n\nSSL/TLS (the padlock in HTTPS): the browser checks the server's certificate, they agree on a session key using asymmetric crypto, then encrypt the data with fast symmetric crypto.\n\nIPsec secures traffic at the network layer (VPNs): AH gives integrity/authentication, ESP adds encryption. Kerberos is a ticket-based login system using a trusted third party (KDC) and symmetric keys.",
      solved: {
        problem: "In HTTPS, why are both asymmetric and symmetric encryption used?",
        steps: [
          "Asymmetric is slow but solves the key-sharing problem → used once in the handshake to agree on a session key.",
          "Symmetric is fast → used to encrypt all the actual data.",
        ],
        answer: "Asymmetric for the key exchange, symmetric for the bulk data (hybrid).",
      },
      remember: "TLS → transport layer (HTTPS 443). IPsec → network layer (AH, ESP; transport and tunnel modes). Kerberos → tickets, KDC = AS + TGS.",
    },
  ],
  "sec-threats": [
    {
      simple: "Malware = malicious software:\n• Virus: attaches to a file and spreads when the file is run (needs a host and a human action).\n• Worm: spreads BY ITSELF across the network (no host file needed).\n• Trojan: looks useful but does harm secretly — it does not self-replicate.\n• Ransomware: encrypts your files and demands payment.\n• Spyware / keylogger: secretly records what you do / type.\n• Rootkit: hides deep in the system to keep control. Backdoor: a secret way in.\n• Logic bomb: triggers on a condition or date.",
      solved: {
        problem: "Identify: (a) Free game that secretly steals passwords. (b) Program that copies itself to every PC on the LAN without user action. (c) Code that deletes data if an employee's name is removed from payroll.",
        steps: ["(a) Disguised as useful → Trojan.", "(b) Self-spreading over the network → Worm.", "(c) Triggered by a condition → Logic bomb."],
        answer: "Trojan, Worm, Logic bomb.",
      },
      remember: "Virus needs a host + user action. Worm self-spreads. Trojan disguises, doesn't replicate.",
    },
    {
      simple: "Common attacks:\n• Phishing: fake emails/sites to steal details. Spear phishing targets one person; whaling targets top bosses; vishing = voice calls; smishing = SMS.\n• DoS / DDoS: flooding a server so real users can't get in (DDoS uses many machines — a botnet).\n• MITM: the attacker secretly sits between two parties and reads/changes messages.\n• SQL injection: typing SQL code into an input box to trick the database. Fix: parameterised queries.\n• XSS: injecting a malicious script into a web page that runs in other users' browsers. Fix: encode output, validate input.",
      solved: {
        problem: "A login form builds the query: SELECT * FROM users WHERE name = '<input>'. An attacker types:  ' OR '1'='1 . What happens and how do you stop it?",
        steps: [
          "The query becomes: … WHERE name = '' OR '1'='1' .",
          "'1'='1' is always true → every row is returned → login bypassed.",
          "Fix: prepared statements / parameterised queries so input is treated as data, never as code.",
        ],
        answer: "SQL injection — prevent with parameterised queries and input validation.",
      },
      remember: "SQLi attacks the database; XSS attacks other users' browsers; CSRF tricks a logged-in user's browser into sending a request.",
    },
    {
      simple: "Passive attacks only WATCH — eavesdropping, traffic analysis. Data is not changed, so they are hard to detect; the defence is prevention (encryption).\n\nActive attacks CHANGE or disrupt things — masquerade (pretending to be someone), replay (re-sending captured messages), modification, denial of service. Easier to detect; the defence is detection and recovery.",
      solved: {
        problem: "Passive or active? (a) Traffic analysis (b) Replay attack (c) Release of message contents (d) Masquerade.",
        steps: ["(a) Just observing patterns → passive.", "(b) Resending captured data → active.", "(c) Reading content → passive.", "(d) Impersonation → active."],
        answer: "Passive: a, c. Active: b, d.",
      },
      remember: "Passive = release of contents + traffic analysis. Active = masquerade, replay, modification, DoS.",
    },
    {
      simple: "Network defences:\n• Firewall: a security guard at the gate, allowing or blocking traffic by rules. Types: packet filter (checks headers), stateful inspection (remembers connections), application-level gateway / proxy (understands the application).\n• IDS: an alarm — detects and alerts. IPS: also BLOCKS the attack.\n• DMZ: a separate zone between the internet and the internal network for public servers (web, mail).\n• VPN: an encrypted tunnel over the public internet so remote staff can reach the office network safely.",
      solved: {
        problem: "A bank's public web server must be reachable from the internet, but the core banking servers must not be. Where should the web server be placed?",
        steps: ["Public-facing servers go in a separate zone so that a compromise doesn't expose internal systems.", "That zone is the DMZ, with firewalls on both sides."],
        answer: "In the DMZ.",
      },
      remember: "IDS = detect (passive), IPS = prevent (inline). Signature-based detects known attacks; anomaly-based finds new ones (more false alarms).",
    },
    {
      simple: "India's main cyber law is the IT Act 2000 (amended 2008). It gives legal recognition to electronic records and digital signatures and punishes cyber crime. CERT-In is the national agency that responds to cyber-security incidents (organisations must report incidents to it within 6 hours under the 2022 directions).\n\nSections often asked: 43 (damage to a computer — compensation), 43A (failure to protect sensitive data), 65 (tampering with source code), 66 (hacking/computer offences), 66C (identity theft), 66D (cheating by personation), 66E (privacy violation), 66F (cyber terrorism — up to life imprisonment), 67 (obscene content), 69 (government power to intercept), 72 (breach of confidentiality).",
      solved: {
        problem: "Which section? (a) Someone uses another person's password to log in. (b) Fraudster pretends to be a bank officer on a call to cheat. (c) Cyber terrorism.",
        steps: ["(a) Using someone else's identity/password → 66C (identity theft).", "(b) Cheating by personation using a computer resource → 66D.", "(c) Cyber terrorism → 66F."],
        answer: "66C, 66D, 66F.",
      },
      remember: "IT Act 2000 → amended 2008. 66 = hacking, 66C = identity theft, 66D = personation, 66F = cyber terrorism. Section 66A was struck down by the Supreme Court in 2015.",
    },
  ],
  "web-basics": [
    {
      simple: "The Internet is the global network of networks (it started as ARPANET in 1969). The World Wide Web is one service ON the Internet — linked web pages — invented by Tim Berners-Lee in 1989 at CERN.\n\nA URL is a web address with parts: https://www.sbi.co.in:443/personal/loans?type=home#rates\n• Protocol (scheme): https\n• Domain (host): www.sbi.co.in\n• Port: 443 (usually hidden)\n• Path: /personal/loans\n• Query string: ?type=home\n• Fragment: #rates",
      solved: {
        problem: "In http://example.com:8080/docs/page.html?id=5#top identify the port, path, query and fragment.",
        steps: ["Port = 8080 (after the colon).", "Path = /docs/page.html.", "Query = id=5 (after ?).", "Fragment = top (after #)."],
        answer: "Port 8080, path /docs/page.html, query id=5, fragment top.",
      },
      remember: "Internet ≠ WWW. WWW = Tim Berners-Lee, 1989. First graphical browser = Mosaic (1993).",
    },
    {
      simple: "HTML (HyperText Markup Language) describes the STRUCTURE of a web page using tags: <h1> to <h6> headings, <p> paragraph, <a href> link, <img src> image, <table>, <form>, <ul>/<ol> lists.\n\nHTML5 added: semantic tags (<header>, <nav>, <section>, <article>, <footer>), <audio> and <video> without plugins, <canvas> for drawing, new input types (email, date, range), local storage, geolocation. The doctype is simply <!DOCTYPE html>.",
      solved: {
        problem: "Write the HTML for a link to sbi.co.in that opens in a new tab, and name the tag for a numbered list.",
        steps: ["Link tag: <a href=\"https://sbi.co.in\">.", "New tab: add target=\"_blank\".", "Numbered list = ordered list <ol> with <li> items."],
        answer: "<a href=\"https://sbi.co.in\" target=\"_blank\">SBI</a>; <ol>.",
      },
      remember: "HTML = structure, CSS = style, JS = behaviour. <br>, <img>, <hr>, <input> are empty (void) tags.",
    },
    {
      simple: "CSS styles the page (colours, fonts, layout). Three ways to add it: inline (style attribute), internal (<style> in the head), external (.css file).\n\nWhen rules conflict, priority (specificity) decides: !important > inline > ID (#) > class (.) / attribute / pseudo-class > element (p). If equal, the LATER rule wins.\n\nJavaScript makes pages interactive. The DOM (Document Object Model) is the page as a tree of objects that JS can read and change — e.g. document.getElementById('total').innerText = '₹500'.",
      solved: {
        problem: "<p id=\"x\" class=\"y\">Hi</p>. CSS: p {color: red} .y {color: blue} #x {color: green}. What colour is the text?",
        steps: ["Element selector (p) is weakest.", "Class (.y) beats element.", "ID (#x) beats class."],
        answer: "Green.",
      },
      remember: "Specificity: inline > ID > class > element. CSS = Cascading Style Sheets.",
    },
    {
      simple: "• HTML: DISPLAYS data with fixed, predefined tags; forgiving about errors.\n• XML: STORES and TRANSPORTS data with tags you invent yourself; strict — case-sensitive, every tag must close. Its structure can be defined by a DTD or XSD.\n• JSON: a lighter way to carry data as key–value pairs, { \"name\": \"Ravi\", \"age\": 25 } — smaller and faster than XML, the usual format for REST APIs.",
      solved: {
        problem: "Write the same record — a customer named Ravi, age 25 — in XML and in JSON.",
        steps: ["XML: <customer><name>Ravi</name><age>25</age></customer>", "JSON: {\"name\": \"Ravi\", \"age\": 25}"],
        answer: "As above — JSON is shorter.",
      },
      remember: "XML = user-defined tags, well-formed (properly nested, closed, one root). XML validated by DTD/XSD.",
    },
    {
      simple: "Client-side scripts run in YOUR browser (JavaScript) — instant feedback like checking a form. Server-side scripts run on the web server (PHP, Java/JSP, Python, ASP.NET, Node.js) — they talk to the database and build the page.\n\nWeb services let programs talk to each other over the web:\n• SOAP: a strict protocol using XML messages, WSDL describes the service; heavy but formal (used in banking).\n• REST: an architectural style using normal HTTP methods (GET, POST, PUT, DELETE) on resources/URLs, usually with JSON; light and stateless.",
      solved: {
        problem: "A REST API manages accounts. Which HTTP method for: (a) read account 7 (b) create an account (c) delete account 7?",
        steps: ["(a) Read → GET /accounts/7.", "(b) Create → POST /accounts.", "(c) Remove → DELETE /accounts/7."],
        answer: "GET, POST, DELETE.",
      },
      remember: "SOAP = protocol + XML + WSDL. REST = style + HTTP verbs + usually JSON + stateless.",
    },
  ],
  "prog-c": [
    {
      simple: "C data types: char (1 byte), int (usually 4 bytes), float (4), double (8). Operators work by precedence (who goes first) and associativity (left-to-right or right-to-left when equal).\n\nOrder to remember (high → low): () [] → unary (++ -- ! ~ sizeof) → * / % → + - → << >> → < <= > >= → == != → & → ^ → | → && → || → ?: → = += … → comma.\n\nInteger division drops the fraction (7/2 = 3); % gives the remainder.",
      solved: {
        problem: "int a = 10, b = 3; printf(\"%d\", a + b * 2 % 4 - a / b);",
        steps: [
          "* / % first, left to right: b * 2 = 6; 6 % 4 = 2; a / b = 10 / 3 = 3 (integer).",
          "Then + and − left to right: 10 + 2 − 3 = 9.",
        ],
        answer: "9.",
      },
      remember: "Unary, assignment and ?: are right-to-left; most others left-to-right. 7/2 = 3, 7%2 = 1, −7/2 = −3 (truncates toward zero).",
      traps: ["i = i++ + ++i is undefined behaviour — exam options may include 'compiler dependent'."],
    },
    {
      simple: "Control statements decide what runs: if / else, switch (remember break, or the cases 'fall through'), and loops: for, while (checks first) and do-while (runs at least once). break exits the loop; continue skips to the next round.\n\nFor output questions, make a small table of variables and trace each round carefully — don't guess.",
      solved: {
        problem: "int i, s = 0; for (i = 1; i <= 10; i++) { if (i % 3 == 0) continue; if (i == 8) break; s += i; } printf(\"%d\", s);",
        steps: [
          "i = 1: s = 1. i = 2: s = 3. i = 3: skip (continue).",
          "i = 4: s = 7. i = 5: s = 12. i = 6: skip.",
          "i = 7: s = 19. i = 8: break.",
        ],
        answer: "19.",
      },
      remember: "do-while runs at least once. switch without break falls through to the next case. A ; right after for(...) makes an empty loop.",
    },
    {
      simple: "A function is a reusable block of code. C passes arguments BY VALUE — the function gets a copy, so changes don't affect the caller (use pointers to change the original).\n\nRecursion = a function calling itself, with a base case to stop.\n\nStorage classes decide where a variable lives and how long:\n• auto: local, default, garbage value if not initialised.\n• register: hint to keep in a CPU register (no & allowed).\n• static: keeps its value BETWEEN calls; initialised to 0 once.\n• extern: declared here, defined elsewhere (global).",
      solved: {
        problem: "void f() { static int c = 0; c++; printf(\"%d \", c); }  Calling f() three times prints?",
        steps: ["static c is initialised only once, to 0.", "Call 1: c = 1. Call 2: c = 2. Call 3: c = 3."],
        answer: "1 2 3",
      },
      remember: "static and global variables default to 0; auto variables hold garbage. Recursion needs a base case, else stack overflow.",
    },
    {
      simple: "A pointer is a variable that stores an ADDRESS — like writing down someone's house address instead of the person. &x gives x's address; *p goes to the address p holds and gets the value.\n\nAn array name works like a pointer to its first element: a[i] is the same as *(a + i). Adding 1 to a pointer moves it by one ELEMENT (e.g. 4 bytes for int), not one byte.\n\nA string in C is a char array ending with '\\0'; strlen doesn't count the '\\0', sizeof does.",
      solved: {
        problem: "int a[] = {10, 20, 30, 40}; int *p = a; printf(\"%d %d\", *(p + 2), *p + 2);",
        steps: [
          "*(p + 2) = the element 2 places after a[0] = a[2] = 30.",
          "*p + 2 = (value at p) + 2 = 10 + 2 = 12.",
        ],
        answer: "30 12",
      },
      remember: "a[i] = *(a + i) = i[a]. char s[] = \"hello\": sizeof = 6, strlen = 5.",
    },
    {
      simple: "Dynamic memory is taken from the heap at run time:\n• malloc(n): n bytes, NOT initialised (garbage).\n• calloc(k, size): k × size bytes, set to 0.\n• realloc: resize a block.\n• free: give it back (forgetting = memory leak; using after free = dangling pointer).\n\nA structure groups different types; each member has its own space (size ≥ sum of members, plus padding). A union shares ONE space among all members — its size = the largest member; only one member is valid at a time.",
      solved: {
        problem: "struct S { int i; char c; double d; }; union U { int i; char c; double d; }; sizes on a typical 64-bit compiler?",
        steps: [
          "Struct: int 4 + char 1 + 3 padding (so double starts at a multiple of 8) + double 8 = 16.",
          "Union: size of the largest member = double = 8.",
        ],
        answer: "sizeof(S) = 16, sizeof(U) = 8.",
      },
      remember: "malloc → garbage; calloc → zeros. Union size = largest member (plus padding).",
    },
  ],
  "prog-oop": [
    {
      simple: "A class is a blueprint (the design of a car); an object is a real thing built from it (your car). A class has data members and member functions.\n\nA constructor runs automatically when an object is created (same name as the class, no return type) — to set initial values. Types: default, parameterised, copy. A destructor (~ClassName in C++) runs when the object is destroyed, to free resources. Constructors can be overloaded; destructors cannot.",
      solved: {
        problem: "class A { public: A() { cout << \"C\"; } ~A() { cout << \"D\"; } }; int main() { A x, y; }  Output?",
        steps: ["x is created → C; y is created → C.", "At the end of main objects are destroyed in REVERSE order: y → D, x → D."],
        answer: "CCDD",
      },
      remember: "Construct in order, destroy in reverse order. A constructor has no return type, not even void.",
    },
    {
      simple: "Encapsulation = wrapping data and the functions that use it together, and hiding the data (make it private, give public get/set methods) — like a capsule.\n\nAbstraction = showing only WHAT something does and hiding HOW — you drive a car with a steering wheel without knowing the engine. Achieved with abstract classes and interfaces.\n\nAccess specifiers: private (only the class), protected (class + subclasses), public (everyone). C++ class default = private; struct default = public.",
      solved: {
        problem: "A bank Account class has balance. How should it be protected so nobody sets a negative balance directly?",
        steps: [
          "Make balance private so outside code can't touch it.",
          "Provide public deposit(amount) and withdraw(amount) methods that check the rules.",
        ],
        answer: "private balance + public methods with validation = encapsulation (data hiding).",
      },
      remember: "Encapsulation = data hiding (how it's packaged). Abstraction = hiding complexity (what's shown).",
    },
    {
      simple: "Inheritance lets a new class reuse an existing one — 'SavingsAccount IS-A Account'.\nTypes: single, multiple (two parents), multilevel (grandparent → parent → child), hierarchical (one parent, many children), hybrid.\n\nDiamond problem: B and C both inherit A, and D inherits both B and C → D gets TWO copies of A and calls become ambiguous. C++ fixes it with virtual inheritance; Java avoids it by not allowing multiple inheritance of classes (it uses interfaces instead).",
      solved: {
        problem: "Name the type: (a) Car → SportsCar → RaceCar (b) Shape → Circle, Square (c) Duck inherits Flyer and Swimmer.",
        steps: ["(a) Chain → multilevel.", "(b) One parent, many children → hierarchical.", "(c) Two parents → multiple."],
        answer: "Multilevel, hierarchical, multiple.",
      },
      remember: "Java: no multiple inheritance of classes (use interfaces). C++: diamond fixed with 'virtual' base classes.",
    },
    {
      simple: "Polymorphism = 'one name, many forms'.\n• Compile-time (static): function overloading (same name, different parameters in the same class) and operator overloading.\n• Run-time (dynamic): function overriding — a child class redefines a parent's method with the same signature; the version called depends on the actual object. In C++ the parent function must be virtual; Java methods are virtual by default.\n\nPure virtual function (= 0) makes a class abstract — no objects of it can be created.",
      solved: {
        problem: "Base has virtual void show(); Derived overrides show(). Base *p = new Derived(); p->show(); Which runs? What if show() were not virtual?",
        steps: ["virtual → decided at run time by the actual object (Derived) → Derived::show().", "Not virtual → decided at compile time by the pointer type (Base) → Base::show()."],
        answer: "Derived::show() with virtual; Base::show() without.",
      },
      remember: "Overloading = same class, different parameters, compile time. Overriding = parent/child, same signature, run time.",
    },
    {
      simple: "Java vs C++:\n• Java compiles to bytecode that runs on the JVM → 'write once, run anywhere'. C++ compiles to machine code for one platform.\n• Java has automatic garbage collection; C++ uses manual delete / destructors.\n• Java has no pointers (only references), no multiple inheritance of classes (uses interfaces), no operator overloading.\n• Everything in Java is inside a class.",
      solved: {
        problem: "True or false: (a) Java supports multiple inheritance through interfaces. (b) Java has destructors like C++. (c) The JVM makes Java platform independent.",
        steps: ["(a) True — a class can implement many interfaces.", "(b) False — Java relies on garbage collection (no destructors).", "(c) True — the bytecode runs on any JVM."],
        answer: "T, F, T.",
      },
      remember: "JDK ⊃ JRE ⊃ JVM. javac makes .class bytecode; the JIT compiler speeds it up at run time.",
    },
  ],
  "dwdm": [
    {
      simple: "A data warehouse is a big, separate database built for ANALYSIS, collecting history from many systems (loans, cards, branches) in one place. Bill Inmon's definition: subject-oriented, integrated, time-variant, non-volatile (data is loaded and read, not updated).\n\nETL fills it: Extract (pull data from sources), Transform (clean, convert, combine), Load (put it in the warehouse).",
      solved: {
        problem: "In ETL, where do these happen? (a) Converting 'M'/'Male'/'1' into one gender code. (b) Reading data from the core banking database. (c) Writing the cleaned rows into the warehouse.",
        steps: ["(a) Cleaning and standardising → Transform.", "(b) Pulling from the source → Extract.", "(c) Writing into the target → Load."],
        answer: "Transform, Extract, Load.",
      },
      remember: "Data warehouse = Subject-oriented, Integrated, Time-variant, Non-volatile (Inmon).",
    },
    {
      simple: "OLTP (Online Transaction Processing) runs the daily business: many small, fast inserts and updates — ATM withdrawals. Current data, normalised tables.\n\nOLAP (Online Analytical Processing) answers big analysis questions — 'total loans by region and year' — over historical data, mostly reading.\n\nOLAP operations on a data cube: roll-up (summarise up: city → state), drill-down (go into detail: year → month), slice (fix ONE dimension: year = 2025), dice (pick a sub-cube with conditions on two or more dimensions), pivot (rotate the view).",
      solved: {
        problem: "Which OLAP operation? (a) From yearly sales to monthly sales. (b) Show only data for 2025. (c) From city-level totals to state-level totals.",
        steps: ["(a) More detail → drill-down.", "(b) Fix one dimension → slice.", "(c) Summarise → roll-up."],
        answer: "Drill-down, slice, roll-up.",
      },
      remember: "OLTP = operations, current, normalised, many writes. OLAP = analysis, historical, denormalised, mostly reads.",
    },
    {
      simple: "Warehouse schemas:\n• Star: one central FACT table (numbers, e.g. sales amount) linked to DIMENSION tables (time, product, branch) — looks like a star; simple and fast.\n• Snowflake: dimensions are normalised into sub-tables (product → category) — less redundancy, more joins.\n• Fact constellation (galaxy): several fact tables share dimensions.\n\nA data mart is a smaller warehouse for one department (e.g. only loans).",
      solved: {
        problem: "A fact table Sales has foreign keys to Time, Product and Branch, and Product links further to a Category table. Which schema?",
        steps: ["A central fact table with dimensions → star family.", "A dimension (Product) is further normalised into Category → snowflake."],
        answer: "Snowflake schema.",
      },
      remember: "Fact table = measures + foreign keys. Star = denormalised dimensions; snowflake = normalised dimensions.",
    },
    {
      simple: "KDD (Knowledge Discovery in Databases) is the whole process of finding useful knowledge: Data cleaning → Integration → Selection → Transformation → DATA MINING → Pattern evaluation → Knowledge presentation. Data mining is just ONE step.\n\nPre-processing makes raw data usable: fill missing values, remove noise and outliers, normalise (e.g. min-max to 0–1), reduce dimensions, discretise.",
      solved: {
        problem: "Normalise the value 60 with min-max normalisation, if the data ranges from 20 to 120, into 0–1.",
        steps: ["Formula: (v − min) ÷ (max − min).", "(60 − 20) ÷ (120 − 20) = 40 ÷ 100 = 0.4."],
        answer: "0.4.",
      },
      remember: "KDD: Clean → Integrate → Select → Transform → Mine → Evaluate → Present. Mining is one step of KDD.",
    },
    {
      simple: "Mining techniques:\n• Classification (supervised): learn from labelled examples to put new items in known classes — fraud / not fraud. Decision trees, Naive Bayes, k-NN, SVM.\n• Clustering (unsupervised): group similar items without labels — customer segments. k-means, hierarchical, DBSCAN.\n• Association rules: 'customers who buy X also buy Y' — Apriori algorithm.\n  Support = how often X and Y appear together; Confidence = of those with X, how many also have Y.",
      solved: {
        problem: "100 transactions: 20 contain bread, 10 contain bread AND butter. Rule bread → butter: support and confidence?",
        steps: ["Support = (bread and butter) ÷ total = 10 ÷ 100 = 10%.", "Confidence = (bread and butter) ÷ (bread) = 10 ÷ 20 = 50%."],
        answer: "Support 10%, confidence 50%.",
      },
      remember: "Classification = supervised (labels). Clustering = unsupervised. Apriori: every subset of a frequent itemset is frequent.",
    },
    {
      simple: "Big data = data too big or fast for normal databases. The V's: Volume, Velocity, Variety (+ Veracity, Value).\n\nHadoop is a free framework to store and process big data on many cheap computers:\n• HDFS: stores huge files split into blocks (default 128 MB) copied 3 times on different machines (NameNode = index, DataNodes = storage).\n• MapReduce: Map (process pieces in parallel) → Shuffle → Reduce (combine results).\n• YARN: manages cluster resources. Spark: faster in-memory processing.",
      solved: {
        problem: "A 1 GB file is stored in HDFS with 128 MB blocks and replication 3. How many blocks and how many block copies?",
        steps: ["1 GB = 1024 MB → 1024 ÷ 128 = 8 blocks.", "Each block is stored 3 times → 24 block copies."],
        answer: "8 blocks; 24 copies in the cluster.",
      },
      remember: "HDFS block 128 MB, replication 3. NameNode = metadata, DataNode = data. Map → Shuffle → Reduce.",
    },
  ],
  "cloud": [
    {
      simple: "Cloud computing = renting computing power, storage and software over the internet, paying only for what you use — like electricity from the grid instead of running your own generator.\n\nNIST's 5 essential characteristics: on-demand self-service, broad network access, resource pooling (shared by many customers), rapid elasticity (grow or shrink in minutes), measured service (pay per use).",
      solved: {
        problem: "During Diwali sales a shopping site automatically adds servers and removes them afterwards. Which cloud characteristic is this?",
        steps: ["Resources scale up and down automatically with demand → rapid elasticity."],
        answer: "Rapid elasticity.",
      },
      remember: "NIST: 5 characteristics, 3 service models, 4 deployment models.",
    },
    {
      simple: "Service models — think of pizza:\n• IaaS (Infrastructure): you rent the kitchen (servers, storage, network) and cook yourself — AWS EC2, Azure VMs.\n• PaaS (Platform): kitchen + ingredients ready, you just make your recipe (code) — Google App Engine, Heroku.\n• SaaS (Software): pizza delivered — just use it — Gmail, Microsoft 365, Salesforce.\n\nDeployment models: Public (shared, e.g. AWS), Private (one organisation — banks often use this), Hybrid (mix), Community (shared by organisations with common needs, e.g. government cloud MeghRaj).",
      solved: {
        problem: "Classify: (a) Gmail (b) Renting a virtual machine on AWS (c) Deploying code on Google App Engine without managing servers.",
        steps: ["(a) Ready-to-use software → SaaS.", "(b) Raw virtual hardware → IaaS.", "(c) Platform to run your code → PaaS."],
        answer: "SaaS, IaaS, PaaS.",
      },
      remember: "Customer control: IaaS > PaaS > SaaS. India's government cloud initiative = MeghRaj.",
    },
    {
      simple: "Virtualisation runs many virtual machines (VMs) on one physical server, each with its own OS. The software that does this is the hypervisor:\n• Type 1 (bare-metal): runs directly on the hardware — VMware ESXi, Microsoft Hyper-V, Xen. Used in data centres.\n• Type 2 (hosted): runs on top of a normal OS — VirtualBox, VMware Workstation.\n\nContainers (Docker) share the host OS kernel and package just the app + its libraries → much lighter and faster to start than VMs. Kubernetes manages many containers.",
      solved: {
        problem: "Type 1 or Type 2? (a) VirtualBox on a Windows laptop (b) VMware ESXi on a server (c) Hyper-V.",
        steps: ["(a) Runs on top of Windows → Type 2.", "(b) Bare-metal → Type 1.", "(c) Hyper-V runs directly on the hardware → Type 1."],
        answer: "Type 2, Type 1, Type 1.",
      },
      remember: "VM = full OS per VM (heavy). Container = shares the host kernel (light). Docker builds, Kubernetes orchestrates.",
    },
    {
      simple: "• IoT (Internet of Things): everyday devices with sensors connected to the internet — smart meters, FASTag, wearables. Common protocols: MQTT, CoAP, Zigbee.\n• Edge computing: process data NEAR where it is produced (on the device or a local gateway) instead of the far cloud — lower delay.\n• Blockchain: a shared ledger copied across many computers; each block holds transactions and the hash of the previous block, so changing history is practically impossible. Used for trade finance, digital identity, crypto-currency.",
      solved: {
        problem: "Why can't someone quietly change an old transaction in a blockchain?",
        steps: [
          "Each block stores the hash of the previous block.",
          "Changing one block changes its hash, breaking the link in every later block.",
          "Copies on other nodes don't match, so consensus rejects the change.",
        ],
        answer: "Because of hash chaining + distributed copies + consensus.",
      },
      remember: "IoT protocol MQTT = publish/subscribe, lightweight. Edge = near the source; fog = between edge and cloud.",
    },
    {
      simple: "AI terms: AI (machines doing intelligent tasks) ⊃ Machine Learning (learning from data) ⊃ Deep Learning (many-layer neural networks). Generative AI creates new text or images.\n\nIndian banking technology (asked a lot in IBPS SO):\n• UPI (NPCI, 2016): instant 24×7 mobile payments.\n• IMPS: instant transfer, 24×7.\n• NEFT: 24×7 since Dec 2019, settled in half-hourly batches, no minimum amount.\n• RTGS: real-time, gross settlement, minimum ₹2 lakh, 24×7 since Dec 2020.\n• CBS (Core Banking Solution): all branches share one central system (e.g. Finacle, BaNCS).",
      solved: {
        problem: "Which system? (a) ₹5 lakh needs to reach immediately, one by one (b) ₹500 to a friend via a mobile app (c) Batch-based transfer with no minimum amount.",
        steps: ["(a) Large, real-time, individual → RTGS.", "(b) Small mobile payment → UPI.", "(c) Half-hourly batches → NEFT."],
        answer: "RTGS, UPI, NEFT.",
      },
      remember: "RTGS min ₹2 lakh, real-time gross. NEFT batches, no minimum. UPI and IMPS by NPCI.",
    },
  ],
};
