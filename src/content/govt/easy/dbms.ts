import type { EasySection } from "./types";

export const DBMS_EASY: Record<string, EasySection[]> = {
  "dbms-er": [
    {
      simple: "Think of a big school register kept by a clerk. The register is the database (the data). The clerk who keeps it neat, decides who may read or change it, and stops two teachers from overwriting each other is the DBMS (the software).\n\nThe same data is seen in three ways: a student sees only their own marks (external view), the principal sees the full design of all registers (conceptual view), and the storeroom keeps the actual paper files (internal view). Because these views are separate, you can rearrange the storeroom without changing what the principal or the students see — that is data independence.",
      solved: {
        problem: "A bank moves its account table to faster SSD disks and adds an index. The mobile app is not changed. Which data independence is this?",
        steps: [
          "What changed? Only how data is stored (disk type, index). That is the internal / physical level.",
          "What did NOT change? The table design (conceptual level) and the app (external level).",
          "A change at the physical level that does not disturb the level above is called physical data independence.",
        ],
        answer: "Physical data independence.",
      },
      remember: "3 levels: External (user's view) → Conceptual (whole design) → Internal (storage). Physical independence is EASIER to achieve than logical.",
      traps: ["Mixing up the two: logical = change in table design without touching apps; physical = change in storage without touching the table design.", "DBMS ≠ database: the DBMS is the software, the database is the data."],
    },
    {
      simple: "An entity is any 'thing' you want to keep information about — a customer, an account, a branch. Attributes are the details you note about that thing — name, age, phone.\n\nSome details have parts (Name = first name + last name → composite). Some can have many values (a person can have 2–3 phone numbers → multi-valued). Some can be calculated (age from date of birth → derived). One detail is unique for everyone (customer ID → key attribute).",
      solved: {
        problem: "Student(roll_no, name{first, last}, {phone}, dob, age). Classify each attribute.",
        steps: [
          "roll_no is unique for each student → key attribute (underlined in the ER diagram).",
          "name has two parts, first and last → composite attribute.",
          "{phone} — curly brackets mean many values → multi-valued (double ellipse).",
          "dob is one simple value → simple, single-valued.",
          "age can be calculated from dob → derived (dashed ellipse).",
        ],
        answer: "roll_no: key; name: composite; phone: multi-valued; dob: simple; age: derived.",
      },
      remember: "Shapes: entity = rectangle, attribute = ellipse, multi-valued = double ellipse, derived = dashed ellipse, key = underlined.",
      traps: ["Derived attributes are usually NOT stored as a column — they are calculated when needed."],
    },
    {
      simple: "A relationship is a 'link' between things: a customer HOLDS an account, a branch HAS accounts.\n\nCardinality answers 'how many?'. One branch has many accounts (1:N). One person can hold many accounts and one joint account can have many holders (M:N).\n\nParticipation answers 'must everyone join?'. Every account must belong to a branch (total — double line), but not every customer takes a loan (partial — single line).\n\nA weak entity is like a seat number in a train — 'seat 23' means nothing until you say which train. It needs its owner to be identified.",
      solved: {
        problem: "A loan is repaid in instalments numbered 1, 2, 3 … for every loan. Is Instalment a strong or weak entity? What is its key?",
        steps: [
          "Instalment number 3 exists in thousands of loans, so instalment_no alone is not unique.",
          "It becomes unique only together with the loan number → it depends on Loan.",
          "An entity that depends on another for identification is a weak entity (double rectangle); its relationship with Loan is a double diamond.",
          "Its key = owner's key + partial key = (loan_no, instalment_no).",
        ],
        answer: "Weak entity; key (loan_no, instalment_no). instalment_no is the partial key (dashed underline).",
      },
      remember: "Weak entity = double rectangle + double diamond + dashed-underlined partial key, and it always has TOTAL participation.",
      traps: ["A weak entity always totally participates in its identifying relationship — exam options often say 'partial'."],
    },
    {
      simple: "A key is how the database tells one row from another — like your Aadhaar number tells you apart from every other Indian.\n\n• Super key: any group of columns that is unique (it may carry extra columns).\n• Candidate key: the smallest unique groups — nothing extra.\n• Primary key: the one candidate key you pick (never empty).\n• Alternate key: the candidate keys you did not pick.\n• Foreign key: a column that points to another table's primary key — the 'link' between tables.",
      solved: {
        problem: "R(A, B, C, D) has only one candidate key {A}. How many super keys does R have?",
        steps: [
          "Every super key must contain A.",
          "Each of the other 3 attributes (B, C, D) can be either included or not → 2 choices each.",
          "Total = 2 × 2 × 2 = 2³ = 8.",
        ],
        answer: "8 super keys (formula 2^(n − k) = 2^(4 − 1) = 8).",
      },
      remember: "Every candidate key is a super key, but not every super key is a candidate key. Super keys with one candidate key of size k out of n attributes = 2^(n−k).",
      traps: ["Primary key can never be NULL; a foreign key CAN be NULL.", "With two candidate keys, use inclusion–exclusion: S(A) + S(B) − S(A and B)."],
    },
    {
      simple: "In the relational model a table is called a relation, a row is a tuple and a column is an attribute. Degree = how many columns; cardinality = how many rows.\n\nIntegrity constraints are the rules that stop wrong data: right type of value (domain), no duplicate key (key), key never empty (entity integrity), and you cannot point to something that does not exist (referential integrity).",
      solved: {
        problem: "Account(acc_no, branch_id, balance) has 3 columns and 500 rows. branch_id refers to Branch. Someone inserts an account with branch_id = 99, but branch 99 does not exist. (a) Degree and cardinality? (b) Which rule is broken?",
        steps: [
          "Degree = number of attributes = 3.",
          "Cardinality = number of tuples = 500.",
          "branch_id is a foreign key; its value must exist in Branch (or be NULL).",
          "Branch 99 does not exist → the link points to nothing.",
        ],
        answer: "(a) Degree 3, cardinality 500. (b) Referential integrity is violated — the DBMS rejects the insert.",
      },
      remember: "Degree = columns, Cardinality = rows. Entity integrity → PK not NULL. Referential integrity → FK must match a PK or be NULL.",
    },
    {
      simple: "Turning an ER drawing into real tables follows a recipe — learn the recipe and the questions become easy:\n• Every strong entity → its own table.\n• A multi-valued attribute → a small separate table.\n• A 1:N link → put the '1' side's key inside the 'N' side's table.\n• An M:N link → a brand-new 'bridge' table with both keys.\n• A weak entity → a table that also carries the owner's key.",
      solved: {
        problem: "Entities: Customer(cust_id, name, {phone}) and Account(acc_no, balance). Customer M:N Account (relationship has attribute 'since'). What is the minimum number of tables?",
        steps: [
          "Customer → table Customer(cust_id, name). (1)",
          "Multi-valued phone → table CustomerPhone(cust_id, phone). (2)",
          "Account → table Account(acc_no, balance). (3)",
          "M:N relationship → bridge table Holds(cust_id, acc_no, since). (4)",
        ],
        answer: "4 tables.",
      },
      remember: "1:N → foreign key on the N side. M:N → new table. Multi-valued → new table. 1:1 → foreign key on either side (prefer total-participation side).",
      traps: ["For a 1:N relationship with total participation on the N side, you do NOT need an extra table — exams love asking the minimum number of tables."],
    },
  ],
  "dbms-normal": [
    {
      simple: "A functional dependency X → Y means: 'if you know X, you can tell Y for sure'. If you know an account number, you know its balance — acc_no → balance.\n\nYou can disprove an FD from data: if two rows have the same X but different Y, then X → Y is false. But you can never fully prove an FD just from sample rows — it is a rule of the real world.",
      solved: {
        problem: "Table rows (A, B): (1, x), (2, y), (1, x), (3, y). Does A → B hold? Does B → A hold?",
        steps: [
          "Check A → B: rows with A = 1 both have B = x ✓. A = 2 and A = 3 appear once. No conflict → A → B holds (in this data).",
          "Check B → A: rows with B = y have A = 2 and A = 3 — same B, different A ✗.",
        ],
        answer: "A → B may hold; B → A does NOT hold.",
      },
      remember: "Same LEFT side must give the same RIGHT side. Trivial FD: right side is part of the left (AB → A).",
      traps: ["Sample data can only DISPROVE an FD, never prove it."],
    },
    {
      simple: "Armstrong's axioms are three basic 'rules of the game' to get new FDs from given FDs:\n• Reflexivity: a group always decides its own part (AB → A).\n• Augmentation: you can add the same thing on both sides (A → B gives AC → BC).\n• Transitivity: like a chain — A → B and B → C give A → C.\n\nFrom these come the shortcuts: Union (A → B, A → C ⇒ A → BC), Decomposition (A → BC ⇒ A → B and A → C), Pseudo-transitivity (A → B, CB → D ⇒ AC → D).",
      solved: {
        problem: "Given A → B and BC → D. Prove AC → D.",
        steps: [
          "Start with A → B.",
          "Augment both sides with C: AC → BC.",
          "We are given BC → D.",
          "Transitivity: AC → BC and BC → D ⇒ AC → D. (This is pseudo-transitivity.)",
        ],
        answer: "AC → D holds.",
      },
      remember: "R-A-T: Reflexive, Augment, Transitive. Derived: Union, Decomposition, Pseudo-transitivity.",
      traps: ["You may split the RIGHT side (A → BC ⇒ A → B), but NEVER the left side (AB → C does not give A → C)."],
    },
    {
      simple: "The closure X⁺ is 'everything X can find out'. Start with X, then keep applying FDs: if you already know the left side, add the right side. If X⁺ contains all columns, X is a super key; if it is also minimal, it is a candidate key.\n\nShortcut for finding keys: an attribute that never appears on any RIGHT side must be in every candidate key.",
      solved: {
        problem: "R(A, B, C, D, E) with FDs A → B, B → C, CD → E. Find the candidate key(s).",
        steps: [
          "Which attributes never appear on a right side? A and D (B, C, E all appear on right sides). So every key contains AD.",
          "Compute (AD)⁺: start {A, D}.",
          "A → B ⇒ add B → {A, B, D}.",
          "B → C ⇒ add C → {A, B, C, D}.",
          "CD → E ⇒ add E → {A, B, C, D, E} = all attributes ✓.",
          "AD is minimal (A⁺ = ABC, D⁺ = D, neither gives everything).",
        ],
        answer: "Only candidate key: AD. Prime attributes: A, D; non-prime: B, C, E.",
      },
      remember: "Never on the right side → must be in the key. Prime attribute = part of ANY candidate key.",
    },
    {
      simple: "Normal forms are levels of 'cleanliness' of a table.\n\n1NF: every cell holds ONE value (no lists like 'phone: 98…, 97…').\n\n2NF: 1NF + no non-key column depends on only PART of a composite key. Example: in (student, course, student_name), student_name depends only on student — half the key — that is a partial dependency.\n\nTip: if the candidate key has a single attribute, the table is automatically in 2NF.",
      solved: {
        problem: "R(A, B, C, D), key AB, FDs: AB → C, B → D. Highest normal form?",
        steps: [
          "Key is AB (composite). Non-prime attributes: C, D.",
          "AB → C: depends on the whole key ✓.",
          "B → D: D depends on B alone — only part of the key ✗ → partial dependency.",
          "So 2NF fails. Atomic values assumed → 1NF.",
        ],
        answer: "1NF. Fix: split into R1(A, B, C) and R2(B, D).",
      },
      remember: "2NF breaks only when: composite key + a NON-prime attribute depending on PART of it.",
      traps: ["A prime attribute depending on part of a key does NOT break 2NF."],
    },
    {
      simple: "3NF: no non-key column should depend on another non-key column (no 'transitive' chain like emp → dept → dept_location).\n\nEasy test for every FD X → Y — 3NF is OK if X is a super key OR Y is a prime attribute.\n\nBCNF is stricter: for every FD X → Y, X MUST be a super key. No exceptions. Every BCNF table is in 3NF, not the other way round.",
      solved: {
        problem: "R(A, B, C), FDs AB → C and C → B. Candidate keys? 3NF? BCNF?",
        steps: [
          "AB⁺ = ABC → AB is a key. AC⁺: A, C → B ⇒ ABC → AC is also a key. Prime attributes: A, B, C (all).",
          "AB → C: AB is a super key ✓ (both forms).",
          "C → B: C is NOT a super key. 3NF check: is B prime? Yes ✓ → 3NF holds.",
          "BCNF check: C is not a super key ✗ → not BCNF.",
        ],
        answer: "Keys AB and AC; in 3NF but NOT in BCNF.",
      },
      remember: "3NF: left side super key OR right side prime. BCNF: left side super key — always.",
      traps: ["Decomposing into BCNF is always lossless but may lose dependency preservation; 3NF can always keep both."],
    },
    {
      simple: "When you split a table, two things matter:\n• Lossless join: joining the pieces back must give exactly the original rows — no fake extra rows.\n• Dependency preservation: every rule (FD) can still be checked inside one piece, without joining.\n\nLossless test for two pieces R1 and R2: the common columns must be a key of at least one piece.",
      solved: {
        problem: "R(A, B, C) with A → B. Is the split R1(A, B), R2(A, C) lossless?",
        steps: [
          "Common attribute: R1 ∩ R2 = {A}.",
          "Is A a key of R1(A, B)? A → B, so A⁺ in R1 = {A, B} = all of R1 ✓.",
          "Common part is a key of one piece → lossless.",
        ],
        answer: "Yes, lossless.",
      },
      remember: "Lossless if (R1 ∩ R2) → R1 or (R1 ∩ R2) → R2.",
      traps: ["If the pieces have NO common attribute, the join is a cross product → always lossy."],
    },
    {
      simple: "4NF handles 'independent lists' in one table. If a teacher teaches many subjects AND speaks many languages, and both are stored in one table, you get every subject × every language combination — lots of repeats. That is a multivalued dependency (teacher →→ subject, teacher →→ language). 4NF says: split such independent lists into separate tables.\n\n5NF (project-join normal form) removes join dependencies — tables that can only be rebuilt correctly from three or more pieces. For the exam, the definitions are enough.",
      solved: {
        problem: "Teacher T1 teaches {DBMS, OS} and speaks {Hindi, English}, all in one table (teacher, subject, language). How many rows? What is the 4NF fix?",
        steps: [
          "Subjects and languages are independent, so every combination must be stored: 2 × 2.",
          "Rows: (T1, DBMS, Hindi), (T1, DBMS, English), (T1, OS, Hindi), (T1, OS, English) = 4.",
          "Fix: TeacherSubject(teacher, subject) and TeacherLanguage(teacher, language).",
        ],
        answer: "4 rows; split into two tables of 2 rows each.",
      },
      remember: "Order: 1NF ⊃ 2NF ⊃ 3NF ⊃ BCNF ⊃ 4NF ⊃ 5NF. MVD symbol is the double arrow →→.",
    },
  ],
  "dbms-sql": [
    {
      simple: "SQL commands come in four families — sort them by what they touch:\n• DDL (Definition) builds the shelves: CREATE, ALTER, DROP, TRUNCATE, RENAME.\n• DML (Manipulation) puts things on the shelves: SELECT, INSERT, UPDATE, DELETE.\n• DCL (Control) gives keys to people: GRANT, REVOKE.\n• TCL (Transaction) saves or undoes work: COMMIT, ROLLBACK, SAVEPOINT.",
      solved: {
        problem: "Classify: TRUNCATE, GRANT, UPDATE, SAVEPOINT, ALTER.",
        steps: [
          "TRUNCATE changes the table's storage (removes all rows at once) → DDL.",
          "GRANT gives permission → DCL.",
          "UPDATE changes data → DML.",
          "SAVEPOINT marks a point in a transaction → TCL.",
          "ALTER changes the table structure → DDL.",
        ],
        answer: "TRUNCATE – DDL, GRANT – DCL, UPDATE – DML, SAVEPOINT – TCL, ALTER – DDL.",
      },
      remember: "DDL = structure, DML = data, DCL = permission, TCL = commit/rollback. TRUNCATE is DDL (a classic trick question).",
      traps: ["DDL commands auto-commit in most databases (e.g. Oracle) — they cannot be rolled back."],
    },
    {
      simple: "SELECT is a question to the table: 'show me these columns, from this table, where this condition is true, in this order'.\n• WHERE filters rows. LIKE matches patterns: % = any number of characters, _ = exactly one.\n• IN (list) checks membership; BETWEEN a AND b includes both ends.\n• DISTINCT removes duplicates; ORDER BY sorts (ASC default).\n• NULL means 'unknown' — test it with IS NULL, never with = NULL.",
      solved: {
        problem: "Write a query: names of customers whose name starts with 'R', has exactly 5 letters, and city is Delhi or Pune, sorted by name.",
        steps: [
          "Starts with R and exactly 5 letters → 'R' followed by four underscores: LIKE 'R____'.",
          "City Delhi or Pune → city IN ('Delhi', 'Pune').",
          "Sort → ORDER BY name.",
        ],
        answer: "SELECT name FROM customer WHERE name LIKE 'R____' AND city IN ('Delhi','Pune') ORDER BY name;",
      },
      remember: "% = many characters, _ = one character. NULL = NULL is not TRUE (it is UNKNOWN) — use IS NULL.",
      traps: ["COUNT(*) counts all rows, COUNT(column) skips NULLs.", "BETWEEN 10 AND 20 includes 10 and 20."],
    },
    {
      simple: "GROUP BY makes piles of rows that share a value (all accounts of the same branch in one pile), then aggregate functions summarise each pile: COUNT, SUM, AVG, MIN, MAX.\n\nWHERE filters rows BEFORE making piles; HAVING filters the piles AFTER grouping.\n\nOrder in which SQL actually runs: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.",
      solved: {
        problem: "Find branches whose total balance is more than 10 lakh, counting only accounts with balance > 0.",
        steps: [
          "Row filter (before grouping): balance > 0 → WHERE.",
          "Make one pile per branch → GROUP BY branch_id.",
          "Filter piles by their total → HAVING SUM(balance) > 1000000.",
        ],
        answer: "SELECT branch_id, SUM(balance) FROM account WHERE balance > 0 GROUP BY branch_id HAVING SUM(balance) > 1000000;",
      },
      remember: "F-W-G-H-S-O: From, Where, Group, Having, Select, Order. WHERE can't use aggregates; HAVING can.",
      traps: ["Every column in SELECT must either be in GROUP BY or inside an aggregate function."],
    },
    {
      simple: "A join glues two tables together using a common column.\n• INNER JOIN: only rows that match on both sides.\n• LEFT JOIN: all rows of the left table, with NULLs where the right side has no match (RIGHT is the mirror).\n• FULL OUTER: everything from both sides.\n• CROSS JOIN: every row with every row (m × n rows).\n• NATURAL JOIN: automatic inner join on all same-named columns.\n• SELF JOIN: a table joined with itself (employee and their manager).",
      solved: {
        problem: "Customer has 4 rows, Account has 3 rows. 2 customers have exactly one account each (matching rows); 1 account has no customer. Count rows for INNER, LEFT (Customer left), FULL and CROSS joins.",
        steps: [
          "INNER: only the matching pairs = 2.",
          "LEFT: all 4 customers (2 matched + 2 with NULLs) = 4.",
          "FULL: 2 matched + 2 unmatched customers + 1 unmatched account = 5.",
          "CROSS: 4 × 3 = 12.",
        ],
        answer: "INNER 2, LEFT 4, FULL 5, CROSS 12.",
      },
      remember: "LEFT keeps all LEFT rows. CROSS = m × n. Natural join = equi-join without the duplicate column.",
    },
    {
      simple: "A sub-query is a question inside a question: 'find customers whose balance is above (the average balance)'.\n• IN: value is in the inner list. EXISTS: the inner query returns at least one row.\n• > ALL: bigger than every value (i.e. than the maximum). > ANY: bigger than at least one (i.e. than the minimum).\n\nA view is a saved query that behaves like a virtual table.\n\nDELETE removes chosen rows (can rollback). TRUNCATE removes all rows fast (DDL, structure stays). DROP removes the whole table.",
      solved: {
        problem: "Balances in branch 5 are 10, 20, 30. Which rows satisfy (a) balance > ALL (branch-5 balances) and (b) balance > ANY (branch-5 balances), for balances 15, 25, 35?",
        steps: [
          "> ALL means greater than the maximum = 30. Only 35 qualifies.",
          "> ANY means greater than the minimum = 10. 15, 25 and 35 all qualify.",
        ],
        answer: "(a) 35 only. (b) 15, 25, 35.",
      },
      remember: "> ALL = > MAX, > ANY = > MIN. DELETE (DML, rows) < TRUNCATE (DDL, all rows) < DROP (table gone).",
    },
    {
      simple: "Relational algebra is the 'maths' behind SQL — a set of operators that take tables and give a table:\n• σ (sigma) = select ROWS (like WHERE).\n• π (pi) = pick COLUMNS (like SELECT col) and removes duplicates.\n• ∪, −, ∩ = set operations (tables must have the same columns).\n• × = cross product; ⋈ = join; ρ = rename.\n• ÷ (division) answers 'for ALL' questions: students who took ALL courses.",
      solved: {
        problem: "Account(acc_no, branch, balance). Write relational algebra for: account numbers in branch 'Pune' with balance > 5000.",
        steps: [
          "First filter the rows → σ branch='Pune' ∧ balance>5000 (Account).",
          "Then keep only the acc_no column → π acc_no ( … ).",
        ],
        answer: "π acc_no (σ branch='Pune' ∧ balance>5000 (Account)).",
      },
      remember: "σ = rows (Sigma = Select rows), π = columns (Pi = Pick columns). '∀ / all' in a question ⇒ division ÷.",
      traps: ["σ does NOT mean SQL's SELECT keyword — SQL's SELECT corresponds to π."],
    },
  ],
  "dbms-txn": [
    {
      simple: "A transaction is one complete piece of work — transferring ₹500 from A to B means 'take from A' AND 'add to B'. ACID are its four promises:\n• Atomicity: all or nothing (never only half the transfer).\n• Consistency: total money stays correct.\n• Isolation: two transfers running together don't disturb each other.\n• Durability: once the bank says 'done', even a power cut can't undo it.",
      solved: {
        problem: "Match each ACID property to the DBMS component that ensures it.",
        steps: [
          "Atomicity → recovery manager (it undoes half-done work using the log).",
          "Consistency → the programmer / integrity constraints.",
          "Isolation → concurrency-control manager (locks, timestamps).",
          "Durability → recovery manager (redo from the log).",
        ],
        answer: "A – recovery, C – programmer/constraints, I – concurrency control, D – recovery.",
      },
      remember: "A & D → recovery manager; I → concurrency control; C → application programmer.",
    },
    {
      simple: "A schedule is the order in which the steps of several transactions actually run. Serial = one transaction finishes before the next starts (safe but slow). Concurrent = steps interleave (fast, but risky).\n\nTwo operations conflict when: they are from different transactions, touch the same data item, and at least one is a WRITE. (R-R never conflicts.)",
      solved: {
        problem: "Which pairs conflict? (1) R1(A), R2(A) (2) R1(A), W2(A) (3) W1(A), W2(B) (4) W1(B), R2(B).",
        steps: [
          "(1) both reads → no conflict.",
          "(2) different transactions, same item A, one write → conflict.",
          "(3) different items A and B → no conflict.",
          "(4) same item B, one write → conflict.",
        ],
        answer: "Pairs (2) and (4) conflict.",
      },
      remember: "Conflict = different transactions + same item + at least one WRITE.",
    },
    {
      simple: "A concurrent schedule is conflict serialisable if it gives the same result as some serial order. The test is a drawing: one circle per transaction; draw an arrow Ti → Tj whenever an operation of Ti conflicts with a LATER operation of Tj. No cycle → serialisable, and the arrows give the equivalent serial order.",
      solved: {
        problem: "S: R1(A), W2(A), R2(B), W1(B). Is S conflict serialisable?",
        steps: [
          "R1(A) before W2(A) → conflict on A → arrow T1 → T2.",
          "R2(B) before W1(B) → conflict on B → arrow T2 → T1.",
          "Arrows T1 → T2 and T2 → T1 form a cycle.",
        ],
        answer: "Cycle exists → NOT conflict serialisable.",
      },
      remember: "Precedence graph: no cycle ⇔ conflict serialisable. Topological order of the graph = equivalent serial schedule.",
      traps: ["Not conflict serialisable does not automatically mean not view serialisable (blind writes can make it view serialisable)."],
    },
    {
      simple: "What goes wrong when transactions mix badly:\n• Lost update: two people edit the same value; one edit disappears.\n• Dirty read: you read a value someone wrote but has not committed — and they then roll back.\n• Unrepeatable read: you read the same row twice and get different values because someone changed it in between.\n• Phantom: you run the same search twice and new rows appear.",
      solved: {
        problem: "T1 writes balance = 900 (not committed). T2 reads 900 and prints a statement. T1 then rolls back. Which problem is this?",
        steps: [
          "T2 read a value that was never committed.",
          "Reading uncommitted data = dirty read (W-R conflict).",
        ],
        answer: "Dirty read.",
      },
      remember: "Lost update = W-W, Dirty read = W-R, Unrepeatable read = R-W, Phantom = new rows appear.",
    },
    {
      simple: "Locks are like a library rule: many people can READ the same book (shared lock), but only one person can WRITE in it (exclusive lock).\n\nTwo-phase locking (2PL): a transaction first only takes locks (growing phase), then only releases them (shrinking phase) — never take a new lock after releasing one. This guarantees conflict serialisability, but deadlocks can still happen. Strict 2PL holds exclusive locks until commit → no dirty reads (cascadeless).\n\nDeadlock prevention with timestamps (older = smaller timestamp):\n• Wait-Die: an older one waits; a younger one 'dies' (restarts).\n• Wound-Wait: an older one 'wounds' (kills) the younger; a younger one waits.",
      solved: {
        problem: "T1 (timestamp 5, older) requests an item held by T2 (timestamp 10). What happens under Wait-Die and under Wound-Wait?",
        steps: [
          "The requester is T1, which is OLDER than the holder T2.",
          "Wait-Die: older requester → WAITS.",
          "Wound-Wait: older requester → WOUNDS T2 (T2 is rolled back).",
        ],
        answer: "Wait-Die: T1 waits. Wound-Wait: T2 is rolled back.",
      },
      remember: "In BOTH schemes the younger transaction is the one that gets killed. Wait-Die: old waits. Wound-Wait: old wounds.",
      traps: ["Basic 2PL does NOT prevent deadlock and does NOT prevent cascading rollback."],
    },
    {
      simple: "Timestamp ordering gives every transaction a 'birth time'. The rule: operations must happen as if the older transaction ran first. If a younger transaction already read or wrote an item, an older transaction that arrives late is rolled back. No locks → no deadlock.\n\nThomas write rule: if an old transaction tries to write a value that a younger one has already overwritten, just IGNORE the old write (it would be overwritten anyway) instead of rolling back.",
      solved: {
        problem: "TS(T1) = 10, TS(T2) = 20. T2 has written X (W-timestamp(X) = 20). Now T1 wants to write X. What happens under basic TO and under Thomas write rule?",
        steps: [
          "T1 is older (10) but X was already written by younger T2 (20).",
          "Basic TO: TS(T1) < W-TS(X) → the write is too late → roll back T1.",
          "Thomas rule: an outdated write can simply be ignored → T1 continues.",
        ],
        answer: "Basic TO: T1 rolled back. Thomas write rule: T1's write ignored, no rollback.",
      },
      remember: "Timestamp protocols are deadlock-free. Thomas = 'ignore obsolete writes' (allows some view-serialisable schedules).",
    },
    {
      simple: "Recovery = putting the database back to a correct state after a crash. The DBMS keeps a log (a diary) of every change: old value and new value.\n• Write-Ahead Logging: write the diary entry to disk BEFORE writing the data.\n• Checkpoint: a bookmark — after a crash, only work after the last checkpoint needs checking.\n• After a crash: REDO committed transactions, UNDO uncommitted ones.\n\nSchedules: recoverable = a transaction commits only after those it read from have committed. Cascadeless = read only committed data (no chain of rollbacks). Strict = no read or write of uncommitted data.",
      solved: {
        problem: "Log after the last checkpoint: T1 start, T1 commit, T2 start, T3 start, T3 commit — then crash. Which transactions are redone and which undone?",
        steps: [
          "Committed before the crash: T1 and T3 → REDO.",
          "Started but not committed: T2 → UNDO.",
        ],
        answer: "Redo T1, T3; undo T2.",
      },
      remember: "Strict ⊂ Cascadeless ⊂ Recoverable. WAL: log first, data later.",
    },
  ],
  "dbms-index": [
    {
      simple: "Data on disk is stored in blocks (like pages of a notebook). Reading one block is slow, so we want as few block reads as possible.\n\nBlocking factor = how many records fit in one block = ⌊block size ÷ record size⌋.\n\nFile organisations: heap (records in any order — fast insert, slow search), sorted (ordered — binary search), hashed (a formula tells you the exact block).",
      solved: {
        problem: "Block size 1024 bytes, record size 100 bytes, 30,000 records. (a) Blocking factor? (b) Blocks needed? (c) Block reads for binary search on a sorted file?",
        steps: [
          "Blocking factor = ⌊1024 ÷ 100⌋ = 10 records per block.",
          "Blocks = ⌈30000 ÷ 10⌉ = 3000.",
          "Binary search on 3000 blocks needs ⌈log₂ 3000⌉ = 12 block reads (2¹¹ = 2048 < 3000 ≤ 4096 = 2¹²).",
        ],
        answer: "(a) 10 (b) 3000 (c) 12.",
      },
      remember: "Blocking factor = floor(B / R). Blocks = ceil(records / bf). Binary search ≈ ceil(log₂ blocks).",
    },
    {
      simple: "An index is like the index at the back of a book: instead of reading every page, you look up the word and jump to the page.\n• Primary index: on the sorted key column — one entry per BLOCK (sparse).\n• Clustering index: on a sorted non-key column (many rows share a value).\n• Secondary index: on an unsorted column — must have one entry per RECORD (dense).\n\nDense = an entry for every record. Sparse = an entry for only some (one per block).",
      solved: {
        problem: "3000 data blocks, sorted on the key. Index entry 15 bytes, block 1024 bytes. How many block reads to find a record with a primary (sparse) index?",
        steps: [
          "Sparse index → one entry per data block → 3000 entries.",
          "Index entries per block = ⌊1024 ÷ 15⌋ = 68.",
          "Index blocks = ⌈3000 ÷ 68⌉ = 45.",
          "Binary search on the index: ⌈log₂ 45⌉ = 6 reads, + 1 read for the data block.",
        ],
        answer: "7 block reads (vs 12 without the index).",
      },
      remember: "A file can have only ONE primary or clustering index, but many secondary indexes. Secondary index = always dense.",
    },
    {
      simple: "A B-tree is a 'short, fat' search tree made for disks: each node is one disk block and holds many keys, so even millions of records need only 3–4 block reads.\n\nRules for order p (max children p): every node has at most p children and p − 1 keys; every node except the root has at least ⌈p/2⌉ children; all leaves are at the same level (perfectly balanced).",
      solved: {
        problem: "B-tree node holds p pointers and p − 1 keys. Block 512 bytes, key 10 bytes, pointer 6 bytes. Find the maximum order p.",
        steps: [
          "One node must fit in a block: p × 6 + (p − 1) × 10 ≤ 512.",
          "6p + 10p − 10 ≤ 512 → 16p ≤ 522 → p ≤ 32.6.",
          "Order must be a whole number → p = 32.",
        ],
        answer: "Order p = 32.",
      },
      remember: "B-tree: max children p, min children ⌈p/2⌉ (non-root), root min 2 children, all leaves on one level.",
    },
    {
      simple: "A B+ tree is a B-tree where ALL real data pointers are kept in the leaves, and the leaves are linked like a chain. Inner nodes only guide the search.\n\nWhy databases love it: inner nodes hold only keys, so more keys fit per block (shorter tree), and range queries ('balance between 1000 and 5000') just walk along the leaf chain.",
      solved: {
        problem: "In a B+ tree, an internal node holds 50 pointers. How many records can a 3-level tree (root + 1 internal level + leaves) index if each leaf holds 40 record pointers?",
        steps: [
          "Root → 50 children (level 2).",
          "Each level-2 node → 50 leaves → 50 × 50 = 2500 leaves.",
          "Each leaf → 40 records → 2500 × 40 = 1,00,000 records.",
        ],
        answer: "1,00,000 records with only 3 block reads (+1 for the data).",
      },
      remember: "B+ tree: data only in leaves + leaves linked ⇒ best for range queries. Keys may repeat in inner nodes.",
      traps: ["In a B-tree keys are NOT repeated; in a B+ tree inner keys are copies of leaf keys."],
    },
    {
      simple: "Hashing uses a formula (like key mod 10) to jump straight to the right bucket — great for 'find exactly this key' searches, useless for ranges.\n• Static hashing: fixed number of buckets → overflow chains when full.\n• Extendible hashing: a directory that doubles when a bucket overflows; the global depth = bits used by the directory.\n• Linear hashing: buckets split one by one in order, no directory.",
      solved: {
        problem: "Keys 23, 45, 12, 33, 58 go into 5 buckets with h(k) = k mod 5. Which bucket gets each key? Is there a collision?",
        steps: [
          "23 mod 5 = 3 → bucket 3.",
          "45 mod 5 = 0 → bucket 0.",
          "12 mod 5 = 2 → bucket 2.",
          "33 mod 5 = 3 → bucket 3 — already used by 23 → collision.",
          "58 mod 5 = 3 → bucket 3 → another collision.",
        ],
        answer: "Buckets: 0 → 45, 2 → 12, 3 → 23, 33, 58 (two collisions).",
      },
      remember: "Equality search → hashing (≈1 read). Range search → B+ tree.",
    },
  ],
};
