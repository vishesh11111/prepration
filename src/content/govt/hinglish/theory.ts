import type { HinglishTopic } from "./types";

/** हिंदी + English (technical terms English में). */
export const HL_THEORY: Record<string, HinglishTopic> = {
  "dwdm": {
    "notes": [
      "Data warehouse (Bill Inmon) subject-oriented, integrated, time-variant और non-volatile होता है। Data ETL से आता है: Extract, Transform, Load.",
      "OLTP: रोज़ के transactions, normalised, बहुत छोटे updates. OLAP: analysis, denormalised, ज़्यादा reads, multidimensional. OLAP operations: roll-up, drill-down, slice, dice, pivot.",
      "Schemas: star (एक fact table + denormalised dimension tables), snowflake (normalised dimensions), fact constellation / galaxy (कई fact tables). Data mart warehouse का एक subject वाला हिस्सा है।",
      "KDD process: data cleaning → integration → selection → transformation → data mining → pattern evaluation → knowledge presentation.",
      "Mining tasks: classification (supervised — decision tree ID3/C4.5, Naive Bayes, SVM, k-NN), clustering (unsupervised — k-means, hierarchical, DBSCAN), association rules (Apriori, FP-growth; support और confidence), regression, outlier detection.",
      "Support(A → B) = P(A ∪ B); confidence(A → B) = support(A ∪ B) / support(A). Big data को Vs से describe करते हैं: volume, velocity, variety (veracity, value). Hadoop = HDFS + MapReduce (+ YARN)."
    ],
    "simple": [
      "Data warehouse ANALYSIS के लिए बना एक बड़ा, अलग database है, जो कई systems (loans, cards, branches) की history एक जगह जमा करता है। Bill Inmon की definition: subject-oriented, integrated, time-variant, non-volatile (data load और read होता है, update नहीं).\n\nETL इसे भरता है: Extract (sources से data खींचो), Transform (साफ़ करो, बदलो, जोड़ो), Load (warehouse में डालो).",
      "OLTP (Online Transaction Processing) रोज़ का business चलाता है: बहुत छोटे, fast inserts और updates — ATM withdrawals. अभी का data, normalised tables.\n\nOLAP (Online Analytical Processing) बड़े analysis सवाल का जवाब देता है — 'region और साल के हिसाब से total loans' — पुराने data पर, ज़्यादातर पढ़कर।\n\nData cube पर OLAP operations: roll-up (ऊपर summarise: city → state), drill-down (detail में जाओ: year → month), slice (एक dimension fix करो: year = 2025), dice (दो या ज़्यादा dimensions पर conditions से sub-cube चुनो), pivot (view घुमाओ).",
      "Warehouse schemas:\n• Star: एक central FACT table (numbers, जैसे sales amount) जो DIMENSION tables (time, product, branch) से जुड़ी — star जैसी दिखती है; simple और fast.\n• Snowflake: dimensions sub-tables में normalised (product → category) — कम redundancy, ज़्यादा joins.\n• Fact constellation (galaxy): कई fact tables dimensions share करती हैं।\n\nData mart एक department के लिए छोटा warehouse है (जैसे सिर्फ़ loans).",
      "KDD (Knowledge Discovery in Databases) useful knowledge ढूँढने का पूरा process है: Data cleaning → Integration → Selection → Transformation → DATA MINING → Pattern evaluation → Knowledge presentation. Data mining सिर्फ़ एक step है।\n\nPre-processing raw data को use लायक़ बनाता है: missing values भरो, noise और outliers हटाओ, normalise करो (जैसे min-max से 0–1), dimensions कम करो, discretise करो।",
      "Mining techniques:\n• Classification (supervised): labelled examples से सीखकर नए items को जानी-पहचानी classes में डालो — fraud / not fraud. Decision trees, Naive Bayes, k-NN, SVM.\n• Clustering (unsupervised): बिना labels के मिलते-जुलते items group करो — customer segments. k-means, hierarchical, DBSCAN.\n• Association rules: 'जो customers X ख़रीदते हैं वो Y भी ख़रीदते हैं' — Apriori algorithm.\n  Support = X और Y कितनी बार साथ आते हैं; Confidence = X वालों में से कितनों के पास Y भी है।",
      "Big data = normal databases के लिए बहुत बड़ा या बहुत तेज़ data. V's: Volume, Velocity, Variety (+ Veracity, Value).\n\nHadoop बहुत सारे सस्ते computers पर big data store और process करने का free framework है:\n• HDFS: बड़ी files blocks में (default 128 MB) बाँट कर अलग machines पर 3 बार copy करता है (NameNode = index, DataNodes = storage).\n• MapReduce: Map (टुकड़े parallel process करो) → Shuffle → Reduce (results जोड़ो).\n• YARN: cluster resources manage करता है। Spark: तेज़ in-memory processing."
    ],
    "remember": [
      "Data warehouse = Subject-oriented, Integrated, Time-variant, Non-volatile (Inmon).",
      "OLTP = operations, current, normalised, बहुत writes. OLAP = analysis, historical, denormalised, ज़्यादातर reads.",
      "Fact table = measures + foreign keys. Star = denormalised dimensions; snowflake = normalised dimensions.",
      "KDD: Clean → Integrate → Select → Transform → Mine → Evaluate → Present. Mining KDD का एक step है।",
      "Classification = supervised (labels). Clustering = unsupervised. Apriori: frequent itemset का हर subset frequent होता है।",
      "HDFS block 128 MB, replication 3. NameNode = metadata, DataNode = data. Map → Shuffle → Reduce."
    ]
  },
  "cloud": {
    "notes": [
      "NIST cloud characteristics: on-demand self-service, broad network access, resource pooling, rapid elasticity, measured service.",
      "Service models: IaaS (virtual machines — AWS EC2), पास (platforms — Google App Engine, Heroku), SaaS (applications — Gmail, Office 365). Deployment: public, private, community, hybrid.",
      "Virtualisation: hypervisor virtual machines चलाता है — Type 1 bare-metal (VMware ESXi, Hyper-V, Xen) vs Type 2 hosted (VirtualBox, VMware Workstation). Containers (Docker) host OS kernel share करते हैं और VMs से हल्के हैं।",
      "IoT: sensors + connectivity + processing; protocols MQTT, CoAP, Zigbee, RFID/NFC, LoRaWAN. Edge/fog computing data को source के पास process करता है।",
      "AI ⊃ machine learning ⊃ deep learning. ML types: supervised, unsupervised, reinforcement. Blockchain: hash से जुड़े blocks का distributed, immutable ledger — Bitcoin proof-of-work use करता है।",
      "India में banking IT: UPI और IMPS (NPCI के), NEFT और RTGS (RBI के), Aadhaar-based e-KYC, Core Banking Solution (CBS), digital rupee (e₹, CBDC)."
    ],
    "simple": [
      "Cloud computing = internet पर computing power, storage और software किराए पर लेना, सिर्फ़ जितना use करो उतना पैसा — जैसे अपना generator चलाने की जगह grid की बिजली।\n\nNIST के 5 ज़रूरी characteristics: on-demand self-service, broad network access, resource pooling (बहुत customers share करते हैं), rapid elasticity (minutes में बढ़ाओ या घटाओ), measured service (जितना use उतना pay).",
      "Service models — pizza सोचो:\n• IaaS (Infrastructure): kitchen किराए पर लो (servers, storage, network) और ख़ुद पकाओ — AWS EC2, Azure VMs.\n• पास (Platform): kitchen + सामान ready, बस अपनी recipe (code) बनाओ — Google App Engine, Heroku.\n• SaaS (Software): pizza deliver हो गया — बस use करो — Gmail, Microsoft 365, Salesforce.\n\nDeployment models: Public (shared, जैसे AWS), Private (एक organisation — banks अक्सर यही use करते हैं), Hybrid (mix), Community (एक जैसी ज़रूरत वाली organisations share करती हैं, जैसे सरकारी cloud MeghRaj).",
      "Virtualisation एक physical server पर बहुत सारी virtual machines (VMs) चलाता है, हर एक का अपना OS. ये करने वाला software hypervisor है:\n• Type 1 (bare-metal): सीधा hardware पर चलता है — VMware ESXi, Microsoft Hyper-V, Xen. Data centres में use.\n• Type 2 (hosted): normal OS के ऊपर चलता है — VirtualBox, VMware Workstation.\n\nContainers (Docker) host OS kernel share करते हैं और सिर्फ़ app + उसकी libraries pack करते हैं → VMs से बहुत हल्के और जल्दी start. Kubernetes बहुत सारे containers manage करता है।",
      "• IoT (Internet of Things): sensors वाले रोज़ के devices जो internet से जुड़े हैं — smart meters, FASTag, wearables. आम protocols: MQTT, CoAP, Zigbee.\n• Edge computing: data वही पास process करो जहाँ बना (device या local gateway पर), दूर cloud की जगह — कम delay.\n• Blockchain: बहुत computers पर copy किया shared ledger; हर block में transactions और पिछले block का hash होता है, इसलिए history बदलना लगभग impossible. Trade finance, digital identity, crypto-currency में use.",
      "AI terms: AI (machines का intelligent काम करना) ⊃ Machine Learning (data से सीखना) ⊃ Deep Learning (बहुत layers वाले neural networks). Generative AI नया text या images बनाता है।\n\nIndian banking technology (IBPS SO में बहुत पूछा जाता है):\n• UPI (NPCI, 2016): instant 24×7 mobile payments.\n• IMPS: instant transfer, 24×7.\n• NEFT: Dec 2019 से 24×7, आधे-आधे घंटे के batches में settle, कोई minimum amount नहीं।\n• RTGS: real-time, gross settlement, minimum ₹2 lakh, Dec 2020 से 24×7.\n• CBS (Core Banking Solution): सारी branches एक central system share करती हैं (जैसे Finacle, BaNCS)."
    ],
    "remember": [
      "NIST: 5 characteristics, 3 service models, 4 deployment models.",
      "Customer control: IaaS > पास > SaaS. India का सरकारी cloud initiative = MeghRaj.",
      "VM = हर VM का पूरा OS (भारी). Container = host kernel share करता है (हल्का). Docker बनाता है, Kubernetes orchestrate करता है।",
      "IoT protocol MQTT = publish/subscribe, lightweight. Edge = source के पास; fog = edge और cloud के बीच।",
      "RTGS min ₹2 lakh, real-time gross. NEFT batches, कोई minimum नहीं। UPI और IMPS NPCI के।"
    ]
  },
  "toc": {
    "notes": [
      "Chomsky hierarchy: Type 3 regular (finite automata) ⊂ Type 2 context-free (pushdown automata) ⊂ Type 1 context-sensitive (linear bounded automata) ⊂ Type 0 recursively enumerable (Turing machines).",
      "DFA और NFA बराबर powerful हैं (subset construction में 2^n DFA states तक लग सकती हैं). Minimal DFA unique होता है। Regular languages union, concatenation, star, complement, intersection और reversal के under closed हैं।",
      "Pumping lemmas non-regularity (जैसे aⁿbⁿ regular नहीं) और non-context-freeness (aⁿbⁿcⁿ CFL नहीं) prove करते हैं।",
      "CFLs union, concatenation और star के under closed हैं, पर intersection या complement के under नहीं। DCFLs complement के under closed हैं। Deterministic PDAs non-deterministic PDAs से कम powerful हैं।",
      "Regular languages के लिए decidable: emptiness, finiteness, membership, equivalence. CFLs के लिए equivalence और ambiguity undecidable हैं। Turing machines का halting problem undecidable है।",
      "Recursive languages complement के under closed हैं; अगर L और L' दोनों recursively enumerable हैं तो L recursive है।"
    ],
    "simple": [
      "Alphabet Σ symbols का set है, जैसे {a, b}. String उनका finite sequence है ('abba'); ε empty string है। Language strings का कोई भी set है — जैसे 'b पर ख़त्म होने वाली सारी strings'.\n\nRegular expression language describe करने वाला छोटा pattern है:\n• a + b (या a | b): a या b\n• ab: a के बाद b\n• a*: zero या ज़्यादा a's (a⁺ = एक या ज़्यादा)\nExample: (a + b)*b = {a, b} पर b से ख़त्म होने वाली सारी strings.",
      "DFA (Deterministic Finite Automaton) कुछ states वाली machine है जो string को letter by letter पढ़ती है; हर state से हर letter EXACTLY एक अगली state पर ले जाता है। अगर accepting (final) state में ख़त्म हो तो string accept. इसकी कोई memory नहीं, सिवाय इस के की वो किस state में है।\n\nNFA में हर letter पर zero, एक या कई choices हो सकती हैं (और ε-moves). NFA और DFA बिल्कुल same languages accept करते हैं; कोई भी NFA subset construction से DFA में बदल सकता है (n-state NFA को 2ⁿ DFA states तक लग सकती हैं). Minimisation same behave करने वाली states को merge करता है।",
      "Regular languages union, intersection, complement, concatenation, star और reversal के under 'closed' हैं — regular languages पर ये operations करने से फिर regular language मिलती है।\n\nPumping lemma prove करता है कि language regular नहीं है: regular language की कोई भी काफ़ी लंबी string xyz में ऐसे तोड़ी जा सकती है कि y को दोहराने ('pumping') से वो language में ही रहे। Pump न कर सको तो language regular नहीं।\n\nसमझ: finite automaton के पास बिना limit गिनने की memory नहीं — इसलिए aⁿbⁿ (बराबर a's और b's) regular नहीं।",
      "Context-free grammar (CFG) में S → aSb | ε जैसे rules होते हैं जो variables replace करके strings बनाते हैं। ये pairs में गिन सकता है, इसलिए S → aSb | ε aⁿbⁿ बनाता है।\n\nDerivation replacements का sequence है; leftmost derivation हमेशा सबसे left variable replace करता है। Grammar ambiguous है अगर किसी string के DO अलग parse trees (या दो leftmost derivations) हों।\n\nPDA (Pushdown Automaton) = finite automaton + STACK — context-free languages की exactly यही machine है।",
      "Chomsky hierarchy grammars को simple से सबसे powerful तक rank करती है:\n• Type 3: Regular → finite automaton.\n• Type 2: Context-free → pushdown automaton.\n• Type 1: Context-sensitive → linear bounded automaton.\n• Type 0: Unrestricted (recursively enumerable) → Turing machine.\nहर type अपने नीचे वाले सारे types को include करता है।\n\nTuring machine के पास infinite tape है जिसे वो पढ़, लिख और उसपर चल सकती है — किसी भी computer program का model.",
      "कुछ problems कोई भी program कभी solve नहीं कर सकता। Problem decidable है अगर Turing machine हमेशा yes/no के साथ रुक जाए।\n\nHalting problem (Turing, 1936): कोई भी program किसी भी program + input को देखकर हमेशा सही नहीं बता सकता की वो रुकेगा या हमेशा चलेगा। ये undecidable है (पर semi-decidable — रुक जाए तो 'yes' कह सकते हो).\n\nदूसरे undecidable problems: CFG ambiguous है या नहीं, दो CFGs same language बनाते हैं या नहीं, Post Correspondence Problem."
    ],
    "remember": [
      "k symbols पर length n की strings की गिनती = kⁿ. ε* = ε. (a + b)* = हर string, ε समेत।",
      "'Length mod n' या 'number mod n' → n states. 'Length k की string से ख़त्म' → k + 1 states (simple patterns के minimal DFA में).",
      "Finite automata बिना limit गिन नहीं सकते। aⁿbⁿ, palindromes, ww → regular नहीं।",
      "CFL ↔ PDA. Deterministic PDA non-deterministic PDA से कमज़ोर। CFLs intersection या complement के under closed नहीं।",
      "3 → FA, 2 → PDA, 1 → LBA, 0 → TM. Regular ⊂ CFL ⊂ CSL ⊂ REL.",
      "Recursive = decidable (हमेशा रुकता है). RE = semi-decidable. Halting problem: RE है पर recursive नहीं।"
    ]
  },
  "compiler": {
    "notes": [
      "Phases: lexical analysis (tokens, regular expressions/DFA) → syntax analysis (parse tree, CFG) → semantic analysis (type checking) → intermediate code (three-address code) → optimisation → code generation. Symbol table सारे phases use करते हैं।",
      "Top-down parsing: recursive descent, LL(1) (left recursion और ambiguity नहीं होनी चाहिए — FIRST और FOLLOW sets use करता है). Bottom-up (shift-reduce): power में LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1); LALR YACC/Bison use करते हैं।",
      "Left recursion A → Aα | β को A → βA', A' → αA' | ε से हटाते हैं। Left factoring predictive parsers के लिए common prefixes हटाता है।",
      "Syntax-directed translation: S-attributed definitions सिर्फ़ synthesised attributes use करती हैं (bottom-up evaluate); L-attributed left से inherited attributes allow करती हैं।",
      "Optimisations: constant folding, constant propagation, common sub-expression elimination, dead code elimination, loop-invariant code motion, strength reduction, loop unrolling, peephole optimisation.",
      "Translators: compiler (पूरा program → machine code), interpreter (line by line), assembler (assembly → machine code), linker (object files जोड़ता है), loader (memory में load करता है)."
    ],
    "simple": [
      "Compiler आपके पूरे program को phases में machine code में translate करता है, जैसे translator जो पहले words पढ़ता है, grammar check करता है, मतलब समझता है, फिर लिखता है:\n1. Lexical analysis — words (tokens)\n2. Syntax analysis — grammar (parse tree)\n3. Semantic analysis — मतलब (type checks)\n4. Intermediate code generation\n5. Code optimisation\n6. Code generation\nSymbol table (names, types, scopes) सारे phases share करते हैं; error handler भी।\n\nFront end (phases 1–4) language पर depend करता है; back end machine पर।",
      "Lexical analysis characters पढ़कर उन्हें tokens में group करता है, जैसे sentence को words में अलग करना। Source text का हर टुकड़ा (lexeme) एक token class (keyword, identifier, number, operator, punctuation) का होता है, जिसे pattern (regular expression) describe करता है। Lexer spaces और comments हटा देता है। Tools: Lex / Flex.",
      "Parser token sequence को grammar से check करता है। Top-down parsers (LL) tree root से बनाते हैं; bottom-up parsers (LR) leaves से।\n\nLL(1) parser के लिए calculate करते हो:\n• FIRST(X): वो terminals जो X से बनी strings शुरू कर सकते हैं (X ग़ायब हो सके तो ε भी).\n• FOLLOW(A): वो terminals जो A के तुरंत बाद aa सकते हैं (start symbol के लिए $).\nLL(1) table entry M[A, a] बताती है कौन-सा rule use करना है। Grammar LL(1) तभी है जब किसी cell में दो rules न आएँ — left recursion नहीं होनी चाहिए और left-factored होनी चाहिए।",
      "LR parsers bottom-up shift–reduce parsers हैं: अगला token stack पर SHIFT करो, या REDUCE करो जब stack का top किसी rule की right side से match करे। ये LL से ज़्यादा powerful हैं।\n\nPower order: LR(0) < SLR(1) < LALR(1) < CLR(1) = LR(1).\n• SLR reductions के लिए FOLLOW sets use करता है।\n• CLR हर item में look-ahead use करता है — सबसे powerful, बहुत states.\n• LALR same core वाली CLR states merge करता है — states SLR जितनी; YACC/Bison use करते हैं।",
      "Syntax-directed translation (SDT) grammar productions से rules जोड़कर parsing के दौरान values calculate करता है — जैसे grammar में बना calculator. Synthesized attributes children से ऊपर आते हैं; inherited attributes parent/siblings से आते हैं। S-attributed = सिर्फ़ synthesized (bottom-up parsing के लिए fit).\n\nफिर compiler intermediate code बनाता है, अक्सर three-address code: हर instruction में max एक operator, जैसे t1 = b * c.",
      "Code optimisation program को तेज़ या छोटा बनाता है बिना उसका काम बदले:\n• Constant folding: 2 * 3 compile time पर calculate → 6.\n• Constant propagation: constant पता हो तो variable को replace करो।\n• Common sub-expression elimination: a*b एक बार calculate करके दोबारा use करो।\n• Dead code elimination: जो code कभी नहीं चलता या जिसका result use नहीं होता use हटाओ।\n• Loop optimisations: न बदलने वाला code loops से बाहर निकालो (code motion), strength reduction (i*4 की जगह बार-बार +4), loop unrolling.\n• Peephole optimisation: एक बार में कुछ instructions देखो।"
    ],
    "remember": [
      "Lexer → tokens. Parser → parse tree. Semantic → type checking. Interpreter line by line चलाता है; compiler पहले पूरा program translate करता है।",
      "Lexeme = असली text; token = उसकी category; pattern = rule. Lexers finite automata से बनते हैं।",
      "FOLLOW में कभी ε नहीं होता। Top-down parsing के लिए left recursion (A → Aα) हटानी पड़ती है।",
      "CLR states को LALR में merge करने से reduce–reduce conflicts बन सकते हैं पर नए shift–reduce conflicts कभी नहीं।",
      "Three-address code forms: quadruples (op, arg1, arg2, result), triples (result field नहीं), indirect triples.",
      "Basic block = सीधा code, एक entry और एक exit. Leaders: पहला statement, jump का target, jump के बाद का statement."
    ]
  },
  "discrete": {
    "notes": [
      "Propositional logic: p → q ≡ ¬p ∨ q; contrapositive ¬q → ¬p equivalent है; converse और inverse नहीं। Tautology: हमेशा true; contradiction: हमेशा false.",
      "n elements के set पर relations: 2^(n²) relations, 2^(n(n−1)) reflexive, 2^(n(n+1)/2) symmetric. Equivalence relation = reflexive + symmetric + transitive (partition देता है); partial order = reflexive + antisymmetric + transitive.",
      "A (m elements) से B (n elements) तक functions: कुल n^m; one-to-one सिर्फ़ तब possible जब m ≤ n, गिनती n!/(n−m)!.",
      "Counting: permutations nPr = n!/(n−r)!, combinations nCr = n!/(r!(n−r)!), pigeonhole principle, inclusion–exclusion |A ∪ B| = |A| + |B| − |A ∩ B|.",
      "Graph theory: Euler circuit ⇔ connected और हर vertex की even degree; planar graph V − E + F = 2 satisfy करता है; planar graph का chromatic number ≤ 4; n vertices के tree में n − 1 edges.",
      "Group theory: closure, associativity, identity, inverse (+ abelian groups के लिए commutativity). Lagrange: subgroup का order group के order को divide करता है।"
    ],
    "simple": [
      "Propositional logic true या false statements के साथ काम करता है, जो connectives से जुड़े होते हैं: ¬ (not), ∧ (and), ∨ (or), → (if-then), ↔ (if and only if).\n\nमुश्किल वाला: p → q सिर्फ़ तब FALSE है जब p true और q false हो ('वादा किया और निभाया नहीं'). p → q ¬p ∨ q के और अपने contrapositive ¬q → ¬p के equivalent है।\n\nTautology = हमेशा true; contradiction = हमेशा false.\n\nPredicate logic quantifiers जोड़ता है: ∀ (सबके लिए) और ∃ (कोई है). ¬∀x P(x) ≡ ∃x ¬P(x).",
      "Set A पर relation pairs (a, b) का set है। Properties:\n• Reflexive: हर a ख़ुद से related.\n• Symmetric: (a, b) है तो (b, a) भी।\n• Antisymmetric: (a, b) और (b, a) सिर्फ़ तब जब a = b.\n• Transitive: (a, b) और (b, c) ⇒ (a, c).\nEquivalence relation = reflexive + symmetric + transitive. Partial order = reflexive + antisymmetric + transitive.\n\nFunction हर input को exactly एक output पर map करता है। One-one (injective), onto (surjective), bijective (दोनों).",
      "Counting:\n• Permutation (order matter करता है): nPr = n! / (n − r)!.\n• Combination (order matter नहीं करता): nCr = n! / (r!(n − r)!).\n• Pigeonhole principle: n + 1 कबूतर n घरों में बैठें तो किसी घर में कम से कम 2. General: एक घर में कम से कम ⌈N/k⌉.\n• Inclusion–exclusion: |A ∪ B| = |A| + |B| − |A ∩ B|.",
      "Graph theory:\n• Euler circuit (हर EDGE एक बार use करके वापस आओ): तब है जब graph connected हो और हर vertex की EVEN degree हो। Euler path: exactly 0 या 2 odd-degree vertices.\n• Hamiltonian cycle: हर VERTEX एक बार visit — कोई simple test नहीं (NP-complete).\n• Planar graph: बिना crossing draw हो सकता है; Euler's formula V − E + F = 2. K₅ और K₃,₃ planar नहीं।\n• Chromatic number: सबसे कम colours ताकि पड़ोसी अलग हों। कोई भी planar graph max 4 चाहता है (four-colour theorem).",
      "Group एक set और operation है (जैसे integers पर +) जो ये satisfy करे: closure, associativity, identity element (+ के लिए 0), और हर element का inverse (−a). अगर operation commutative भी हो (a·b = b·a), तो abelian group.\n\nLagrange's theorem: finite group में किसी भी subgroup का order (size) group के order को divide करता है।\n\nLattice ऐसा partially ordered set है जिसमें हर pair का least upper bound (join) और greatest lower bound (meet) हो — जैसे 'divides' से ordered 12 के divisors."
    ],
    "remember": [
      "p → q ≡ ¬p ∨ q ≡ ¬q → ¬p. Converse (q → p) और inverse (¬p → ¬q) p → q के equivalent नहीं।",
      "n elements पर relations = 2^(n²). Reflexive = 2^(n²−n). Symmetric = 2^(n(n+1)/2). Functions A→B = |B|^|A|.",
      "n अलग items arrange करना: n!. Circle में: (n − 1)!. Committee चुनना = combination; arrange करना = permutation.",
      "Euler = Edges (सारी even degrees). Hamilton = vertices. V − E + F = 2. Planar simple graph: E ≤ 3V − 6.",
      "Group = Closure, Associative, Identity, Inverse (CAII). Abelian commutative जोड़ता है। Prime order का हर group cyclic होता है।"
    ]
  }
};
