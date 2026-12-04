import type { Chapter } from "./types";

export const DBMS_BOOK: Record<string, Chapter> = {
  "dbms-er": {
    intro: "Before any table is created, designers draw what the data looks like: which things exist (customers, accounts) and how they are related. This picture is the ER (Entity–Relationship) model, and keys are how a database tells one record from another. Almost every DBMS paper starts from these basics.",
    uses: ["Designing a bank's core database: Customer, Account, Branch, Loan and their relationships", "Choosing Aadhaar/PAN/account number as keys so records are never confused", "Converting a design on paper into real tables in Oracle / MySQL / PostgreSQL"],
    sections: [
      {
        explain: "A database is an organised collection of related data. A DBMS (Database Management System) is the software that stores it, controls who can access it, and keeps it correct when many users work at once — for example Oracle, MySQL, PostgreSQL and SQL Server.\n\nThe three-schema architecture separates three views of the same data: the external level (what each user or application sees), the conceptual level (the full logical design — all tables and relationships) and the internal level (how data is physically stored on disk). Because of this separation we get data independence: logical independence means you can change the conceptual schema without changing applications; physical independence means you can change storage (add an index, move files) without changing the conceptual schema. Physical independence is easier to achieve than logical independence.",
        example: "A bank adds an index on the account-number column to speed up searches. The tables and the mobile-banking app do not change at all — that is physical data independence.",
        use: "Core Banking Solutions (CBS) such as Finacle run on a DBMS so that thousands of branches and ATMs read and update the same accounts safely.",
      },
      {
        explain: "An entity is a real-world object we store data about (a Customer, an Account). An entity set is the collection of all such objects; in an ER diagram it is drawn as a rectangle.\n\nAttributes describe an entity and are drawn as ellipses. Types you must recognise: simple (cannot be divided, e.g. age), composite (has parts, e.g. Name = first + last), single-valued (one value, e.g. date of birth), multi-valued (several values, e.g. phone numbers — drawn with a double ellipse), derived (calculated from another attribute, e.g. age from date of birth — dashed ellipse) and key attribute (uniquely identifies the entity — underlined).",
        example: "Customer(customer_id, name{first, last}, {phone}, dob, age). customer_id is the key (underlined), name is composite, phone is multi-valued (double ellipse), age is derived from dob (dashed ellipse).",
      },
      {
        explain: "A relationship connects entities and is drawn as a diamond. Its degree is the number of entity sets taking part (binary = 2, ternary = 3).\n\nCardinality ratio says how many entities can be linked: one-to-one (1:1), one-to-many (1:N) and many-to-many (M:N). Participation says whether every entity must take part: total participation (double line — every account must belong to a branch) or partial (single line — not every customer has a loan).\n\nA weak entity cannot be identified by its own attributes; it depends on a strong (owner) entity. It is drawn as a double rectangle, its identifying relationship as a double diamond, and its partial key (discriminator) is underlined with a dashed line.",
        example: "Branch 1 : N Account (one branch has many accounts). Customer M : N Account (a joint account has many holders; a person can hold many accounts). Instalment is a weak entity of Loan: 'instalment no. 3' means nothing without the loan number.",
      },
      {
        explain: "Keys identify rows uniquely.\n• Super key: any set of attributes that uniquely identifies a row (it may contain extra attributes).\n• Candidate key: a minimal super key — remove any attribute and it stops being unique.\n• Primary key: the one candidate key chosen by the designer; it cannot be NULL.\n• Alternate keys: the remaining candidate keys.\n• Foreign key: an attribute that refers to the primary key of another (or the same) table, linking the tables.\n\nCounting trick asked in exams: if a relation has n attributes and exactly one candidate key with k attributes, the number of super keys is 2^(n−k) (any combination of the other attributes can be added).",
        example: "Customer(cust_id, aadhaar, pan, name, city). Candidate keys: {cust_id}, {aadhaar}, {pan}. Primary key: cust_id; alternate keys: aadhaar, pan. {cust_id, name} is a super key but not a candidate key. In Account(acc_no, cust_id, balance), cust_id is a foreign key to Customer.",
        use: "Banks use the account number as the primary key and the customer ID as a foreign key in every transaction record.",
      },
      {
        explain: "In the relational model (E. F. Codd, 1970) data is stored in relations (tables). A tuple is a row, an attribute is a column, the domain is the set of allowed values for a column, the degree (arity) is the number of columns and the cardinality is the number of rows.\n\nIntegrity constraints keep data correct: domain constraint (value must come from the domain), key constraint (no duplicate keys), entity integrity (primary key can never be NULL) and referential integrity (a foreign key value must exist in the referenced table, or be NULL).",
        example: "Account table with 5 columns and 1,000 rows has degree 5 and cardinality 1,000. Inserting a transaction for account 9999 when no such account exists violates referential integrity — the DBMS rejects it.",
      },
      {
        explain: "Converting an ER diagram into tables follows fixed rules:\n1. Each strong entity → a table with its simple attributes; the key becomes the primary key. Composite attributes are flattened into their parts.\n2. A multi-valued attribute → a separate table (owner key + value).\n3. Weak entity → a table containing its partial key plus the owner's primary key (together they form the primary key).\n4. 1:N relationship → add the primary key of the '1' side as a foreign key in the 'N' side table.\n5. M:N relationship → a new table holding the primary keys of both sides (plus the relationship's own attributes).\n6. 1:1 relationship → foreign key on either side (prefer the side with total participation).",
        example: "Customer M:N Account → table Holds(cust_id, acc_no, since). Branch 1:N Account → Account gets a branch_id column. Customer's phone numbers → table CustomerPhone(cust_id, phone).",
      },
    ],
  },
  "dbms-normal": {
    intro: "Normalisation removes repeated data so that updates do not create contradictions. It is one of the most-asked DBMS areas in IBPS SO, UGC NET and GATE, usually as 'find the candidate key' or 'highest normal form' questions — so learn the method, not just definitions.",
    uses: ["Avoiding a customer's address being stored in 50 rows — and then updated in only 49", "Designing clean tables for loans, transactions and KYC data", "Deciding when to deliberately denormalise for fast reports (data warehouses)"],
    sections: [
      {
        explain: "A functional dependency (FD) X → Y means: whenever two rows have the same value of X, they must have the same value of Y. 'X determines Y.'\n\nAn FD is a rule about the real world, not about the data you happen to see — but sample data can prove an FD false: if two rows have the same X and different Y, then X → Y does not hold. A trivial FD is one where Y is part of X (e.g. AB → A).",
        example: "In Account(acc_no, branch_id, branch_city, balance): acc_no → balance and branch_id → branch_city hold. branch_city → branch_id does not hold if two branches are in the same city.",
      },
      {
        explain: "Armstrong's axioms let us derive new FDs from given ones. They are sound (derive only correct FDs) and complete (derive all of them):\n• Reflexivity: if Y ⊆ X then X → Y.\n• Augmentation: if X → Y then XZ → YZ.\n• Transitivity: if X → Y and Y → Z then X → Z.\n\nDerived rules: Union (X → Y and X → Z give X → YZ), Decomposition (X → YZ gives X → Y and X → Z), Pseudo-transitivity (X → Y and WY → Z give WX → Z).",
        example: "Given A → B and B → C, transitivity gives A → C. Given A → B and A → C, union gives A → BC.",
      },
      {
        explain: "The closure X⁺ is the set of all attributes that X determines. Algorithm: start with X⁺ = X; repeatedly, for every FD L → R where L ⊆ X⁺, add R to X⁺; stop when nothing changes.\n\nIf X⁺ contains every attribute, X is a super key; if no proper subset of X is a super key, X is a candidate key. Shortcut: attributes that never appear on the right side of any FD must be in every candidate key — start with them.\n\nPrime attribute = belongs to at least one candidate key; non-prime = belongs to none.",
        example: "R(A, B, C, D), FDs: A → B, B → C, C → D. A⁺ = {A, B, C, D} → A is a candidate key. A never appears on a right side, so every key contains A; the only candidate key is {A}. Prime: A; non-prime: B, C, D.",
      },
      {
        explain: "1NF: every cell holds a single (atomic) value — no lists or repeating groups.\n\n2NF: in 1NF and no partial dependency — no non-prime attribute depends on only part of a candidate key. 2NF problems can only happen when a candidate key has two or more attributes; if every key is a single attribute, the table is automatically in 2NF.",
        example: "Enrol(student_id, course_id, student_name, grade), key {student_id, course_id}. student_id → student_name is a partial dependency → not 2NF. Fix: Student(student_id, student_name) and Enrol(student_id, course_id, grade).",
      },
      {
        explain: "3NF: in 2NF and no transitive dependency. Precise test: for every non-trivial FD X → A, either X is a super key or A is a prime attribute.\n\nBCNF (Boyce–Codd): for every non-trivial FD X → A, X must be a super key — no exception for prime attributes. So BCNF is stricter than 3NF: every BCNF table is in 3NF, not the reverse. Any table with only two attributes is always in BCNF.\n\nMethod for 'highest normal form' questions: find all candidate keys → check each FD against BCNF, then 3NF, then 2NF.",
        example: "R(A, B, C), A → B, B → C, key A. B → C: B is not a super key and C is not prime → violates 3NF (transitive), but no partial dependency → highest form is 2NF. Fix: R1(A, B), R2(B, C) — both in BCNF.",
        use: "Bank customer master data is normally kept in 3NF/BCNF so a change of address is made in exactly one place.",
      },
      {
        explain: "When we split (decompose) a table we want two guarantees.\nLossless join: joining the pieces gives back exactly the original table — no extra (spurious) rows. Test for two pieces: R1 ∩ R2 must be a super key of R1 or of R2.\nDependency preservation: every original FD can still be checked inside a single piece, without joining.\n\nA 3NF decomposition can always be both lossless and dependency-preserving; a BCNF decomposition is always lossless but may lose dependency preservation.",
        example: "R(A, B, C), A → B. Split into R1(A, B), R2(A, C): common attribute A is a key of R1 → lossless. Split into R1(A, B), R2(B, C): common attribute B is a key of neither → lossy (joining creates fake rows).",
      },
      {
        explain: "A multivalued dependency X →→ Y means: for one value of X there is a set of Y values that is independent of the other attributes. 4NF removes non-trivial multivalued dependencies. 5NF (project-join normal form) removes join dependencies — cases where a table can only be rebuilt losslessly from three or more pieces.\n\nFor IBPS and NET, knowing the definitions and the order (1NF → 2NF → 3NF → BCNF → 4NF → 5NF) is usually enough.",
        example: "Employee(emp, skill, language): an employee's skills and languages are independent lists → emp →→ skill and emp →→ language. 4NF splits it into (emp, skill) and (emp, language).",
      },
    ],
  },
  "dbms-sql": {
    intro: "SQL is the language every database understands, and it is the single most-asked DBMS area in bank IT exams. Questions are usually about which command belongs to which category, what a query returns, or GROUP BY / HAVING / JOIN behaviour.",
    uses: ["Generating a branch's daily transaction report", "Finding dormant accounts with no transaction in 2 years", "Giving a teller read-only access with GRANT, removing it with REVOKE"],
    sections: [
      {
        explain: "SQL commands fall into families:\n• DDL (Data Definition): CREATE, ALTER, DROP, TRUNCATE, RENAME — define structure; auto-committed.\n• DML (Data Manipulation): SELECT, INSERT, UPDATE, DELETE — work on rows. (Some books list SELECT separately as DQL.)\n• DCL (Data Control): GRANT, REVOKE — permissions.\n• TCL (Transaction Control): COMMIT, ROLLBACK, SAVEPOINT.",
        example: "CREATE TABLE account (acc_no INT PRIMARY KEY, balance DECIMAL(12,2));\nINSERT INTO account VALUES (101, 5000);\nGRANT SELECT ON account TO teller;\nCOMMIT;",
      },
      {
        explain: "SELECT columns FROM table WHERE condition ORDER BY column;\n• WHERE filters rows; ORDER BY sorts (ASC default, DESC).\n• DISTINCT removes duplicate rows.\n• LIKE does pattern matching: % = any number of characters, _ = exactly one character.\n• IN (list), BETWEEN a AND b (inclusive of both ends).\n• NULL means 'unknown': any comparison with NULL (=, <>) gives UNKNOWN, so use IS NULL / IS NOT NULL.",
        example: "SELECT name FROM customer WHERE city IN ('Pune','Delhi') AND name LIKE 'R%' AND email IS NULL ORDER BY name;  → customers from Pune or Delhi whose name starts with R and who have no email.",
      },
      {
        explain: "Aggregate functions: COUNT, SUM, AVG, MIN, MAX. All except COUNT(*) ignore NULLs.\nGROUP BY makes groups of rows with equal values; aggregates are then computed per group. HAVING filters groups (after aggregation); WHERE filters rows (before grouping).\n\nLogical order of execution — very important: FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY. That is why you cannot use an aggregate in WHERE.",
        example: "SELECT branch_id, COUNT(*), SUM(balance) FROM account WHERE status = 'ACTIVE' GROUP BY branch_id HAVING SUM(balance) > 1000000;  → branches whose active accounts hold more than ₹10 lakh.",
      },
      {
        explain: "Joins combine tables:\n• INNER JOIN: only matching rows.\n• LEFT OUTER JOIN: all rows of the left table + matches (NULLs where no match). RIGHT OUTER is the mirror; FULL OUTER keeps everything from both.\n• CROSS JOIN: Cartesian product — m × n rows.\n• NATURAL JOIN: joins automatically on all columns with the same name.\n• SELF JOIN: a table joined with itself (e.g. employee and manager).",
        example: "SELECT c.name, a.acc_no FROM customer c LEFT JOIN account a ON c.cust_id = a.cust_id;  → every customer, including those with no account (acc_no shows NULL).",
      },
      {
        explain: "A sub-query is a query inside another: WHERE x IN (SELECT …), WHERE EXISTS (SELECT …) (true if the sub-query returns any row), > ALL (…), > ANY (…).\n\nA view is a saved query that behaves like a virtual table (no data stored). Views with GROUP BY, DISTINCT or aggregates are usually not updatable.\n\nDELETE vs TRUNCATE vs DROP: DELETE removes chosen rows (WHERE allowed, can be rolled back, fires triggers); TRUNCATE removes all rows fast (DDL, no WHERE); DROP removes the whole table including its structure.",
        example: "SELECT name FROM customer WHERE cust_id NOT IN (SELECT cust_id FROM loan);  → customers with no loan.\nCREATE VIEW high_value AS SELECT * FROM account WHERE balance > 1000000;",
      },
      {
        explain: "Relational algebra is the mathematical language behind SQL:\n• σ (selection) picks rows: σ balance>1000 (Account).\n• π (projection) picks columns and removes duplicates: π name (Customer).\n• ∪ union, − difference, ∩ intersection (tables must be union-compatible: same number and types of columns).\n• × Cartesian product; ⋈ join (product + condition); ρ rename.\n• ÷ division answers 'for all' queries.\nThe fundamental set is σ, π, ∪, −, ×, ρ; the others can be built from these.",
        example: "π name (σ city='Delhi' (Customer))  =  SELECT DISTINCT name FROM Customer WHERE city = 'Delhi'.",
      },
    ],
  },
  "dbms-txn": {
    intro: "A bank database runs thousands of transactions at the same moment. Transaction management makes sure money is never lost or created by mistake when that happens — through the ACID properties, concurrency control and recovery.",
    uses: ["Fund transfer: debit one account and credit another — both or neither", "Two ATMs withdrawing from the same joint account at the same second", "Recovering correct balances after a server crash"],
    sections: [
      {
        explain: "A transaction is a group of operations that must be treated as one unit. ACID:\n• Atomicity — all or nothing (ensured by the recovery manager using logs).\n• Consistency — a correct database stays correct (ensured by the program + integrity constraints).\n• Isolation — concurrent transactions do not see each other's half-done work (ensured by concurrency control / locking).\n• Durability — once committed, changes survive crashes (recovery manager).",
        example: "Transfer ₹1,000 from A to B: read A, A = A − 1000, write A, read B, B = B + 1000, write B, COMMIT. If the power fails after writing A, atomicity ensures A's debit is undone.",
        use: "UPI and NEFT transfers rely on exactly this guarantee.",
      },
      {
        explain: "A schedule is the order in which operations of several transactions run. A serial schedule runs one transaction completely, then the next — always correct but slow. A concurrent schedule interleaves operations.\n\nTwo operations conflict if they belong to different transactions, access the same data item and at least one is a write: read–write, write–read or write–write. Two reads never conflict.",
        example: "T1: R(A) and T2: W(A) conflict. T1: R(A) and T2: R(A) do not conflict. T1: W(A) and T2: W(B) do not conflict (different items).",
      },
      {
        explain: "A schedule is conflict serialisable if it can be turned into a serial schedule by swapping non-conflicting operations. Test with a precedence graph: draw a node per transaction; draw an edge Ti → Tj if an operation of Ti conflicts with a LATER operation of Tj. If the graph has no cycle, the schedule is conflict serialisable, and a topological order of the graph gives the equivalent serial order.",
        example: "S: R1(A) W2(A) R2(B) W1(B). R1(A)…W2(A) → edge T1→T2. R2(B)…W1(B) → edge T2→T1. Cycle → not conflict serialisable.",
      },
      {
        explain: "Problems if isolation is not enforced:\n• Lost update (W–W): two transactions update the same item; one update is overwritten.\n• Dirty read (W–R): reading data written by a transaction that later rolls back.\n• Unrepeatable read (R–W): reading the same item twice gives different values.\n• Phantom read: a repeated query returns new rows inserted by another transaction.\nSQL isolation levels (weakest → strongest): Read Uncommitted, Read Committed, Repeatable Read, Serializable.",
        example: "Both tellers read balance 5,000; one deposits 1,000 (writes 6,000), the other withdraws 500 (writes 4,500). Final balance 4,500 — the deposit is lost.",
      },
      {
        explain: "Locks: shared (S) for reading — many transactions can hold it; exclusive (X) for writing — only one.\nTwo-phase locking (2PL): a transaction first only acquires locks (growing phase), then only releases them (shrinking phase). 2PL guarantees conflict serialisability but can still deadlock. Strict 2PL holds all exclusive locks until commit — this also prevents cascading rollbacks.\n\nDeadlock handling with timestamps (older = smaller timestamp):\n• Wait-die (non-preemptive): older requester waits; younger requester dies (rolls back).\n• Wound-wait (preemptive): older requester wounds (rolls back) the younger holder; younger requester waits.",
        example: "T1 (older) wants a lock held by T2 (younger): wait-die → T1 waits; wound-wait → T2 is rolled back.",
      },
      {
        explain: "Timestamp ordering gives every transaction a timestamp when it starts and makes conflicting operations run in timestamp order; if an operation arrives 'too late' its transaction is rolled back and restarted. This avoids deadlocks (no waiting) but can cause many restarts.\n\nThomas write rule: if a transaction tries to write an item that a younger transaction has already written, the old write is simply ignored instead of rolling back — it would have been overwritten anyway.",
        example: "TS(T1)=5 wants to write A, but T2 with TS=8 has already written A. Basic timestamp ordering rolls back T1; with the Thomas write rule T1's write is skipped and T1 continues.",
      },
      {
        explain: "Recovery uses a log of every change (old value, new value). Write-ahead logging (WAL): the log record must reach stable storage before the changed data page. After a crash, committed transactions are REDOne and uncommitted ones are UNDOne. Checkpoints limit how far back recovery must read.\n\nSchedule classes: recoverable (a transaction commits only after the transactions it read from have committed) ⊃ cascadeless (read only committed data — no cascading rollback) ⊃ strict (no read or write of uncommitted data).",
        example: "Crash after T1 committed and while T2 was running: REDO T1, UNDO T2 — using the log, starting from the last checkpoint.",
      },
    ],
  },
  "dbms-index": {
    intro: "Indexes make searching fast: without one, finding an account means reading the whole table. B+ trees are the standard index in every commercial DBMS, which is why exams ask about them so often.",
    uses: ["Looking up an account by number in milliseconds among 50 crore accounts", "Range queries such as 'all transactions between 1 and 31 March'", "Choosing hashing for exact lookups like customer ID → profile"],
    sections: [
      {
        explain: "Records are stored in blocks (pages) on disk; reading a block is the expensive operation, so DBMS performance is measured in block accesses.\nFile organisations: heap (unordered — insert fast, search slow), sorted/sequential (ordered on a key — binary search possible), hashed (a hash function picks the block).\n\nBlocking factor = ⌊block size / record size⌋ = records per block. Blocks needed = ⌈records / blocking factor⌉. Binary search on a sorted file needs about ⌈log₂(blocks)⌉ block accesses.",
        example: "Block 4,096 bytes, record 100 bytes → blocking factor 40. 1,00,000 records → 2,500 blocks. Binary search ≈ ⌈log₂ 2500⌉ = 12 block reads instead of up to 2,500.",
      },
      {
        explain: "Index types:\n• Primary index: on the ordering key field of a sorted file — one entry per block (sparse).\n• Clustering index: on an ordering field that is not a key (many records share a value).\n• Secondary index: on a non-ordering field — needs an entry for every record (dense). A file can have many secondary indexes but only one primary or clustering index.\nDense index: an entry for every record/key value. Sparse index: entries for only some (usually the first record of each block).",
        example: "Accounts sorted by acc_no: index on acc_no = primary (sparse). Index on PAN = secondary (dense).",
      },
      {
        explain: "A B-tree of order p is a balanced search tree: every leaf is at the same depth; every node except the root has between ⌈p/2⌉ and p children; keys inside a node are sorted. Data (record) pointers are stored in all nodes, internal and leaf. Insertion splits full nodes and the tree grows upward from the root, which keeps it balanced.",
        example: "Order 4: each node holds at most 3 keys and 4 children; inserting a 4th key splits the node into two and pushes the middle key up.",
      },
      {
        explain: "A B+ tree stores record pointers only in the leaves; internal nodes hold only keys and child pointers. Leaves are linked like a list.\nAdvantages: internal nodes fit more keys (higher fan-out → shallower tree → fewer disk reads) and range queries simply walk along the linked leaves. This is why B+ trees are the default index in Oracle, MySQL (InnoDB) and PostgreSQL.",
        example: "Find transactions from 1 March to 31 March: search the B+ tree once for 1 March, then follow the leaf links until 31 March.",
      },
      {
        explain: "Hashing computes the block address directly from the key — on average one block read for an exact-match search. Static hashing uses a fixed number of buckets (overflow chains grow when full). Dynamic hashing grows smoothly: extendible hashing uses a directory that doubles when needed; linear hashing splits buckets one at a time.\nRule: hashing for equality search (key = value); B+ tree for range search and sorted output.",
        example: "Customer-ID → profile lookup: hash index. 'Accounts with balance between ₹1 lakh and ₹5 lakh': B+ tree index.",
      },
    ],
  },
};
