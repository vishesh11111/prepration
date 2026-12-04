import type { Chapter } from "./types";

export const SEC_WEB_BOOK: Record<string, Chapter> = {
  "sec-crypto": {
    intro: "Banks live on trust, and cryptography is how that trust is built in software. IBPS SO asks a lot here (and the interview too): symmetric vs asymmetric, RSA, hashing, digital signatures and SSL/TLS.",
    uses: ["HTTPS padlock on net-banking sites (TLS)", "Digital signatures on e-statements and Aadhaar e-sign", "Encrypting card data (PCI-DSS) and PINs in ATMs"],
    sections: [
      {
        explain: "Security goals — the CIA triad: Confidentiality (only authorised people can read — encryption), Integrity (data is not altered — hashes/MACs), Availability (systems are up when needed — backups, DDoS protection). Plus authentication (who are you?), authorisation (what may you do?) and non-repudiation (you cannot deny you did it — digital signatures).\nCryptography terms: plaintext, ciphertext, key, encryption, decryption; cryptanalysis = breaking ciphers.",
        example: "A hacker reading account data breaks confidentiality; changing the amount breaks integrity; flooding the server breaks availability.",
      },
      {
        explain: "Symmetric-key cryptography uses one shared secret key for both encryption and decryption — fast, used for bulk data.\n• DES: 64-bit block, 56-bit effective key — now insecure. 3DES applies DES three times.\n• AES (Rijndael): 128-bit block, 128/192/256-bit keys — today's standard.\n• Others: Blowfish, IDEA; RC4 is a stream cipher.\nBlock ciphers encrypt fixed-size blocks; stream ciphers encrypt bit/byte by bit. Problem: key distribution — n users need n(n − 1)/2 keys.",
        example: "10 users: symmetric needs 10 × 9 / 2 = 45 keys; public-key needs 2 × 10 = 20.",
      },
      {
        explain: "Asymmetric (public-key) cryptography uses a key pair: a public key (shared with everyone) and a private key (kept secret). Encrypt with the receiver's public key → only their private key decrypts.\nRSA: choose primes p, q; n = p × q; φ(n) = (p − 1)(q − 1); choose e with gcd(e, φ) = 1; d = e⁻¹ mod φ(n). Encrypt C = M^e mod n; decrypt M = C^d mod n. Security rests on the difficulty of factoring n.\nDiffie-Hellman only lets two parties agree on a shared secret key (key exchange, not encryption). ECC gives equal security with smaller keys.",
        example: "p = 3, q = 11 → n = 33, φ = 20; choose e = 3 (gcd(3, 20) = 1); d = 7 because 3 × 7 = 21 ≡ 1 (mod 20). Public key (3, 33), private key (7, 33).",
      },
      {
        explain: "A hash function turns any input into a fixed-length digest; it is one-way and a tiny change gives a completely different hash. MD5 (128-bit, broken), SHA-1 (160-bit, deprecated), SHA-256/SHA-3 (secure). A MAC/HMAC = hash with a secret key (proves integrity + origin).\nDigital signature: the sender hashes the message and encrypts the hash with their PRIVATE key; the receiver decrypts with the sender's PUBLIC key and compares hashes → authentication, integrity and non-repudiation.",
        example: "Banks store password hashes (with a random salt), never the passwords themselves.",
      },
      {
        explain: "PKI (Public Key Infrastructure): a Certificate Authority (CA) issues X.509 digital certificates binding a public key to an identity; browsers trust root CAs. In India, CCA (Controller of Certifying Authorities) licenses CAs under the IT Act.\nProtocols: SSL/TLS secures web traffic (HTTPS) — a handshake uses public-key crypto to agree a symmetric session key; IPsec secures IP packets (AH = authentication, ESP = encryption; transport and tunnel modes — used in VPNs); Kerberos gives single sign-on using tickets from a Key Distribution Centre; PGP/S-MIME secure email.",
        example: "When you open net banking, the bank's TLS certificate (signed by a CA) proves you are on the real site, then AES encrypts the session.",
      },
    ],
  },
  "sec-threats": {
    intro: "Cyber-security threats and defences are asked in the PK paper and almost always in the bank interview. Know each attack by name, how it works and how to stop it.",
    uses: ["Phishing awareness for customers and staff", "Firewalls and IDS in a bank's data centre", "Reporting incidents to CERT-In within the mandated time"],
    sections: [
      {
        explain: "Malware types:\n• Virus — attaches to a file/program and spreads when it runs (needs a host).\n• Worm — self-replicates across networks without a host (e.g. WannaCry spread as a worm).\n• Trojan horse — looks useful, hides a malicious function.\n• Ransomware — encrypts files and demands payment.\n• Spyware / keylogger — secretly records activity or keystrokes.\n• Adware, rootkit (hides itself deep in the OS), logic bomb (triggers on a condition/date), botnet (network of infected 'zombie' machines).",
        example: "A fake 'bank KYC update' APK that steals SMS OTPs is a Trojan (often banking malware).",
      },
      {
        explain: "Common attacks:\n• Phishing (fake emails/sites), spear phishing (targeted), whaling (executives), vishing (voice calls), smishing (SMS), pharming (redirecting a real website address to a fake one).\n• DoS / DDoS — overload a service (DDoS uses a botnet).\n• Man-in-the-middle — secretly relay/alter communication (e.g. on public Wi-Fi).\n• SQL injection — malicious SQL inside input fields.\n• Cross-site scripting (XSS) — injecting scripts into web pages viewed by others; CSRF — tricking a logged-in user's browser into sending a request.\n• Brute force, password spraying, session hijacking, zero-day exploits, social engineering.",
        example: "Typing ' OR '1'='1 into a login box that builds SQL by string concatenation can log the attacker in without a password.",
      },
      {
        explain: "Passive attacks only observe (eavesdropping, traffic analysis) — they threaten confidentiality and are hard to detect, so prevention (encryption) is key. Active attacks change data or disrupt service (modification, masquerade/impersonation, replay, DoS) — they threaten integrity and availability and are detected and recovered from.",
        example: "Capturing an OTP request and sending it again later = replay attack (prevented by one-time tokens and timestamps).",
      },
      {
        explain: "Defences:\n• Firewall — filters traffic by rules: packet-filtering (network layer), stateful inspection, application-level gateway/proxy, next-generation firewall.\n• IDS detects suspicious activity and alerts; IPS also blocks it. Signature-based vs anomaly-based detection.\n• DMZ — a separate network zone for public servers (website, mail) between the Internet and the internal LAN.\n• VPN — an encrypted tunnel over the Internet.\n• Others: multi-factor authentication, least privilege, patching, antivirus/EDR, backups (3-2-1 rule), input validation and prepared statements, WAF (web application firewall), security awareness training.",
        example: "A bank's website server sits in the DMZ; the core-banking database is deep inside, reachable only through internal firewalls.",
      },
      {
        explain: "Cyber law in India: the Information Technology Act, 2000 (amended 2008) gives legal recognition to electronic records and digital signatures and defines cyber offences. Sections often asked: 43 (damage to computer systems — compensation), 65 (tampering with source code), 66 (computer-related offences/hacking), 66C (identity theft), 66D (cheating by personation using a computer), 66E (privacy violation), 66F (cyber terrorism), 67 (obscene material), 72 (breach of confidentiality). Section 66A was struck down by the Supreme Court in 2015.\nCERT-In (Indian Computer Emergency Response Team) is the national agency for cyber incidents; organisations must report incidents to it within 6 hours (2022 directions). The DPDP Act, 2023 governs personal data protection.",
        example: "Someone misusing your Aadhaar/password to log in as you = identity theft under Section 66C.",
      },
    ],
  },
  "web-basics": {
    intro: "Internet and web technology questions are short and factual — who invented what, which tag does what, client vs server side. Easy marks if revised regularly.",
    uses: ["Bank websites (HTML/CSS/JavaScript) and their back-end servers", "REST APIs behind UPI apps and Account Aggregator", "XML/JSON messages between banking systems (e.g. ISO 20022 uses XML)"],
    sections: [
      {
        explain: "The Internet began as ARPANET (1969, US Department of Defense); TCP/IP was adopted in 1983. The World Wide Web was invented by Tim Berners-Lee at CERN in 1989 (HTTP, HTML, URLs). The first graphical browser to become popular was Mosaic (1993).\nURL structure: protocol://subdomain.domain.tld:port/path?query#fragment. A browser fetches and renders pages; a search engine crawls, indexes and ranks pages; a web server (Apache, Nginx, IIS) serves them. ISP = Internet service provider; Intranet = private network for an organisation; Extranet = intranet partly opened to partners.",
        example: "https://www.example.in:443/loans?type=home#rates → protocol https, domain example.in, port 443, path /loans, query type=home, fragment rates.",
      },
      {
        explain: "HTML (HyperText Markup Language) structures web pages with tags. Key tags: <html>, <head>, <title>, <body>, headings <h1>–<h6>, <p>, <a href> (hyperlink), <img src alt>, <ul>/<ol>/<li> (lists), <table>/<tr>/<td>/<th>, <form> with <input>, <select>, <textarea>, <button>; form method GET (data in URL) or POST (data in body).\nHTML5 added <video>, <audio>, <canvas>, <svg>, semantic tags (<header>, <nav>, <section>, <article>, <footer>), new input types (email, date), localStorage/sessionStorage, geolocation.",
        example: "<a href=\"https://www.rbi.org.in\" target=\"_blank\">RBI</a> opens RBI's site in a new tab.",
      },
      {
        explain: "CSS (Cascading Style Sheets) controls presentation. Ways to add CSS and their priority: inline (style attribute) > internal (<style> in the head) > external (.css file); !important overrides. Selectors: element (p), class (.note), id (#main); the box model = content + padding + border + margin.\nJavaScript adds behaviour in the browser (validation, interactivity); the DOM (Document Object Model) represents the page as a tree that JavaScript can change. AJAX/fetch loads data without reloading the page.",
        example: "Checking that a PAN field has 10 characters before the form is submitted is done with client-side JavaScript (the server must check again).",
      },
      {
        explain: "XML (eXtensible Markup Language) stores and transports data with user-defined tags; it must be well-formed (properly nested, one root, closed tags) and can be validated against a DTD or XML Schema (XSD). XSLT transforms XML.\nJSON (JavaScript Object Notation) is lighter — key/value pairs and arrays — and is the usual format of web APIs.\nHTML displays data; XML describes data; JSON exchanges data compactly.",
        example: "{\"account\": \"1234\", \"balance\": 5000} (JSON) vs <account id=\"1234\"><balance>5000</balance></account> (XML).",
      },
      {
        explain: "Client-side scripting runs in the browser (JavaScript) — fast UI, but users can see and change it, so it cannot be trusted for security. Server-side scripting runs on the server (PHP, Java Servlets/JSP, ASP.NET, Python Django/Flask, Node.js) — accesses databases and enforces rules.\nWeb services let programs talk over the web: SOAP (XML messages, WSDL describes the service, strict standards — common in older bank integrations) and REST (uses HTTP methods on resources, usually JSON, stateless — common today).\nCookies are small data stored in the browser; sessions are stored on the server (identified by a session cookie).",
        example: "The UPI app (client) calls the bank's REST API (server) with POST /payments; the server validates the PIN and balance.",
      },
    ],
  },
  "prog-c": {
    intro: "C questions in exams are mostly 'what is the output?' — they test operators, loops, pointers and storage classes. Trace the code slowly on paper.",
    uses: ["Operating systems, ATM firmware and embedded devices are written in C", "Performance-critical parts of databases and network software", "Understanding pointers makes every other language easier"],
    sections: [
      {
        explain: "Basic data types: char (1 byte), int (usually 4), float (4), double (8); modifiers short, long, signed, unsigned. Sizes are compiler-dependent — sizeof tells you.\nOperators: arithmetic (+ − * / %), relational, logical (&& || !), bitwise (& | ^ ~ << >>), assignment, ternary (?:), comma. Integer division truncates (7/2 = 3); % works only on integers. Precedence (high → low): unary (++, --, !, sizeof) > * / % > + − > shifts > relational > equality > & > ^ > | > && > || > ?: > assignment > comma.\nPre-increment (++i) changes the value before use; post-increment (i++) after use. Modifying a variable twice in one expression (i++ + ++i) is undefined behaviour.",
        example: "int a = 5; int b = a++ * 2;  → b = 10, a = 6.   int c = ++a * 2; → a = 7, c = 14.",
      },
      {
        explain: "Control flow: if/else, switch (falls through to the next case without break), loops for, while (checks first), do-while (runs at least once), break (exit loop), continue (next iteration), goto (avoid).\nOutput tracing tips: write the variable values in a table for each iteration; watch for missing break in switch, a semicolon right after for(…); and loop conditions that are off by one.",
        example: "for (i = 0; i < 5; i++); printf(\"%d\", i);  → the loop has an empty body (note the semicolon) and prints 5.",
      },
      {
        explain: "Functions break a program into parts; arguments are passed by value (a copy), so to change the caller's variable you pass its address (pointer). Recursion = a function calling itself; it needs a base case.\nStorage classes: auto (default for locals — lives only during the call), register (hint to keep in a CPU register), static (a local static keeps its value between calls and is initialised once; a global static is visible only in its file), extern (declared here, defined in another file).",
        example: "void f() { static int count = 0; count++; printf(\"%d \", count); }  called three times prints 1 2 3.",
      },
      {
        explain: "A pointer stores an address: int *p = &x; *p reads/writes x. Pointer arithmetic moves by the size of the pointed type (p + 1 on an int pointer adds 4 bytes). An array name decays to a pointer to its first element, so a[i] ≡ *(a + i).\nStrings are char arrays ending with '\\0'. strlen excludes '\\0'; sizeof of the array includes it. Useful functions: strcpy, strcat, strcmp (0 when equal), strlen.",
        example: "char s[] = \"BANK\";  sizeof(s) = 5, strlen(s) = 4.  int a[] = {10, 20, 30}; *(a + 2) = 30.",
      },
      {
        explain: "Dynamic memory (stdlib.h): malloc(size) — uninitialised; calloc(n, size) — zero-initialised; realloc(ptr, size) — resize; free(ptr) — release. Forgetting free causes memory leaks; using memory after free is a dangling-pointer bug.\nStructures group different types (struct customer {int id; char name[30]; float bal;}); the size includes padding. Unions share one memory area among members — size = the largest member. enum gives names to integer constants; typedef creates type aliases.",
        example: "union u {int i; char c; double d;} → sizeof(union u) is 8 (size of double).",
      },
    ],
  },
  "prog-oop": {
    intro: "Object-oriented programming organises software around objects. Questions test the four pillars, overloading vs overriding, constructors/destructors and Java vs C++ differences.",
    uses: ["Modelling Account, SavingsAccount, LoanAccount as classes with inheritance", "Java-based core-banking and Android apps", "Designing reusable, testable modules"],
    sections: [
      {
        explain: "A class is a blueprint (data members + member functions/methods); an object is an instance of a class. A constructor initialises a new object — same name as the class, no return type; it can be overloaded (default, parameterised, copy constructor). A destructor (~ClassName in C++) cleans up when the object is destroyed; destructors run in reverse order of construction. Java has no destructors — the garbage collector frees memory.",
        example: "class Account { int no; double bal; Account(int n) { no = n; bal = 0; } };  Account a(101); creates an object with balance 0.",
      },
      {
        explain: "Encapsulation = binding data and the methods that use it together and hiding internal data (data hiding) — access only through public methods (getters/setters).\nAbstraction = showing only essential features and hiding implementation details — achieved with abstract classes and interfaces.\nAccess specifiers: private (only inside the class), protected (class + subclasses), public (everyone). In C++ class members are private by default, struct members public. Java also has default (package) access.",
        example: "balance is private; deposit() and withdraw() are public and check the rules — nobody can set balance = −5000 directly.",
      },
      {
        explain: "Inheritance lets a derived (child) class reuse and extend a base (parent) class. Types: single, multiple (one class from several parents — allowed in C++, not for classes in Java), multilevel (A → B → C), hierarchical (one parent, many children), hybrid.\nThe diamond problem: D inherits from B and C, which both inherit from A → two copies of A's members cause ambiguity; C++ solves it with virtual base classes; Java avoids it by allowing multiple inheritance only of interfaces.",
        example: "SavingsAccount and CurrentAccount both inherit from Account (hierarchical inheritance).",
      },
      {
        explain: "Polymorphism = one interface, many forms.\n• Compile-time (static): function overloading (same name, different parameters) and operator overloading (C++).\n• Run-time (dynamic): method overriding — a subclass redefines a base-class method; with a base-class pointer/reference, the subclass version is called. In C++ the base method must be virtual; in Java all non-static, non-final, non-private methods are virtual.\nA pure virtual function (virtual void f() = 0;) makes a class abstract — it cannot be instantiated.",
        example: "Account *a = new SavingsAccount(); a->interest();  calls SavingsAccount::interest() if interest() is virtual.",
      },
      {
        explain: "Java vs C++: Java compiles to bytecode run by the JVM (platform independent — 'write once, run anywhere'); no pointers or operator overloading; automatic garbage collection; single inheritance of classes + multiple interfaces; everything is inside classes. C++ compiles to native code, has pointers, multiple inheritance, manual memory management (new/delete) and supports both procedural and OOP styles.\nKeywords: final (Java — no overriding/inheriting/reassigning), static (belongs to the class, not objects), this, super, friend (C++ — access to private members).",
        example: "JDK = JRE + development tools; JRE = JVM + libraries.",
      },
    ],
  },
  dwdm: {
    intro: "Banks keep years of data for analysis, regulation and fraud detection — that is data warehousing and mining. Questions cover OLTP vs OLAP, schemas, OLAP operations and mining algorithms.",
    uses: ["Monthly MIS reports and RBI regulatory returns from the data warehouse", "Credit scoring with classification models", "Market-basket style cross-selling (customers who take home loans often take insurance)"],
    sections: [
      {
        explain: "A data warehouse (Bill Inmon) is a subject-oriented, integrated, time-variant and non-volatile collection of data that supports decision making. Data comes from many operational systems through ETL: Extract (read from sources), Transform (clean, convert, de-duplicate, summarise), Load (write into the warehouse). Modern pipelines sometimes use ELT (load first, transform inside the warehouse).",
        example: "Loan, deposit and card systems each store customers differently; ETL merges them into one 'customer' view for the analytics team.",
      },
      {
        explain: "OLTP (online transaction processing) runs day-to-day operations: many short read/write transactions, current data, normalised tables, fast response — e.g. core banking. OLAP (online analytical processing) supports analysis: complex read-mostly queries over historical, summarised, denormalised multidimensional data.\nOLAP operations on a data cube: roll-up (aggregate up a hierarchy, e.g. city → state), drill-down (the reverse), slice (fix one dimension), dice (select a sub-cube on several dimensions), pivot (rotate the view). Types: ROLAP, MOLAP, HOLAP.",
        example: "Roll-up deposits from branch level to region level; drill down into a region's months; slice for the year 2025.",
      },
      {
        explain: "Warehouse schemas:\n• Star schema — one central fact table (measures like amount, count + foreign keys) surrounded by denormalised dimension tables (time, branch, product, customer). Simple and fast.\n• Snowflake schema — dimension tables are normalised into sub-tables (less redundancy, more joins).\n• Fact constellation / galaxy — several fact tables sharing dimensions.\nA data mart is a smaller, subject-specific warehouse (e.g. only for credit cards); metadata is 'data about data'.",
        example: "Fact table Transactions(date_key, branch_key, product_key, amount) with dimensions Date, Branch, Product = star schema.",
      },
      {
        explain: "KDD (Knowledge Discovery in Databases) process: data cleaning → data integration → selection → transformation → data mining → pattern evaluation → knowledge presentation. Data mining is one step of KDD.\nPre-processing: handle missing values, remove noise and outliers, normalise (e.g. min-max scaling), reduce dimensions, discretise.",
        example: "Filling missing income values with the median before building a credit-risk model is a cleaning step.",
      },
      {
        explain: "Mining techniques:\n• Classification (supervised — labels known): decision trees (ID3 uses information gain, C4.5 gain ratio, CART Gini index), Naive Bayes, k-NN, SVM, neural networks.\n• Clustering (unsupervised): k-means, hierarchical (agglomerative/divisive), DBSCAN (density-based).\n• Association rules: Apriori (uses 'all subsets of a frequent itemset are frequent'), FP-growth (no candidate generation). Support(A→B) = P(A ∪ B) = fraction of transactions containing both; confidence(A→B) = support(A ∪ B)/support(A); lift = confidence/support(B).\n• Regression, outlier/anomaly detection.",
        example: "100 customers: 20 have home loans, 15 have both a home loan and insurance → support = 15%, confidence(home loan → insurance) = 15/20 = 75%.",
      },
      {
        explain: "Big data is described by the Vs: volume, velocity, variety (plus veracity and value). Hadoop stores data across many machines with HDFS (NameNode keeps metadata, DataNodes store blocks, default replication 3) and processes it with MapReduce (map → shuffle → reduce); YARN manages resources. Spark processes data in memory and is much faster for iterative jobs. NoSQL databases (MongoDB — document, Cassandra — column-family, Redis — key-value, Neo4j — graph) handle large or unstructured data.",
        example: "Analysing billions of UPI transaction logs for fraud patterns runs on Spark/Hadoop-style clusters.",
      },
    ],
  },
  cloud: {
    intro: "Cloud and emerging technologies change fastest, so exams ask current, factual questions — service models, virtualisation, IoT protocols, blockchain and Indian digital-payment systems.",
    uses: ["Banks moving non-core workloads to cloud under RBI's outsourcing and data-localisation rules", "Chatbots and fraud-detection AI in banking apps", "UPI, RuPay, Account Aggregator and the digital rupee"],
    sections: [
      {
        explain: "Cloud computing = on-demand access to shared computing resources (servers, storage, applications) over the Internet, paid per use. NIST's five essential characteristics: on-demand self-service, broad network access, resource pooling (multi-tenancy), rapid elasticity (scale up/down quickly), measured service (pay-as-you-go).\nBenefits: no upfront hardware cost, scalability, disaster recovery; concerns: security, data location (RBI requires payment data to be stored in India), vendor lock-in.",
        example: "During a festival sale, a payment app automatically adds servers in minutes and releases them afterwards — rapid elasticity.",
      },
      {
        explain: "Service models (who manages what):\n• IaaS — virtual machines, storage, networks; you manage the OS and above (AWS EC2, Azure VMs, Google Compute Engine).\n• PaaS — a platform to deploy code; the provider manages OS and runtime (Google App Engine, Heroku, Azure App Service).\n• SaaS — complete applications over the browser (Gmail, Microsoft 365, Salesforce).\nAlso FaaS/serverless (AWS Lambda). Deployment models: public, private (one organisation), community (shared by similar organisations — e.g. a banking community cloud), hybrid (mix).",
        example: "A bank uses SaaS email (Microsoft 365), PaaS for an internal web app and a private cloud for core banking.",
      },
      {
        explain: "Virtualisation runs several virtual machines (VMs) on one physical server. A hypervisor (virtual machine monitor) manages them: Type 1 / bare-metal runs directly on hardware (VMware ESXi, Microsoft Hyper-V, Xen, KVM) — used in data centres; Type 2 / hosted runs on top of an OS (VirtualBox, VMware Workstation).\nContainers (Docker) package an application with its libraries and share the host OS kernel — lighter and faster to start than VMs; Kubernetes orchestrates many containers.",
        example: "One physical server running 10 VMs (each with its own OS) vs 50 containers sharing one OS.",
      },
      {
        explain: "IoT (Internet of Things): sensors and devices connected to the Internet. Protocols: MQTT (lightweight publish–subscribe), CoAP, Zigbee, Bluetooth Low Energy, RFID/NFC (contactless cards and FASTag), LoRaWAN. Edge/fog computing processes data close to the devices to cut delay.\nBlockchain: a distributed, append-only ledger of blocks linked by hashes — tamper-evident. Consensus: proof of work (Bitcoin), proof of stake (Ethereum since 2022). Smart contracts run automatically on the chain. Public vs permissioned blockchains (banks prefer permissioned).",
        example: "FASTag toll payment = RFID; tap-to-pay cards and phones = NFC.",
      },
      {
        explain: "AI ⊃ machine learning ⊃ deep learning. ML learns patterns from data (supervised, unsupervised, reinforcement); deep learning uses many-layer neural networks; generative AI (large language models) creates text and images.\nIndian banking technology:\n• NPCI runs UPI, IMPS, RuPay, NACH, AePS, FASTag (NETC), BBPS.\n• RBI runs NEFT (24×7 since Dec 2019) and RTGS (24×7 since Dec 2020; minimum ₹2 lakh).\n• CBS = core banking solution (e.g. Finacle, Flexcube, BaNCS).\n• e₹ — RBI's central bank digital currency (pilot from 2022); Account Aggregator framework for consent-based data sharing; e-KYC/Video KYC.",
        example: "UPI transfer: instant, 24×7, through NPCI; a ₹5 lakh transfer by RTGS settles individually in real time at RBI.",
      },
    ],
  },
};
