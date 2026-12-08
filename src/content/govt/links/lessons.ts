/**
 * Free learning links for every lesson (aligned 1:1 with LESSON_STEPS). GENERATED — do not edit by hand.
 * • article: a GeeksforGeeks / IndiaBix page, fetched and confirmed to exist (HTTP 200 + matching title).
 * • hi / en: a lecture from a trusted teaching channel, found by YouTube search for the lesson topic
 *   (Hindi: Gate Smashers, KnowledgeGATE, 5 Minutes Engineering…; English: Neso Academy, Jenny's Lectures, Abdul Bari…).
 * • q: the search phrase, used for the "search more" fallback links.
 * Collected Dec 2026.
 */
export type VideoLink = { id: string; title: string; channel: string; length: string };
export type LessonLinks = { q: string; article?: { url: string; title: string; site: string }; hi?: VideoLink; en?: VideoLink };
export const LESSON_LINKS: Record<string, LessonLinks[]> = {
 "dbms-er": [
  {
   "q": "three schema architecture data independence dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/introduction-of-3-tier-architecture-in-dbms-set-2/",
    "title": "Introduction of 3-Tier Architecture in DBMS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "5fs1ldO6B5c",
    "title": "Lec-6: Three Schema Architecture | Three Level of Abstraction | Database Management System",
    "channel": "Gate Smashers",
    "length": "15:25"
   },
   "en": {
    "id": "vuXnRRG-m5M",
    "title": "Three-Schema Architecture & Data Independence",
    "channel": "Neso Academy",
    "length": "6:49"
   }
  },
  {
   "q": "er model attributes types dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/types-of-attributes-in-er-model/",
    "title": "Types of Attributes in ER Model",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "WEo3g6Ir-vA",
    "title": "Lec-17: Types of Attributes in ER Model | Full Concept | DBMS in Hindi",
    "channel": "Gate Smashers",
    "length": "14:02"
   },
   "en": {
    "id": "wOD02sezmX8",
    "title": "Basic Concepts of Entity-Relationship Model",
    "channel": "Neso Academy",
    "length": "8:49"
   }
  },
  {
   "q": "cardinality participation weak entity er diagram",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/cardinality-in-dbms/",
    "title": "Cardinality in DBMS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "QP1w30bgcH0",
    "title": "Introduction to Weak Entity Set with Example | Database Management System",
    "channel": "Gate Smashers",
    "length": "11:47"
   },
   "en": {
    "id": "vzuzUvbj_bU",
    "title": "DBMS - Weak Entity Set with Total Participation",
    "channel": "TutorialsPoint",
    "length": "6:56"
   }
  },
  {
   "q": "super key candidate key primary key foreign key dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/types-of-keys-in-relational-model-candidate-super-primary-alternate-and-foreign/",
    "title": "Keys in Relational Model",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "QQqGfScdlzA",
    "title": "Lec-15: Super key in DBMS in HINDI | ये Question Competition Exams में अक्सर पूछा गया है",
    "channel": "Gate Smashers",
    "length": "9:42"
   },
   "en": {
    "id": "MjwaP18s0Xs",
    "title": "Lec 3: Super Key | Candidate Key | Primary Key | Types of keys in DBMS",
    "channel": "Jenny's Lectures CS IT",
    "length": "35:55"
   }
  },
  {
   "q": "integrity constraints relational model dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/relational-model-in-dbms/",
    "title": "Relational Model in DBMS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "YTJdBA9wZro",
    "title": "Lec-8: Integrity Constraints in Database with Examples",
    "channel": "Gate Smashers",
    "length": "7:14"
   },
   "en": {
    "id": "uPOGPL2C0_8",
    "title": "Relational Model Constraints",
    "channel": "Neso Academy",
    "length": "12:49"
   }
  },
  {
   "q": "er diagram to relational tables conversion",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/mapping-from-er-model-to-relational-model/",
    "title": "Mapping from ER Model to Relational Model",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "BCR7EgGb4go",
    "title": "Convert ER Diagram to Relational Table with Example (Hindi) - Lecture #16",
    "channel": "The Crazy Programmer",
    "length": "17:56"
   },
   "en": {
    "id": "aLtGpNI5n9c",
    "title": "Converting ER diagrams to Tables Rules || Reduction of ER diagrams to Tables || DBMS",
    "channel": "Sudhakar Atchala",
    "length": "22:14"
   }
  }
 ],
 "dbms-normal": [
  {
   "q": "functional dependency dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/types-of-functional-dependencies-in-dbms/",
    "title": "Types of Functional dependencies in DBMS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "qn5neFBpU40",
    "title": "Lec-27: Functional Dependency & its properties in DBMS in HINDI",
    "channel": "Gate Smashers",
    "length": "17:09"
   },
   "en": {
    "id": "dR-jJimWWHA",
    "title": "Lec 4: Functional dependency in DBMS | What is functional dependency | Database Management System",
    "channel": "Jenny's Lectures CS IT",
    "length": "25:46"
   }
  },
  {
   "q": "armstrong axioms functional dependency",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/armstrongs-axioms-in-functional-dependency-in-dbms/",
    "title": "Armstrong's Axioms in Functional Dependency in DBMS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "qn5neFBpU40",
    "title": "Lec-27: Functional Dependency & its properties in DBMS in HINDI",
    "channel": "Gate Smashers",
    "length": "17:09"
   },
   "en": {
    "id": "eIH7zRVelnw",
    "title": "Lec 5: Armstrong's axioms in DBMS | Inference rules of Functional Dependency",
    "channel": "Jenny's Lectures CS IT",
    "length": "25:05"
   }
  },
  {
   "q": "attribute closure finding candidate keys",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/finding-attribute-closure-and-candidate-keys-using-functional-dependencies/",
    "title": "Finding Attribute Closure and Candidate Keys using Functional Dependencies",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "bSdvM_0hzgc",
    "title": "Lec-26: Finding Closure of Functional dependency in DBMS | Easiest & Simplest way",
    "channel": "Gate Smashers",
    "length": "17:46"
   },
   "en": {
    "id": "AGFUfLPFJ7w",
    "title": "Lec6:What is Attribute Closure |Closure set of Attribute in DBMS | How to find Closure of Attributes",
    "channel": "Jenny's Lectures CS IT",
    "length": "27:46"
   }
  },
  {
   "q": "1nf 2nf partial dependency dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/second-normal-form-2nf/",
    "title": "Second Normal Form (2NF)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "fQbtOgf8nMY",
    "title": "Partial Dependency Explained with Examples ll Introduction to 2NF Explained in Hindi ll DBMS",
    "channel": "5 Minutes Engineering",
    "length": "6:59"
   },
   "en": {
    "id": "O16btnzfuYU",
    "title": "Lec 11: Second Normal Form in DBMS | 2NF in DBMS | Normalization in DBMS",
    "channel": "Jenny's Lectures CS IT",
    "length": "21:38"
   }
  },
  {
   "q": "3nf bcnf dbms example",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/boyce-codd-normal-form-bcnf/",
    "title": "Boyce-Codd Normal Form (BCNF)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "IeSai2JVm78",
    "title": "Lec-29: Third Normal Form in dbms with examples in Hindi | Normalization",
    "channel": "Gate Smashers",
    "length": "16:26"
   },
   "en": {
    "id": "R2Z-DgZ6QFQ",
    "title": "Lec 12: Third Normal Form in DBMS | 3NF with example | Normalization in DBMS",
    "channel": "Jenny's Lectures CS IT",
    "length": "23:45"
   }
  },
  {
   "q": "lossless join dependency preserving decomposition",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/lossless-decomposition-in-dbms/",
    "title": "Lossless Decomposition in DBMS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "0oeap0QDslY",
    "title": "Lec-41: Dependency Preserving Decomposition in DBMS with Examples in Hindi | DBMS",
    "channel": "Gate Smashers",
    "length": "10:51"
   },
   "en": {
    "id": "h_Va-DLQnBQ",
    "title": "Lec 16: Dependency preserving decomposition in DBMS | with example | DBMS Tutorials for beginners",
    "channel": "Jenny's Lectures CS IT",
    "length": "26:26"
   }
  },
  {
   "q": "multivalued dependency 4nf 5nf dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/multivalued-dependency-mvd-in-dbms/",
    "title": "Multivalued Dependency (MVD) in DBMS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "z0sz9dyFGUA",
    "title": "L66: Fourth Normal Form(4NF) with Multi-Valued Dependency(MVD) in DBMS with Example in Hindi",
    "channel": "Easy Engineering Classes",
    "length": "18:34"
   },
   "en": {
    "id": "OBiNTE14EEg",
    "title": "DBMS - Fourth Normal Form 4NF",
    "channel": "TutorialsPoint",
    "length": "3:13"
   }
  }
 ],
 "dbms-sql": [
  {
   "q": "ddl dml dcl tcl sql commands",
   "article": {
    "url": "https://www.geeksforgeeks.org/sql/sql-ddl-dql-dml-dcl-tcl-commands/",
    "title": "SQL Commands | DDL, DQL, DML, DCL and TCL Commands",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "Ktri0Jmeh-c",
    "title": "SQL Commands l DDL, DML, DCL and TCL Explained in Hindi",
    "channel": "5 Minutes Engineering",
    "length": "7:50"
   },
   "en": {
    "id": "CSX0OlOYWps",
    "title": "Data Definition Language (DDL)",
    "channel": "Neso Academy",
    "length": "6:00"
   }
  },
  {
   "q": "sql select where like in between null",
   "article": {
    "url": "https://www.geeksforgeeks.org/sql/sql-like/",
    "title": "SQL LIKE Operator",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "eiLqDeDp7Oc",
    "title": "SELECT Statement & WHERE Clause with Example | Operators in SQL | SQL Tutorial in Hindi 5",
    "channel": "Rishabh Mishra",
    "length": "7:12"
   },
   "en": {
    "id": "1ZeiJ1D6NGU",
    "title": "LIKE in SQL",
    "channel": "Neso Academy",
    "length": "8:56"
   }
  },
  {
   "q": "sql group by having clause",
   "article": {
    "url": "https://www.geeksforgeeks.org/sql/sql-having-clause-with-examples/",
    "title": "SQL HAVING Clause",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "apNmMWgFFRg",
    "title": "Lec-69: SQL Queries and Subqueries (part-3) | Group By clause | Database Management System",
    "channel": "Gate Smashers",
    "length": "9:12"
   },
   "en": {
    "id": "VQf0V6Wwbf4",
    "title": "GROUP BY and HAVING Clause in SQL",
    "channel": "Neso Academy",
    "length": "7:57"
   }
  },
  {
   "q": "sql joins inner outer self join",
   "article": {
    "url": "https://www.geeksforgeeks.org/sql/sql-join-set-1-inner-left-right-and-full-joins/",
    "title": "SQL Joins (Inner, Left, Right and Full Join)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "zOvVjOLGfdU",
    "title": "Self Join Explained with Example in Hindi l DBMS Series",
    "channel": "5 Minutes Engineering",
    "length": "6:52"
   },
   "en": {
    "id": "h4EQBAzW3m4",
    "title": "Joins in SQL",
    "channel": "Neso Academy",
    "length": "24:08"
   }
  },
  {
   "q": "sql subquery exists any all delete truncate drop",
   "article": {
    "url": "https://www.geeksforgeeks.org/sql/sql-subquery/",
    "title": "SQL Subquery",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "5O2OuN1ougU",
    "title": "Complete SQL Subquery Using Comparison and Logical Operators | SQL Tutorial in Hindi 13",
    "channel": "Rishabh Mishra",
    "length": "11:40"
   },
   "en": {
    "id": "Qb_7J_svPyY",
    "title": "ANY and ALL Operators in SQL",
    "channel": "Neso Academy",
    "length": "11:07"
   }
  },
  {
   "q": "relational algebra operators dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/introduction-of-relational-algebra-in-dbms/",
    "title": "Introduction to Relational Algebra in DBMS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "4YilEjkNPrQ",
    "title": "Lec-50: Introduction to Relational Algebra | Database Management System",
    "channel": "Gate Smashers",
    "length": "4:24"
   },
   "en": {
    "id": "76v3gRns28U",
    "title": "Basics of Relational Algebra",
    "channel": "Neso Academy",
    "length": "7:53"
   }
  }
 ],
 "dbms-txn": [
  {
   "q": "acid properties transaction dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/acid-properties-in-dbms/",
    "title": "ACID Properties in DBMS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "-GS0OxFJsYQ",
    "title": "Lec-88: ACID Properties of a Transaction | Database Management System",
    "channel": "Gate Smashers",
    "length": "13:58"
   },
   "en": {
    "id": "X3bb9HHAhhE",
    "title": "DBMS in 5 Minutes | Components + ACID Properties - Quick Tutorial by GeeksforGeeks",
    "channel": "GeeksforGeeks",
    "length": "5:01"
   }
  },
  {
   "q": "schedules serial concurrent conflicting operations dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/types-of-schedules-in-dbms/",
    "title": "Types of Schedules in DBMS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "XCLA0cjk0o8",
    "title": "8.10 Serial Schedule and Non Serial Schedule in Transaction DBMS",
    "channel": "KnowledgeGATE by Sanchit Sir",
    "length": "14:31"
   }
  },
  {
   "q": "conflict serializability precedence graph",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/precedence-graph-for-testing-conflict-serializability-in-dbms/",
    "title": "Precedence Graph for Testing Conflict Serializability in DBMS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "zv0ba0Iok1Y",
    "title": "Lec-98: Conflict Serializability | Precedence Graph | Transaction | DBMS",
    "channel": "Gate Smashers",
    "length": "12:18"
   },
   "en": {
    "id": "U3SHusK80q0",
    "title": "DB: How to draw a precedence graph (rules + 3 examples)",
    "channel": "LernenInVerschiedenenFormen",
    "length": "7:26"
   }
  },
  {
   "q": "concurrency problems dirty read lost update phantom",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/concurrency-problems-in-dbms-transactions/",
    "title": "Concurrency problems in DBMS Transactions",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "oP8yLMjmszE",
    "title": "Lec-91: All Concurrency Problems | Dirty Read | Incorrect Summary | Lost Update | Phantom Read",
    "channel": "Gate Smashers",
    "length": "4:57"
   },
   "en": {
    "id": "C_J6K8DodS8",
    "title": "DBMS - Concurrency Control – Lost Update Problem",
    "channel": "TutorialsPoint",
    "length": "3:09"
   }
  },
  {
   "q": "two phase locking wait die wound wait",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/two-phase-locking-protocol/",
    "title": "Two Phase Locking Protocol",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "1pUaEDNLWi4",
    "title": "Lec-102: 2 Phase Locking(2PL) Protocol in Transaction Concurrency Control | DBMS",
    "channel": "Gate Smashers",
    "length": "9:53"
   },
   "en": {
    "id": "IMseWc4S0ww",
    "title": "Two phase locking example | DBMS | Lec-64 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "16:44"
   }
  },
  {
   "q": "timestamp ordering protocol thomas write rule",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/timestamp-based-concurrency-control/",
    "title": "Timestamp based Concurrency Control",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "27NtGV1vNoY",
    "title": "Lec-105: Basic Timestamp Ordering Protocol with Example in Hindi | Concurrency Control | DBMS",
    "channel": "Gate Smashers",
    "length": "15:11"
   },
   "en": {
    "id": "XFl2y2RbplI",
    "title": "DBMS 35 Part 3: Timestamp Ordering Protocols with Solved Example",
    "channel": "CS & IT Tutorials by Vrushali 👩‍🎓",
    "length": "13:54"
   }
  },
  {
   "q": "log based recovery checkpoint cascadeless schedule",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/log-based-recovery-in-dbms/",
    "title": "Log based Recovery in DBMS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "IIPf4D6s6ZY",
    "title": "L123: Explain Checkpoints and How Does it helps in reducing recovery time | DBMS Lectures in Hindi",
    "channel": "Easy Engineering Classes",
    "length": "4:54"
   }
  }
 ],
 "dbms-index": [
  {
   "q": "file organization dbms blocking factor",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/file-organization-in-dbms-set-1/",
    "title": "File Organization in DBMS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "_SuKrHbAeJo",
    "title": "Introduction To File Organization Explained in Hindi l Database Management System Course",
    "channel": "5 Minutes Engineering",
    "length": "5:28"
   },
   "en": {
    "id": "S_P2yyQuB8M",
    "title": "File organization in database | importance | Part -1/2 | DBMS | Lec-69 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "13:22"
   }
  },
  {
   "q": "primary clustering secondary index dense sparse",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/indexing-in-databases-set-1/",
    "title": "Indexing in Databases",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "4E-MGnjMhRw",
    "title": "Lec-111: Primary Index With Example | GATE, PSU and UGC NET | DBMS",
    "channel": "Gate Smashers",
    "length": "7:56"
   },
   "en": {
    "id": "lg8S2s_yTh4",
    "title": "DBMS - Sparse vs. Dense Index",
    "channel": "TutorialsPoint",
    "length": "3:55"
   }
  },
  {
   "q": "b tree order dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/introduction-of-b-tree-2/",
    "title": "Introduction of B Tree",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "V-ayKf1CWQE",
    "title": "Lec-118: Order of B+ Tree | Order of Leaf Node & Non Leaf Node in B+Tree",
    "channel": "Gate Smashers",
    "length": "10:02"
   },
   "en": {
    "id": "aZjYr87r1b8",
    "title": "10.2 B Trees and B+ Trees. How they are useful in Databases",
    "channel": "Abdul Bari",
    "length": "39:41"
   }
  },
  {
   "q": "b+ tree dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/introduction-of-b-tree/",
    "title": "Introduction of B+ Tree",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "V-ayKf1CWQE",
    "title": "Lec-118: Order of B+ Tree | Order of Leaf Node & Non Leaf Node in B+Tree",
    "channel": "Gate Smashers",
    "length": "10:02"
   },
   "en": {
    "id": "DqcZLulVJ0M",
    "title": "5.29 B+ Tree Insertion | B+ Tree Creation example | Data Structure Tutorials",
    "channel": "Jenny's Lectures CS IT",
    "length": "18:37"
   }
  },
  {
   "q": "extendible hashing dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/extendible-hashing-dynamic-approach-to-dbms/",
    "title": "Extendible Hashing (Dynamic approach to DBMS)",
    "site": "GeeksforGeeks"
   },
   "en": {
    "id": "WeBiqTxgTrk",
    "title": "DBMS - Extendable hashing",
    "channel": "TutorialsPoint",
    "length": "8:06"
   }
  }
 ],
 "cn-models": [
  {
   "q": "types of network lan man wan topology",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/types-of-computer-networks/",
    "title": "Types of Computer Networks",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "n0iaPtsnmxQ",
    "title": "Lec-3: LAN, MAN, WAN, PAN , CAN | Computer Networks",
    "channel": "Gate Smashers",
    "length": "9:12"
   },
   "en": {
    "id": "4_zSIXb7tLQ",
    "title": "Network Types: LAN, WAN, PAN, CAN, MAN, SAN, WLAN",
    "channel": "PowerCert Animated Videos",
    "length": "4:56"
   }
  },
  {
   "q": "osi model 7 layers",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/open-systems-interconnection-model-osi/",
    "title": "Layers of OSI Model",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "61A6iwJL3fw",
    "title": "Introduction To OSI Model ll Computer Network Course Explained in Hindi",
    "channel": "5 Minutes Engineering",
    "length": "9:15"
   },
   "en": {
    "id": "0y6FtKsg6J4",
    "title": "What is OSI Model | Real World Examples",
    "channel": "ByteByteGo",
    "length": "4:45"
   }
  },
  {
   "q": "tcp ip model vs osi model",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/tcp-ip-model/",
    "title": "TCP/IP Model",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "GfaHdjApnhU",
    "title": "Lec-4: TCP/IP Protocol Suite | Internet Protocol Suite | OSI vs TCP/IP",
    "channel": "Gate Smashers",
    "length": "6:46"
   }
  },
  {
   "q": "network devices hub switch router bridge",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/network-devices-hub-repeater-bridge-switch-router-gateways/",
    "title": "Network Devices",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "vdtqEPKYB5M",
    "title": "Lec-14: Switch, Hub & Bridge Explained - What's the difference?",
    "channel": "Gate Smashers",
    "length": "4:59"
   },
   "en": {
    "id": "H7-NR3Q3BeI",
    "title": "Hub, Bridge, Switch, Router - Network Devices - Networking Fundamentals - Lesson 1b",
    "channel": "Practical Networking",
    "length": "15:26"
   }
  },
  {
   "q": "transmission modes simplex half duplex full duplex",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/transmission-modes-computer-networks/",
    "title": "Transmission Modes",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "YcHT4NZXHtw",
    "title": "Data Transmission Modes: Simplex, Half-Duplex, and Full-Duplex Explained in Hindi",
    "channel": "Quick Learn",
    "length": "8:59"
   },
   "en": {
    "id": "LMRSS7ZYM50",
    "title": "Half Duplex vs Full Duplex",
    "channel": "PowerCert Animated Videos",
    "length": "4:23"
   }
  }
 ],
 "cn-ip": [
  {
   "q": "ipv4 address classes",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/introduction-of-classful-ip-addressing/",
    "title": "Introduction of Classful IP Addressing",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "iurle2xZrBQ",
    "title": "Lec-42: Class A in IP addressing with Example in HINDI | Classful Addressing | Network Layer",
    "channel": "Gate Smashers",
    "length": "23:28"
   },
   "en": {
    "id": "VkgfyLf1raY",
    "title": "Classful Addressing (Part 1)",
    "channel": "Neso Academy",
    "length": "10:05"
   }
  },
  {
   "q": "subnet mask cidr number of hosts",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/classless-inter-domain-routing-cidr/",
    "title": "Classless Inter Domain Routing (CIDR)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "rdb2ki4iGuo",
    "title": "Lec-49: Subnetting in Classful Addressing with Examples in Hindi | Computer Networks",
    "channel": "Gate Smashers",
    "length": "19:17"
   },
   "en": {
    "id": "s_Ntt6eTn94",
    "title": "Subnet Mask - Explained",
    "channel": "PowerCert Animated Videos",
    "length": "17:55"
   }
  },
  {
   "q": "subnetting network broadcast address",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/introduction-to-subnetting/",
    "title": "Introduction To Subnetting",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "rdb2ki4iGuo",
    "title": "Lec-49: Subnetting in Classful Addressing with Examples in Hindi | Computer Networks",
    "channel": "Gate Smashers",
    "length": "19:17"
   },
   "en": {
    "id": "Oe8Vd12m4H4",
    "title": "subnetting doesn't have to be hard... | CCNA Basics",
    "channel": "Paolo Reyes",
    "length": "11:01"
   }
  },
  {
   "q": "ipv6 vs ipv4",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/differences-between-ipv4-and-ipv6/",
    "title": "Difference Between IPv4 and IPv6",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "0os5MOAKRL0",
    "title": "Lec-57: Need of IPv6 Protocol | Why IPv6 is Required",
    "channel": "Gate Smashers",
    "length": "7:56"
   },
   "en": {
    "id": "ThdO9beHhpA",
    "title": "IP Address - IPv4 vs IPv6 Tutorial",
    "channel": "PowerCert Animated Videos",
    "length": "9:23"
   }
  },
  {
   "q": "arp rarp icmp dhcp nat",
   "article": {
    "url": "https://www.geeksforgeeks.org/ethical-hacking/how-address-resolution-protocol-arp-works/",
    "title": "How Address Resolution Protocol (ARP) Works",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "47PUj7OSGkA",
    "title": "Lec-66: NAT Explained - Network Address Translation with example in Hindi",
    "channel": "Gate Smashers",
    "length": "9:48"
   }
  },
  {
   "q": "distance vector vs link state routing",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/difference-between-distance-vector-routing-and-link-state-routing/",
    "title": "Difference between Distance vector routing and Link State routing",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "kW6zV-040SY",
    "title": "Lec-64: Link state routing in computer networks in Hindi",
    "channel": "Gate Smashers",
    "length": "14:36"
   },
   "en": {
    "id": "nMqUkVi_j_4",
    "title": "Distance-vector vs link-state and a hybrid EIGRP",
    "channel": "Sunny Classroom",
    "length": "6:56"
   }
  }
 ],
 "cn-transport": [
  {
   "q": "tcp vs udp port socket",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/differences-between-tcp-and-udp/",
    "title": "TCP vs UDP",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "jJyXpMmXJI0",
    "title": "Lec-77: TCP vs UDP differences in hindi",
    "channel": "Gate Smashers",
    "length": "11:58"
   },
   "en": {
    "id": "uwoD5YsGACg",
    "title": "TCP vs UDP Comparison",
    "channel": "PowerCert Animated Videos",
    "length": "4:37"
   }
  },
  {
   "q": "tcp three way handshake connection termination",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/tcp-3-way-handshake-process/",
    "title": "TCP 3-Way Handshake Process",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "dJIAComFq9U",
    "title": "Lec-73: Connection Termination in TCP in Hindi with example",
    "channel": "Gate Smashers",
    "length": "11:15"
   },
   "en": {
    "id": "gP3m1ZNmGNE",
    "title": "TCP Connection Termination || Three || Four Way Handshake || Transport layer || Computer Networks",
    "channel": "Sudhakar Atchala",
    "length": "5:21"
   }
  },
  {
   "q": "go back n selective repeat sliding window",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/sliding-window-protocol-set-2-receiver-side/",
    "title": "Go Back N - Sliding Window Protocol",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "uM4glyAWD4Q",
    "title": "3.13 Go-Back-N ARQ Sliding Window Protocol",
    "channel": "KnowledgeGATE by Sanchit Sir",
    "length": "12:18"
   },
   "en": {
    "id": "WfIhQ3o2xow",
    "title": "Selective Repeat ARQ",
    "channel": "Neso Academy",
    "length": "5:07"
   }
  },
  {
   "q": "tcp congestion control slow start",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/tcp-congestion-control/",
    "title": "TCP Congestion Control",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "0bc_T_pEZmo",
    "title": "Lec-74: TCP Congestion Control in Computer Networks in Hindi",
    "channel": "Gate Smashers",
    "length": "12:39"
   },
   "en": {
    "id": "wiMZsWUxopg",
    "title": "TCP Congestion control | Slow start | MC | Mobile Computing | Lec-45 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "13:56"
   }
  },
  {
   "q": "stop and wait protocol efficiency numerical",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/stop-and-wait-arq/",
    "title": "Stop and Wait ARQ",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "YIX1NfaUpsU",
    "title": "Lec-23: Stop and Wait ARQ protocol | Data link layer",
    "channel": "Gate Smashers",
    "length": "5:56"
   },
   "en": {
    "id": "mINSvAyxr4M",
    "title": "Part-2 Numericals | Computer Network Numericals | Stop and Wait Protocol | Aktu Exams | CN Aktu",
    "channel": "Multi Atoms",
    "length": "10:54"
   }
  }
 ],
 "cn-datalink": [
  {
   "q": "data link layer framing functions",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/data-link-layer/",
    "title": "Data Link Layer in OSI Model",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "2U6kPu0dfqI",
    "title": "Lec-27: Framing in Data Link Layer | Bit Stuffing vs Byte(Character) Stuffing",
    "channel": "Gate Smashers",
    "length": "7:25"
   },
   "en": {
    "id": "VzydkaO27V0",
    "title": "Framing in Data Link Layer || Design Issues || Byte Stuffing| Bit Stuffing || Character Count || CN",
    "channel": "Sudhakar Atchala",
    "length": "11:09"
   }
  },
  {
   "q": "crc error detection hamming code",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/error-detection-in-computer-networks/",
    "title": "Error Detection in Computer Networks",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "V5Iu52tbZEQ",
    "title": "Lec-31: Hamming Code for Error Detection & Correction both with easiest examples",
    "channel": "Gate Smashers",
    "length": "10:59"
   },
   "en": {
    "id": "X8jsijhllIA",
    "title": "But what are Hamming codes? The origin of error correction",
    "channel": "3Blue1Brown",
    "length": "20:05"
   }
  },
  {
   "q": "pure aloha slotted aloha csma cd",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/carrier-sense-multiple-access-csma/",
    "title": "Carrier Sense Multiple Access (CSMA)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "ggdeb2_z240",
    "title": "Lec-34: Pure Aloha Vs Slotted Aloha with all imp points in Hindi | Computer Networks",
    "channel": "Gate Smashers",
    "length": "8:17"
   },
   "en": {
    "id": "j4-r0e7DjqY",
    "title": "Pure Aloha",
    "channel": "Neso Academy",
    "length": "12:10"
   }
  },
  {
   "q": "ethernet frame format mac address vlan",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/ethernet-frame-format/",
    "title": "Ethernet Frame Format",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "GK_uF6cvrOY",
    "title": "Ethernet Frame Format Explained in Hindi l Computer Network",
    "channel": "5 Minutes Engineering",
    "length": "10:19"
   },
   "en": {
    "id": "_b4dXKB8Pt8",
    "title": "The Data Link Layer, MAC Addressing, and the Ethernet Frame",
    "channel": "danscourses",
    "length": "15:25"
   }
  },
  {
   "q": "ieee 802 standards 802.3 802.11",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-organization-architecture/ieee-802-11-architecture/",
    "title": "IEEE 802.11 Architecture",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "ewpq3qxx5Ls",
    "title": "Lec-39: Ethernet Frame Format (IEEE-802.3) in Data Link Layer",
    "channel": "Gate Smashers",
    "length": "10:37"
   },
   "en": {
    "id": "t3FVP5wuG4g",
    "title": "IEEE 802.11 Wireless Fidelity (Wi-Fi)",
    "channel": "Neso Academy",
    "length": "11:14"
   }
  }
 ],
 "cn-app": [
  {
   "q": "dns domain name system working",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/domain-name-system-dns-in-application-layer/",
    "title": "Domain Name System (DNS)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "UCuXtlVcIJM",
    "title": "Domain Name Server (DNS) Part-1 Explained in Hindi l Computer Network Course",
    "channel": "5 Minutes Engineering",
    "length": "8:10"
   },
   "en": {
    "id": "mpQZVYPuDGU",
    "title": "How a DNS Server (Domain Name System) works.",
    "channel": "PowerCert Animated Videos",
    "length": "6:05"
   }
  },
  {
   "q": "http methods status codes",
   "article": {
    "url": "https://www.geeksforgeeks.org/blogs/http-full-form/",
    "title": "Understanding HTTP and Web Communication",
    "site": "GeeksforGeeks"
   },
   "en": {
    "id": "qmpUfWN7hh4",
    "title": "HTTP Status Codes Explained In 5 Minutes",
    "channel": "ByteByteGo",
    "length": "5:07"
   }
  },
  {
   "q": "smtp pop3 imap email protocols",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/simple-mail-transfer-protocol-smtp/",
    "title": "Simple Mail Transfer Protocol (SMTP)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "cjPVlxmf_Vk",
    "title": "Lec-85 : SMTP vs POP3 vs IMAP with real life example | All in 1 | Application layer Protocols",
    "channel": "Gate Smashers",
    "length": "10:03"
   },
   "en": {
    "id": "PJo5yOtu7o8",
    "title": "What is SMTP - Simple Mail Transfer Protocol",
    "channel": "PowerCert Animated Videos",
    "length": "3:25"
   }
  },
  {
   "q": "ftp telnet ssh snmp protocols",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/file-transfer-protocol-ftp-in-application-layer/",
    "title": "File Transfer Protocol (FTP) in Application Layer",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "pnoWCK82apU",
    "title": "Lec-83: HTTP, FTP, SMTP, POP | All Application Layer Protocols | Computer Networks",
    "channel": "Gate Smashers",
    "length": "17:45"
   },
   "en": {
    "id": "tOj8MSEIbfA",
    "title": "FTP (File Transfer Protocol), SFTP, TFTP Explained.",
    "channel": "PowerCert Animated Videos",
    "length": "7:54"
   }
  },
  {
   "q": "port numbers well known ports",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/50-common-ports-you-should-know/",
    "title": "50 Common Ports You Should Know",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "cPWn6Sse4Ss",
    "title": "Lec-22 : What are Ports in Networking 🛜 Why Ports are Used?",
    "channel": "Gate Smashers",
    "length": "9:34"
   },
   "en": {
    "id": "jX1pobYmZdE",
    "title": "Common Ports - CompTIA Network+ N10-009 - 1.4",
    "channel": "Professor Messer",
    "length": "20:22"
   }
  }
 ],
 "os-process": [
  {
   "q": "process states pcb operating system",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/states-of-a-process-in-operating-systems/",
    "title": "States of a Process in Operating Systems",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "2dJdHMpCLIg",
    "title": "L-1.5: Process States in Operating System| Schedulers(Long term,Short term,Medium term)",
    "channel": "Gate Smashers",
    "length": "20:54"
   },
   "en": {
    "id": "4s2MKuVYKV8",
    "title": "Process Control Block",
    "channel": "Neso Academy",
    "length": "7:02"
   }
  },
  {
   "q": "user level kernel level threads multithreading models",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/thread-in-operating-system/",
    "title": "Thread in Operating System",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "-NONm-Jq34Y",
    "title": "L-1.12: User Level Vs Kernel Level Thread in Operating System | All Imp Points",
    "channel": "Gate Smashers",
    "length": "8:29"
   },
   "en": {
    "id": "HW2Wcx-ktsc",
    "title": "Multithreading Models & Hyperthreading",
    "channel": "Neso Academy",
    "length": "17:57"
   }
  },
  {
   "q": "long term short term medium term scheduler context switch",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/process-schedulers-in-operating-system/",
    "title": "Process Scheduling in Operating System",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "2dJdHMpCLIg",
    "title": "L-1.5: Process States in Operating System| Schedulers(Long term,Short term,Medium term)",
    "channel": "Gate Smashers",
    "length": "20:54"
   },
   "en": {
    "id": "K-Q85-gRmaA",
    "title": "Types of Schedulers In Operating Sysyem || Long Term Scheduler || Short Term || Medium Term || OS",
    "channel": "Sudhakar Atchala",
    "length": "13:41"
   }
  },
  {
   "q": "cpu scheduling algorithms fcfs sjf round robin",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/cpu-scheduling-in-operating-systems/",
    "title": "CPU Scheduling in Operating Systems",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "MZdVAVMgNpA",
    "title": "L-2.3: First Come First Serve(FCFS) CPU Scheduling Algorithm with Example",
    "channel": "Gate Smashers",
    "length": "10:34"
   },
   "en": {
    "id": "PcOJ4tPpDiE",
    "title": "CPU Scheduling Algorithms One-Shot | FCFS, SJF, SRTF, Round Robin & Priority | OS | Operating System",
    "channel": "Sudhakar Atchala",
    "length": "34:13"
   }
  },
  {
   "q": "round robin scheduling gantt chart numerical",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/program-for-round-robin-scheduling-for-the-same-arrival-time/",
    "title": "Program for Round Robin Scheduling for the Same Arrival Time",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "TxjIlNYRZ5M",
    "title": "L-2.7: Round Robin(RR) CPU Scheduling Algorithm with Example",
    "channel": "Gate Smashers",
    "length": "16:23"
   },
   "en": {
    "id": "QlCmgBOMjlI",
    "title": "Round Robin Scheduling - Solved Problem (Part 1)",
    "channel": "Neso Academy",
    "length": "19:54"
   }
  },
  {
   "q": "fork system call zombie orphan process",
   "article": {
    "url": "https://www.geeksforgeeks.org/c/fork-system-call/",
    "title": "fork() in C",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "ixq5cpdEO2Q",
    "title": "L-1.8: Fork System call with Example | Fork() system call questions",
    "channel": "Gate Smashers",
    "length": "10:02"
   },
   "en": {
    "id": "IFEFVXvjiHY",
    "title": "fork() and exec() System Calls",
    "channel": "Neso Academy",
    "length": "20:34"
   }
  }
 ],
 "os-sync": [
  {
   "q": "critical section problem race condition",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/critical-section-in-synchronization/",
    "title": "Critical Section in Synchronization",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "qMQsd7Iy5jo",
    "title": "L-3.4: Critical Section Problem | Mutual Exclusion, Progress and Bounded Waiting | Operating System",
    "channel": "Gate Smashers",
    "length": "25:36"
   },
   "en": {
    "id": "UtEORPakw5Y",
    "title": "The Critical-Section Problem",
    "channel": "Neso Academy",
    "length": "13:50"
   }
  },
  {
   "q": "peterson solution test and set",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/petersons-algorithm-in-process-synchronization/",
    "title": "Peterson's Algorithm in Process Synchronization",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "9hzoO4hBXFw",
    "title": "L-3.6: Test and Set Instruction in OS | Process Synchronization",
    "channel": "Gate Smashers",
    "length": "9:09"
   },
   "en": {
    "id": "gYCiTtgGR5Q",
    "title": "Peterson’s Solution",
    "channel": "Neso Academy",
    "length": "21:31"
   }
  },
  {
   "q": "semaphore producer consumer problem",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/semaphores-in-process-synchronization/",
    "title": "Semaphores in Process Synchronization",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "hh9g5kKl_aE",
    "title": "L-3.11: Solution of Producer Consumer Problem using Semaphore | Operating System",
    "channel": "Gate Smashers",
    "length": "17:30"
   },
   "en": {
    "id": "yw__NPExEH4",
    "title": "Bounded Buffer Problem|Problems Of Synchronization part1| producer consumer problem using semaphore",
    "channel": "Sudhakar Atchala",
    "length": "10:30"
   }
  },
  {
   "q": "monitors operating system",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/monitors-in-process-synchronization/",
    "title": "Monitors in Process Synchronization",
    "site": "GeeksforGeeks"
   },
   "en": {
    "id": "ufdQ0GR855M",
    "title": "Monitors",
    "channel": "Neso Academy",
    "length": "13:46"
   }
  },
  {
   "q": "deadlock necessary conditions resource allocation graph",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/introduction-of-deadlock-in-operating-system/",
    "title": "Deadlock in Operating System",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "BW74JYB3QOM",
    "title": "L-4.2: Resource Allocation Graph in Deadlock | Single Instance with example | Operating System",
    "channel": "Gate Smashers",
    "length": "26:18"
   },
   "en": {
    "id": "qPuf5B5xPCs",
    "title": "Lec20 Resource Allocation Graph in Deadlock | with example | Operating System",
    "channel": "Jenny's Lectures CS IT",
    "length": "25:09"
   }
  },
  {
   "q": "bankers algorithm example",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/bankers-algorithm-in-operating-system-2/",
    "title": "Banker's Algorithm",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "0iSh3Dwn4fo",
    "title": "5.9- Banker's Algorithm For Deadlock Avoidance In Operating System In Hindi | OS Lectures By Deepak",
    "channel": "TutorialsSpace- Er. Deepak Garg",
    "length": "10:16"
   },
   "en": {
    "id": "bYFVbzLLxfY",
    "title": "Lec23 Deadlock Avoidance: Banker's Algorithm with example | Operating System",
    "channel": "Jenny's Lectures CS IT",
    "length": "21:12"
   }
  }
 ],
 "os-memory": [
  {
   "q": "logical vs physical address mmu",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/logical-and-physical-address-in-operating-system/",
    "title": "Logical and Physical Address in Operating System",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "6C-zFWNjzIA",
    "title": "Operating System Important Topics | Logical Vs. Physical Address Comparison Explanation in Hindi",
    "channel": "Easy Engineering Classes",
    "length": "3:34"
   },
   "en": {
    "id": "dDs53dBjErA",
    "title": "Logical vs Physical address space | OS | Lec-32 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "7:30"
   }
  },
  {
   "q": "first fit best fit worst fit fragmentation",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/partition-allocation-methods-in-memory-management/",
    "title": "Partition Allocation Methods in Memory Management",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "wQ8yfmnHFB4",
    "title": "First Fit , Next Fit , Best Fit , Worst Fit ll Operating System ll Explained with Example in Hindi",
    "channel": "5 Minutes Engineering",
    "length": "10:51"
   },
   "en": {
    "id": "0XzNPY2i4JY",
    "title": "Memory Allocation Methods || First Fit || Best Fit || Worst Fit || Contiguous || Operating Systems",
    "channel": "Sudhakar Atchala",
    "length": "10:32"
   }
  },
  {
   "q": "paging tlb effective access time",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/paging-in-operating-system/",
    "title": "Paging",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "Z2T2vnyZl0o",
    "title": "L-5.20: Translation Lookaside Buffer(TLB) in Operating System in Hindi",
    "channel": "Gate Smashers",
    "length": "12:23"
   },
   "en": {
    "id": "Prp9Ji8QJnM",
    "title": "translation lookaside buffer in operating system | TLB in operating systems | Paging with TLB",
    "channel": "Sudhakar Atchala",
    "length": "6:50"
   }
  },
  {
   "q": "multilevel paging page table size",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/multilevel-paging-in-operating-system/",
    "title": "Multilevel Paging in Operating System",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "PiEq1CoP0ds",
    "title": "L-5.13: 2-Level Paging in Operating System | Multilevel Paging",
    "channel": "Gate Smashers",
    "length": "15:45"
   },
   "en": {
    "id": "R-WgaQQHSPw",
    "title": "Multilevel Paging and Inverted Page Table",
    "channel": "TutorialsPoint",
    "length": "6:23"
   }
  },
  {
   "q": "segmentation operating system",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/segmentation-in-operating-system/",
    "title": "Segmentation in Operating System",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "dz9Tk6KCMlQ",
    "title": "L-5.17: Segmentation Vs Paging | Segmentation Working | Operating system",
    "channel": "Gate Smashers",
    "length": "16:30"
   },
   "en": {
    "id": "H7cJsF79iew",
    "title": "segmentation in operating system | segmentation in memory management | non contiguous allocation",
    "channel": "Sudhakar Atchala",
    "length": "8:50"
   }
  },
  {
   "q": "page replacement fifo optimal lru",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/page-replacement-algorithms-in-operating-systems/",
    "title": "Page Replacement Algorithms in Operating Systems",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "8rcUs5RutX0",
    "title": "L-5.22: Page Replacement Introduction | FIFO Page Replacement algorithm | Operating System",
    "channel": "Gate Smashers",
    "length": "16:07"
   },
   "en": {
    "id": "FWoMSiMep80",
    "title": "Lec28 Page replacement Introduction| FIFO page replacement algorithm with example| Operating System",
    "channel": "Jenny's Lectures CS IT",
    "length": "20:09"
   }
  },
  {
   "q": "belady anomaly thrashing",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/beladys-anomaly-in-page-replacement-algorithms/",
    "title": "Belady's Anomaly in Page Replacement Algorithms",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "IyWaK8pbN6A",
    "title": "L-5.16: What is Thrashing | Operating System",
    "channel": "Gate Smashers",
    "length": "8:34"
   }
  }
 ],
 "os-storage": [
  {
   "q": "file access methods directory structure",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/file-access-methods-in-operating-system/",
    "title": "File Access Methods in Operating System",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "0LtuQhNFFe0",
    "title": "L-7.1: File System in Operating System | Windows, Linux, Unix, Android etc.",
    "channel": "Gate Smashers",
    "length": "9:55"
   },
   "en": {
    "id": "0vno0Ra0wEg",
    "title": "Access Methods | File Access Methods | operating systems | Sequential | Direct | Indexed | File Syst",
    "channel": "Sudhakar Atchala",
    "length": "11:22"
   }
  },
  {
   "q": "file allocation methods contiguous linked indexed inode",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/file-allocation-methods/",
    "title": "File Allocation Methods",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "J6wVO4pvUCw",
    "title": "L-7.3: Allocation Methods in operating system in hindi | Contiguous vs NonContiguous",
    "channel": "Gate Smashers",
    "length": "5:59"
   },
   "en": {
    "id": "gK6L3v1b8AM",
    "title": "Allocation Methods | File Allocation Methods | Contiguous | linked | indexed | chain | os | files",
    "channel": "Sudhakar Atchala",
    "length": "11:01"
   }
  },
  {
   "q": "disk access time seek time rotational latency",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-organization-architecture/hard-disk-drive-hdd-secondary-memory/",
    "title": "Hard Disk Drive (HDD) Secondary Memory",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "udZi6uiR8bM",
    "title": "L-6.2: Disk Access Time with Example | Seek Time, Rotational Time and Transfer Time",
    "channel": "Gate Smashers",
    "length": "15:13"
   },
   "en": {
    "id": "YGOlvcTlrYc",
    "title": "Hard Disk Drives (Solved Problems) - Set 3",
    "channel": "Neso Academy",
    "length": "9:36"
   }
  },
  {
   "q": "disk scheduling scan c scan look",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/disk-scheduling-algorithms/",
    "title": "Disk Scheduling Algorithms",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "xouo556RGiE",
    "title": "L-6.6: SCAN Algorithm in Disk scheduling with Example | Operating System",
    "channel": "Gate Smashers",
    "length": "7:54"
   },
   "en": {
    "id": "xnDXeSEeac4",
    "title": "Disk Scheduling Algorithms One-Shot | FCFS, SSTF, SCAN, C-SCAN, LOOK & C-LOOK with Examples | OS",
    "channel": "Sudhakar Atchala",
    "length": "24:16"
   }
  },
  {
   "q": "raid levels 0 1 5 6",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/raid-redundant-arrays-of-independent-disks/",
    "title": "RAID (Redundant Arrays of Independent Disks)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "-6sA9nHlZDc",
    "title": "Lec-126: What is RAID? RAID 0, RAID 1, RAID 4, RAID 5, RAID 6, Nested RAID 10 Explained",
    "channel": "Gate Smashers",
    "length": "14:35"
   },
   "en": {
    "id": "U-OCdTeZLac",
    "title": "What is RAID 0, 1, 5, & 10?",
    "channel": "PowerCert Animated Videos",
    "length": "5:04"
   }
  }
 ],
 "ds-linear": [
  {
   "q": "row major column major address calculation",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/calculation-of-address-of-element-of-1-d-2-d-and-3-d-using-row-major-and-column-major-order/",
    "title": "Address Calculation in 1-D, 2-D, and 3-D Arrays",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "BNA6Sb1wM8E",
    "title": "Lec-6: 2D Arrays | Addressing in 2D Arrays | Row Major Order",
    "channel": "Gate Smashers",
    "length": "8:21"
   },
   "en": {
    "id": "GJ6w1EP-jgI",
    "title": "2D Arrays | Addressing in 2D (Two Dimensional) Array | C++ Course #lec48",
    "channel": "Jenny's Lectures CS IT",
    "length": "21:37"
   }
  },
  {
   "q": "infix to postfix conversion stack",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/convert-infix-expression-to-postfix-expression/",
    "title": "Infix to Postfix Expression",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "N1Sr-j-cf4c",
    "title": "Lec-40: Infix to postfix Conversion using Stack | Infix➡️Postfix Conversion with examples",
    "channel": "Gate Smashers",
    "length": "15:15"
   },
   "en": {
    "id": "PAceaOSnxQs",
    "title": "3.6 Infix to Postfix using Stack | Data Structure and Algorithm",
    "channel": "Jenny's Lectures CS IT",
    "length": "20:10"
   }
  },
  {
   "q": "circular queue deque priority queue",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/introduction-to-circular-queue/",
    "title": "Implementation of Circular Queue Using Array",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "m9SVfOYTaBQ",
    "title": "Priority Queue Explained in Hindi l Data Structure",
    "channel": "5 Minutes Engineering",
    "length": "4:37"
   },
   "en": {
    "id": "pqg0SOPRlJ4",
    "title": "4.7 DEQUE in Data Structure | Introduction to DEQue - Double Ended Queue",
    "channel": "Jenny's Lectures CS IT",
    "length": "12:45"
   }
  },
  {
   "q": "linked list insertion deletion reverse",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/reverse-a-linked-list/",
    "title": "Reverse a Linked List",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "0XKlbNJLvjs",
    "title": "Lec-19: The Basic Operations of Linked List | Data Structure",
    "channel": "Gate Smashers",
    "length": "8:28"
   },
   "en": {
    "id": "4zpqOXD_DgM",
    "title": "Linked List Operations | Traversal & Insertion in LinkedList",
    "channel": "Jenny's Lectures CS IT",
    "length": "1:36:38"
   }
  },
  {
   "q": "time complexity of data structure operations",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/time-complexities-of-different-data-structures/",
    "title": "Time complexities of different data structures",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "1lqoJ-NSmDE",
    "title": "Time complexity and Comparison of All Data Structures",
    "channel": "Gate Smashers",
    "length": "8:13"
   },
   "en": {
    "id": "jOMxKsUd6e0",
    "title": "Time and Space Complexity explained in literally 5 minutes | Big O | Concepts made simple ep -1",
    "channel": "GeeksforGeeks",
    "length": "5:43"
   }
  }
 ],
 "ds-trees": [
  {
   "q": "binary tree properties",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/properties-of-binary-tree/",
    "title": "Properties of Binary Tree",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "z0Vnno96_MA",
    "title": "Lec-52: Introduction to Trees | Binary Tree, Almost Complete Binary Tree, Full BT, Complete",
    "channel": "Gate Smashers",
    "length": "10:46"
   },
   "en": {
    "id": "vvey2QCs98o",
    "title": "5.2 Binary Tree in Data Structure| Types of Binary Tree| Data Structures Tutorials",
    "channel": "Jenny's Lectures CS IT",
    "length": "24:11"
   }
  },
  {
   "q": "tree traversal inorder preorder postorder construct tree",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/construct-tree-from-given-inorder-and-preorder-traversal/",
    "title": "Binary Tree from Inorder and Preorder traversals",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "XRcC7bAtL3c",
    "title": "Lec-56: Preorder, Inorder and Postorder in 5 minute | Tree Traversal | Easiest and Shortest Trick",
    "channel": "Gate Smashers",
    "length": "6:47"
   },
   "en": {
    "id": "PoBGyrIWisE",
    "title": "5.7 Construct Binary Tree from Preorder and Inorder Traversal | Example | Data Structures Tutorials",
    "channel": "Jenny's Lectures CS IT",
    "length": "9:45"
   }
  },
  {
   "q": "binary search tree insertion deletion",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/deletion-in-binary-search-tree/",
    "title": "Deletion in Binary Search Tree (BST)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "hL9RUD33nYs",
    "title": "Lec-54: Deletion from Binary Search Tree(BST) with Example | Data Structure",
    "channel": "Gate Smashers",
    "length": "8:36"
   },
   "en": {
    "id": "cySVml6e_Fc",
    "title": "5.10 Binary Search Trees (BST) - Insertion and Deletion | DSA Full Course",
    "channel": "Jenny's Lectures CS IT",
    "length": "16:41"
   }
  },
  {
   "q": "avl tree rotations",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/insertion-in-an-avl-tree/",
    "title": "Insertion in an AVL Tree",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "vEZ3-bdPdUQ",
    "title": "Lec-59: How to Create AVL tree | LL, RR, LR, RL Rotation in AVL | Data Structure",
    "channel": "Gate Smashers",
    "length": "10:46"
   },
   "en": {
    "id": "jDM6_TnYIqE",
    "title": "10.1 AVL Tree - Insertion and Rotations",
    "channel": "Abdul Bari",
    "length": "43:08"
   }
  },
  {
   "q": "heap sort max heap",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/heap-sort/",
    "title": "Heap Sort",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "nJ6FdAIr_6g",
    "title": "L-3.18: Heap sort with Example | Heapify Method",
    "channel": "Gate Smashers",
    "length": "13:38"
   },
   "en": {
    "id": "Q_eia3jC9Ts",
    "title": "7.9 Heap Sort | Heapify Method | Build Max Heap Algorithm | Sorting Algorithms",
    "channel": "Jenny's Lectures CS IT",
    "length": "46:03"
   }
  },
  {
   "q": "hashing collision resolution techniques",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/collision-resolution-techniques/",
    "title": "Collision Resolution Techniques",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "j612Fj-mgCY",
    "title": "L-6.2: Collision Resolution Techniques in Hashing | What are the collision resolution techniques?",
    "channel": "Gate Smashers",
    "length": "5:33"
   },
   "en": {
    "id": "zeMa9sg-VJM",
    "title": "8.1 Hashing Techniques to Resolve Collision| Separate Chaining and Linear Probing | Data structure",
    "channel": "Jenny's Lectures CS IT",
    "length": "25:51"
   }
  }
 ],
 "ds-graphs": [
  {
   "q": "graph representation adjacency matrix list",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/graph-and-its-representations/",
    "title": "Representation of Graph",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "uFqyWId7sYs",
    "title": "Graph representation in Data structure with example in Hindi | Matrix & List Representation",
    "channel": "CS Engineering Gyan",
    "length": "10:42"
   },
   "en": {
    "id": "5hPfm_uqXmw",
    "title": "6.1 Graph Representation in Data Structure(Graph Theory)|Adjacency Matrix and Adjacency List",
    "channel": "Jenny's Lectures CS IT",
    "length": "12:12"
   }
  },
  {
   "q": "bfs dfs graph traversal",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/difference-between-bfs-and-dfs/",
    "title": "Difference between BFS and DFS",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "N2P7w22tN9c",
    "title": "L-4.15: BFS & DFS | Breadth First Search | Depth First Search | Graph Traversing | DAA",
    "channel": "Gate Smashers",
    "length": "11:16"
   },
   "en": {
    "id": "vf-cxgUXcMk",
    "title": "6.2 BFS and DFS Graph Traversals| Breadth First Search and Depth First Search | Data structures",
    "channel": "Jenny's Lectures CS IT",
    "length": "20:27"
   }
  },
  {
   "q": "dijkstra algorithm",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/dijkstras-shortest-path-algorithm-greedy-algo-7/",
    "title": "Dijkstra's Algorithm",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "Gd92jSu_cZk",
    "title": "L-4.10: Dijkstra's Algorithm - Single Source Shortest Path - Greedy Method",
    "channel": "Gate Smashers",
    "length": "15:49"
   },
   "en": {
    "id": "smHnz2RHJBY",
    "title": "6.13 Dijkstra Algorithm | Single Source Shortest Path| Greedy Method",
    "channel": "Jenny's Lectures CS IT",
    "length": "34:36"
   }
  },
  {
   "q": "prim kruskal minimum spanning tree",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/difference-between-prims-and-kruskals-algorithm-for-mst/",
    "title": "Difference between Prim's and Kruskal's algorithm for MST",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "_KX8GDvRzBc",
    "title": "L-4.9: Prim's Algorithm for Minimum Cost Spanning Tree | Prims vs Kruskal",
    "channel": "Gate Smashers",
    "length": "9:55"
   },
   "en": {
    "id": "4ZlRH0eK-qQ",
    "title": "3.5 Prims and Kruskals Algorithms - Greedy Method",
    "channel": "Abdul Bari",
    "length": "20:12"
   }
  },
  {
   "q": "topological sort",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/topological-sorting/",
    "title": "Topological Sorting",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "ChxA6H2253I",
    "title": "Lec-64: Topological Order/ Sort in DAG(Direct Acyclic Graph)",
    "channel": "Gate Smashers",
    "length": "6:44"
   },
   "en": {
    "id": "dis_c84ejhQ",
    "title": "6.10 Topological Sorting (with Examples) | How to find all Topological Orderings of a Graph",
    "channel": "Jenny's Lectures CS IT",
    "length": "14:18"
   }
  }
 ],
 "algo-sort": [
  {
   "q": "asymptotic notation big o omega theta",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/types-of-asymptotic-notations-in-complexity-analysis-of-algorithms/",
    "title": "Asymptotic Notations for Analysis of Algorithms",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "7dz8Iaf_weM",
    "title": "L-1.3: Asymptotic Notations | Big O | Big Omega | Theta Notations | Most Imp Topic Of Algorithm",
    "channel": "Gate Smashers",
    "length": "14:25"
   },
   "en": {
    "id": "A03oI0znAoc",
    "title": "1.8.1 Asymptotic Notations Big Oh - Omega - Theta #1",
    "channel": "Abdul Bari",
    "length": "15:46"
   }
  },
  {
   "q": "master theorem",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/advanced-master-theorem-for-divide-and-conquer-recurrences/",
    "title": "Master Theorem for Divide and Conquer Recurrences",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "4aePc0qOL70",
    "title": "Master Theorem Part-1 Explained With Examples in Hindi l Design And Analysis Of Algorithm Course",
    "channel": "5 Minutes Engineering",
    "length": "11:57"
   },
   "en": {
    "id": "OynWkEj0S-s",
    "title": "2.4.1 Masters Theorem in Algorithms for Dividing Function #1",
    "channel": "Abdul Bari",
    "length": "16:50"
   }
  },
  {
   "q": "bubble selection insertion sort",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/insertion-sort-algorithm/",
    "title": "Insertion Sort Algorithm",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "re9ytVtt5zg",
    "title": "L-3.6: How Bubble Sort Works | Performance of Bubble Sort | All Imp Points with Example | Algorithm",
    "channel": "Gate Smashers",
    "length": "8:34"
   },
   "en": {
    "id": "o4bAoo_gFBU",
    "title": "7.3 Bubble Sort Algorithm| Data Structures Tutorials",
    "channel": "Jenny's Lectures CS IT",
    "length": "35:36"
   }
  },
  {
   "q": "quick sort merge sort analysis",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/quick-sort-vs-merge-sort/",
    "title": "Quick Sort vs Merge Sort",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "SN4x87ZdhGg",
    "title": "QuickSort Algorithm in Hindi (With Code in C)",
    "channel": "CodeWithHarry",
    "length": "52:29"
   },
   "en": {
    "id": "QN9hnmAgmOc",
    "title": "7.6 Quick Sort in Data Structure | Sorting Algorithm | DSA Full Course",
    "channel": "Jenny's Lectures CS IT",
    "length": "24:43"
   }
  },
  {
   "q": "counting sort radix sort",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/radix-sort/",
    "title": "Radix Sort",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "mowMVn9wTnE",
    "title": "L-3.10: Counting Sort | Easiest explanation with example",
    "channel": "Gate Smashers",
    "length": "7:37"
   },
   "en": {
    "id": "pEJiGC-ObQE",
    "title": "7.12 Counting Sort (Analysis and Code) | Easiest Explanation | Data Structure Tutorials",
    "channel": "Jenny's Lectures CS IT",
    "length": "31:40"
   }
  },
  {
   "q": "binary search algorithm",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/binary-search/",
    "title": "Binary Search",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "9HlbVEVt_Y0",
    "title": "Lec-15: Binary Search in Data Structure by #Naina Mam",
    "channel": "Gate Smashers",
    "length": "10:33"
   },
   "en": {
    "id": "V_T5NuccwRA",
    "title": "7.2 What is Binary Search | Binary Search Algorithm with example | Data Structures Tutorials",
    "channel": "Jenny's Lectures CS IT",
    "length": "23:30"
   }
  }
 ],
 "algo-design": [
  {
   "q": "divide and conquer algorithm",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/introduction-to-divide-and-conquer-algorithm/",
    "title": "Introduction to Divide and Conquer Algorithm",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "I8w2XN0w-fQ",
    "title": "L-3.0: Divide and Conquer | Algorithm",
    "channel": "Gate Smashers",
    "length": "4:03"
   },
   "en": {
    "id": "2Rr2tW9zvRg",
    "title": "2 Divide And Conquer",
    "channel": "Abdul Bari",
    "length": "7:04"
   }
  },
  {
   "q": "fractional knapsack greedy huffman coding",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/fractional-knapsack-problem/",
    "title": "Fractional Knapsack",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "M79iHjAG1tg",
    "title": "L-4.2: Knapsack Problem With Example| Greedy Techniques| Algorithm",
    "channel": "Gate Smashers",
    "length": "11:41"
   },
   "en": {
    "id": "oTTzNMHM05I",
    "title": "3.1 Knapsack Problem - Greedy Method",
    "channel": "Abdul Bari",
    "length": "15:30"
   }
  },
  {
   "q": "0 1 knapsack dynamic programming lcs",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/0-1-knapsack-problem-dp-10/",
    "title": "0/1 Knapsack Problem",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "i8NqAEsZn54",
    "title": "L-5.3: 0/1 Knapsack Problem |Dynamic Programming |Recursive Equation |Recursion Tree Time Complexity",
    "channel": "Gate Smashers",
    "length": "17:04"
   },
   "en": {
    "id": "PfkBS9qIMRE",
    "title": "0/1 knapsack problem-Dynamic Programming | Data structures and algorithms",
    "channel": "Jenny's Lectures CS IT",
    "length": "27:31"
   }
  },
  {
   "q": "backtracking n queens branch and bound",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/n-queen-problem-backtracking-3/",
    "title": "N Queen Problem",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "XZbrmetb9VE",
    "title": "Lec-41: Branch & Bound Algorithm with Example | Easiest Explanation of B&B with example",
    "channel": "Gate Smashers",
    "length": "13:13"
   },
   "en": {
    "id": "xFv_Hl4B83A",
    "title": "6.1 N Queens Problem using Backtracking",
    "channel": "Abdul Bari",
    "length": "13:41"
   }
  },
  {
   "q": "p np np complete np hard",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/introduction-to-np-completeness/",
    "title": "Introduction to NP-Complete Complexity Classes",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "7GiM_LlzYx0",
    "title": "P NP NP-Hard NP-Complete problems in Urdu/Hindi",
    "channel": "A Z Computing",
    "length": "13:24"
   },
   "en": {
    "id": "e2cF8a5aAhE",
    "title": "8. NP-Hard and NP-Complete Problems",
    "channel": "Abdul Bari",
    "length": "31:53"
   }
  }
 ],
 "se-sdlc": [
  {
   "q": "sdlc phases srs",
   "article": {
    "url": "https://www.geeksforgeeks.org/software-engineering/software-development-life-cycle-sdlc/",
    "title": "Software Development Life Cycle (SDLC)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "ROKwXlRsjxw",
    "title": "Software Development Life Cycle ll SDLC All Phases Explained in Hindi (SEPM)",
    "channel": "5 Minutes Engineering",
    "length": "8:13"
   }
  },
  {
   "q": "waterfall spiral model software engineering",
   "article": {
    "url": "https://www.geeksforgeeks.org/software-engineering/software-engineering-spiral-model/",
    "title": "Spiral Model in Software Engineering",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "y2CnstDLhXM",
    "title": "Spiral Model in Software Engineering | SDLC",
    "channel": "Gate Smashers",
    "length": "6:49"
   },
   "en": {
    "id": "YfGvIhPXz1A",
    "title": "Spiral model | Software Engineering | SE | Lec-06 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "10:26"
   }
  },
  {
   "q": "agile scrum methodology",
   "article": {
    "url": "https://www.geeksforgeeks.org/software-engineering/scrum-software-development/",
    "title": "Scrum in Software Development",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "xef_bCjoRCk",
    "title": "SCRUM Model in Software Engineering | Agile Technology",
    "channel": "Gate Smashers",
    "length": "7:58"
   },
   "en": {
    "id": "B7VucspZA68",
    "title": "What Is Agile Scrum Framework? | Scrum Framework Explained | Agile Methodology | Simplilearn",
    "channel": "Simplilearn",
    "length": "11:25"
   }
  },
  {
   "q": "cocomo model function point",
   "article": {
    "url": "https://www.geeksforgeeks.org/software-engineering/software-engineering-cocomo-model/",
    "title": "COCOMO Model",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "lr0vA_p6T7Q",
    "title": "Basic COCOMO & Intermediate COCOMO with Numerical",
    "channel": "Gate Smashers",
    "length": "20:25"
   },
   "en": {
    "id": "9pfInykZdwE",
    "title": "COCOMO model | Part - 2/3 | Software Engineering | SE | Lec-32 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "8:56"
   }
  },
  {
   "q": "cohesion and coupling types",
   "article": {
    "url": "https://www.geeksforgeeks.org/software-engineering/software-engineering-coupling-and-cohesion/",
    "title": "Coupling and Cohesion - Software Engineering",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "NweTzHYBgYU",
    "title": "Cohesion and Coupling in Software Engineering",
    "channel": "Gate Smashers",
    "length": "12:47"
   },
   "en": {
    "id": "sxcwADhzi78",
    "title": "Cohesion | Software Engineering | SE | Lec-50 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "8:36"
   }
  },
  {
   "q": "software maintenance types configuration management",
   "article": {
    "url": "https://www.geeksforgeeks.org/software-engineering/software-engineering-software-maintenance/",
    "title": "Software Maintenance",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "nulFv99VBGs",
    "title": "Perfective, Preventive, Adaptive, Corrective Maintenance in Software Engineering",
    "channel": "Gate Smashers",
    "length": "9:11"
   },
   "en": {
    "id": "8swQr0kckZI",
    "title": "Software Maintenance | Software Engineering | SE | Lec-84 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "7:40"
   }
  }
 ],
 "se-testing": [
  {
   "q": "verification vs validation software testing",
   "article": {
    "url": "https://www.geeksforgeeks.org/software-engineering/differences-between-verification-and-validation/",
    "title": "Verification Vs Validation",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "fxXZf4zDjGQ",
    "title": "Verification vs Validation in Software Engineering",
    "channel": "Gate Smashers",
    "length": "6:34"
   },
   "en": {
    "id": "l-qrwygL7Nc",
    "title": "Software Testing - Verification VS Validation",
    "channel": "TechVedas .learn",
    "length": "4:16"
   }
  },
  {
   "q": "boundary value analysis equivalence partitioning",
   "article": {
    "url": "https://www.geeksforgeeks.org/software-testing/software-testing-boundary-value-analysis/",
    "title": "Software Testing - Boundary Value Analysis",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "l239yuyq9xQ",
    "title": "Boundary Value Testing | Black 📦 Testing | Software Engineering with Real Life examples",
    "channel": "Gate Smashers",
    "length": "6:13"
   },
   "en": {
    "id": "P1Hv2sUPKeM",
    "title": "Boundary Value Analysis and Equivalence Partitioning: Software Testing Tutorial",
    "channel": "Guru99",
    "length": "3:02"
   }
  },
  {
   "q": "cyclomatic complexity",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/cyclomatic-complexity/",
    "title": "Cyclomatic Complexity",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "cEGh6YK_XCs",
    "title": "Question on Cyclomatic Complexity | Software Engg.",
    "channel": "Gate Smashers",
    "length": "11:04"
   },
   "en": {
    "id": "ihkUVzUzztY",
    "title": "Cyclomatic Complexity Measures",
    "channel": "TutorialsPoint",
    "length": "6:03"
   }
  },
  {
   "q": "levels of testing unit integration system acceptance",
   "article": {
    "url": "https://www.geeksforgeeks.org/software-testing/levels-of-software-testing/",
    "title": "Levels of Software Testing",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "x__k1j8RwDA",
    "title": "Unit, Integration, System and Acceptance Testing Explained with Example in Hindi | Software Testing",
    "channel": "5 Minutes Engineering",
    "length": "11:20"
   },
   "en": {
    "id": "YUY-t63dkhI",
    "title": "Software Testing Levels || Unit, Integration, System and Acceptance Testing || By:- Ankit Jain",
    "channel": "Miracle Education",
    "length": "21:32"
   }
  },
  {
   "q": "cmmi levels iso 9001",
   "article": {
    "url": "https://www.geeksforgeeks.org/software-engineering/software-engineering-capability-maturity-model-cmm/",
    "title": "Capability Maturity Model (CMM) - Software Engineering",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "t9D6HgxC2a8",
    "title": "ISO क्या है, 9001:2015, हिंदी में बुनियादी अवधारणा। ISO क्या होता है?",
    "channel": "Study Job & Analysis",
    "length": "4:21"
   },
   "en": {
    "id": "OXd1IwTW2So",
    "title": "#35 Capability Maturity Model Integration(CMMI)- Level 0 to Level 4 in Contemporary Management |MS|",
    "channel": "Trouble- Free",
    "length": "8:32"
   }
  },
  {
   "q": "uml diagrams types",
   "article": {
    "url": "https://www.geeksforgeeks.org/system-design/unified-modeling-language-uml-introduction/",
    "title": "Unified Modeling Language (UML) Diagrams",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "3qKKcUZqfQk",
    "title": "Introduction to UML (Unified Modelling Language🤟) with examples | Software Engineering👷‍♂️👷‍♀️",
    "channel": "Gate Smashers",
    "length": "4:52"
   },
   "en": {
    "id": "WnMQ8HlmeXc",
    "title": "UML Diagrams Full Course (Unified Modeling Language)",
    "channel": "freeCodeCamp.org",
    "length": "1:41:31"
   }
  }
 ],
 "digital-logic": [
  {
   "q": "number system conversion 2s complement",
   "article": {
    "url": "https://www.geeksforgeeks.org/digital-logic/number-system-and-base-conversions/",
    "title": "Base Conversions for Number System",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "pXIfEklKsOQ",
    "title": "Lec-11: Find 1's Complement & 2's Complement in 5 seconds | Best Trick",
    "channel": "Gate Smashers",
    "length": "3:13"
   },
   "en": {
    "id": "S_fPMrrIA30",
    "title": "1's and 2's Complement",
    "channel": "Neso Academy",
    "length": "4:41"
   }
  },
  {
   "q": "universal gates nand nor",
   "article": {
    "url": "https://www.geeksforgeeks.org/digital-logic/logic-gates/",
    "title": "Logic Gates",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "w2hK0JVKmJc",
    "title": "Lec-4: Implement all Gates using NAND & NOR Gate | Why NAND & NOR are called Universal Gates",
    "channel": "Gate Smashers",
    "length": "5:50"
   },
   "en": {
    "id": "ChtmE09BSy0",
    "title": "NAND Gate as Universal Gate (Part 1)",
    "channel": "Neso Academy",
    "length": "8:56"
   }
  },
  {
   "q": "boolean algebra de morgan theorem",
   "article": {
    "url": "https://www.geeksforgeeks.org/maths/de-morgans-law/",
    "title": "De Morgan's Laws",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "zRoAzWUyZGk",
    "title": "De Morgan's Theorems || Boolean Algebra || in Hindi",
    "channel": "The Learner's Channel",
    "length": "14:51"
   },
   "en": {
    "id": "JjKfjQoo8vg",
    "title": "De Morgan’s Theorem | De Morgan’s Law | Digital Electronics",
    "channel": "Dr. Hemant Mahala Academy ",
    "length": "8:08"
   }
  },
  {
   "q": "k map simplification",
   "article": {
    "url": "https://www.geeksforgeeks.org/digital-logic/minimization-of-boolean-functions/",
    "title": "Minimization of Boolean Functions",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "y-aYzGdlM-8",
    "title": "Lec 11: K-Map Minimization Explained | Introduction to Karnaugh Map | Digital Electronics",
    "channel": "Gate Smashers",
    "length": "4:44"
   },
   "en": {
    "id": "FPrcIhqNPVo",
    "title": "Karnaugh Map (K' Map) - Part 1",
    "channel": "Neso Academy",
    "length": "25:45"
   }
  },
  {
   "q": "multiplexer decoder adder",
   "article": {
    "url": "https://www.geeksforgeeks.org/digital-logic/multiplexers-in-digital-logic/",
    "title": "Multiplexers",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "p6yPvw88BJk",
    "title": "Lec -18: Introduction to Multiplexer | What are Multiplexers | Digital Electronics",
    "channel": "Gate Smashers",
    "length": "5:59"
   },
   "en": {
    "id": "ai8FpkD5gGo",
    "title": "1-Bit Full Adder using Multiplexer",
    "channel": "Neso Academy",
    "length": "8:37"
   }
  },
  {
   "q": "flip flops counters shift registers",
   "article": {
    "url": "https://www.geeksforgeeks.org/digital-logic/flip-flop-types-their-conversion-and-applications/",
    "title": "Flip-Flop Types",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "NjMX4hohyRI",
    "title": "Lec - 48: Shift Registers | SISO, SIPO, PISO, PIPO",
    "channel": "Gate Smashers",
    "length": "8:32"
   },
   "en": {
    "id": "unorn9n-UpE",
    "title": "Shift Register (SISO Mode)",
    "channel": "Neso Academy",
    "length": "11:30"
   }
  }
 ],
 "coa-arch": [
  {
   "q": "instruction cycle registers computer organization",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-organization-architecture/different-instruction-cycles/",
    "title": "Primary Instruction Cycles",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "SEZimgf4yZI",
    "title": "instruction cycle in hindi | Lec-36 | COA | Niharika Panda",
    "channel": "Education 4u - Hindi",
    "length": "5:52"
   },
   "en": {
    "id": "SFsnysyVhzA",
    "title": "Instruction cycle in Computer Organization | COA | Lec-39 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "16:55"
   }
  },
  {
   "q": "addressing modes",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-organization-architecture/addressing-modes/",
    "title": "Addressing Modes in 8086",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "_CH4cm5PhK8",
    "title": "L-2.1: What is Addressing Mode | Various Types of Addressing Modes | COA",
    "channel": "Gate Smashers",
    "length": "11:45"
   },
   "en": {
    "id": "RyMT7GznQUo",
    "title": "Addressing Modes of 8085 Microprocessor",
    "channel": "Neso Academy",
    "length": "10:52"
   }
  },
  {
   "q": "risc vs cisc hardwired vs microprogrammed control",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-organization-architecture/computer-organization-risc-and-cisc/",
    "title": "RISC vs CISC",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "ZW1gb3h-f9k",
    "title": "L-2.13: RISC vs CISC | Computer Organization & Architecture",
    "channel": "Gate Smashers",
    "length": "8:22"
   }
  },
  {
   "q": "pipelining hazards speedup",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-organization-architecture/computer-organization-and-architecture-pipelining-set-1-execution-stages-and-throughput/",
    "title": "Execution and Throughput",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "cMKn19y4_9E",
    "title": "L-4.9: What is Read After Write(RAW) Hazards| Data Hazard in Pipelining with Example in Hindi | COA",
    "channel": "Gate Smashers",
    "length": "8:05"
   }
  },
  {
   "q": "cache mapping techniques direct associative set associative",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-science-fundamentals/cache-memory/",
    "title": "Cache Memory",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "m1dA7D6c3C0",
    "title": "L-3.5: What is Cache Mapping || Cache Mapping techniques || Computer Organisation and Architecture",
    "channel": "Gate Smashers",
    "length": "7:40"
   },
   "en": {
    "id": "beqOrVgxsA0",
    "title": "Cache Memory ||Direct Mapping|Associative Mapping-Set Associative-Computer Organization Architecture",
    "channel": "Sudhakar Atchala",
    "length": "15:03"
   }
  },
  {
   "q": "dma interrupt driven io",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-organization-architecture/direct-memory-access-dma-controller-in-computer-architecture/",
    "title": "Direct Memory Access (DMA) Controller",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "PxtEOj5ayZo",
    "title": "Interrupt driven IO in Hindi | COA | Computer Organization and Architecture Lectures",
    "channel": "Last moment tuitions",
    "length": "11:47"
   },
   "en": {
    "id": "gGB-X3KmAZU",
    "title": "Direct Memory Access ( DMA ) Controller in Computer Organization Architecture || Modes of Transfer",
    "channel": "Sudhakar Atchala",
    "length": "12:12"
   }
  }
 ],
 "sec-crypto": [
  {
   "q": "cia triad security attacks",
   "article": {
    "url": "https://www.geeksforgeeks.org/cybersecurity/the-cia-triad-in-cryptography/",
    "title": "Understanding CIA Triad",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "PR96L-gCQd8",
    "title": "CIA Triad: Confidentiality, Integrity & Availability | Cybersecurity",
    "channel": "Gate Smashers",
    "length": "10:09"
   },
   "en": {
    "id": "kPPFNrlN3zo",
    "title": "What is the CIA Triad",
    "channel": "IBM Technology",
    "length": "4:07"
   }
  },
  {
   "q": "des aes symmetric encryption",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/difference-between-aes-and-des-ciphers/",
    "title": "Difference Between AES and DES Ciphers",
    "site": "GeeksforGeeks"
   },
   "en": {
    "id": "C4ATDMIz5wc",
    "title": "AES: How to Design Secure Encryption",
    "channel": "Spanning Tree",
    "length": "15:37"
   }
  },
  {
   "q": "rsa algorithm example",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/rsa-algorithm-cryptography/",
    "title": "RSA Algorithm in Cryptography",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "Qv4NXy5F5IY",
    "title": "RSA Algorithm Part-1 Explained With Solved Example in Hindi",
    "channel": "5 Minutes Engineering",
    "length": "14:22"
   },
   "en": {
    "id": "Pq8gNbvfaoM",
    "title": "RSA Algorithm - How does it work? - I'll PROVE it with an Example! -- Cryptography - Practical TLS",
    "channel": "Practical Networking",
    "length": "15:48"
   }
  },
  {
   "q": "hash function digital signature mac",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/digital-signatures-certificates/",
    "title": "Digital Signatures and Certificates",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "yUeI4nqvNs8",
    "title": "Basics Of Digital Signature Explained in Hindi",
    "channel": "5 Minutes Engineering",
    "length": "8:01"
   },
   "en": {
    "id": "EcGmQjl6XEo",
    "title": "Hashing and Digital Signatures - CompTIA Security+ SY0-701 - 1.4",
    "channel": "Professor Messer",
    "length": "10:25"
   }
  },
  {
   "q": "ssl tls pki digital certificate kerberos",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/secure-socket-layer-ssl/",
    "title": "Secure Socket Layer (SSL)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "lh2K_kDH5s0",
    "title": "Lec-6: What are SSL Certificates & How they work? | System Design",
    "channel": "Gate Smashers",
    "length": "9:10"
   },
   "en": {
    "id": "j9QmMEWmcfo",
    "title": "SSL, TLS, HTTPS Explained",
    "channel": "ByteByteGo",
    "length": "5:54"
   }
  }
 ],
 "sec-threats": [
  {
   "q": "virus worm trojan malware types",
   "article": {
    "url": "https://www.geeksforgeeks.org/ethical-hacking/malware-and-its-types/",
    "title": "Malware and its Types",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "eaVBvrhwbk0",
    "title": "Malware and its types l Virus, Worms, Trojan, Ransomware, Adware and Spyware Explained in Hindi",
    "channel": "5 Minutes Engineering",
    "length": "9:08"
   }
  },
  {
   "q": "sql injection xss phishing dos attack",
   "article": {
    "url": "https://www.geeksforgeeks.org/sql/sql-injection/",
    "title": "SQL Injection",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "5yfbcQw0hLY",
    "title": "Phishing Attack | Cybersecurity | Ethical Hacking",
    "channel": "Gate Smashers",
    "length": "7:47"
   },
   "en": {
    "id": "8XVHftQskxk",
    "title": "SQL Injection Explained | SQL Injection Attack in Cyber Security | Cybersecurity | Simplilearn",
    "channel": "Simplilearn",
    "length": "10:21"
   }
  },
  {
   "q": "passive vs active attacks",
   "article": {
    "url": "https://www.geeksforgeeks.org/ethical-hacking/active-and-passive-attacks-in-information-security/",
    "title": "Active and Passive attacks in Information Security",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "mjaY0ExSmFU",
    "title": "Active Attack Vs Passive Attack ll Information and Cyber Security Course Explained in Hindi",
    "channel": "5 Minutes Engineering",
    "length": "6:17"
   },
   "en": {
    "id": "yIm0Ol9Dg4Y",
    "title": "Security Attacks",
    "channel": "Neso Academy",
    "length": "15:54"
   }
  },
  {
   "q": "firewall ids ips dmz vpn",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/introduction-of-firewall-in-computer-network/",
    "title": "Introduction of Firewall in Computer Network",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "o_vyfo3Hw0Y",
    "title": "Lec-93: What is Firewalls and How it Works | Packet Filtering firewall explained in Hindi Part-1",
    "channel": "Gate Smashers",
    "length": "13:45"
   },
   "en": {
    "id": "dqlzQXo1wqo",
    "title": "What is a DMZ? (Demilitarized Zone)",
    "channel": "PowerCert Animated Videos",
    "length": "6:14"
   }
  },
  {
   "q": "it act 2000 sections cyber law india",
   "article": {
    "url": "https://www.geeksforgeeks.org/cybersecurity/information-technology-act-2000-india/",
    "title": "Information Technology Act, 2000 (IT Act)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "RQ86H7k9Em0",
    "title": "Information Technology Act 2000, Amendment 2008, Rules 2018 #MPPSC #Hindi",
    "channel": "Ashish K Rajput",
    "length": "1:17:32"
   }
  }
 ],
 "web-basics": [
  {
   "q": "url structure www internet",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/components-of-a-url/",
    "title": "URL Components And Web Terminologies",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "VVW0uHkgjIM",
    "title": "Computer Internet Class-4 !! Search engine kya hai !! Website kya hai !! domain kya hai Hindi Video",
    "channel": "GULAB GURU",
    "length": "14:55"
   },
   "en": {
    "id": "AlkDbnbv7dk",
    "title": "What happens when you type a URL into your browser?",
    "channel": "ByteByteGo",
    "length": "5:20"
   }
  },
  {
   "q": "html5 new features",
   "article": {
    "url": "https://www.geeksforgeeks.org/html/html5-introduction/",
    "title": "HTML5 Introduction",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "PJAWLl92J3U",
    "title": "What is HTML5 With Full Information? – [Hindi] – Quick Support",
    "channel": "Quick Support",
    "length": "9:34"
   },
   "en": {
    "id": "fRJtaFgf1NY",
    "title": "HTML5 tutorial | Features | HTML | Lec-03 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "6:23"
   }
  },
  {
   "q": "css selectors specificity javascript dom",
   "article": {
    "url": "https://www.geeksforgeeks.org/css/css-specificity/",
    "title": "CSS Specificity",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "p9V44AYNfQE",
    "title": "HTML Element Selectors In JavaScript | JavaScript Tutorial In Hindi #14",
    "channel": "CodeWithHarry",
    "length": "16:33"
   },
   "en": {
    "id": "Ab6K57WjWTE",
    "title": "All DOM selectors NodeList and HTMLCollection | chai aur #javascript",
    "channel": "Chai aur Code",
    "length": "41:34"
   }
  },
  {
   "q": "xml vs json vs html",
   "article": {
    "url": "https://www.geeksforgeeks.org/html/difference-between-json-and-xml/",
    "title": "Difference Between JSON and XML",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "whNFPBEI-wM",
    "title": "JSON Tutorial in Hindi 🔥🔥",
    "channel": "CodeWithHarry",
    "length": "17:48"
   },
   "en": {
    "id": "RH0o-QjnwDg",
    "title": "SGML HTML XML What's the Difference? (Part 1) - Computerphile",
    "channel": "Computerphile",
    "length": "10:21"
   }
  },
  {
   "q": "rest vs soap web services",
   "article": {
    "url": "https://www.geeksforgeeks.org/websites-apps/difference-between-rest-api-and-soap-api/",
    "title": "REST API vs SOAP API",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "yib9g0U6VkQ",
    "title": "All Types of APIs in 10 Minutes | REST, SOAP, GraphQL, gRPC & WebSockets",
    "channel": "Gate Smashers",
    "length": "10:45"
   },
   "en": {
    "id": "-mN3VyJuCjM",
    "title": "What Is REST API? Examples And How To Use It: Crash Course System Design #3",
    "channel": "ByteByteGo",
    "length": "5:21"
   }
  }
 ],
 "prog-c": [
  {
   "q": "c operators precedence associativity",
   "article": {
    "url": "https://www.geeksforgeeks.org/c/operator-precedence-and-associativity-in-c/",
    "title": "Operator Precedence and Associativity in C",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "-H8NNi-Kox0",
    "title": "Precedence & Associativity of All Operators | Funny & Easiest Way to Remember",
    "channel": "Gate Smashers",
    "length": "9:23"
   },
   "en": {
    "id": "hOLAoo2p7gM",
    "title": "C_21 Operators Precedence and Associativity in C | C programming Tutorials",
    "channel": "Jenny's Lectures CS IT",
    "length": "11:29"
   }
  },
  {
   "q": "loops in c programming output questions",
   "article": {
    "url": "https://www.geeksforgeeks.org/c/c-loops/",
    "title": "Loops in C",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "E68uezDkQxc",
    "title": "For loop in C Programming with examples",
    "channel": "Gate Smashers",
    "length": "4:59"
   },
   "en": {
    "id": "IJok2bQK0WI",
    "title": "Find Output of C Program| C Programming| C Programming Questions",
    "channel": "Tabinda Aitzaz",
    "length": "39:44"
   }
  },
  {
   "q": "storage classes in c recursion",
   "article": {
    "url": "https://www.geeksforgeeks.org/c/storage-classes-in-c/",
    "title": "Storage Classes in C",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "jaiKkW2j2Wo",
    "title": "Introduction to Storage Classes in C & its types | Programming in C Language",
    "channel": "Gate Smashers",
    "length": "3:31"
   },
   "en": {
    "id": "-cycQu5Pz7o",
    "title": "C_140 Storage Classes in C | C Language tutorials",
    "channel": "Jenny's Lectures CS IT",
    "length": "21:08"
   }
  },
  {
   "q": "pointers and arrays in c",
   "article": {
    "url": "https://www.geeksforgeeks.org/c/pointer-array-array-pointer/",
    "title": "Pointer to an Array | Array Pointer",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "N9-FbTtFwH4",
    "title": "Array & Pointers in C Programming with examples",
    "channel": "Gate Smashers",
    "length": "11:45"
   },
   "en": {
    "id": "4Rll-_e9-0M",
    "title": "1.4 Pointers and Arrays | Data structure Tutorials",
    "channel": "Jenny's Lectures CS IT",
    "length": "25:05"
   }
  },
  {
   "q": "malloc calloc structure union in c",
   "article": {
    "url": "https://www.geeksforgeeks.org/c/dynamic-memory-allocation-in-c-using-malloc-calloc-free-and-realloc/",
    "title": "Dynamic Memory Allocation in C",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "18TvrtTg2cE",
    "title": "Malloc() in C Programming | Dynamic Allocation",
    "channel": "Gate Smashers",
    "length": "8:38"
   },
   "en": {
    "id": "y4EzSnHJj-Q",
    "title": "C_133 Dynamic Memory Allocation using malloc() | C Language Tutorials",
    "channel": "Jenny's Lectures CS IT",
    "length": "23:44"
   }
  }
 ],
 "prog-oop": [
  {
   "q": "constructor destructor oops",
   "article": {
    "url": "https://www.geeksforgeeks.org/cpp/constructors-c/",
    "title": "Constructors in C++",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "aD6uxHWec-E",
    "title": "Lec-45: Constructors in OOPs 🙊 C++ with Examples| C++ programming for Beginners",
    "channel": "Gate Smashers",
    "length": "5:24"
   },
   "en": {
    "id": "sNiiJ16dLz0",
    "title": "Lecture 71: Constructor and Destructor in C++",
    "channel": "Coder Army",
    "length": "1:03:30"
   }
  },
  {
   "q": "encapsulation abstraction access specifiers",
   "article": {
    "url": "https://www.geeksforgeeks.org/cpp/encapsulation-in-cpp/",
    "title": "Encapsulation in C++",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "SCbWyagwHMA",
    "title": "Lec-53: Encapsulation vs Data Hiding vs Abstraction in OOPS | Explanation with Real Life Examples",
    "channel": "Gate Smashers",
    "length": "6:39"
   },
   "en": {
    "id": "aF6usfcTYqQ",
    "title": "Access Modifiers in Python | Public Protected Private | Python for Beginners #lec100",
    "channel": "Jenny's Lectures CS IT",
    "length": "30:53"
   }
  },
  {
   "q": "types of inheritance diamond problem",
   "article": {
    "url": "https://www.geeksforgeeks.org/cpp/inheritance-in-c/",
    "title": "Inheritance in C++",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "rb74T3-Y_E8",
    "title": "Diamond Problem in C++ Explained with Example",
    "channel": "Gate Smashers",
    "length": "7:28"
   },
   "en": {
    "id": "PSMYqfMP3Cs",
    "title": "Diamond Problem in Inheritance | MRO in Python | C3 Linearization Algorithm Python Programming#lec94",
    "channel": "Jenny's Lectures CS IT",
    "length": "28:32"
   }
  },
  {
   "q": "function overloading vs overriding virtual function",
   "article": {
    "url": "https://www.geeksforgeeks.org/cpp/function-overloading-vs-function-overriding-in-cpp/",
    "title": "Function Overloading vs Function Overriding in C++",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "iUXwbydT2J4",
    "title": "Lec-56: Function Overriding vs Overloading | Runtime Polymorphism in C++",
    "channel": "Gate Smashers",
    "length": "7:16"
   }
  },
  {
   "q": "java vs c++ differences",
   "article": {
    "url": "https://www.geeksforgeeks.org/java/similarities-and-difference-between-java-and-c/",
    "title": "Similarities and Difference between Java and C++",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "HhxzVQLlSC4",
    "title": "What Are The Difference Between Java and C++ With Full Information? – [Hindi] – Quick Support",
    "channel": "Quick Support",
    "length": "10:06"
   },
   "en": {
    "id": "hnlz0YYCpBU",
    "title": "Python Vs C++ Vs Java!",
    "channel": "ByteByteGo",
    "length": "4:41"
   }
  }
 ],
 "dwdm": [
  {
   "q": "data warehouse etl process",
   "article": {
    "url": "https://www.geeksforgeeks.org/big-data/data-warehousing/",
    "title": "Data Warehousing",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "Tq8oCFjP6kQ",
    "title": "Lec - 3: ETL (Extract, Transform, Load) | Data 📊Aggregation | Data Warehouse🏭 & Mining ⛏️",
    "channel": "Gate Smashers",
    "length": "7:25"
   },
   "en": {
    "id": "Z4hTkPjZ8Z0",
    "title": "What Is ETL (Extract, Transform, Load)? | ETL Tools | ETL Tutorial | ETL Processes | Simplilearn",
    "channel": "Simplilearn",
    "length": "10:25"
   }
  },
  {
   "q": "oltp vs olap operations",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/difference-between-olap-and-oltp-in-dbms/",
    "title": "Difference Between OLAP and OLTP in Databases",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "DeL3dgiy6vk",
    "title": "Lec -8 : OLAP vs OLTP | Difference between OLAP vs OLTP with Real Life Examples",
    "channel": "Gate Smashers",
    "length": "7:40"
   },
   "en": {
    "id": "iw-5kFzIdgY",
    "title": "OLAP vs OLTP",
    "channel": "IBM Technology",
    "length": "5:26"
   }
  },
  {
   "q": "star schema snowflake schema",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/difference-between-star-schema-and-snowflake-schema/",
    "title": "Star Schema vs Snowflake Schema",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "kLpGBy6Q5BA",
    "title": "Star vs Snowflake Schema | Data Warehouse",
    "channel": "Gate Smashers",
    "length": "9:15"
   },
   "en": {
    "id": "hQvCOBv_-LE",
    "title": "What is STAR schema | Star vs Snowflake Schema | Fact vs Dimension Table",
    "channel": "codebasics",
    "length": "6:59"
   }
  },
  {
   "q": "kdd process data preprocessing",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/kdd-process-in-data-mining/",
    "title": "KDD Process in Databases",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "h-q582wpb4Q",
    "title": "Knowledge Discovery From Data (KDD) Process (HINDI)",
    "channel": "5 Minutes Engineering",
    "length": "4:06"
   },
   "en": {
    "id": "L9PfNWIQ1bY",
    "title": "Knowledge Discovery in Database ( KDD ) Process",
    "channel": "Perfect Computer Engineer",
    "length": "14:58"
   }
  },
  {
   "q": "apriori algorithm support confidence",
   "article": {
    "url": "https://www.geeksforgeeks.org/machine-learning/apriori-algorithm/",
    "title": "Apriori Algorithm",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "o_hnNBM0jtk",
    "title": "Lec - 18: Apriori Algorithm in Data Mining | Real Life Example",
    "channel": "Gate Smashers",
    "length": "12:59"
   },
   "en": {
    "id": "hBJ21-fR_xA",
    "title": "Apriori Algorithm 🔥",
    "channel": "Perfect Computer Engineer",
    "length": "19:13"
   }
  },
  {
   "q": "hadoop hdfs mapreduce",
   "article": {
    "url": "https://www.geeksforgeeks.org/big-data/hadoop-an-introduction/",
    "title": "Introduction to Hadoop",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "VavRifvVwIo",
    "title": "What is HDFS | Name Node vs Data Node | Replication factor | Rack Awareness | Hadoop🐘🐘Framework",
    "channel": "Gate Smashers",
    "length": "13:48"
   },
   "en": {
    "id": "aReuLtY0YMI",
    "title": "Hadoop In 5 Minutes | What Is Hadoop? | Introduction To Hadoop | Hadoop Explained |Simplilearn",
    "channel": "Simplilearn",
    "length": "6:21"
   }
  }
 ],
 "cloud": [
  {
   "q": "cloud computing characteristics",
   "article": {
    "url": "https://www.geeksforgeeks.org/cloud-computing/cloud-computing/",
    "title": "Introduction to Cloud Computing",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "3X4JfYf06_g",
    "title": "Lec-4: Introduction to Cloud 🌧️ Computing with Real Life Examples | Key Characteristics & Benefits",
    "channel": "Gate Smashers",
    "length": "8:45"
   },
   "en": {
    "id": "FDMrqES3pwo",
    "title": "Essential Characteristics Of Cloud Computing | Exin Cloud Computing",
    "channel": "Simplilearn",
    "length": "3:28"
   }
  },
  {
   "q": "iaas paas saas deployment models",
   "article": {
    "url": "https://www.geeksforgeeks.org/cloud-computing/cloud-based-services/",
    "title": "Cloud Based Services",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "lsvpvCU6Oxs",
    "title": "Lec-9 : Cloud Computing Services Models - Saas, Paas and Iaas explained in Hindi",
    "channel": "Gate Smashers",
    "length": "10:11"
   },
   "en": {
    "id": "dJMFzuXjLas",
    "title": "IaaS cloud computing | Infrastructure as a Service | Cloud Computing | CC | Lec-14 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "7:27"
   }
  },
  {
   "q": "virtualization hypervisor type 1 type 2",
   "article": {
    "url": "https://www.geeksforgeeks.org/system-design/hypervisor/",
    "title": "Hypervisor",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "AHfoL3C9sQc",
    "title": "Lec-15 : Type 1 vs Type 2 Virtualization Explained: A Complete Guide for Cloud Computing Beginners",
    "channel": "Gate Smashers",
    "length": "5:25"
   },
   "en": {
    "id": "UBVVq-xz5i0",
    "title": "Virtualization Explained",
    "channel": "PowerCert Animated Videos",
    "length": "8:07"
   }
  },
  {
   "q": "iot edge computing blockchain",
   "article": {
    "url": "https://www.geeksforgeeks.org/software-engineering/blockchain/",
    "title": "Blockchain Tutorial",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "JGg1bKRuXQw",
    "title": "Internet of Things (IoT) One Shot | Complete IoT in One Video",
    "channel": "Gate Smashers",
    "length": "1:07:21"
   },
   "en": {
    "id": "iE1GxmD2csw",
    "title": "Edge Computing | Fog Computing | Cloud Computing",
    "channel": "Perfect Computer Engineer",
    "length": "7:40"
   }
  },
  {
   "q": "upi neft rtgs difference",
   "article": {
    "url": "https://www.rbi.org.in/commonperson/English/Scripts/FAQs.aspx?Id=1919",
    "title": "Reserve Bank of India",
    "site": "RBI"
   },
   "hi": {
    "id": "ltPXajxxg1k",
    "title": "Bank Transfers Made Easy: NEFT, RTGS, or IMPS ?? #neft #rtgs #imps",
    "channel": "BANK IT ON",
    "length": "6:23"
   }
  }
 ],
 "toc": [
  {
   "q": "regular expressions theory of computation",
   "article": {
    "url": "https://www.geeksforgeeks.org/theory-of-computation/regular-expressions-regular-grammar-and-regular-languages/",
    "title": "Regular Expressions, Regular Grammar and Regular Languages",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "rjG5LwbqAp4",
    "title": "Lec-29: Regular Expressions in TOC with examples | Formal Definition",
    "channel": "Gate Smashers",
    "length": "9:59"
   },
   "en": {
    "id": "upu_TeZImN0",
    "title": "Regular Expression",
    "channel": "Neso Academy",
    "length": "4:43"
   }
  },
  {
   "q": "nfa to dfa conversion",
   "article": {
    "url": "https://www.geeksforgeeks.org/theory-of-computation/conversion-from-nfa-to-dfa/",
    "title": "Conversion from NFA to DFA",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "LEigAZN6RdY",
    "title": "Lec-20: Convert NFA to DFA with example in Hindi | How to Convert NFA to DFA",
    "channel": "Gate Smashers",
    "length": "9:37"
   },
   "en": {
    "id": "syjJutOdLnI",
    "title": "Conversion of NFA to DFA examples | Part-1/2 | TOC | Lec-19 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "8:23"
   }
  },
  {
   "q": "pumping lemma regular languages",
   "article": {
    "url": "https://www.geeksforgeeks.org/theory-of-computation/pumping-lemma-in-theory-of-computation/",
    "title": "Pumping Lemma in Theory of Computation",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "WdmbZnUesRw",
    "title": "Lec-33: Pumping lemma for regular languages in TOC with examples",
    "channel": "Gate Smashers",
    "length": "12:00"
   },
   "en": {
    "id": "dikEDuepOtI",
    "title": "Pumping Lemma (For Regular Languages)",
    "channel": "Neso Academy",
    "length": "8:08"
   }
  },
  {
   "q": "context free grammar ambiguity pda",
   "article": {
    "url": "https://www.geeksforgeeks.org/theory-of-computation/ambiguity-in-context-free-grammar-and-context-free-languages/",
    "title": "Ambiguity in Context free Grammar and Context free Languages",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "Ov1N3UJEe28",
    "title": "Lec-37: Ambiguous vs Unambiguous Grammar with examples | Conversion Ambiguous ➡️ Unambiguous",
    "channel": "Gate Smashers",
    "length": "9:30"
   },
   "en": {
    "id": "gUaAKAj-rqA",
    "title": "Ambiguity in CFGs",
    "channel": "Neso Academy",
    "length": "6:38"
   }
  },
  {
   "q": "chomsky hierarchy turing machine",
   "article": {
    "url": "https://www.geeksforgeeks.org/theory-of-computation/chomsky-hierarchy-in-theory-of-computation/",
    "title": "Chomsky Hierarchy in Theory of Computation",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "s8RJPQv5bo8",
    "title": "6.3 Chomsky Hierarchy | Identification of Grammar | Theory of Computation | Automata Theory",
    "channel": "KnowledgeGATE by Sanchit Sir",
    "length": "12:46"
   },
   "en": {
    "id": "224plb3bCog",
    "title": "Chomsky Hierarchy - Computerphile",
    "channel": "Computerphile",
    "length": "6:57"
   }
  },
  {
   "q": "halting problem decidability",
   "article": {
    "url": "https://www.geeksforgeeks.org/theory-of-computation/halting-problem-in-theory-of-computation/",
    "title": "Halting Problem in Theory of Computation",
    "site": "GeeksforGeeks"
   },
   "en": {
    "id": "6XZvw9W9QSc",
    "title": "The Halting Problem",
    "channel": "Neso Academy",
    "length": "7:26"
   }
  }
 ],
 "compiler": [
  {
   "q": "phases of compiler",
   "article": {
    "url": "https://www.geeksforgeeks.org/compiler-design/phases-of-a-compiler/",
    "title": "Phases of a Compiler",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "c7vKXH0mN2s",
    "title": "Phases Of Compiler ll Compiler Design ll Explained in Hindi",
    "channel": "5 Minutes Engineering",
    "length": "8:37"
   },
   "en": {
    "id": "TApMNhQPaCM",
    "title": "Different Phases of Compiler",
    "channel": "Neso Academy",
    "length": "19:12"
   }
  },
  {
   "q": "lexical analysis tokens lexemes",
   "article": {
    "url": "https://www.geeksforgeeks.org/compiler-design/introduction-of-lexical-analysis/",
    "title": "Introduction of Lexical Analysis",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "2cewrsV-qaY",
    "title": "Lec-36: Lexeme vs Tokens in Compiler Design",
    "channel": "Gate Smashers",
    "length": "5:54"
   },
   "en": {
    "id": "MZ9NZdZteG4",
    "title": "Lexical Analyzer – Tokenization",
    "channel": "Neso Academy",
    "length": "9:28"
   }
  },
  {
   "q": "first and follow ll1 parsing table",
   "article": {
    "url": "https://www.geeksforgeeks.org/compiler-design/construction-of-ll1-parsing-table/",
    "title": "Construction of LL(1) Parsing Table",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "WTxdKQmsfho",
    "title": "Lec-8: LL(1) Parsing Table | Check Whether a Grammar is LL(1) or Not",
    "channel": "Gate Smashers",
    "length": "10:57"
   },
   "en": {
    "id": "DT-cbznw9aY",
    "title": "LL(1) Parsing Table",
    "channel": "Neso Academy",
    "length": "7:29"
   }
  },
  {
   "q": "lr0 slr clr lalr parsing",
   "article": {
    "url": "https://www.geeksforgeeks.org/compiler-design/slr-clr-and-lalr-parsers-set-3/",
    "title": "SLR, CLR and LALR Parsers",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "QNv2g-lwH2c",
    "title": "Lec-16: Difference between LR(0), SLR(1), LALR(1) & CLR(1) using Same example",
    "channel": "Gate Smashers",
    "length": "8:34"
   },
   "en": {
    "id": "fpPzWswvkJw",
    "title": "CLR Parser in compiler design with solved example1",
    "channel": "Sudhakar Atchala",
    "length": "33:32"
   }
  },
  {
   "q": "syntax directed translation three address code",
   "article": {
    "url": "https://www.geeksforgeeks.org/compiler-design/three-address-code-compiler/",
    "title": "Three-Address Code in Compiler",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "_CloXDbYAAg",
    "title": "Lec-17: What is SDT(Syntax Directed Translation) & its Applications | Semantic Analysis",
    "channel": "Gate Smashers",
    "length": "6:31"
   },
   "en": {
    "id": "F9ZoFP7D474",
    "title": "Syntax Directed Translation (SDT) | Scheme | CD | Compiler Design | Lec-33 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "12:45"
   }
  },
  {
   "q": "code optimization techniques compiler",
   "article": {
    "url": "https://www.geeksforgeeks.org/compiler-design/code-optimization-in-compiler-design/",
    "title": "Code Optimization in Compiler Design",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "QkXLvwJ0vj0",
    "title": "Code Optimization in Compiler Design Explained in Hindi",
    "channel": "5 Minutes Engineering",
    "length": "10:16"
   },
   "en": {
    "id": "Cv9ZzALVR5o",
    "title": "Code Optimisation technique | CD | Compiler Design | Lec-51 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "14:34"
   }
  }
 ],
 "discrete": [
  {
   "q": "propositional logic predicates quantifiers",
   "article": {
    "url": "https://www.geeksforgeeks.org/engineering-mathematics/proposition-logic/",
    "title": "Propositional Logic",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "FpGeg27Ffk8",
    "title": "Lec-44: Predicate Logic | Artificial Intelligence",
    "channel": "Gate Smashers",
    "length": "10:11"
   },
   "en": {
    "id": "gyoqX0W-NH4",
    "title": "PREDICATE LOGIC and QUANTIFIER NEGATION - DISCRETE MATHEMATICS",
    "channel": "TrevTutor",
    "length": "15:08"
   }
  },
  {
   "q": "relations and functions discrete mathematics",
   "article": {
    "url": "https://www.geeksforgeeks.org/maths/relation-in-maths/",
    "title": "Relations in Mathematics",
    "site": "GeeksforGeeks"
   },
   "en": {
    "id": "4Caxyh0zt_o",
    "title": "Introduction to Relations",
    "channel": "Neso Academy",
    "length": "7:39"
   }
  },
  {
   "q": "pigeonhole principle inclusion exclusion",
   "article": {
    "url": "https://www.geeksforgeeks.org/engineering-mathematics/discrete-mathematics-the-pigeonhole-principle/",
    "title": "Pigeonhole Principle",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "bohSynua_Jc",
    "title": "L20: Principle of Inclusion Exclusion | Examples | Discrete Mathematics Lectures in Hindi",
    "channel": "Easy Engineering Classes",
    "length": "7:01"
   },
   "en": {
    "id": "B2A2pGrDG8I",
    "title": "What Is the Pigeonhole Principle?",
    "channel": "Spanning Tree",
    "length": "8:23"
   }
  },
  {
   "q": "euler hamiltonian graph planar graph coloring",
   "article": {
    "url": "https://www.geeksforgeeks.org/engineering-mathematics/mathematics-planar-graphs-graph-coloring/",
    "title": "Planar Graphs and Graph Coloring",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "FoiLXsV-bnI",
    "title": "Euler Graph in Graph Theory | Euler Path & Euler Circuit with examples",
    "channel": "Gate Smashers",
    "length": "6:45"
   },
   "en": {
    "id": "tuitCMLwPAE",
    "title": "Graph Theory | Eulerian Graph & Hamiltonian Graph - Walk,Trail,Path | Discrete Mathematics by GP Sir",
    "channel": "Dr.Gajendra Purohit and 2 more",
    "length": "16:12"
   }
  },
  {
   "q": "group theory lagrange theorem lattice",
   "article": {
    "url": "https://www.geeksforgeeks.org/maths/group-theory/",
    "title": "Group Theory",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "L7P2JZRE9bE",
    "title": "Group theory - Lagrange's theorem in hindi",
    "channel": "Bhagwan Singh Vishwakarma",
    "length": "17:49"
   },
   "en": {
    "id": "TCcSZEL_3CQ",
    "title": "Cosets and Lagrange’s Theorem - The Size of Subgroups (Abstract Algebra)",
    "channel": "Socratica",
    "length": "9:19"
   }
  }
 ],
 "engmath": [
  {
   "q": "rank of matrix system of linear equations",
   "article": {
    "url": "https://www.geeksforgeeks.org/maths/rank-of-matrix/",
    "title": "Rank of a Matrix",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "FT5H0L_fFWc",
    "title": "Rank of Matrix Explained in Hindi | Engineering Mathematics",
    "channel": "5 Minutes Engineering",
    "length": "5:20"
   },
   "en": {
    "id": "ccaHV-ukK2o",
    "title": "Rank Of Matrix | How to find Rank of Matrix | MATRICES | Linear Algebra",
    "channel": "Dr.Gajendra Purohit and 2 more",
    "length": "38:06"
   }
  },
  {
   "q": "eigenvalues and eigenvectors",
   "article": {
    "url": "https://www.geeksforgeeks.org/engineering-mathematics/eigen-values/",
    "title": "Eigenvalues and Eigenvectors",
    "site": "GeeksforGeeks"
   },
   "en": {
    "id": "PFDu9oVAE-g",
    "title": "Eigenvectors and eigenvalues | Chapter 14, Essence of linear algebra",
    "channel": "3Blue1Brown",
    "length": "17:16"
   }
  },
  {
   "q": "bayes theorem conditional probability",
   "article": {
    "url": "https://www.geeksforgeeks.org/maths/bayes-theorem/",
    "title": "Bayes' Theorem",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "Fv_LGQKgWi0",
    "title": "Bayes Theorem Explained with Solved Example in Hindi ll Machine Learning Course",
    "channel": "5 Minutes Engineering",
    "length": "11:08"
   },
   "en": {
    "id": "XQoLVl31ZfQ",
    "title": "Bayes' Theorem - The Simplest Case",
    "channel": "Dr. Trefor Bazett",
    "length": "5:31"
   }
  },
  {
   "q": "binomial poisson normal distribution",
   "article": {
    "url": "https://www.geeksforgeeks.org/maths/binomial-distribution/",
    "title": "Binomial Distribution in Probability",
    "site": "GeeksforGeeks"
   },
   "en": {
    "id": "8idr1WZ1A7Q",
    "title": "Binomial distributions | Probabilities of probabilities, part 1",
    "channel": "3Blue1Brown",
    "length": "12:34"
   }
  },
  {
   "q": "maxima minima calculus",
   "article": {
    "url": "https://www.geeksforgeeks.org/maths/maxima-and-minima/",
    "title": "Maxima and Minima",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "epf5FrpNEQ4",
    "title": "Maxima & Minima For a Single Variable in Urdu/Hindi (M.K.F.A)",
    "channel": "M.K.F.A Mathematics Knowledge for all",
    "length": "14:20"
   },
   "en": {
    "id": "pvLj1s7SOtk",
    "title": "Finding Local Maxima and Minima by Differentiation",
    "channel": "Professor Dave Explains",
    "length": "6:17"
   }
  }
 ],
 "ai-basics": [
  {
   "q": "intelligent agents environment types ai",
   "article": {
    "url": "https://www.geeksforgeeks.org/artificial-intelligence/agents-artificial-intelligence/",
    "title": "Agents in AI",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "BkedAnQfJ_U",
    "title": "Lec-28: Introduction to Intelligent Agents and their types with Example in Artificial Intelligence",
    "channel": "Gate Smashers",
    "length": "11:10"
   },
   "en": {
    "id": "fXizBc03D7E",
    "title": "5 Types of AI Agents: Autonomous Functions & Real-World Applications",
    "channel": "IBM Technology",
    "length": "10:22"
   }
  },
  {
   "q": "uninformed search bfs dfs uniform cost iddfs",
   "article": {
    "url": "https://www.geeksforgeeks.org/artificial-intelligence/uniform-cost-search-ucs-in-ai/",
    "title": "Uniform Cost Search (UCS) in AI",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "w5Xawyfrf0s",
    "title": "Introduction to Uniform Cost Search (UCS) | Artificial Intelligence",
    "channel": "Gate Smashers",
    "length": "10:41"
   },
   "en": {
    "id": "pcKY4hjDrxk",
    "title": "5.1 Graph Traversals - BFS & DFS -Breadth First Search and Depth First Search",
    "channel": "Abdul Bari",
    "length": "18:31"
   }
  },
  {
   "q": "a star algorithm alpha beta pruning",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/a-search-algorithm/",
    "title": "A* Search Algorithm",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "dEs_kbvu_0s",
    "title": "Lec-25: Alpha Beta Pruning in Hindi with Example | Artificial Intelligence",
    "channel": "Gate Smashers",
    "length": "16:21"
   },
   "en": {
    "id": "STjW3eH0Cik",
    "title": "6. Search: Games, Minimax, and Alpha-Beta",
    "channel": "MIT OpenCourseWare",
    "length": "48:17"
   }
  },
  {
   "q": "forward chaining backward chaining knowledge representation",
   "article": {
    "url": "https://www.geeksforgeeks.org/artificial-intelligence/difference-between-backward-and-forward-chaining/",
    "title": "Difference between Backward and Forward Chaining",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "62ssjzQdzIs",
    "title": "Artificial Intelligence : Forward & Backward Chaining Easiest Explanation Ever! (HINDI)",
    "channel": "5 Minutes Engineering",
    "length": "3:51"
   },
   "en": {
    "id": "uE4PUMIk2i4",
    "title": "Forward backward chaining | Differences | AI | Artificial intelligence | Lec-41 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "4:26"
   }
  },
  {
   "q": "bayesian network fuzzy logic",
   "article": {
    "url": "https://www.geeksforgeeks.org/artificial-intelligence/fuzzy-logic-introduction/",
    "title": "Fuzzy Logic | Introduction",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "DVnubVOjZtg",
    "title": "Lec-49 : Network with Examples | Easiest Explanation",
    "channel": "Gate Smashers",
    "length": "9:54"
   },
   "en": {
    "id": "NJu5bVccOl4",
    "title": "Bayesian Network with an example in artificial intelligence | Lec-28",
    "channel": "Er Sahil ka Gyan",
    "length": "3:28"
   }
  },
  {
   "q": "machine learning neural network basics",
   "article": {
    "url": "https://www.geeksforgeeks.org/machine-learning/introduction-machine-learning/",
    "title": "Introduction to Machine Learning",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "EYeF2e2IKEo",
    "title": "Lec-35: Introduction to Neural Networks with Example in HINDI | Artificial Intelligence",
    "channel": "Gate Smashers",
    "length": "11:20"
   },
   "en": {
    "id": "aircAruvnKk",
    "title": "But what is a neural network? | Deep learning chapter 1",
    "channel": "3Blue1Brown",
    "length": "18:40"
   }
  }
 ],
 "quant-arith": [
  {
   "q": "percentage tricks successive percentage change",
   "article": {
    "url": "https://www.indiabix.com/aptitude/percentage/",
    "title": "Percentage - Aptitude Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "bvsp6VhW67E",
    "title": "Percentage (प्रतिशत) | Successive Increase & Decrease | Percentage Trick | Rakesh Yadav Sir #ssc",
    "channel": "Rakesh Yadav",
    "length": "22:25"
   }
  },
  {
   "q": "profit loss discount tricks",
   "article": {
    "url": "https://www.indiabix.com/aptitude/profit-and-loss/",
    "title": "Profit and Loss - Aptitude Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "aqh71QY6-1w",
    "title": "5 Chapter 1 Trick | Profit and Loss/Discount/Number System/Percentage/Population-Based Questions",
    "channel": "Dear Sir",
    "length": "18:02"
   }
  },
  {
   "q": "simple interest compound interest tricks",
   "article": {
    "url": "https://www.indiabix.com/aptitude/compound-interest/",
    "title": "Compound Interest - Aptitude Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "_r_w2i1tfJ8",
    "title": "CI and SI Short Tricks in Hindi | Compound interest Problems/tricks in hindi | SSC CGL KVS NVS LDC",
    "channel": "Dear Sir",
    "length": "14:42"
   }
  },
  {
   "q": "ratio proportion partnership averages",
   "article": {
    "url": "https://www.indiabix.com/aptitude/ratio-and-proportion/",
    "title": "Ratio and Proportion - Aptitude Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "P9t1qBSf4-U",
    "title": "Ratio and Proportion Tricks | Ratio and proportion Concept/Trick/Method in Hindi | CAT, UPSC, CTET",
    "channel": "Dear Sir",
    "length": "23:07"
   }
  },
  {
   "q": "mixture alligation",
   "article": {
    "url": "https://www.indiabix.com/aptitude/alligation-or-mixture/",
    "title": "Alligation or Mixture - Aptitude Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "5GqW9H-L544",
    "title": "Mixture & Alligation By Aditya Patel Sir | ESB/Vyapam, SSC, Railway, Bank 2026 | Live From Classroom",
    "channel": "The WiNNERS Institute",
    "length": "2:01:50"
   }
  }
 ],
 "quant-tsd": [
  {
   "q": "time and work pipes cistern tricks",
   "article": {
    "url": "https://www.indiabix.com/aptitude/time-and-work/",
    "title": "Time and Work - Aptitude Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "x3SEYdBUGaA",
    "title": "Pipe and Cisterns Problems Tricks | Pipe and Tanki Shortcuts and Tricks | DSSSB, CTET, Bank PO",
    "channel": "Dear Sir",
    "length": "19:49"
   }
  },
  {
   "q": "speed distance time average speed",
   "article": {
    "url": "https://www.indiabix.com/aptitude/time-and-distance/",
    "title": "Time and Distance - Aptitude Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "v8iJmT-jbUA",
    "title": "RRB Group D 2025 | Maths Average Speed Tricks & Concepts | Most Expected Maths Questions | Sahil Sir",
    "channel": "Quick Tricks By Sahil Sir",
    "length": "32:20"
   }
  },
  {
   "q": "boats and streams trains problems",
   "article": {
    "url": "https://www.indiabix.com/aptitude/boats-and-streams/",
    "title": "Boats and Streams - Aptitude Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "4HRLswVPOG8",
    "title": "Boat And Stream | Boat And Stream Problems Tricks/Concept/Formula/Short Trick/Shortcut | In Hindi",
    "channel": "Dear Sir",
    "length": "24:34"
   }
  }
 ],
 "quant-di": [
  {
   "q": "number series tricks bank exam",
   "article": {
    "url": "https://www.indiabix.com/logical-reasoning/number-series/",
    "title": "Number Series - Logical Reasoning Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "PpDVuMsD8-4",
    "title": "Number Series Tricks (Missing + Wrong) | 5 Marks पक्के in 2 Mins | Bank Foundation 2026",
    "channel": "Adda247 Bank Exams",
    "length": "1:21:39"
   }
  },
  {
   "q": "simplification approximation tricks",
   "article": {
    "url": "https://www.indiabix.com/aptitude/simplification/",
    "title": "Simplification - Aptitude Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "FDjNjVyQYHA",
    "title": "Simplification Tricks | Simplification Tricks in Maths for SSC CGL/Bank Exams |Simplification in hin",
    "channel": "Dear Sir",
    "length": "19:19"
   }
  },
  {
   "q": "quadratic equation bank exam tricks",
   "article": {
    "url": "https://www.indiabix.com/aptitude/simplification/",
    "title": "Simplification - Aptitude Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "nXLdCjqFGZU",
    "title": "99% Students Don’t Know This Quadratic Trick 😱 | Solve in Seconds | Bank Exams | Maths by Sumit Sir",
    "channel": "Maths by Sumit Verma",
    "length": "5:09"
   }
  },
  {
   "q": "data interpretation bank exam",
   "article": {
    "url": "https://www.indiabix.com/data-interpretation/table-charts/",
    "title": "Table Charts - Data Interpretation Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "P8SEwRA_mVE",
    "title": "Data Interpretation short tricks hindi || जिंदगी भर याद रहेगा ये क्लास।",
    "channel": "maths masti",
    "length": "24:49"
   }
  }
 ],
 "reason-puzzle": [
  {
   "q": "seating arrangement circular linear",
   "article": {
    "url": "https://www.indiabix.com/verbal-reasoning/seating-arrangement/",
    "title": "Seating Arrangement - Verbal Reasoning Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "5_h3cTa5PrQ",
    "title": "CUET 2026 | SEATING ARRANGEMENT | CLASS 11 | REASONING TRICKS |QUESTIONS/SOLUTIONS",
    "channel": "Dear Sir",
    "length": "29:50"
   }
  },
  {
   "q": "floor puzzle box puzzle bank exam",
   "article": {
    "url": "https://www.geeksforgeeks.org/aptitude/puzzles/",
    "title": "Puzzles",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "xesTquAvnRY",
    "title": "Floor Based Puzzles in One Shot | Prelims + Mains | Reasoning बोले तो Sanjay Sir 🔥",
    "channel": "ART OF REASONING",
    "length": "2:45:39"
   }
  },
  {
   "q": "syllogism possibility cases",
   "article": {
    "url": "https://www.indiabix.com/logical-reasoning/logical-deduction/",
    "title": "Logical Deduction - Logical Reasoning Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "uow-ohpGj6k",
    "title": "Syllogism Possibility CASE in HINDI for SBI PO and Clerk",
    "channel": "Current Affairs Funda (Aptitude & LR )",
    "length": "23:51"
   }
  },
  {
   "q": "inequality reasoning tricks",
   "article": {
    "url": "https://www.geeksforgeeks.org/maths/inequalities/",
    "title": "Inequalities in Maths",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "A-43Yzhnaqg",
    "title": "Inequality | Complete Chapter Revision | 20 Min Show | Careerwill Offline | By Bharat Bhushan Sir",
    "channel": "Careerwill Offline",
    "length": "19:35"
   }
  }
 ],
 "reason-verbal": [
  {
   "q": "alphanumeric series reasoning",
   "article": {
    "url": "https://www.indiabix.com/logical-reasoning/letter-and-symbol-series/",
    "title": "Letter and Symbol Series - Logical Reasoning Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "mkPyF-h58vA",
    "title": "SSC CGL 2026 Reasoning Classes | SSC CGL 2026 Reasoning Alphanumeric Series #1 | By Sahil Tiwari Sir",
    "channel": "Adda247 SSC CGL ",
    "length": "1:54:21"
   }
  },
  {
   "q": "coding decoding reasoning tricks",
   "article": {
    "url": "https://www.geeksforgeeks.org/aptitude/coding-decoding/",
    "title": "Coding Decoding - Solved Questions and Answers",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "_Wyi4cCvJZE",
    "title": "coding decoding reasoning trick in hindi | कोडिंग डिकोडिंग की धमाकेदार ट्रिक",
    "channel": "Competition Guru",
    "length": "45:46"
   }
  },
  {
   "q": "blood relation reasoning",
   "article": {
    "url": "https://www.indiabix.com/verbal-reasoning/blood-relation-test/",
    "title": "Blood Relation Test - Verbal Reasoning Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "cDIGUiDBY8Y",
    "title": "Blood Relation Reasoning Trick In Hindi Rakt Sambandh इशारे वाले प्रश्न Pointing Relationship |",
    "channel": "Competition Guru",
    "length": "16:28"
   }
  },
  {
   "q": "direction sense reasoning",
   "article": {
    "url": "https://www.indiabix.com/verbal-reasoning/direction-sense-test/",
    "title": "Direction Sense Test - Verbal Reasoning Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "M9qnJBXSis0",
    "title": "CUET 2026 | Direction Test | Direction Reasoning Tricks | Direction/Distance/Sense Test | Score 100%",
    "channel": "Dear Sir",
    "length": "48:11"
   }
  }
 ],
 "eng-grammar": [
  {
   "q": "subject verb agreement rules",
   "article": {
    "url": "https://www.indiabix.com/verbal-ability/spotting-errors/",
    "title": "Spotting Errors - Verbal Ability Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "zfbUzWqsH74",
    "title": "Subject Verb Agreement | Tricks/Rules/Concept in English Grammar | Grammar Subject verb Agreement",
    "channel": "Dear Sir",
    "length": "24:40"
   },
   "en": {
    "id": "EK0hIv-S4vQ",
    "title": "SUBJECT - VERB AGREEMENT in 15 Minutes by Ananya Ma'am | English With Ananya",
    "channel": "English with Ananya",
    "length": "15:48"
   }
  },
  {
   "q": "articles prepositions tenses english grammar",
   "article": {
    "url": "https://www.indiabix.com/verbal-ability/sentence-improvement/",
    "title": "Sentence Improvement - Verbal Ability Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "2hlnMQKPdE8",
    "title": "Articles In English Grammar | Use of A/AN/THE | Class 10/11/12 | Full Explanation",
    "channel": "Dear Sir",
    "length": "23:09"
   }
  },
  {
   "q": "error spotting english bank exam",
   "article": {
    "url": "https://www.indiabix.com/verbal-ability/spotting-errors/",
    "title": "Spotting Errors - Verbal Ability Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "xFGUTzBlAP8",
    "title": "Error Detection And Correction | Spotting Errors | Rules/Concepts/English | Error Detection In Hindi",
    "channel": "Dear Sir",
    "length": "33:02"
   }
  },
  {
   "q": "cloze test fillers bank exam",
   "article": {
    "url": "https://www.indiabix.com/verbal-ability/closet-test/",
    "title": "Closet Test - Verbal Ability Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "d6t4DxCQfGU",
    "title": "🔥 10 MOST IMP Sets अनुच्छेद में रिक्त स्थान की पूर्ति [Hindi Cloze Tests] for RRB PO Hindi | Harshal",
    "channel": "Learning Capsules - Harshal Agrawal",
    "length": "2:19:05"
   }
  }
 ],
 "eng-rc": [
  {
   "q": "reading comprehension tricks bank exam",
   "article": {
    "url": "https://www.indiabix.com/verbal-ability/comprehension/",
    "title": "Comprehension - Verbal Ability Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "WmdXydIYhec",
    "title": "Reading Comprehension | UPSC Hindi CSAT 2025 | VisionIAS",
    "channel": "Vision IAS Hindi",
    "length": "1:30:31"
   }
  },
  {
   "q": "synonyms antonyms idioms one word substitution",
   "article": {
    "url": "https://www.indiabix.com/verbal-ability/synonyms/",
    "title": "Synonyms - Verbal Ability Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "aFfq-XvMwVI",
    "title": "NDA English: Idioms & Phrases, Synonyms, Antonyms, One Word Substitution & Foreign Words",
    "channel": "Defence Wallah",
    "length": "2:04:41"
   }
  },
  {
   "q": "para jumbles tricks",
   "article": {
    "url": "https://www.indiabix.com/verbal-ability/ordering-of-sentences/",
    "title": "Ordering of Sentences - Verbal Ability Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "dhr--LXxFCg",
    "title": "Sentence Rearrangement Tricks | FOR CUET, SSC, CAT | Para Jumbled Sentences Tricks | Dear Sir",
    "channel": "Dear Sir",
    "length": "19:22"
   }
  },
  {
   "q": "how to read editorial newspaper english",
   "article": {
    "url": "https://www.indiabix.com/verbal-ability/comprehension/",
    "title": "Comprehension - Verbal Ability Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "VtZ5rzLnBX8",
    "title": "How to Read The Hindu? Hindi Medium Students के लिए Special | Vishal Parihar",
    "channel": "Bankers Way by Unacademy",
    "length": "14:36"
   },
   "en": {
    "id": "Cgrx472pXfM",
    "title": "How to read the editorial section ? | Best way to improve your English | Nimisha Bansal",
    "channel": "NIMISHA BANSAL",
    "length": "12:35"
   }
  }
 ],
 "prog-python": [
  {
   "q": "python data types mutable immutable slicing",
   "hi": {
    "id": "k7OTRmVrw7w",
    "title": "Lec-5: Data Types in Python 🐍 | Various Data Types with Execution 💻",
    "channel": "Gate Smashers",
    "length": "8:17"
   },
   "en": {
    "id": "gOMW_n2-2Mw",
    "title": "Python lists, sets, and tuples explained 🍍",
    "channel": "Bro Code",
    "length": "15:06"
   }
  },
  {
   "q": "python functions default arguments lambda list comprehension",
   "hi": {
    "id": "uhvljGKWges",
    "title": "Lec-62: List Comprehension in Python 🐍 with Execution | Best Python Tutorials for Beginners",
    "channel": "Gate Smashers",
    "length": "5:36"
   },
   "en": {
    "id": "m2uURZxex3c",
    "title": "Python default arguments are awesome! 👍",
    "channel": "Bro Code",
    "length": "6:07"
   }
  },
  {
   "q": "python classes objects inheritance",
   "hi": {
    "id": "Z36vGeuT4L0",
    "title": "[Hindi] Inheritance In Python oops | Object Oriented Programming In Python Tutorial #7",
    "channel": "CodeWithHarry",
    "length": "8:47"
   },
   "en": {
    "id": "4SO3sScshvA",
    "title": "Inheritance in Python | Python Tutorials for Beginners #lec89",
    "channel": "Jenny's Lectures CS IT",
    "length": "27:20"
   }
  },
  {
   "q": "exception handling try except finally python java checked unchecked",
   "article": {
    "url": "https://www.geeksforgeeks.org/java/java-checked-vs-unchecked-exceptions/",
    "title": "Java Checked vs Unchecked Exceptions",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "q1nUqsiYMqQ",
    "title": "[Hindi] Try, Except, Else and Finally in python explained | Advanced python tutorials in Hindi",
    "channel": "CodeWithHarry",
    "length": "9:01"
   },
   "en": {
    "id": "6SPDvPK38tw",
    "title": "#63 Python Tutorial for Beginners | Exception Handling",
    "channel": "Telusko",
    "length": "15:59"
   }
  }
 ],
 "dbms-adv": [
  {
   "q": "stored procedure cursor in sql",
   "article": {
    "url": "https://www.geeksforgeeks.org/sql/what-is-stored-procedures-in-sql/",
    "title": "SQL Stored Procedures",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "2ege5FiH6Go",
    "title": "Lec-138: What is Cursor in PL-SQL with example",
    "channel": "Gate Smashers",
    "length": "12:15"
   },
   "en": {
    "id": "oagHZwY9JJY",
    "title": "MySQL: STORED PROCEDURES",
    "channel": "Bro Code",
    "length": "8:02"
   }
  },
  {
   "q": "trigger in dbms",
   "article": {
    "url": "https://www.geeksforgeeks.org/sql/sql-trigger-student-database/",
    "title": "SQL Triggers",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "qr8QIZRHDaY",
    "title": "Sql Triggers🔫 Real Life Example | SQL Interview♟ Questions🎯",
    "channel": "Gate Smashers",
    "length": "8:53"
   },
   "en": {
    "id": "FttzCZICGpQ",
    "title": "Triggers in dbms | DBMS | Lec-42 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "7:35"
   }
  },
  {
   "q": "distributed database fragmentation two phase commit",
   "article": {
    "url": "https://www.geeksforgeeks.org/dbms/distributed-database-system/",
    "title": "Distributed Database System",
    "site": "GeeksforGeeks"
   },
   "en": {
    "id": "W-TadPbi--A",
    "title": "Two phase Commit Protocol | Transaction | Distributed Systems | Lec-61 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "5:45"
   }
  },
  {
   "q": "nosql database types acid vs base",
   "article": {
    "url": "https://www.geeksforgeeks.org/nosql/types-of-nosql-databases/",
    "title": "Types of NoSQL Databases",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "6kfaqOJejSE",
    "title": "Lec-23: ACID vs BASE in System Design",
    "channel": "Gate Smashers",
    "length": "5:21"
   },
   "en": {
    "id": "qrwhdNf51aU",
    "title": "BASE properties of NoSQL database",
    "channel": "Perfect Computer Engineer",
    "length": "5:23"
   }
  }
 ],
 "eng-descriptive": [
  {
   "q": "essay writing bank exam descriptive",
   "hi": {
    "id": "ZAAXLtpmGoU",
    "title": "DESCRIPTIVE WRITING | Essay & Letter Writing में आएंगे 100% marks | IBPS | SBI PO | NIMISHA BANSAL",
    "channel": "NIMISHA BANSAL",
    "length": "30:20"
   }
  },
  {
   "q": "precis writing comprehension descriptive english",
   "article": {
    "url": "https://www.indiabix.com/verbal-ability/comprehension/",
    "title": "Comprehension - Verbal Ability Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "Q5pEbFy5yA8",
    "title": "precise writing in english| precise how to write | precise writing in hindi | precise how to write",
    "channel": "Easy Easy English ",
    "length": "8:11"
   }
  },
  {
   "q": "ibps so mains descriptive english tips",
   "article": {
    "url": "https://www.indiabix.com/verbal-ability/comprehension/",
    "title": "Comprehension - Verbal Ability Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "cYDkcDLQ28E",
    "title": "IBPS PO Mains 2025 Descriptive Paper Preparation | 🤫Examiner's Secret Format for IBPS PO Descriptive",
    "channel": "The ALFA Banker",
    "length": "26:06"
   }
  }
 ],
 "cg": [
  {
   "q": "raster scan random scan frame buffer computer graphics",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-science-fundamentals/raster-scan-displays/",
    "title": "Raster-Scan Displays",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "47vz2MMvRcs",
    "title": "Raster Scan Display Explained in Hindi | Computer Graphics (CG) @GateSmashers",
    "channel": "Gate Smashers",
    "length": "6:11"
   },
   "en": {
    "id": "lTvXNy4HIy4",
    "title": "Random Scan Display | CG | Computer Graphics | Lec-06 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "4:47"
   }
  },
  {
   "q": "bresenham line drawing algorithm",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/bresenhams-line-generation-algorithm/",
    "title": "Bresenham’s Line Generation Algorithm",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "1NoeDbSsscI",
    "title": "Bresenham Line Drawing Algorithm | Easiest Explanation with Numerical Example @GateSmashers",
    "channel": "Gate Smashers",
    "length": "8:40"
   },
   "en": {
    "id": "RGB-wlatStc",
    "title": "Bresenham's Line Drawing Algorithm",
    "channel": "Abdul Bari",
    "length": "43:39"
   }
  },
  {
   "q": "2d transformation homogeneous coordinates",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-graphics/computer-graphics-homogeneous-coordinates/",
    "title": "Computer Graphics Homogeneous Coordinates",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "VnXFmuRbSzg",
    "title": "Homogeneous Coordinates in Computer Graphics | 2D & 3D Transformation Explained",
    "channel": "Gate Smashers",
    "length": "5:38"
   }
  },
  {
   "q": "cohen sutherland line clipping",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/line-clipping-set-1-cohen-sutherland-algorithm/",
    "title": "Line Clipping | Set 1 (Cohen–Sutherland Algorithm)",
    "site": "GeeksforGeeks"
   },
   "en": {
    "id": "21drINjp2dg",
    "title": "Cohen Sutherland Line Clipping Example | CG | Computer Graphics | Lec-35 | Bhanu priya",
    "channel": "Education 4u",
    "length": "13:04"
   }
  },
  {
   "q": "bezier curve z buffer computer graphics",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-graphics/z-buffer-depth-buffer-method/",
    "title": "Z-Buffer or Depth-Buffer method",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "JZutixUiCEE",
    "title": "91- Z Buffer Algorithm Or Depth Buffer Algorithm In Computer Graphics In Hindi | Z Buffer Algorithm",
    "channel": "TutorialsSpace- Er. Deepak Garg",
    "length": "24:10"
   },
   "en": {
    "id": "FqDNXXgS5dw",
    "title": "Z Buffer | Method | CG | Computer Graphics | Lec-53 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "11:23"
   }
  }
 ],
 "optimization": [
  {
   "q": "linear programming graphical method",
   "article": {
    "url": "https://www.geeksforgeeks.org/maths/linear-programming/",
    "title": "Linear Programming",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "ku1KSgBfzs4",
    "title": "Lec-1 Graphical Method In Linear Programming Problem || For Unique Solution || In Hindi",
    "channel": "Start Practicing",
    "length": "17:19"
   },
   "en": {
    "id": "Bzzqx1F23a8",
    "title": "Linear Programming",
    "channel": "The Organic Chemistry Tutor",
    "length": "33:20"
   }
  },
  {
   "q": "simplex method duality",
   "article": {
    "url": "https://www.geeksforgeeks.org/maths/linear-programming/",
    "title": "Linear Programming",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "mOsJbsb3zbQ",
    "title": "Simplex method | LPP on Simplex method in hindi | optimization technique (easy way)",
    "channel": "KK  Sir ki classes",
    "length": "22:36"
   },
   "en": {
    "id": "H0sBZdjuego",
    "title": "Duality in Linear Programming | Primal to Dual Conversion | LPP",
    "channel": "Dr.Gajendra Purohit",
    "length": "32:21"
   }
  },
  {
   "q": "transportation problem vogel approximation method",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/transportation-problem-set-1-introduction/",
    "title": "Transportation Problem | Set 1 (Introduction)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "kiDZjlSSlFw",
    "title": "Lec-23 Vogel's Approximation Method Transportation Problem || In Hindi || Operation Research",
    "channel": "Start Practicing",
    "length": "18:15"
   },
   "en": {
    "id": "9fL0g_cZX9s",
    "title": "Transportation Problem | VAM Method | Vogel's Approximation method",
    "channel": "Dr.Gajendra Purohit",
    "length": "25:22"
   }
  },
  {
   "q": "assignment problem hungarian method",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/hungarian-algorithm-assignment-problem-set-1-introduction/",
    "title": "Hungarian Algorithm for Assignment Problem (Introduction and Implementation)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "I3CNzKUFINY",
    "title": "Lec-29 Assignment Problem Hungarian Method | In Hindi | Operation Research",
    "channel": "Start Practicing",
    "length": "23:30"
   }
  },
  {
   "q": "pert cpm critical path",
   "article": {
    "url": "https://www.geeksforgeeks.org/project-mgmt/software-engineering-critical-path-method/",
    "title": "Critical Path Method for Project management",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "N_3wIn1mMKI",
    "title": "PERT VS. CPM IN HINDI | Concept | Difference | Project Planning & Evaluation | BBA/MBA | ppt",
    "channel": "Sonu Singh - PPT wale",
    "length": "6:25"
   },
   "en": {
    "id": "mgC2S6nalD0",
    "title": "PERT and CPM in Operation Research, PERT and CPM in project management, Project meaning, QTM",
    "channel": "DWIVEDI GUIDANCE",
    "length": "19:27"
   }
  }
 ],
 "syssoft": [
  {
   "q": "two pass assembler",
   "article": {
    "url": "https://www.geeksforgeeks.org/compiler-design/introduction-of-assembler/",
    "title": "Introduction of Assembler",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "oA47qZm-o3M",
    "title": "Design Of 2-PASS Assembler Explained in Hindi ll System Programming And Operating System",
    "channel": "5 Minutes Engineering",
    "length": "3:25"
   }
  },
  {
   "q": "macro processor",
   "article": {
    "url": "https://www.geeksforgeeks.org/compiler-design/macro-processor/",
    "title": "Macro Processor",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "Z_aS4IU89e4",
    "title": "Macro Definition ll Calling a Macro ll Expansion of Macro Explained with Examples in Hindi",
    "channel": "5 Minutes Engineering",
    "length": "6:02"
   }
  },
  {
   "q": "loader types relocation",
   "article": {
    "url": "https://www.geeksforgeeks.org/cpp/loader-in-c-c/",
    "title": "Loader in C/C++",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "j7VU5A8ajSA",
    "title": "Linker & Loader with example",
    "channel": "Gate Smashers",
    "length": "9:54"
   },
   "en": {
    "id": "4XQfhJP_nXE",
    "title": "SP 5: Part 1: Loaders & Types of Loaders (Compile-Go Loader, General Loader)",
    "channel": "CS & IT Tutorials by Vrushali 👩‍🎓",
    "length": "12:43"
   }
  },
  {
   "q": "static vs dynamic linking linker",
   "article": {
    "url": "https://www.geeksforgeeks.org/operating-systems/static-and-dynamic-linking-in-operating-systems/",
    "title": "Static and Dynamic Linking in Operating Systems",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "j7VU5A8ajSA",
    "title": "Linker & Loader with example",
    "channel": "Gate Smashers",
    "length": "9:54"
   },
   "en": {
    "id": "DgJzFLKEUb8",
    "title": "L6.6: Static linking vs Dynamic linking and Static loading vs Dynamic loading",
    "channel": "Success GATEway",
    "length": "16:36"
   }
  }
 ],
 "cn-mobile": [
  {
   "q": "cellular concept frequency reuse handoff",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/frequency-reuse/",
    "title": "Frequency Reuse",
    "site": "GeeksforGeeks"
   },
   "en": {
    "id": "ioj6F1v59yw",
    "title": "Mobile Communication - Frequency Reuse - Cell Splitting - Handoff Procedure",
    "channel": "EzEd Channel",
    "length": "3:27"
   }
  },
  {
   "q": "gsm architecture",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/gsm-in-wireless-communication/",
    "title": "GSM in Wireless Communication",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "oBiGDhnRl8M",
    "title": "GSM Architecture (Mobile Communication / Computation) Easiest Explanation Ever in Hindi",
    "channel": "5 Minutes Engineering",
    "length": "6:44"
   },
   "en": {
    "id": "t8a4GjVnqR8",
    "title": "GSM Architecture | MC | Mobile Computing | Lec- 08 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "22:48"
   }
  },
  {
   "q": "1g 2g 3g 4g 5g mobile generations",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/generations-of-wireless-communication/",
    "title": "Generations of Wireless Communication",
    "site": "GeeksforGeeks"
   },
   "en": {
    "id": "kxOUCDjHg_Q",
    "title": "1g 2g 3g 4g 5g technology | MC | Mobile Computing | Lec- 05 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "12:44"
   }
  },
  {
   "q": "manet routing protocols aodv",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/introduction-of-mobile-ad-hoc-network-manet/",
    "title": "Introduction of Mobile Ad hoc Network (MANET)",
    "site": "GeeksforGeeks"
   },
   "en": {
    "id": "pikq1B8mrn0",
    "title": "AODV routing protocol | Reactive | Example | Adhoc Networks | Lec-22 | Bhanu Priya",
    "channel": "Education 4u",
    "length": "12:29"
   }
  }
 ],
 "ai-advanced": [
  {
   "q": "strips planning artificial intelligence",
   "article": {
    "url": "https://www.geeksforgeeks.org/artificial-intelligence/strips-in-ai/",
    "title": "STRIPS in AI",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "WlG0H0u8aCg",
    "title": "Goal Stack Planning ll Pickup, Putdown,Stack,Unstack,Precondition And Actions Explained With Example",
    "channel": "5 Minutes Engineering",
    "length": "6:34"
   },
   "en": {
    "id": "9UKAkyNpgDE",
    "title": "STandford Research Institute Problem Solver - STRIPS, Problem solver in Artificial Intelligence",
    "channel": "D Sumathi",
    "length": "9:57"
   }
  },
  {
   "q": "natural language processing phases",
   "article": {
    "url": "https://www.geeksforgeeks.org/machine-learning/phases-of-natural-language-processing-nlp/",
    "title": "Phases of Natural Language Processing (NLP)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "bPpwZxasJo0",
    "title": "Lec-36: Natural Language Processing in Artificial Intelligence in Hindi | NLP with Demo and Examples",
    "channel": "Gate Smashers",
    "length": "17:18"
   },
   "en": {
    "id": "CMrHM8a3hqw",
    "title": "Natural Language Processing In 5 Minutes | What Is NLP And How Does It Work? | Simplilearn",
    "channel": "Simplilearn",
    "length": "5:29"
   }
  },
  {
   "q": "genetic algorithm crossover mutation",
   "article": {
    "url": "https://www.geeksforgeeks.org/dsa/genetic-algorithms/",
    "title": "Genetic Algorithms",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "8yHacuE_wcA",
    "title": "Mutation in Genetic Algorithm ll Mutation Techniques Explained with Examples in Hindi",
    "channel": "5 Minutes Engineering",
    "length": "5:13"
   },
   "en": {
    "id": "InVJWW_NzFY",
    "title": "Genetic Algorithm with Solved Example(Selection,Crossover,Mutation)",
    "channel": "btech tutorial",
    "length": "11:45"
   }
  },
  {
   "q": "perceptron backpropagation expert system",
   "article": {
    "url": "https://www.geeksforgeeks.org/machine-learning/backpropagation-in-neural-network/",
    "title": "Backpropagation in Neural Network",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "rvxd13IHx1Y",
    "title": "Lec-48: Understanding Single Layer Perceptron (SLP) with Example | Machine Learning",
    "channel": "Gate Smashers",
    "length": "15:04"
   },
   "en": {
    "id": "tUoUdOdTkRw",
    "title": "#1 Solved Example Back Propagation Algorithm Multi-Layer Perceptron Network by Dr. Mahesh Huddar",
    "channel": "Mahesh Huddar",
    "length": "14:31"
   }
  }
 ],
 "p1-teaching": [
  {
   "q": "levels of teaching memory understanding reflective ugc net"
  },
  {
   "q": "learner characteristics ugc net paper 1",
   "hi": {
    "id": "gn0mv5_D3lE",
    "title": "9. Learner's Characteristics | UGC-NET Paper 1 | Bharat Kumar",
    "channel": "Kumar Bharat - UGC-NET",
    "length": "15:42"
   }
  },
  {
   "q": "methods of teaching ugc net paper 1",
   "hi": {
    "id": "oECQ3myznXw",
    "title": "UGC-NET Paper-1 Demo| Teaching Aptitude (Hindi)| dr.ram mishra sir",
    "channel": "RAHI Adhyayan Dhaam",
    "length": "1:13:21"
   }
  },
  {
   "q": "evaluation system ugc net paper 1",
   "hi": {
    "id": "C5tkTTmtueY",
    "title": "10. Types of Evaluations | UGC-NET Paper 1 | Bharat Kumar",
    "channel": "Kumar Bharat - UGC-NET",
    "length": "27:14"
   }
  }
 ],
 "p1-research": [
  {
   "q": "types of research ugc net paper 1",
   "hi": {
    "id": "eIAmdW8yFjU",
    "title": "9. Types of Samples | Research Aptitude | UGC-NET Paper 1 | Bharat Kumar",
    "channel": "Kumar Bharat - UGC-NET",
    "length": "36:03"
   }
  },
  {
   "q": "research methods steps of research ugc net",
   "article": {
    "url": "https://www.geeksforgeeks.org/maths/hypothesis/",
    "title": "Hypothesis | Definition, Meaning and Examples",
    "site": "GeeksforGeeks"
   }
  },
  {
   "q": "sampling methods ugc net paper 1",
   "article": {
    "url": "https://www.geeksforgeeks.org/data-science/methods-of-sampling/",
    "title": "Methods of Sampling",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "eGHGJplmeZk",
    "title": "Research Methodology | Sampling Probability and Non probability sampling in hindi",
    "channel": "Study Lovers Kapil Gangwani",
    "length": "12:53"
   }
  },
  {
   "q": "research ethics plagiarism apa ugc net",
   "hi": {
    "id": "5--ssYqyWoE",
    "title": "What is Plagiarism? Types of Plagiarism-What is Not Plagiarism?",
    "channel": "Management Tutorials",
    "length": "9:29"
   }
  }
 ],
 "p1-comm": [
  {
   "q": "reading comprehension ugc net paper 1",
   "article": {
    "url": "https://www.indiabix.com/verbal-ability/comprehension/",
    "title": "Comprehension - Verbal Ability Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "lRqZhhfJ5kw",
    "title": "1. How to improve Reading Skills | Reading Comprehension | UGC-NET Paper 1 | Bharat Kumar",
    "channel": "Kumar Bharat - UGC-NET",
    "length": "12:24"
   }
  },
  {
   "q": "communication models ugc net paper 1",
   "hi": {
    "id": "RyLyo6Fh8JA",
    "title": "UGC NET Paper 1 | Communication UGC NET Paper 1 | Communication Models UGC NET Paper 1 By Anshika",
    "channel": "UGC NET Testbook",
    "length": "9:17"
   }
  },
  {
   "q": "barriers of communication ugc net",
   "article": {
    "url": "https://www.geeksforgeeks.org/business-studies/barriers-to-effective-communication/",
    "title": "Barriers to Effective Communication",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "DaxSJv6p0ew",
    "title": "Barriers Of Communication | Types Of Communication Barriers | हिन्दी में |",
    "channel": "Accounting Seekho",
    "length": "9:36"
   }
  }
 ],
 "p1-reasoning": [
  {
   "q": "mathematical aptitude ugc net paper 1",
   "article": {
    "url": "https://www.indiabix.com/aptitude/average/",
    "title": "Average - Aptitude Questions and Answers",
    "site": "IndiaBix"
   }
  },
  {
   "q": "series coding ugc net paper 1",
   "article": {
    "url": "https://www.indiabix.com/logical-reasoning/number-series/",
    "title": "Number Series - Logical Reasoning Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "Sl9F_HWa6AE",
    "title": "5. Number Series | Maths and Reasoning | UGC-NET Paper 1 | Bharat Kumar",
    "channel": "Kumar Bharat - UGC-NET",
    "length": "20:28"
   }
  },
  {
   "q": "logical reasoning square of opposition ugc net",
   "article": {
    "url": "https://www.indiabix.com/logical-reasoning/logical-deduction/",
    "title": "Logical Deduction - Logical Reasoning Questions and Answers",
    "site": "IndiaBix"
   }
  },
  {
   "q": "indian logic pramanas ugc net",
   "hi": {
    "id": "_m_5HIFwK6g",
    "title": "4. Types of Pramanas | Indian Logic | Logical Reasoning | UGC-NET Paper 1 | Bharat Kumar",
    "channel": "Kumar Bharat - UGC-NET",
    "length": "31:20"
   }
  },
  {
   "q": "data interpretation ugc net paper 1",
   "article": {
    "url": "https://www.indiabix.com/data-interpretation/table-charts/",
    "title": "Table Charts - Data Interpretation Questions and Answers",
    "site": "IndiaBix"
   },
   "hi": {
    "id": "E0lmBPZA_Kk",
    "title": "UGC NET Paper 1 | Data Interpretation UGC NET Paper 1 | DI For UGC NET PYQs By Priti Mam",
    "channel": "UGC NET Testbook",
    "length": "2:15:55"
   }
  }
 ],
 "p1-ict": [
  {
   "q": "ict ugc net paper 1 abbreviations",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/internet-intranet-and-extranet/",
    "title": "Internet, Intranet and Extranet",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "gZmnxznvNXc",
    "title": "UGC NET Paper 1 | ICT UGC NET Paper 1 | ICT Full Form UGC NET Paper 1 ICT By Rajat Sir",
    "channel": "Testbook NET JRF",
    "length": "34:15"
   }
  },
  {
   "q": "swayam nptel ndli digital initiatives higher education",
   "hi": {
    "id": "gaLHgUpOayQ",
    "title": "NPTEL Complete Guide 2026 🔥 | Courses | Internships | Certificates | Exams | Goodies | Domain 🥇",
    "channel": "Mayank Yadav",
    "length": "13:32"
   }
  },
  {
   "q": "ict governance ugc net paper 1",
   "article": {
    "url": "https://www.geeksforgeeks.org/computer-networks/e-governance/",
    "title": "E-Governance",
    "site": "GeeksforGeeks"
   }
  }
 ],
 "p1-env": [
  {
   "q": "sdg sustainable development ugc net paper 1",
   "hi": {
    "id": "--DQddAM9eo",
    "title": "Sustainable Development | SDG Goal | Environment | Episode-3 | CUET 2025 | Drishti CUET Hindi",
    "channel": "Drishti CUET",
    "length": "6:12"
   }
  },
  {
   "q": "pollution ugc net paper 1",
   "article": {
    "url": "https://www.geeksforgeeks.org/chemistry/environmental-pollution/",
    "title": "Environmental Pollution : Effects, Types of Environmental Pollution and their Causes",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "U6JJ70bQPIc",
    "title": "2. Air Pollution and its types - People & Environment | UGC NET Paper 1 | By Bharat Kumar",
    "channel": "Kumar Bharat - UGC-NET",
    "length": "56:51"
   }
  },
  {
   "q": "disaster management ugc net paper 1",
   "article": {
    "url": "https://www.geeksforgeeks.org/ssc-banking/disaster-management-in-india/",
    "title": "Disaster Management in India",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "_Zq6bso2u0M",
    "title": "Complete Disaster Management UPSC + all PYQs | HIT Series + One Pager HIT Notes | UPSC Mains 2025",
    "channel": "ThinQ IAS by Paras Chitkara",
    "length": "1:52:29"
   }
  },
  {
   "q": "environmental protocols conventions ugc net",
   "hi": {
    "id": "BFqZfFmFgqU",
    "title": "All Important Environmental Conventions & Protocols | Convention and Protocol | Rishabh Sir",
    "channel": "StudyIQ PCS",
    "length": "54:23"
   }
  }
 ],
 "p1-hes": [
  {
   "q": "ancient indian universities nalanda takshashila ugc net"
  },
  {
   "q": "commissions higher education india ugc net",
   "article": {
    "url": "https://www.geeksforgeeks.org/upsc/kothari-commission/",
    "title": "Kothari Commission (1964-66)",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "aLKjZGoJyNw",
    "title": "UGC NET June 2024 Paper 1 | Higher Education- All Commissions UGC NET Paper 1 | Toshiba Shukla",
    "channel": "Unacademy Live NTA UGC NET",
    "length": "1:27:33"
   }
  },
  {
   "q": "regulatory bodies higher education ugc net",
   "hi": {
    "id": "HE3qJQH-THo",
    "title": "4. Higher Education Framework in India - Higher Education | UGC NET Paper 1 | By Bharat Kumar",
    "channel": "Kumar Bharat - UGC-NET",
    "length": "21:14"
   }
  },
  {
   "q": "nep 2020 higher education ugc net",
   "article": {
    "url": "https://www.geeksforgeeks.org/upsc/national-education-policy-2020/",
    "title": "National Education Policy 2020",
    "site": "GeeksforGeeks"
   },
   "hi": {
    "id": "_RxChUKBFbo",
    "title": "7. National Education Policy - 2020 - Higher Education | UGC NET Paper 1 | By Bharat Kumar",
    "channel": "Kumar Bharat - UGC-NET",
    "length": "21:15"
   }
  }
 ]
};

// full-syllabus lessons
import { LESSON_LINKS_SYLLABUS } from "./lessons-syllabus";
Object.assign(LESSON_LINKS, LESSON_LINKS_SYLLABUS);

// every lesson video fits its lesson time (long full lectures replaced or removed)
import { applyVideoFixes } from "./video-fixes";
applyVideoFixes(LESSON_LINKS);
