import type { HinglishTopic } from "./types";

/** हिंदी + English (technical terms English में). */
export const HL_DBMS: Record<string, HinglishTopic> = {
  "dbms-er": {
    "notes": [
      "Entity = real-world object; attribute types: simple/composite, single/multi-valued (double ellipse), derived (dashed ellipse), key (underlined). Weak entity = double rectangle, जो identifying relationship (double diamond) + partial key (dashed underline) से पहचानी जाती है।",
      "Super key: कोई भी attribute set जो tuple को uniquely identify करे। Candidate key: minimal super key. Primary key: चुनी हुई candidate key (NULL नहीं हो सकती). Alternate keys: बाक़ी candidate keys. Foreign key: दूसरी (या उसी) relation की primary key को refer करती है।",
      "Cardinality ratios: 1:1, 1:N, M:N. Participation: total (double line) या partial. Relations में convert करते वक़्त M:N relationship की अपनी अलग table बनती है; 1:N को N side में merge कर देते हैं।",
      "Integrity constraints: domain, entity integrity (PK NULL नहीं), referential integrity (FK value exist करे या NULL हो), key constraints.",
      "n attributes वाली R जिसमें k attributes की एक ही candidate key हो, उसकी super keys = 2^(n−k).",
      "Degree = attributes (columns) की sankhya; cardinality = tuples (rows) की sankhya."
    ],
    "simple": [
      "School के एक बड़े register को सोचो जो एक clerk सँभालता है। Register = database (data). Clerk जो use साफ़ रखता है, decide करता है कौन पढ़ या बदल सकता है, और दो teachers को एक दूसरे का लिखा overwrite करने से रोकता है = DBMS (software).\n\nवही data तीन तरह से दिखता है: student सिर्फ़ अपने marks देखता है (external view), principal सारे registers का पूरा design देखता है (conceptual view), और storeroom में असली files रखी होती हैं (internal view). ये views अलग हैं, इसलिए storeroom को rearrange करने से principal या students को कुछ बदला हुआ नहीं दिखता — इसी को data independence कहते हैं।",
      "Entity कोई भी 'चीज़' है जिसके बारे में info रखनी है — customer, account, branch. Attributes उस चीज़ की details हैं — नाम, age, phone.\n\nकुछ details के हिस्से होते हैं (Name = first name + last name → composite). कुछ की कई values होती हैं (एक इंसान के 2–3 phone numbers → multi-valued). कुछ calculate होती हैं (date of birth से age → derived). एक detail सबके लिए unique होती है (customer ID → key attribute).",
      "Relationship चीज़ों के बीच का 'link' है: customer account HOLD करता है, branch के पास accounts हैं।\n\nCardinality बताती है 'कितने?'. एक branch के कई accounts (1:N). एक इंसान के कई accounts और एक joint account के कई holders (M:N).\n\nParticipation बताता है 'क्या सबको जुड़ना ज़रूरी है?'. हर account किसी branch का होना चाहिए (total — double line), पर हर customer loan नहीं लेता (partial — single line).\n\nWeak entity train की seat number जैसी है — 'seat 23' का कोई मतलब नहीं जब तक train न बताओ। Use पहचान के लिए owner चाहिए।",
      "Key वो चीज़ है जिससे database एक row को दूसरी से अलग पहचानता है — जैसे आपका Aadhaar number आपको हर दूसरे Indian से अलग करता है।\n\n• Super key: columns का कोई भी group जो unique हो (extra columns हो सकते हैं).\n• Candidate key: सबसे छोटे unique groups — कुछ extra नहीं।\n• Primary key: वो एक candidate key जो आप चुनते हो (कभी ख़ाली नहीं).\n• Alternate key: जो candidate keys नहीं चुनी।\n• Foreign key: ऐसा column जो दूसरी table की primary key को point करे — tables के बीच का 'link'.",
      "Relational model में table को relation, row को tuple और column को attribute कहते हैं। Degree = कितने columns; cardinality = कितनी rows.\n\nIntegrity constraints ग़लत data रोकने वाले rules हैं: सही type की value (domain), duplicate key नहीं (key), key कभी ख़ाली नहीं (entity integrity), और जो exist नहीं करता उसे point नहीं कर सकते (referential integrity).",
      "ER drawing को असली tables में बदलना एक recipe follow करता है — recipe सीख लो, questions आसान हो जाएँगे:\n• हर strong entity → अपनी table.\n• Multi-valued attribute → एक छोटी अलग table.\n• 1:N link → '1' side की key को 'N' side की table में डालो।\n• M:N link → दोनों keys वाली एक नई 'bridge' table.\n• Weak entity → table जिसमें owner की key भी हो।"
    ],
    "remember": [
      "3 levels: External (user का view) → Conceptual (पूरा design) → Internal (storage). Physical independence logical से आसान है।",
      "Shapes: entity = rectangle, attribute = ellipse, multi-valued = double ellipse, derived = dashed ellipse, key = underlined.",
      "Weak entity = double rectangle + double diamond + dashed-underlined partial key, और इसका participation हमेशा TOTAL होता है।",
      "हर candidate key super key है, पर हर super key candidate key नहीं। n attributes में k size की एक candidate key हो तो super keys = 2^(n−k).",
      "Degree = columns, Cardinality = rows. Entity integrity → PK NULL नहीं। Referential integrity → FK किसी PK से match करे या NULL हो।",
      "1:N → foreign key N side पर। M:N → नई table. Multi-valued → नई table. 1:1 → foreign key किसी भी side (total-participation side बेहतर)."
    ]
  },
  "dbms-normal": {
    "notes": [
      "Functional dependency X → Y: X की same values हो तो Y की values भी same. Armstrong's axioms: reflexivity, augmentation, transitivity (sound और complete); derived rules: union, decomposition, pseudo-transitivity.",
      "Attribute closure X⁺ से candidate keys मिलती हैं: अगर X⁺ में सारे attributes हैं तो X super key है।",
      "1NF: atomic values. 2NF: 1NF + कोई partial dependency नहीं (non-prime attribute candidate key के सिर्फ़ हिस्से पर depend न करे). 3NF: 2NF + कोई transitive dependency नहीं — हर X → A में X super key हो या A prime हो। BCNF: हर non-trivial X → A में X super key हो।",
      "4NF multivalued dependencies हटाता है; 5NF (PJNF) join dependencies हटाता है।",
      "Decomposition के goals: lossless join (R1 ∩ R2, R1 या R2 की key हो) और dependency preservation. 3NF दोनों हमेशा देता है; BCNF हमेशा lossless है पर dependency preservation खो सकता है।",
      "हर BCNF relation 3NF में है; सिर्फ़ दो attributes वाली हर relation BCNF में है।"
    ],
    "simple": [
      "Functional dependency X → Y का मतलब: 'X पता हो तो Y पक्का पता चल जाता है'. Account number पता हो तो उसका balance पता — acc_no → balance.\n\nData से FD को ग़लत साबित कर सकते हो: दो rows में X same और Y अलग हो तो X → Y ग़लत है। पर सिर्फ़ sample rows से FD को पूरी तरह साबित नहीं कर सकते — ये real world का rule होता है।",
      "Armstrong's axioms दिए हुए FDs से नए FDs निकलने के तीन basic 'game के rules' हैं:\n• Reflexivity: group हमेशा अपना हिस्सा decide करता है (AB → A).\n• Augmentation: दोनों तरफ़ same चीज़ जोड़ सकते हो (A → B से AC → BC).\n• Transitivity: chain जैसा — A → B और B → C से A → C.\n\nइनसे shortcuts बनते हैं: Union (A → B, A → C ⇒ A → BC), Decomposition (A → BC ⇒ A → B और A → C), Pseudo-transitivity (A → B, CB → D ⇒ AC → D).",
      "Closure X⁺ मतलब 'X क्या-क्या पता कर सकता है'. X से शुरू करो, फिर FDs लगाते जाओ: left side पता है तो right side जोड़ दो। अगर X⁺ में सारे columns aa गए तो X super key है; अगर वो minimal भी है तो candidate key.\n\nKeys ढूँढने का shortcut: जो attribute किसी भी RIGHT side में नहीं आता, वो हर candidate key में होना चाहिए।",
      "Normal forms table की 'सफ़ाई' के levels हैं।\n\n1NF: हर cell में एक value (list नहीं जैसे 'phone: 98…, 97…').\n\n2NF: 1NF + कोई non-key column composite key के सिर्फ़ हिस्से पर depend न करे। Example: (student, course, student_name) में student_name सिर्फ़ student पर depend करता है — आधी key पर — ये partial dependency है।\n\nTip: अगर candidate key एक ही attribute की है, तो table अपने आप 2NF में है।",
      "3NF: कोई non-key column दूसरे non-key column पर depend न करे (कोई 'transitive' chain नहीं जैसे emp → dept → dept_location).\n\nहर FD X → Y का आसान test — 3NF ठीक है अगर X super key है या Y prime attribute है।\n\nBCNF ज़्यादा strict है: हर FD X → Y में X super key होना ही चाहिए। कोई exception नहीं। हर BCNF table 3NF में है, उल्टा नहीं।",
      "Table तोड़ते वक़्त दो बातें ज़रूरी हैं:\n• Lossless join: टुकड़ों को वापस join करने पर बिल्कुल original rows मिलें — कोई fake extra row नहीं।\n• Dependency preservation: हर rule (FD) बिना join किए किसी एक टुकड़े में check हो सके।\n\nदो टुकड़ों R1 और R2 का lossless test: common columns कम से कम एक टुकड़े की key होनी चाहिए।",
      "4NF एक table में 'independent lists' को handle करता है। अगर teacher कई subjects पढ़ाता है और कई languages बोलता है, और दोनों एक table में हैं, तो हर subject × हर language combination बनता है — बहुत repeat. ये multivalued dependency है (teacher →→ subject, teacher →→ language). 4NF कहता है: ऐसी independent lists को अलग tables में तोड़ो।\n\n5NF (project-join normal form) join dependencies हटाता है — वो tables जो सिर्फ़ तीन या ज़्यादा टुकड़ों से सही rebuild होती हैं। Exam के लिए definitions काफ़ी हैं।"
    ],
    "remember": [
      "Same LEFT side से same RIGHT side मिलना चाहिए। Trivial FD: right side left का हिस्सा है (AB → A).",
      "R-A-T: Reflexive, Augment, Transitive. Derived: Union, Decomposition, Pseudo-transitivity.",
      "Right side में कभी नहीं → key में होना ही चाहिए। Prime attribute = किसी भी candidate key का हिस्सा।",
      "2NF तभी टूटता है जब: composite key + कोई NON-prime attribute उसके हिस्से पर depend करे।",
      "3NF: left side super key या right side prime. BCNF: left side हमेशा super key.",
      "Lossless अगर (R1 ∩ R2) → R1 या (R1 ∩ R2) → R2.",
      "Order: 1NF ⊃ 2NF ⊃ 3NF ⊃ BCNF ⊃ 4NF ⊃ 5NF. MVD का symbol double arrow →→ है।"
    ]
  },
  "dbms-sql": {
    "notes": [
      "DDL: CREATE, ALTER, DROP, TRUNCATE, RENAME. DML: SELECT, INSERT, UPDATE, DELETE. DCL: GRANT, REVOKE. TCL: COMMIT, ROLLBACK, SAVEPOINT.",
      "DELETE rows हटाता है (WHERE लगा सकते हो, rollback हो सकता है); TRUNCATE सारी rows जल्दी हटाता है (DDL, storage reset); DROP पूरी table ही हटा देता है।",
      "Evaluation का order: FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY. WHERE rows filter करता है, HAVING groups.",
      "Aggregates COUNT, SUM, AVG, MIN, MAX NULLs को ignore करते हैं, सिर्फ़ COUNT(*) नहीं। NULL के साथ कोई भी comparison UNKNOWN देता है — IS NULL use करो।",
      "Joins: INNER, LEFT/RIGHT/FULL OUTER, CROSS (Cartesian product, m×n rows), NATURAL (common attribute names पर), SELF join.",
      "Relational algebra: σ selection (rows), π projection (columns, duplicates हटाता है), ⨯ product, ⋈ join, ∪, −, ∩, ρ rename, ÷ division ('for all' queries). Basic set: σ, π, ∪, −, ⨯, ρ.",
      "Views virtual tables हैं; GROUP BY, DISTINCT या aggregates वाला view आम तौर पर updatable नहीं होता।"
    ],
    "simple": [
      "SQL commands चार families में आते हैं — देखो वो किस चीज़ को छूते हैं:\n• DDL (Definition) अलमारी बनाता है: CREATE, ALTER, DROP, TRUNCATE, RENAME.\n• DML (Manipulation) अलमारी में सामान रखता है: SELECT, INSERT, UPDATE, DELETE.\n• DCL (Control) लोगों को चाबी देता है: GRANT, REVOKE.\n• TCL (Transaction) काम save या undo करता है: COMMIT, ROLLBACK, SAVEPOINT.",
      "SELECT table से एक सवाल है: 'ये columns दिखाओ, इस table से, जहाँ ये condition सच हो, इस order में'.\n• WHERE rows filter करता है। LIKE patterns match करता है: % = कितने भी characters, _ = बिल्कुल एक।\n• IN (list) membership check करता है; BETWEEN a AND b दोनों ends include करता है।\n• DISTINCT duplicates हटाता है; ORDER BY sort करता है (default ASC).\n• NULL मतलब 'पता नहीं' — इसे IS NULL से test करो, कभी = NULL से नहीं।",
      "GROUP BY same value वाली rows के ढेर बनाता है (एक branch के सारे accounts एक ढेर में), फिर aggregate functions हर ढेर का summary देते हैं: COUNT, SUM, AVG, MIN, MAX.\n\nWHERE ढेर बनाने से पहले rows filter करता है; HAVING grouping के बाद ढेरों को filter करता है।\n\nSQL असल में इस order में चलता है: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.",
      "Join common column से दो tables को जोड़ता है।\n• INNER JOIN: सिर्फ़ वो rows जो दोनों तरफ़ match हों।\n• LEFT JOIN: left table की सारी rows, जहाँ right side का match नहीं वहाँ NULL (RIGHT इसका उल्टा).\n• FULL OUTER: दोनों तरफ़ का सब कुछ।\n• CROSS JOIN: हर row हर row के साथ (m × n rows).\n• NATURAL JOIN: same नाम वाले सारे columns पर automatic inner join.\n• SELF JOIN: table अपने आप से join (employee और उसका manager).",
      "Sub-query सवाल के अंदर सवाल है: 'वो customers ढूँढो जिनका balance (average balance) से ज़्यादा है'.\n• IN: value अंदर वाली list में है। EXISTS: अंदर वाली query कम से कम एक row देती है।\n• > ALL: हर value से बड़ा (यानी maximum से). > ANY: कम से कम एक से बड़ा (यानी minimum से).\n\nView एक saved query है जो virtual table की तरह behave करती है।\n\nDELETE चुनी हुई rows हटाता है (rollback हो सकता है). TRUNCATE सारी rows जल्दी हटाता है (DDL, structure रहता है). DROP पूरी table हटाता है।",
      "Relational algebra SQL के पीछे का 'maths' है — operators जो tables लेते हैं और table देते हैं:\n• σ (sigma) = ROWS चुनो (WHERE जैसा).\n• π (pi) = COLUMNS चुनो (SELECT col जैसा) और duplicates हटाओ।\n• ∪, −, ∩ = set operations (tables के same columns होने चाहिए).\n• × = cross product; ⋈ = join; ρ = rename.\n• ÷ (division) 'सारे' वाले सवालों का जवाब देता है: वो students जिन्होंने सारे courses लिए।"
    ],
    "remember": [
      "DDL = structure, DML = data, DCL = permission, TCL = commit/rollback. TRUNCATE DDL है (classic trick question).",
      "% = कई characters, _ = एक character. NULL = NULL TRUE नहीं है (UNKNOWN है) — IS NULL use करो।",
      "F-W-G-H-S-O: From, Where, Group, Having, Select, Order. WHERE में aggregates नहीं चलते; HAVING में चलते हैं।",
      "LEFT सारी LEFT rows रखता है। CROSS = m × n. Natural join = duplicate column के बिना equi-join.",
      "> ALL = > MAX, > ANY = > MIN. DELETE (DML, rows) < TRUNCATE (DDL, सारी rows) < DROP (table ही ग़ायब).",
      "σ = rows (Sigma = Select rows), π = columns (Pi = Pick columns). सवाल में '∀ / all' ⇒ division ÷."
    ]
  }
};
