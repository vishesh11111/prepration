import { AR_OPTIONS, type Pack } from "../types";

/** TOC, compiler, discrete maths, engineering maths, AI basics, English. */
export const QB_THEORY: Pack = {
  questions: [
    // TOC
    ["toc", "Minimum number of states in a DFA over {0, 1} accepting binary numbers divisible by 3:", ["2", "3", "4", "5"], 1, "States track the remainder 0, 1, 2.", "num"],
    ["toc", "Which language is NOT regular?", ["a*b*", "Strings with an even number of a's", "{aⁿbⁿ | n ≥ 0}", "(ab)*"], 2, "aⁿbⁿ needs unbounded counting (pumping lemma)."],
    ["toc", "Match the machine with the language class:\n(a) Finite automaton (b) Pushdown automaton (c) Linear bounded automaton (d) Turing machine\n(i) Context-sensitive (ii) Recursively enumerable (iii) Regular (iv) Context-free", ["a-iii, b-iv, c-i, d-ii", "a-iv, b-iii, c-i, d-ii", "a-iii, b-i, c-iv, d-ii", "a-iii, b-iv, c-ii, d-i"], 0, "Chomsky hierarchy: Type 3 FA, Type 2 PDA, Type 1 LBA, Type 0 TM.", "match"],
    ["toc", "Consider the statements:\nI. Regular languages are closed under complement.\nII. Context-free languages are closed under intersection.\nIII. The halting problem is undecidable.\nWhich are correct?", ["I and II only", "I and III only", "II and III only", "All three"], 1, "CFLs are NOT closed under intersection (or complement).", "stmt"],
    ["toc", `Assertion (A): Every NFA can be converted to an equivalent DFA.\nReason (R): The subset construction builds DFA states from sets of NFA states.`, AR_OPTIONS, 0, "Subset construction is the proof — R explains A.", "ar"],
    ["toc", "An NFA with 4 states can have at most how many states in its equivalent DFA (subset construction)?", ["4", "8", "16", "32"], 2, "2⁴ = 16 subsets.", "num"],
    ["toc", "Number of strings of length 3 over the alphabet {a, b}:", ["6", "8", "9", "3"], 1, "2³ = 8.", "num"],
    ["toc", "The regular expression (0 + 1)*1 denotes:", ["Strings starting with 1", "Strings ending with 1", "Strings with exactly one 1", "Strings with no 1"], 1, "Anything followed by a final 1."],
    ["toc", "A grammar is ambiguous if some string has:", ["No derivation", "More than one parse tree", "Only a rightmost derivation", "An ε-production"], 1, "Two distinct parse trees (or leftmost derivations)."],
    ["toc", "Arrange from least to most powerful:\n1. Turing machine  2. DFA  3. DPDA  4. NPDA", ["2, 3, 4, 1", "2, 4, 3, 1", "3, 2, 4, 1", "2, 3, 1, 4"], 0, "DFA < DPDA < NPDA < TM.", "order"],

    // compiler
    ["compiler", "Number of tokens in: if (x >= 10) y = x * 2;", ["10", "11", "12", "13"], 2, "if ( x >= 10 ) y = x * 2 ; → 12 tokens.", "num"],
    ["compiler", "Arrange the compiler phases:\n1. Semantic analysis  2. Lexical analysis  3. Code generation  4. Syntax analysis", ["2, 4, 1, 3", "4, 2, 1, 3", "2, 1, 4, 3", "2, 4, 3, 1"], 0, "Lexical → syntax → semantic → (IR, optimisation) → code generation.", "order"],
    ["compiler", "Match:\n(a) Lexical analyser (b) Parser (c) Semantic analyser (d) Code optimiser\n(i) Type checking (ii) Builds the parse tree (iii) Removes redundant code (iv) Produces tokens", ["a-iv, b-ii, c-i, d-iii", "a-ii, b-iv, c-i, d-iii", "a-iv, b-i, c-ii, d-iii", "a-iv, b-ii, c-iii, d-i"], 0, "Each phase's main job.", "match"],
    ["compiler", "Consider the statements:\nI. LL(1) parsing requires a grammar without left recursion.\nII. LALR(1) has the same number of states as SLR(1).\nIII. CLR(1) is less powerful than SLR(1).\nWhich are correct?", ["I and II only", "I and III only", "II and III only", "All three"], 0, "CLR(1) is the MOST powerful of the LR family listed.", "stmt"],
    ["compiler", `Assertion (A): Merging CLR(1) states into LALR(1) can introduce reduce–reduce conflicts.\nReason (R): States with the same core but different look-aheads are combined.`, AR_OPTIONS, 0, "Combining look-ahead sets can make two reductions apply on the same symbol — R explains A.", "ar"],
    ["compiler", "Grammar S → aSb | ε. FOLLOW(S) is:", ["{a}", "{b, $}", "{a, b}", "{$}"], 1, "S is followed by b (inside aSb) and by $ (start symbol).", "num"],
    ["compiler", "Three-address code for a = b * c + b * c after common sub-expression elimination needs how many multiplications?", ["0", "1", "2", "3"], 1, "t1 = b * c; a = t1 + t1 — one multiplication.", "num"],
    ["compiler", "Replacing x = 2 * 3.14 by x = 6.28 at compile time is:", ["Strength reduction", "Constant folding", "Loop unrolling", "Dead-code elimination"], 1, "Computing constant expressions at compile time = constant folding."],
    ["compiler", "Which data structure stores identifiers and their attributes during compilation?", ["Parse tree", "Symbol table", "Stack only", "Heap"], 1, "The symbol table is shared by all phases."],
    ["compiler", "YACC generates which kind of parser?", ["LL(1)", "LALR(1)", "Recursive descent", "Operator precedence"], 1, "YACC/Bison produce LALR(1) parsers."],

    // discrete
    ["discrete", "Number of reflexive relations on a set of 4 elements:", ["2¹²", "2¹⁶", "2⁸", "2⁶"], 0, "2^(n² − n) = 2^(16 − 4) = 2¹².", "num"],
    ["discrete", "How many integers from 1 to 100 are divisible by 3 or 5?", ["47", "53", "33", "50"], 0, "33 + 20 − 6 = 47.", "num"],
    ["discrete", "p → q is logically equivalent to:", ["q → p", "¬p → ¬q", "¬q → ¬p", "p ∧ ¬q"], 2, "The contrapositive is equivalent to the implication."],
    ["discrete", "A connected planar graph has 8 vertices and 12 edges. Number of faces:", ["4", "6", "8", "10"], 1, "V − E + F = 2 → 8 − 12 + F = 2 → F = 6.", "num"],
    ["discrete", "Consider the statements:\nI. A connected graph has an Euler circuit iff every vertex has even degree.\nII. K₅ is planar.\nIII. Every tree with n vertices has n − 1 edges.\nWhich are correct?", ["I and II only", "I and III only", "II and III only", "All three"], 1, "K₅ is not planar (Kuratowski).", "stmt"],
    ["discrete", `Assertion (A): Among any 13 people, at least two were born in the same month.\nReason (R): By the pigeonhole principle, 13 objects in 12 boxes force some box to hold at least two.`, AR_OPTIONS, 0, "Direct application of the pigeonhole principle — R explains A.", "ar"],
    ["discrete", "Match:\n(a) Reflexive + symmetric + transitive (b) Reflexive + antisymmetric + transitive (c) One-one and onto (d) Closure, associativity, identity, inverse\n(i) Partial order (ii) Group (iii) Equivalence relation (iv) Bijection", ["a-iii, b-i, c-iv, d-ii", "a-i, b-iii, c-iv, d-ii", "a-iii, b-iv, c-i, d-ii", "a-iii, b-i, c-ii, d-iv"], 0, "Standard definitions.", "match"],
    ["discrete", "The number of ways to choose 3 people from 8 is:", ["24", "56", "336", "512"], 1, "8C3 = 56.", "num"],
    ["discrete", "A group of order 15 can have a subgroup of order:", ["4", "5", "6", "7"], 1, "By Lagrange, subgroup orders divide 15: 1, 3, 5, 15.", "num"],
    ["discrete", "The chromatic number of a bipartite graph with at least one edge is:", ["1", "2", "3", "4"], 1, "Two colours suffice for the two parts."],

    // engmath
    ["engmath", "Eigenvalues of [[2, 0], [0, 5]] are:", ["2 and 5", "0 and 7", "2 and 0", "7 and 10"], 0, "For a diagonal matrix, eigenvalues are the diagonal entries.", "num"],
    ["engmath", "A 3×3 matrix has eigenvalues 1, 2, 3. Its determinant is:", ["6", "5", "3", "0"], 0, "Determinant = product of eigenvalues = 6.", "num"],
    ["engmath", "Two dice are thrown. Probability that the sum is 7:", ["1/6", "1/12", "5/36", "7/36"], 0, "6 favourable outcomes out of 36.", "num"],
    ["engmath", "For a Poisson distribution with mean 4, the variance is:", ["2", "4", "16", "8"], 1, "Mean = variance = λ for Poisson.", "num"],
    ["engmath", "Consider the statements:\nI. If rank(A) < rank([A|b]), the system Ax = b has no solution.\nII. A singular matrix has a zero eigenvalue.\nIII. The trace equals the sum of eigenvalues.\nWhich are correct?", ["I and II only", "II and III only", "I and III only", "All three"], 3, "All three are standard results.", "stmt"],
    ["engmath", `Assertion (A): f(x) = x² has a minimum at x = 0.\nReason (R): f'(0) = 0 and f''(0) > 0.`, AR_OPTIONS, 0, "The second-derivative test proves the minimum — R explains A.", "ar"],
    ["engmath", "The value of lim(x→0) (sin x)/x is:", ["0", "1", "∞", "Does not exist"], 1, "Standard limit = 1.", "num"],
    ["engmath", "Binomial distribution with n = 10 and p = 0.3 has mean and variance:", ["3 and 2.1", "3 and 0.9", "7 and 2.1", "0.3 and 3"], 0, "Mean np = 3; variance np(1 − p) = 2.1.", "num"],
    ["engmath", "∫₀² x dx equals:", ["1", "2", "4", "0"], 1, "x²/2 from 0 to 2 = 2.", "num"],
    ["engmath", "P(A) = 0.5, P(B) = 0.4, A and B independent. P(A ∪ B) =", ["0.9", "0.7", "0.2", "0.6"], 1, "0.5 + 0.4 − 0.2 = 0.7.", "num"],

    // AI basics
    ["ai-basics", "A* is optimal when the heuristic is:", ["Overestimating", "Admissible (never overestimates)", "Zero only", "Random"], 1, "Admissible heuristics guarantee optimality (with tree search)."],
    ["ai-basics", "Match:\n(a) BFS (b) DFS (c) Uniform-cost search (d) Iterative deepening\n(i) Expands the cheapest path first (ii) Uses a queue (iii) Repeated depth-limited DFS (iv) Uses a stack", ["a-ii, b-iv, c-i, d-iii", "a-iv, b-ii, c-i, d-iii", "a-ii, b-i, c-iv, d-iii", "a-ii, b-iv, c-iii, d-i"], 0, "Standard uninformed search strategies.", "match"],
    ["ai-basics", "Fuzzy values: A = 0.6, B = 0.3. A AND B, A OR B, NOT A =", ["0.3, 0.6, 0.4", "0.18, 0.9, 0.4", "0.6, 0.3, 0.4", "0.3, 0.9, 0.6"], 0, "AND = min, OR = max, NOT = 1 − μ.", "num"],
    ["ai-basics", "Consider the statements:\nI. Alpha–beta pruning changes the minimax result.\nII. Forward chaining is data-driven.\nIII. A single perceptron can learn XOR.\nWhich are correct?", ["II only", "I and II only", "II and III only", "All three"], 0, "Alpha–beta gives the same result as minimax; a perceptron cannot learn XOR.", "stmt"],
    ["ai-basics", `Assertion (A): Iterative deepening search is often preferred for large search spaces.\nReason (R): It has BFS's completeness for unit costs with DFS's linear memory.`, AR_OPTIONS, 0, "R gives exactly its advantages — R explains A.", "ar"],
    ["ai-basics", "In A*, a node has g = 4 and h = 7. Its f value is:", ["3", "11", "28", "7"], 1, "f = g + h = 11.", "num"],
    ["ai-basics", "Which learning type uses rewards and penalties from the environment?", ["Supervised", "Unsupervised", "Reinforcement", "Semi-supervised"], 2, "Reinforcement learning maximises cumulative reward."],
    ["ai-basics", "The Turing test (1950) evaluates whether a machine can:", ["Compute faster than humans", "Exhibit behaviour indistinguishable from a human in conversation", "Solve NP-complete problems", "Learn without data"], 1, "Proposed by Alan Turing as the 'imitation game'."],
    ["ai-basics", "PEAS stands for:", ["Performance, Environment, Actuators, Sensors", "Plan, Execute, Act, Sense", "Perception, Effect, Action, State", "Problem, Environment, Agent, Solution"], 0, "PEAS describes the task environment of an agent."],
    ["ai-basics", "Which search is NOT complete in infinite-depth spaces?", ["BFS", "DFS", "Iterative deepening", "Uniform-cost (positive costs)"], 1, "DFS can descend forever along an infinite branch."],

    // English
    ["eng-grammar", "Choose the correct sentence:", ["Each of the students have submitted the form.", "Each of the students has submitted the form.", "Each of the student has submitted the form.", "Each of the students submitting the form."], 1, "'Each' takes a singular verb; 'of the students' is plural after 'of'."],
    ["eng-grammar", "Fill in: 'He has been working here ___ 2019.'", ["for", "since", "from", "by"], 1, "'Since' with a point of time; 'for' with a period."],
    ["eng-grammar", "Choose the correct article: '___ honest officer is respected.'", ["A", "An", "The", "No article"], 1, "'Honest' starts with a vowel sound (silent h)."],
    ["eng-grammar", "Find the error: 'No sooner did he reach the station (A) / when the train (B) / left the platform (C) / no error (D)'", ["A", "B", "C", "D"], 1, "'No sooner … than', not 'when'."],
    ["eng-grammar", "Choose the correct sentence:", ["Neither the manager nor the clerks was present.", "Neither the manager nor the clerks were present.", "Neither the manager or the clerks were present.", "Neither the manager nor the clerks is present."], 1, "With neither…nor the verb agrees with the nearer subject (clerks)."],
    ["eng-grammar", "Fill in: 'Despite the heavy rain, the match was ___ on time.'", ["cancelled", "completed", "abandoned", "postponed"], 1, "'Despite' signals contrast — the match went ahead."],
    ["eng-grammar", "Choose the correctly spelt word:", ["Accomodation", "Accommodation", "Acommodation", "Accommodaton"], 1, "Double c, double m."],
    ["eng-grammar", "Arrange to form a sentence:\n1. the bank  2. approved  3. the loan  4. yesterday", ["1, 2, 3, 4", "3, 2, 1, 4", "4, 1, 3, 2", "1, 3, 2, 4"], 0, "'The bank approved the loan yesterday.'", "order"],
    ["eng-rc", "Synonym of 'METICULOUS':", ["Careless", "Precise", "Lazy", "Quick"], 1, "Meticulous = showing great attention to detail."],
    ["eng-rc", "Antonym of 'SCARCE':", ["Rare", "Abundant", "Little", "Short"], 1, "Scarce ↔ abundant."],
    ["eng-rc", "Meaning of the idiom 'to bite the bullet':", ["To eat quickly", "To face a difficult situation bravely", "To start a fight", "To shoot"], 1, "Accept something unpleasant with courage."],
    ["eng-rc", "One-word substitute for 'a person who can speak many languages':", ["Linguist", "Polyglot", "Bilingual", "Orator"], 1, "Polyglot = knows many languages."],
    ["eng-rc", "Match the word with its meaning:\n(a) Benevolent (b) Ephemeral (c) Lucid (d) Frugal\n(i) Clear (ii) Short-lived (iii) Kind (iv) Economical", ["a-iii, b-ii, c-i, d-iv", "a-ii, b-iii, c-i, d-iv", "a-iii, b-i, c-ii, d-iv", "a-iv, b-ii, c-i, d-iii"], 0, "Benevolent kind, ephemeral short-lived, lucid clear, frugal economical.", "match"],
    ["eng-rc", "Arrange into a paragraph:\nA. However, many villages still lack connectivity.\nB. Digital payments have grown rapidly in India.\nC. This drive aims to train one crore citizens.\nD. The government launched a digital literacy drive.", ["B, A, D, C", "B, D, A, C", "A, B, D, C", "D, C, B, A"], 0, "Opening B → contrast A → response D → 'This drive' C.", "order"],
    ["eng-rc", "In reading comprehension, an option that is true in real life but NOT stated in the passage should be:", ["Chosen", "Rejected", "Chosen if it sounds formal", "Chosen if it is the longest"], 1, "Answer only from the passage — out-of-scope options are wrong."],
    ["eng-rc", "'Ubiquitous' means:", ["Rare", "Present everywhere", "Unique", "Hidden"], 1, "Ubiquitous = found everywhere."],
  ],
};
