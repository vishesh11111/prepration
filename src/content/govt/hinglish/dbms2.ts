import type { HinglishTopic } from "./types";

export const HL_DBMS2: Record<string, HinglishTopic> = {
  "dbms-txn": {
    notes: [
      "ACID: Atomicity (sab ya kuch nahi — recovery manager), Consistency (programmer + constraints), Isolation (concurrency control), Durability (recovery manager / logs).",
      "Conflicting operations: same data item, alag transactions, kam se kam ek write (R-W, W-R, W-W). Conflict serialisable ⇔ precedence graph mein koi cycle nahi.",
      "Problems: lost update (W-W), dirty read (uncommitted data padhna), unrepeatable read, phantom read.",
      "Two-phase locking (2PL): pehle growing phir shrinking phase; conflict serialisability guarantee karta hai par deadlock se bachaav nahi. Strict 2PL exclusive locks commit tak rakhta hai (cascading rollback nahi hota).",
      "Timestamp ordering: purana transaction jeetta hai; Thomas write rule purane (obsolete) writes ko ignore karta hai. Deadlock prevention: wait-die (non-preemptive, purana wait karta hai) aur wound-wait (preemptive, purana naye ko wound karta hai).",
      "Recovery: write-ahead logging (data se pehle log), deferred vs immediate update, checkpoints; schedules: recoverable ⊃ cascadeless ⊃ strict.",
      "SQL isolation levels: Read Uncommitted, Read Committed, Repeatable Read, Serializable.",
    ],
    simple: [
      "Transaction kaam ka ek poora tukda hai — A se B ko ₹500 bhejna matlab 'A se nikaalo' AUR 'B mein daalo'. ACID iske chaar vaade hain:\n• Atomicity: sab ya kuch nahi (kabhi aadha transfer nahi).\n• Consistency: total paisa sahi rehta hai.\n• Isolation: saath chal rahe do transfers ek dusre ko disturb nahi karte.\n• Durability: bank ne 'done' bol diya to power cut bhi use undo nahi kar sakta.",
      "Schedule wo order hai jisme kai transactions ke steps asal mein chalte hain. Serial = ek transaction khatam hone ke baad agla shuru (safe par slow). Concurrent = steps beech-beech mein mix (fast, par risky).\n\nDo operations conflict karte hain jab: wo alag transactions ke hon, same data item ko chhoote hon, aur kam se kam ek WRITE ho. (R-R kabhi conflict nahi karta.)",
      "Concurrent schedule conflict serialisable hai agar wo kisi serial order jaisa hi result de. Test ek drawing hai: har transaction ka ek circle; jab bhi Ti ka operation Tj ke BAAD wale operation se conflict kare, Ti → Tj arrow banao. Koi cycle nahi → serialisable, aur arrows se equivalent serial order milta hai.",
      "Jab transactions galat tarah mix hote hain to kya bigadta hai:\n• Lost update: do log same value edit karte hain; ek edit gayab ho jaata hai.\n• Dirty read: aap wo value padhte ho jo kisi ne likhi par commit nahi ki — aur phir wo rollback kar deta hai.\n• Unrepeatable read: same row do baar padhi aur alag values mili kyunki beech mein kisi ne badal di.\n• Phantom: same search do baar chalayi aur nayi rows aa gayi.",
      "Locks library ke rule jaise hain: kai log same book PADH sakte hain (shared lock), par usme LIKH sirf ek hi sakta hai (exclusive lock).\n\nTwo-phase locking (2PL): transaction pehle sirf locks leta hai (growing phase), phir sirf chhodta hai (shrinking phase) — ek chhodne ke baad naya lock kabhi nahi. Isse conflict serialisability pakki hai, par deadlock phir bhi ho sakta hai. Strict 2PL exclusive locks commit tak rakhta hai → dirty reads nahi (cascadeless).\n\nTimestamps se deadlock prevention (purana = chhota timestamp):\n• Wait-Die: purana wait karta hai; naya 'mar jaata' hai (restart).\n• Wound-Wait: purana naye ko 'wound' (kill) karta hai; naya wait karta hai.",
      "Timestamp ordering har transaction ko ek 'janm samay' deta hai. Rule: operations aise hone chahiye jaise purana transaction pehle chala ho. Agar naye transaction ne item pehle hi padh ya likh liya, to der se aaya purana transaction rollback hota hai. Locks nahi → deadlock nahi.\n\nThomas write rule: agar purana transaction aisi value likhna chahe jo naya pehle hi overwrite kar chuka hai, to purane write ko bas IGNORE kar do (wo waise bhi overwrite hota) — rollback ki zaroorat nahi.",
      "Recovery = crash ke baad database ko sahi state mein wapas laana. DBMS har badlaav ka log (diary) rakhta hai: purani value aur nayi value.\n• Write-Ahead Logging: data likhne SE PEHLE diary entry disk par likho.\n• Checkpoint: ek bookmark — crash ke baad sirf last checkpoint ke baad ka kaam check karna padta hai.\n• Crash ke baad: committed transactions ko REDO, uncommitted ko UNDO.\n\nSchedules: recoverable = transaction tabhi commit kare jab jinse usne padha wo commit ho chuke hon. Cascadeless = sirf committed data padho (rollbacks ki chain nahi). Strict = uncommitted data ko na padho na likho.",
    ],
    remember: [
      "A & D → recovery manager; I → concurrency control; C → application programmer.",
      "Conflict = alag transactions + same item + kam se kam ek WRITE.",
      "Precedence graph: koi cycle nahi ⇔ conflict serialisable. Graph ka topological order = equivalent serial schedule.",
      "Lost update = W-W, Dirty read = W-R, Unrepeatable read = R-W, Phantom = nayi rows aa jaati hain.",
      "DONO schemes mein naya transaction hi kill hota hai. Wait-Die: purana wait karta hai. Wound-Wait: purana wound karta hai.",
      "Timestamp protocols deadlock-free hain. Thomas = 'obsolete writes ignore karo' (kuch view-serialisable schedules allow karta hai).",
      "Strict ⊂ Cascadeless ⊂ Recoverable. WAL: pehle log, baad mein data.",
    ],
  },
  "dbms-index": {
    notes: [
      "Primary index: sorted file ke ordering key field par (sparse). Clustering index: ordering non-key field par. Secondary index: non-ordering field par (dense).",
      "Dense index: har record ki entry; sparse index: kuch records ki entry (har block ki ek).",
      "Order p ka B-tree: root ke alawa har node ke kam se kam ⌈p/2⌉ children; data pointers saare nodes mein.",
      "B+ tree: data pointers sirf leaves mein; range queries ke liye leaves linked; internal nodes mein zyada keys aati hain isliye tree chhota (kam height) — standard DBMS index.",
      "Hashing: static (overflow chains) vs dynamic — extendible hashing (directory double hoti hai) aur linear hashing. Equality search ke liye hashing best, range search ke liye B+ tree.",
      "Blocking factor = ⌊block size / record size⌋; blocks = ⌈records / blocking factor⌉; sorted file par binary search ⌈log₂ b⌉ block accesses leta hai.",
    ],
    simple: [
      "Disk par data blocks mein rakha hota hai (notebook ke pages jaise). Ek block padhna slow hai, isliye jitne kam block reads utna achha.\n\nBlocking factor = ek block mein kitne records aate hain = ⌊block size ÷ record size⌋.\n\nFile organisations: heap (records kisi bhi order mein — insert fast, search slow), sorted (order mein — binary search), hashed (formula seedha sahi block bata deta hai).",
      "Index book ke peeche wale index jaisa hai: har page padhne ki jagah word dhoondho aur seedha page par jao.\n• Primary index: sorted key column par — har BLOCK ki ek entry (sparse).\n• Clustering index: sorted non-key column par (kai rows ki same value).\n• Secondary index: unsorted column par — har RECORD ki entry zaroori (dense).\n\nDense = har record ki entry. Sparse = sirf kuch ki (har block ki ek).",
      "B-tree disks ke liye bana 'chhota, mota' search tree hai: har node ek disk block hai aur usme kai keys hoti hain, isliye millions records ke liye bhi sirf 3–4 block reads chahiye.\n\nOrder p (max children p) ke rules: har node mein zyada se zyada p children aur p − 1 keys; root ke alawa har node ke kam se kam ⌈p/2⌉ children; saari leaves same level par (poori tarah balanced).",
      "B+ tree aisa B-tree hai jisme SAARE asli data pointers leaves mein rakhe jaate hain, aur leaves chain ki tarah jude hote hain. Andar ke nodes sirf search ko raasta dikhate hain.\n\nDatabases ise kyun pasand karte hain: andar ke nodes mein sirf keys hoti hain, isliye ek block mein zyada keys (tree chhota), aur range queries ('balance 1000 se 5000 ke beech') bas leaf chain par chalti hain.",
      "Hashing ek formula (jaise key mod 10) se seedha sahi bucket par pahunchti hai — 'bilkul yahi key dhoondho' wale search ke liye zabardast, ranges ke liye bekaar.\n• Static hashing: fixed buckets → bhar jaane par overflow chains.\n• Extendible hashing: directory jo bucket overflow hone par double hoti hai; global depth = directory ke use kiye bits.\n• Linear hashing: buckets order mein ek-ek karke split hote hain, koi directory nahi.",
    ],
    remember: [
      "Blocking factor = floor(B / R). Blocks = ceil(records / bf). Binary search ≈ ceil(log₂ blocks).",
      "Ek file ka sirf EK primary ya clustering index ho sakta hai, par secondary indexes kai. Secondary index = hamesha dense.",
      "B-tree: max children p, min children ⌈p/2⌉ (non-root), root ke min 2 children, saari leaves ek level par.",
      "B+ tree: data sirf leaves mein + leaves linked ⇒ range queries ke liye best. Inner nodes mein keys repeat ho sakti hain.",
      "Equality search → hashing (≈1 read). Range search → B+ tree.",
    ],
  },
  "dbms-adv": {
    notes: [
      "Stored procedure: database mein rakha naam wala, precompiled SQL block, CALL/EXEC se chalta hai; IN, OUT, INOUT parameters ho sakte hain.",
      "Trigger: INSERT, UPDATE ya DELETE se PEHLE/BAAD apne aap chalta hai (row-level ya statement-level); ise seedha call nahi kar sakte.",
      "Cursor: program ko query result ek-ek row karke process karne deta hai (DECLARE → OPEN → FETCH → CLOSE).",
      "View = stored query (virtual table). Materialized view result ko physically store karta hai. GRANT/REVOKE privileges control karte hain.",
      "Distributed DB: fragmentation (horizontal, vertical, hybrid), replication, transparency; Two-Phase Commit (prepare → commit/abort) distributed transaction ko atomic rakhta hai.",
      "CAP theorem: network partition mein distributed system ko Consistency ya Availability mein se ek chunna padta hai. NoSQL types: key-value (Redis), document (MongoDB), column-family (Cassandra, HBase), graph (Neo4j). NoSQL aam taur par ACID ki jagah BASE follow karta hai.",
    ],
    simple: [
      "Stored procedure database ke andar saved recipe hai: har baar 20 SQL lines bhejne ki jagah bas bolo 'CALL make_interest(3.5)'. Ye database ke andar chalta hai, isliye fast aur safe hai.\n\nCursor ek ungli hai jo result rows par ek-ek karke neeche chalti hai.",
      "Trigger table par laga automatic alarm hai: jab bhi row insert, update ya delete ho, ye khud chal jaata hai — koi call nahi karta. View database se poochha gaya saved sawaal hai jo table jaisa dikhta hai par uska apna koi data nahi hota.",
      "Distributed database ek hi database hai jo kai shehron ke computers par faila hota hai. Horizontal fragmentation rows se todta hai (Delhi ke customers yahan, Mumbai ke wahan); vertical columns se todta hai. Two-phase commit shaadi jaisa hai: pandit ji sabse poochhte hain 'kya aap raazi ho?' — SAB haan bolein tabhi aage badhte hain.",
      "NoSQL databases bahut bade, tezi se badalte data ke liye hain jo seedhi tables mein fit nahi hota. Chaar types: key-value (dictionary), document (JSON files), column-family (bade writes ke liye bahut chaudi tables) aur graph (dots aur lines — 'kaun kisse juda hai' ke liye perfect).",
    ],
    remember: [
      "Procedure: CALL/EXEC, IN/OUT/INOUT, value return karna zaroori nahi. Function: value return karna zaroori, SELECT mein use ho sakta hai.",
      "Trigger = automatic (BEFORE/AFTER, INSERT/UPDATE/DELETE, row/statement). View = virtual table; materialized view = stored result.",
      "Horizontal = rows (σ), vertical = columns (π, key rakho). 2PC = prepare + commit. CAP: partition ke time C ya A chuno.",
      "ACID (relational) vs BASE (Basically Available, Soft state, Eventually consistent). NoSQL horizontally scale karta hai.",
    ],
  },
};
