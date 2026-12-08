import type { HinglishTopic } from "./types";

/** हिंदी + English (technical terms English में). */
export const HL_DBMS2: Record<string, HinglishTopic> = {
  "dbms-txn": {
    "notes": [
      "ACID: Atomicity (सब या कुछ नहीं — recovery manager), Consistency (programmer + constraints), Isolation (concurrency control), Durability (recovery manager / logs).",
      "Conflicting operations: same data item, अलग transactions, कम से कम एक write (R-W, W-R, W-W). Conflict serialisable ⇔ precedence graph में कोई cycle नहीं।",
      "Problems: lost update (W-W), dirty read (uncommitted data पढ़ना), unrepeatable read, phantom read.",
      "Two-phase locking (2PL): पहले growing फिर shrinking phase; conflict serialisability guarantee करता है पर deadlock से बचाव नहीं। Strict 2PL exclusive locks commit तक रखता है (cascading rollback नहीं होता).",
      "Timestamp ordering: पुराना transaction जीतता है; Thomas write rule पुराने (obsolete) writes को ignore करता है। Deadlock prevention: wait-die (non-preemptive, पुराना wait करता है) और wound-wait (preemptive, पुराना नए को wound करता है).",
      "Recovery: write-ahead logging (data से पहले log), deferred vs immediate update, checkpoints; schedules: recoverable ⊃ cascadeless ⊃ strict.",
      "SQL isolation levels: Read Uncommitted, Read Committed, Repeatable Read, Serializable."
    ],
    "simple": [
      "Transaction काम का एक पूरा टुकड़ा है — A से B को ₹500 भेजना मतलब 'A से निकालो' और 'B में डालो'. ACID इसके चार वादे हैं:\n• Atomicity: सब या कुछ नहीं (कभी आधा transfer नहीं).\n• Consistency: total पैसा सही रहता है।\n• Isolation: साथ चल रहे दो transfers एक दूसरे को disturb नहीं करते।\n• Durability: bank ने 'done' बोल दिया तो power cut भी उसे undo नहीं कर सकता।",
      "Schedule वो order है जिसमें कई transactions के steps असल में चलते हैं। Serial = एक transaction ख़त्म होने के बाद अगला शुरू (safe पर slow). Concurrent = steps बीच-बीच में mix (fast, पर risky).\n\nदो operations conflict करते हैं जब: वो अलग transactions के हों, same data item को छूते हों, और कम से कम एक WRITE हो। (R-R कभी conflict नहीं करता।)",
      "Concurrent schedule conflict serialisable है अगर वो किसी serial order जैसा ही result दे। Test एक drawing है: हर transaction का एक circle; जब भी Ti का operation Tj के बाद वाले operation से conflict करे, Ti → Tj arrow बनाओ। कोई cycle नहीं → serialisable, और arrows से equivalent serial order मिलता है।",
      "जब transactions ग़लत तरह mix होते हैं तो क्या बिगड़ता है:\n• Lost update: दो log same value edit करते हैं; एक edit ग़ायब हो जाता है।\n• Dirty read: आप वो value पढ़ते हो जो किसी ने लिखी पर commit नहीं कि — और फिर वो rollback कर देता है।\n• Unrepeatable read: same row दो बार पढ़ी और अलग values मिली क्योंकि बीच में किसी ने बदल di.\n• Phantom: same search दो बार चलाई और नई rows aa गई।",
      "Locks library के rule जैसे हैं: कई log same book पढ़ सकते हैं (shared lock), पर उसमें लिख सिर्फ़ एक ही सकता है (exclusive lock).\n\nTwo-phase locking (2PL): transaction पहले सिर्फ़ locks लेता है (growing phase), फिर सिर्फ़ छोड़ता है (shrinking phase) — एक छोड़ने के बाद नया lock कभी नहीं। इससे conflict serialisability पक्की है, पर deadlock फिर भी हो सकता है। Strict 2PL exclusive locks commit तक रखता है → dirty reads नहीं (cascadeless).\n\nTimestamps से deadlock prevention (पुराना = छोटा timestamp):\n• Wait-Die: पुराना wait करता है; नया 'mar जाता' है (restart).\n• Wound-Wait: पुराना नए को 'wound' (kill) करता है; नया wait करता है।",
      "Timestamp ordering हर transaction को एक 'जन्म समय' देता है। Rule: operations ऐसे होने चाहिए जैसे पुराना transaction पहले चला हो। अगर नए transaction ने item पहले ही पढ़ या लिख लिया, तो देर से आया पुराना transaction rollback होता है। Locks नहीं → deadlock नहीं।\n\nThomas write rule: अगर पुराना transaction ऐसी value लिखना चाहे जो नया पहले ही overwrite कर चुका है, तो पुराने write को बस IGNORE कर दो (वो वैसे भी overwrite होता) — rollback की ज़रूरत नहीं।",
      "Recovery = crash के बाद database को सही state में वापस लाना। DBMS हर बदलाव का log (diary) रखता है: पुरानी value और नई value.\n• Write-Ahead Logging: data लिखने से पहले diary entry disk पर लिखो।\n• Checkpoint: एक bookmark — crash के बाद सिर्फ़ last checkpoint के बाद का काम check करना पड़ता है।\n• Crash के बाद: committed transactions को REDO, uncommitted को UNDO.\n\nSchedules: recoverable = transaction तभी commit करे जब जिनसे उसने पढ़ा वो commit हो चुके हों। Cascadeless = सिर्फ़ committed data पढ़ो (rollbacks की chain नहीं). Strict = uncommitted data को न पढ़ो न लिखो।"
    ],
    "remember": [
      "A & D → recovery manager; I → concurrency control; C → application programmer.",
      "Conflict = अलग transactions + same item + कम से कम एक WRITE.",
      "Precedence graph: कोई cycle नहीं ⇔ conflict serialisable. Graph का topological order = equivalent serial schedule.",
      "Lost update = W-W, Dirty read = W-R, Unrepeatable read = R-W, Phantom = नई rows aa जाती हैं।",
      "दोनों schemes में नया transaction ही kill होता है। Wait-Die: पुराना wait करता है। Wound-Wait: पुराना wound करता है।",
      "Timestamp protocols deadlock-free हैं। Thomas = 'obsolete writes ignore करो' (कुछ view-serialisable schedules allow करता है).",
      "Strict ⊂ Cascadeless ⊂ Recoverable. WAL: पहले log, बाद में data."
    ]
  },
  "dbms-index": {
    "notes": [
      "Primary index: sorted file के ordering key field पर (sparse). Clustering index: ordering non-key field पर। Secondary index: non-ordering field पर (dense).",
      "Dense index: हर record की entry; sparse index: कुछ records की entry (हर block की एक).",
      "Order p का B-tree: root के अलावा हर node के कम से कम ⌈p/2⌉ children; data pointers सारे nodes में।",
      "B+ tree: data pointers सिर्फ़ leaves में; range queries के लिए leaves linked; internal nodes में ज़्यादा keys आती हैं इसलिए tree छोटा (कम height) — standard DBMS index.",
      "Hashing: static (overflow chains) vs dynamic — extendible hashing (directory double होती है) और linear hashing. Equality search के लिए hashing best, range search के लिए B+ tree.",
      "Blocking factor = ⌊block size / record size⌋; blocks = ⌈records / blocking factor⌉; sorted file पर binary search ⌈log₂ b⌉ block accesses लेता है।"
    ],
    "simple": [
      "Disk पर data blocks में रखा होता है (notebook के pages जैसे). एक block पढ़ना slow है, इसलिए जितने कम block reads उतना अच्छा।\n\nBlocking factor = एक block में कितने records आते हैं = ⌊block size ÷ record size⌋.\n\nFile organisations: heap (records किसी भी order में — insert fast, search slow), sorted (order में — binary search), hashed (formula सीधा सही block बता देता है).",
      "Index book के पीछे वाले index जैसा है: हर page पढ़ने की जगह word ढूँढो और सीधा page पर जाओ।\n• Primary index: sorted key column पर — हर BLOCK की एक entry (sparse).\n• Clustering index: sorted non-key column पर (कई rows की same value).\n• Secondary index: unsorted column पर — हर RECORD की entry ज़रूरी (dense).\n\nDense = हर record की entry. Sparse = सिर्फ़ कुछ की (हर block की एक).",
      "B-tree disks के लिए बना 'छोटा, मोटा' search tree है: हर node एक disk block है और उसमें कई keys होती हैं, इसलिए millions records के लिए भी सिर्फ़ 3–4 block reads चाहिए।\n\nOrder p (max children p) के rules: हर node में ज़्यादा से ज़्यादा p children और p − 1 keys; root के अलावा हर node के कम से कम ⌈p/2⌉ children; सारी leaves same level पर (पूरी तरह balanced).",
      "B+ tree ऐसा B-tree है जिसमें सारे असली data pointers leaves में रखे जाते हैं, और leaves chain की तरह जुड़े होते हैं। अंदर के nodes सिर्फ़ search को रास्ता दिखाते हैं।\n\nDatabases इसे क्यों पसंद करते हैं: अंदर के nodes में सिर्फ़ keys होती हैं, इसलिए एक block में ज़्यादा keys (tree छोटा), और range queries ('balance 1000 से 5000 के बीच') बस leaf chain पर चलती हैं।",
      "Hashing एक formula (जैसे key mod 10) से सीधा सही bucket पर पहुँचती है — 'बिल्कुल यही key ढूँढो' वाले search के लिए ज़बरदस्त, ranges के लिए बेकार।\n• Static hashing: fixed buckets → भर जाने पर overflow chains.\n• Extendible hashing: directory जो bucket overflow होने पर double होती है; global depth = directory के use किए bits.\n• Linear hashing: buckets order में एक-एक करके split होते हैं, कोई directory नहीं।"
    ],
    "remember": [
      "Blocking factor = floor(B / R). Blocks = ceil(records / bf). Binary search ≈ ceil(log₂ blocks).",
      "एक file का सिर्फ़ एक primary या clustering index हो सकता है, पर secondary indexes कई। Secondary index = हमेशा dense.",
      "B-tree: max children p, min children ⌈p/2⌉ (non-root), root के min 2 children, सारी leaves एक level पर।",
      "B+ tree: data सिर्फ़ leaves में + leaves linked ⇒ range queries के लिए best. Inner nodes में keys repeat हो सकती हैं।",
      "Equality search → hashing (≈1 read). Range search → B+ tree."
    ]
  },
  "dbms-adv": {
    "notes": [
      "Stored procedure: database में रखा नाम वाला, precompiled SQL block, CALL/EXEC से चलता है; IN, OUT, INOUT parameters हो सकते हैं।",
      "Trigger: INSERT, UPDATE या DELETE से पहले/बाद अपने आप चलता है (row-level या statement-level); इसे सीधा call नहीं कर सकते।",
      "Cursor: program को query result एक-एक row करके process करने देता है (DECLARE → OPEN → FETCH → CLOSE).",
      "View = stored query (virtual table). Materialized view result को physically store करता है। GRANT/REVOKE privileges control करते हैं।",
      "Distributed DB: fragmentation (horizontal, vertical, hybrid), replication, transparency; Two-Phase Commit (prepare → commit/abort) distributed transaction को atomic रखता है।",
      "CAP theorem: network partition में distributed system को Consistency या Availability में से एक चुनना पड़ता है। NoSQL types: key-value (Redis), document (MongoDB), column-family (Cassandra, HBase), graph (Neo4j). NoSQL आम तौर पर ACID की जगह BASE follow करता है।"
    ],
    "simple": [
      "Stored procedure database के अंदर saved recipe है: हर बार 20 SQL lines भेजने की जगह बस बोलो 'CALL make_interest(3.5)'. ये database के अंदर चलता है, इसलिए fast और safe है।\n\nCursor एक उँगली है जो result rows पर एक-एक करके नीचे चलती है।",
      "Trigger table पर लगा automatic alarm है: जब भी row insert, update या delete हो, ये ख़ुद चल जाता है — कोई call नहीं करता। View database से पूछा गया saved सवाल है जो table जैसा दिखता है पर उसका अपना कोई data नहीं होता।",
      "Distributed database एक ही database है जो कई शहरों के computers पर फैला होता है। Horizontal fragmentation rows से तोड़ता है (Delhi के customers यहाँ, Mumbai के वहाँ); vertical columns से तोड़ता है। Two-phase commit शादी जैसा है: पंडित जी सबसे पूछते हैं 'क्या आप राज़ी हो?' — सब हाँ बोलें तभी आगे बढ़ते हैं।",
      "NoSQL databases बहुत बड़े, तेज़ी से बदलते data के लिए हैं जो सीधी tables में fit नहीं होता। चार types: key-value (dictionary), document (JSON files), column-family (बड़े writes के लिए बहुत चौड़ी tables) और graph (dots और lines — 'कौन किस्से जुड़ा है' के लिए perfect)."
    ],
    "remember": [
      "Procedure: CALL/EXEC, IN/OUT/INOUT, value return करना ज़रूरी नहीं। Function: value return करना ज़रूरी, SELECT में use हो सकता है।",
      "Trigger = automatic (BEFORE/AFTER, INSERT/UPDATE/DELETE, row/statement). View = virtual table; materialized view = stored result.",
      "Horizontal = rows (σ), vertical = columns (π, key रखो). 2PC = prepare + commit. CAP: partition के time C या A चुनो।",
      "ACID (relational) vs BASE (Basically Available, Soft state, Eventually consistent). NoSQL horizontally scale करता है।"
    ]
  }
};
