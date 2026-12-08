/**
 * Article links for the full-syllabus lessons (packs/syllabus-*.ts), aligned 1:1 with their lesson steps.
 * Every URL was fetched and returned HTTP 200 (Dec 2026). Lesson videos come from the subject playlists.
 */
import type { LessonLinks } from "./lessons";

export const LESSON_LINKS_SYLLABUS: Record<string, LessonLinks[]> = {
 "coa-arith": [
  {
   "q": "gray code bcd hamming code",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Hamming_code",
    "title": "Hamming code",
    "site": "Wikipedia"
   }
  },
  {
   "q": "2's complement overflow",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Two%27s_complement",
    "title": "Two's complement",
    "site": "Wikipedia"
   }
  },
  {
   "q": "ieee 754 floating point",
   "article": {
    "url": "https://en.wikipedia.org/wiki/IEEE_754",
    "title": "IEEE 754",
    "site": "Wikipedia"
   }
  },
  {
   "q": "booth multiplication algorithm",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Booth%27s_multiplication_algorithm",
    "title": "Booth's multiplication algorithm",
    "site": "Wikipedia"
   }
  },
  {
   "q": "restoring division carry lookahead adder",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Carry-lookahead_adder",
    "title": "Carry-lookahead adder",
    "site": "Wikipedia"
   }
  }
 ],
 "coa-micro": [
  {
   "q": "register transfer language",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Register-transfer_level",
    "title": "Register-transfer level",
    "site": "Wikipedia"
   }
  },
  {
   "q": "micro operations arithmetic logic shift",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Bitwise_operation",
    "title": "Bitwise operation",
    "site": "Wikipedia"
   }
  },
  {
   "q": "mano basic computer instruction cycle",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Instruction_cycle",
    "title": "Instruction cycle",
    "site": "Wikipedia"
   }
  },
  {
   "q": "microprogrammed control unit",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Microcode",
    "title": "Microcode",
    "site": "Wikipedia"
   }
  },
  {
   "q": "stack machine zero address instruction",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Stack_machine",
    "title": "Stack machine",
    "site": "Wikipedia"
   }
  },
  {
   "q": "8085 8086 microprocessor architecture",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Intel_8086",
    "title": "Intel 8086",
    "site": "Wikipedia"
   }
  }
 ],
 "coa-parallel": [
  {
   "q": "memory interfacing associative memory",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Content-addressable_memory",
    "title": "Content-addressable memory",
    "site": "Wikipedia"
   }
  },
  {
   "q": "asynchronous data transfer handshaking daisy chain",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Daisy_chain_(electrical_engineering)",
    "title": "Daisy chain (electrical engineering)",
    "site": "Wikipedia"
   }
  },
  {
   "q": "flynn taxonomy vector processor amdahl",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Flynn%27s_taxonomy",
    "title": "Flynn's taxonomy",
    "site": "Wikipedia"
   }
  },
  {
   "q": "cache coherence mesi multiprocessor",
   "article": {
    "url": "https://en.wikipedia.org/wiki/MESI_protocol",
    "title": "MESI protocol",
    "site": "Wikipedia"
   }
  }
 ],
 "cn-physical": [
  {
   "q": "nyquist shannon channel capacity",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Shannon%E2%80%93Hartley_theorem",
    "title": "Shannon–Hartley theorem",
    "site": "Wikipedia"
   }
  },
  {
   "q": "transmission propagation delay bandwidth delay product",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Bandwidth-delay_product",
    "title": "Bandwidth-delay product",
    "site": "Wikipedia"
   }
  },
  {
   "q": "line coding manchester nrz",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Manchester_code",
    "title": "Manchester code",
    "site": "Wikipedia"
   }
  },
  {
   "q": "multiplexing fdm tdm wdm spread spectrum",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Multiplexing",
    "title": "Multiplexing",
    "site": "Wikipedia"
   }
  },
  {
   "q": "circuit switching packet switching virtual circuit",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Packet_switching",
    "title": "Packet switching",
    "site": "Wikipedia"
   }
  }
 ],
 "cn-advanced": [
  {
   "q": "hdlc ppp bit stuffing",
   "article": {
    "url": "https://en.wikipedia.org/wiki/High-Level_Data_Link_Control",
    "title": "High-Level Data Link Control",
    "site": "Wikipedia"
   }
  },
  {
   "q": "cdma walsh code tdma fdma",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Code-division_multiple_access",
    "title": "Code-division multiple access",
    "site": "Wikipedia"
   }
  },
  {
   "q": "ip fragmentation multicast igmp",
   "article": {
    "url": "https://en.wikipedia.org/wiki/IP_fragmentation",
    "title": "IP fragmentation",
    "site": "Wikipedia"
   }
  },
  {
   "q": "token bucket leaky bucket qos",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Token_bucket",
    "title": "Token bucket",
    "site": "Wikipedia"
   }
  },
  {
   "q": "berkeley sockets api",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Berkeley_sockets",
    "title": "Berkeley sockets",
    "site": "Wikipedia"
   }
  }
 ],
 "os-advanced": [
  {
   "q": "microkernel monolithic system call",
   "article": {
    "url": "https://en.wikipedia.org/wiki/System_call",
    "title": "System call",
    "site": "Wikipedia"
   }
  },
  {
   "q": "inter process communication pipes message passing",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Inter-process_communication",
    "title": "Inter-process communication",
    "site": "Wikipedia"
   }
  },
  {
   "q": "rate monotonic earliest deadline first",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Rate-monotonic_scheduling",
    "title": "Rate-monotonic scheduling",
    "site": "Wikipedia"
   }
  },
  {
   "q": "working set model memory mapped file",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Working_set",
    "title": "Working set",
    "site": "Wikipedia"
   }
  },
  {
   "q": "access control matrix capability list",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Access_control_matrix",
    "title": "Access control matrix",
    "site": "Wikipedia"
   }
  },
  {
   "q": "hypervisor type 1 type 2 virtualization",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Hypervisor",
    "title": "Hypervisor",
    "site": "Wikipedia"
   }
  }
 ],
 "os-linux": [
  {
   "q": "linux completely fair scheduler",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Completely_Fair_Scheduler",
    "title": "Completely Fair Scheduler",
    "site": "Wikipedia"
   }
  },
  {
   "q": "linux file permissions chmod",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Chmod",
    "title": "chmod",
    "site": "Wikipedia"
   }
  },
  {
   "q": "windows nt architecture ntfs",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Architecture_of_Windows_NT",
    "title": "Architecture of Windows NT",
    "site": "Wikipedia"
   }
  },
  {
   "q": "distributed file system nfs lamport clock",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Lamport_timestamp",
    "title": "Lamport timestamp",
    "site": "Wikipedia"
   }
  }
 ],
 "dbms-theory": [
  {
   "q": "3 tier architecture database",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Multitier_architecture",
    "title": "Multitier architecture",
    "site": "Wikipedia"
   }
  },
  {
   "q": "enhanced er model specialization generalization",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Enhanced_entity%E2%80%93relationship_model",
    "title": "Enhanced entity–relationship model",
    "site": "Wikipedia"
   }
  },
  {
   "q": "tuple relational calculus",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Tuple_relational_calculus",
    "title": "Tuple relational calculus",
    "site": "Wikipedia"
   }
  },
  {
   "q": "query optimization join algorithms",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Query_optimization",
    "title": "Query optimization",
    "site": "Wikipedia"
   }
  },
  {
   "q": "bell lapadula model database security",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Bell%E2%80%93LaPadula_model",
    "title": "Bell–LaPadula model",
    "site": "Wikipedia"
   }
  }
 ],
 "ds-advanced": [
  {
   "q": "sparse matrix representation",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Sparse_matrix",
    "title": "Sparse matrix",
    "site": "Wikipedia"
   }
  },
  {
   "q": "threaded binary tree",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Threaded_binary_tree",
    "title": "Threaded binary tree",
    "site": "Wikipedia"
   }
  },
  {
   "q": "red black tree b star tree",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Red%E2%80%93black_tree",
    "title": "Red–black tree",
    "site": "Wikipedia"
   }
  },
  {
   "q": "disjoint set union find trie",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Disjoint-set_data_structure",
    "title": "Disjoint-set data structure",
    "site": "Wikipedia"
   }
  }
 ],
 "algo-advanced": [
  {
   "q": "comparison sort lower bound decision tree",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Comparison_sort",
    "title": "Comparison sort",
    "site": "Wikipedia"
   }
  },
  {
   "q": "ford fulkerson max flow min cut",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Ford%E2%80%93Fulkerson_algorithm",
    "title": "Ford–Fulkerson algorithm",
    "site": "Wikipedia"
   }
  },
  {
   "q": "kmp string matching",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Knuth%E2%80%93Morris%E2%80%93Pratt_algorithm",
    "title": "Knuth–Morris–Pratt algorithm",
    "site": "Wikipedia"
   }
  },
  {
   "q": "euclidean algorithm modular exponentiation fft",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Euclidean_algorithm",
    "title": "Euclidean algorithm",
    "site": "Wikipedia"
   }
  },
  {
   "q": "approximation algorithm randomized algorithm",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Approximation_algorithm",
    "title": "Approximation algorithm",
    "site": "Wikipedia"
   }
  }
 ],
 "toc-advanced": [
  {
   "q": "arden theorem regular expression",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Arden%27s_rule",
    "title": "Arden's rule",
    "site": "Wikipedia"
   }
  },
  {
   "q": "moore machine mealy machine",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Mealy_machine",
    "title": "Mealy machine",
    "site": "Wikipedia"
   }
  },
  {
   "q": "chomsky normal form greibach cyk",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Chomsky_normal_form",
    "title": "Chomsky normal form",
    "site": "Wikipedia"
   }
  },
  {
   "q": "linear bounded automaton context sensitive",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Linear_bounded_automaton",
    "title": "Linear bounded automaton",
    "site": "Wikipedia"
   }
  },
  {
   "q": "rice theorem post correspondence problem",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Rice%27s_theorem",
    "title": "Rice's theorem",
    "site": "Wikipedia"
   }
  }
 ],
 "compiler-backend": [
  {
   "q": "attribute grammar s attributed l attributed",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Attribute_grammar",
    "title": "Attribute grammar",
    "site": "Wikipedia"
   }
  },
  {
   "q": "activation record call stack",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Call_stack",
    "title": "Call stack",
    "site": "Wikipedia"
   }
  },
  {
   "q": "parameter passing evaluation strategy scoping",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Evaluation_strategy",
    "title": "Evaluation strategy",
    "site": "Wikipedia"
   }
  },
  {
   "q": "basic block flow graph dag",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Basic_block",
    "title": "Basic block",
    "site": "Wikipedia"
   }
  },
  {
   "q": "data flow analysis live variables",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Data-flow_analysis",
    "title": "Data-flow analysis",
    "site": "Wikipedia"
   }
  },
  {
   "q": "register allocation graph coloring",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Register_allocation",
    "title": "Register allocation",
    "site": "Wikipedia"
   }
  }
 ],
 "discrete-adv": [
  {
   "q": "mathematical induction",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Mathematical_induction",
    "title": "Mathematical induction",
    "site": "Wikipedia"
   }
  },
  {
   "q": "recurrence relation characteristic equation",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Recurrence_relation",
    "title": "Recurrence relation",
    "site": "Wikipedia"
   }
  },
  {
   "q": "generating function stars and bars",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Generating_function",
    "title": "Generating function",
    "site": "Wikipedia"
   }
  },
  {
   "q": "ring integral domain field group homomorphism",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Ring_(mathematics)",
    "title": "Ring (mathematics)",
    "site": "Wikipedia"
   }
  },
  {
   "q": "quine mccluskey algorithm",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Quine%E2%80%93McCluskey_algorithm",
    "title": "Quine–McCluskey algorithm",
    "site": "Wikipedia"
   }
  }
 ],
 "engmath-adv": [
  {
   "q": "lu decomposition",
   "article": {
    "url": "https://en.wikipedia.org/wiki/LU_decomposition",
    "title": "LU decomposition",
    "site": "Wikipedia"
   }
  },
  {
   "q": "mean value theorem rolle",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Mean_value_theorem",
    "title": "Mean value theorem",
    "site": "Wikipedia"
   }
  },
  {
   "q": "definite integral properties",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Integral",
    "title": "Integral",
    "site": "Wikipedia"
   }
  },
  {
   "q": "standard deviation variance",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Standard_deviation",
    "title": "Standard deviation",
    "site": "Wikipedia"
   }
  }
 ],
 "se-advanced": [
  {
   "q": "requirements engineering elicitation",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Requirements_engineering",
    "title": "Requirements engineering",
    "site": "Wikipedia"
   }
  },
  {
   "q": "software design patterns gof",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Software_design_pattern",
    "title": "Software design pattern",
    "site": "Wikipedia"
   }
  },
  {
   "q": "mccall quality model iso 9126",
   "article": {
    "url": "https://en.wikipedia.org/wiki/ISO/IEC_9126",
    "title": "ISO/IEC 9126",
    "site": "Wikipedia"
   }
  },
  {
   "q": "risk management rmmm earned value",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Earned_value_management",
    "title": "Earned value management",
    "site": "Wikipedia"
   }
  },
  {
   "q": "mtbf mttr availability software reliability",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Mean_time_between_failures",
    "title": "Mean time between failures",
    "site": "Wikipedia"
   }
  }
 ],
 "prog-lang": [
  {
   "q": "programming paradigm binding time",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Programming_paradigm",
    "title": "Programming paradigm",
    "site": "Wikipedia"
   }
  },
  {
   "q": "backus naur form ebnf",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Extended_Backus%E2%80%93Naur_form",
    "title": "Extended Backus–Naur form",
    "site": "Wikipedia"
   }
  },
  {
   "q": "strong and weak typing type system",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Strong_and_weak_typing",
    "title": "Strong and weak typing",
    "site": "Wikipedia"
   }
  },
  {
   "q": "garbage collection reference counting",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Garbage_collection_(computer_science)",
    "title": "Garbage collection (computer science)",
    "site": "Wikipedia"
   }
  },
  {
   "q": "java servlet jsp life cycle",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Jakarta_Servlet",
    "title": "Jakarta Servlet",
    "site": "Wikipedia"
   }
  }
 ],
 "cg-advanced": [
  {
   "q": "midpoint ellipse algorithm",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Midpoint_circle_algorithm",
    "title": "Midpoint circle algorithm",
    "site": "Wikipedia"
   }
  },
  {
   "q": "flood fill boundary fill scan line",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Flood_fill",
    "title": "Flood fill",
    "site": "Wikipedia"
   }
  },
  {
   "q": "3d rotation matrix transformation",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Rotation_matrix",
    "title": "Rotation matrix",
    "site": "Wikipedia"
   }
  },
  {
   "q": "bezier curve b spline",
   "article": {
    "url": "https://en.wikipedia.org/wiki/B%C3%A9zier_curve",
    "title": "Bézier curve",
    "site": "Wikipedia"
   }
  },
  {
   "q": "phong shading gouraud illumination",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Phong_reflection_model",
    "title": "Phong reflection model",
    "site": "Wikipedia"
   }
  }
 ],
 "ai-knowledge": [
  {
   "q": "frames scripts conceptual dependency",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Conceptual_dependency_theory",
    "title": "Conceptual dependency theory",
    "site": "Wikipedia"
   }
  },
  {
   "q": "fuzzy set membership function",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Fuzzy_set",
    "title": "Fuzzy set",
    "site": "Wikipedia"
   }
  },
  {
   "q": "fuzzy inference mamdani defuzzification",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Defuzzification",
    "title": "Defuzzification",
    "site": "Wikipedia"
   }
  },
  {
   "q": "multi agent system bdi contract net",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Multi-agent_system",
    "title": "Multi-agent system",
    "site": "Wikipedia"
   }
  },
  {
   "q": "reinforcement learning q learning",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Q-learning",
    "title": "Q-learning",
    "site": "Wikipedia"
   }
  }
 ],
 "apt-spatial": [
  {
   "q": "mirror image water image reasoning",
   "article": {
    "url": "https://www.indiabix.com/non-verbal-reasoning/mirror-images/",
    "title": "Mirror Images",
    "site": "IndiaBix"
   }
  },
  {
   "q": "paper folding cutting reasoning",
   "article": {
    "url": "https://www.indiabix.com/non-verbal-reasoning/paper-cutting/",
    "title": "Paper Cutting",
    "site": "IndiaBix"
   }
  },
  {
   "q": "cube net dice reasoning",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Net_(polyhedron)",
    "title": "Net (polyhedron)",
    "site": "Wikipedia"
   }
  },
  {
   "q": "analogy classification reasoning",
   "article": {
    "url": "https://www.indiabix.com/verbal-reasoning/analogy/",
    "title": "Analogy",
    "site": "IndiaBix"
   }
  }
 ],
 "quant-misc": [
  {
   "q": "mensuration area volume formulas",
   "article": {
    "url": "https://www.indiabix.com/aptitude/volume-and-surface-area/",
    "title": "Volume and Surface Area",
    "site": "IndiaBix"
   }
  },
  {
   "q": "permutation and combination aptitude",
   "article": {
    "url": "https://www.indiabix.com/aptitude/permutation-and-combination/",
    "title": "Permutation and Combination",
    "site": "IndiaBix"
   }
  },
  {
   "q": "probability aptitude",
   "article": {
    "url": "https://www.indiabix.com/aptitude/probability/",
    "title": "Probability",
    "site": "IndiaBix"
   }
  },
  {
   "q": "problems on ages aptitude",
   "article": {
    "url": "https://www.indiabix.com/aptitude/problems-on-ages/",
    "title": "Problems on Ages",
    "site": "IndiaBix"
   }
  }
 ],
 "reason-misc": [
  {
   "q": "ranking order seating reasoning",
   "article": {
    "url": "https://www.indiabix.com/verbal-reasoning/seating-arrangement/",
    "title": "Seating Arrangement",
    "site": "IndiaBix"
   }
  },
  {
   "q": "machine input output reasoning",
   "article": {
    "url": "https://www.indiabix.com/verbal-reasoning/series-completion/",
    "title": "Series Completion",
    "site": "IndiaBix"
   }
  },
  {
   "q": "data sufficiency reasoning",
   "article": {
    "url": "https://www.indiabix.com/data-sufficiency/questions-and-answers/",
    "title": "Data Sufficiency",
    "site": "IndiaBix"
   }
  },
  {
   "q": "statement assumption conclusion",
   "article": {
    "url": "https://www.indiabix.com/logical-reasoning/statement-and-assumption/",
    "title": "Statement and Assumption",
    "site": "IndiaBix"
   }
  }
 ],
 "ga-banking": [
  {
   "q": "reserve bank of india functions",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Reserve_Bank_of_India",
    "title": "Reserve Bank of India",
    "site": "Wikipedia"
   }
  },
  {
   "q": "monetary policy committee repo crr slr",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Monetary_Policy_Committee_(India)",
    "title": "Monetary Policy Committee (India)",
    "site": "Wikipedia"
   }
  },
  {
   "q": "types of banks in india",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Banking_in_India",
    "title": "Banking in India",
    "site": "Wikipedia"
   }
  },
  {
   "q": "npa basel iii dicgc",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Non-performing_asset",
    "title": "Non-performing asset",
    "site": "Wikipedia"
   }
  },
  {
   "q": "upi neft rtgs imps",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Unified_Payments_Interface",
    "title": "Unified Payments Interface",
    "site": "Wikipedia"
   }
  }
 ],
 "ga-economy": [
  {
   "q": "gdp inflation cpi wpi india",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Economy_of_India",
    "title": "Economy of India",
    "site": "Wikipedia"
   }
  },
  {
   "q": "union budget fiscal deficit gst",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Union_budget_of_India",
    "title": "Union budget of India",
    "site": "Wikipedia"
   }
  },
  {
   "q": "sebi stock exchange money market",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Securities_and_Exchange_Board_of_India",
    "title": "Securities and Exchange Board of India",
    "site": "Wikipedia"
   }
  },
  {
   "q": "nabard sidbi imf world bank",
   "article": {
    "url": "https://en.wikipedia.org/wiki/National_Bank_for_Agriculture_and_Rural_Development",
    "title": "NABARD",
    "site": "Wikipedia"
   }
  },
  {
   "q": "government schemes pm kisan",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Pradhan_Mantri_Kisan_Samman_Nidhi",
    "title": "Pradhan Mantri Kisan Samman Nidhi",
    "site": "Wikipedia"
   }
  }
 ],
 "ga-insurance": [
  {
   "q": "principles of insurance types",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Insurance_in_India",
    "title": "Insurance in India",
    "site": "Wikipedia"
   }
  },
  {
   "q": "lic irdai history",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Life_Insurance_Corporation",
    "title": "Life Insurance Corporation",
    "site": "Wikipedia"
   }
  },
  {
   "q": "insurance terms reinsurance",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Reinsurance",
    "title": "Reinsurance",
    "site": "Wikipedia"
   }
  },
  {
   "q": "pmjjby pmsby schemes",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Pradhan_Mantri_Jeevan_Jyoti_Bima_Yojana",
    "title": "Pradhan Mantri Jeevan Jyoti Bima Yojana",
    "site": "Wikipedia"
   }
  }
 ],
 "gs-polity": [
  {
   "q": "constitution of india preamble",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Constitution_of_India",
    "title": "Constitution of India",
    "site": "Wikipedia"
   }
  },
  {
   "q": "fundamental rights dpsp duties",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Fundamental_rights_in_India",
    "title": "Fundamental rights in India",
    "site": "Wikipedia"
   }
  },
  {
   "q": "parliament of india lok sabha rajya sabha",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Parliament_of_India",
    "title": "Parliament of India",
    "site": "Wikipedia"
   }
  },
  {
   "q": "supreme court emergency amendments",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Supreme_Court_of_India",
    "title": "Supreme Court of India",
    "site": "Wikipedia"
   }
  }
 ],
 "gs-history": [
  {
   "q": "indus valley civilisation",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Indus_Valley_Civilisation",
    "title": "Indus Valley Civilisation",
    "site": "Wikipedia"
   }
  },
  {
   "q": "mughal empire delhi sultanate",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Mughal_Empire",
    "title": "Mughal Empire",
    "site": "Wikipedia"
   }
  },
  {
   "q": "revolt of 1857",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Indian_Rebellion_of_1857",
    "title": "Indian Rebellion of 1857",
    "site": "Wikipedia"
   }
  },
  {
   "q": "indian freedom struggle",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Indian_independence_movement",
    "title": "Indian independence movement",
    "site": "Wikipedia"
   }
  }
 ],
 "gs-geography": [
  {
   "q": "atmosphere layers",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Atmosphere_of_Earth",
    "title": "Atmosphere of Earth",
    "site": "Wikipedia"
   }
  },
  {
   "q": "geography of india rivers",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Geography_of_India",
    "title": "Geography of India",
    "site": "Wikipedia"
   }
  },
  {
   "q": "continents oceans",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Continent",
    "title": "Continent",
    "site": "Wikipedia"
   }
  },
  {
   "q": "national parks india",
   "article": {
    "url": "https://en.wikipedia.org/wiki/List_of_national_parks_of_India",
    "title": "List of national parks of India",
    "site": "Wikipedia"
   }
  }
 ],
 "gs-science": [
  {
   "q": "si units",
   "article": {
    "url": "https://en.wikipedia.org/wiki/International_System_of_Units",
    "title": "International System of Units",
    "site": "Wikipedia"
   }
  },
  {
   "q": "acids bases ph",
   "article": {
    "url": "https://en.wikipedia.org/wiki/PH",
    "title": "pH",
    "site": "Wikipedia"
   }
  },
  {
   "q": "human body",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Human_body",
    "title": "Human body",
    "site": "Wikipedia"
   }
  },
  {
   "q": "vitamins deficiency diseases",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Vitamin",
    "title": "Vitamin",
    "site": "Wikipedia"
   }
  }
 ],
 "gs-static": [
  {
   "q": "national symbols of india",
   "article": {
    "url": "https://en.wikipedia.org/wiki/National_symbols_of_India",
    "title": "National symbols of India",
    "site": "Wikipedia"
   }
  },
  {
   "q": "bharat ratna awards",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Bharat_Ratna",
    "title": "Bharat Ratna",
    "site": "Wikipedia"
   }
  },
  {
   "q": "united nations organisations",
   "article": {
    "url": "https://en.wikipedia.org/wiki/United_Nations",
    "title": "United Nations",
    "site": "Wikipedia"
   }
  }
 ],
 "quant-adv": [
  {
   "q": "algebraic identities",
   "article": {
    "url": "https://en.wikipedia.org/wiki/List_of_mathematical_identities",
    "title": "List of mathematical identities",
    "site": "Wikipedia"
   }
  },
  {
   "q": "triangle centroid circle",
   "article": {
    "url": "https://en.wikipedia.org/wiki/Triangle",
    "title": "Triangle",
    "site": "Wikipedia"
   }
  },
  {
   "q": "trigonometric identities",
   "article": {
    "url": "https://en.wikipedia.org/wiki/List_of_trigonometric_identities",
    "title": "List of trigonometric identities",
    "site": "Wikipedia"
   }
  }
 ]
};
