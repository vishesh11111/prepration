import type { Chapter } from "./types";

export const THEORY_BOOK: Record<string, Chapter> = {
  toc: {
    intro: "Theory of Computation studies what machines can and cannot compute. It carries good weight in UGC NET (unit 8) and GATE; questions test machine power, closure properties and decidability.",
    uses: ["Regular expressions in input validation (PAN, IFSC, email formats)", "Compilers' lexers are finite automata", "Knowing some problems are impossible to solve by any program (halting problem)"],
    sections: [
      {
        explain: "An alphabet Σ is a finite set of symbols; a string is a finite sequence of symbols (ε = empty string); a language is a set of strings. Regular expressions describe regular languages using union (+ or |), concatenation and Kleene star (* = zero or more).",
        example: "(a + b)*abb = all strings over {a, b} ending in 'abb'. An IFSC code pattern [A-Z]{4}0[A-Z0-9]{6} is a regular expression.",
      },
      {
        explain: "A DFA (deterministic finite automaton) has exactly one transition per state per symbol. An NFA may have zero, one or many (and ε-moves). They are equally powerful: every NFA can be converted to a DFA by subset construction (up to 2^n states for an n-state NFA). Every DFA can be minimised to a unique minimal DFA (merge equivalent states).",
        example: "A DFA for 'binary numbers divisible by 3' needs 3 states (remainders 0, 1, 2).",
      },
      {
        explain: "Regular languages are closed under union, concatenation, Kleene star, complement, intersection, difference and reversal. The pumping lemma proves a language is NOT regular: any long enough string must contain a part that can be repeated ('pumped') while staying in the language. Finite automata have no memory to count unboundedly.",
        example: "{aⁿbⁿ | n ≥ 0} is not regular — a DFA cannot remember how many a's it has seen.",
      },
      {
        explain: "A context-free grammar (CFG) has rules like A → α. A grammar is ambiguous if some string has two different parse trees (or leftmost derivations). CFLs are recognised by pushdown automata (PDA = finite automaton + stack). Non-deterministic PDAs are more powerful than deterministic ones.\nCFLs are closed under union, concatenation and star, but NOT under intersection or complement. Deterministic CFLs are closed under complement.",
        example: "S → aSb | ε generates aⁿbⁿ: the PDA pushes each a and pops one per b.",
      },
      {
        explain: "Chomsky hierarchy (each class contains the previous): Type 3 regular (finite automata) ⊂ Type 2 context-free (PDA) ⊂ Type 1 context-sensitive (linear bounded automata) ⊂ Type 0 recursively enumerable (Turing machines).\nA Turing machine has an infinite tape, a read/write head and states; it can compute anything a computer can (Church–Turing thesis). Recursive (decidable) languages: a TM always halts with yes/no; recursively enumerable: a TM halts on 'yes' instances but may run forever otherwise.",
        example: "{aⁿbⁿcⁿ} is context-sensitive, not context-free.",
      },
      {
        explain: "A problem is decidable if some algorithm always halts with the correct yes/no answer. The halting problem (does program P halt on input x?) is undecidable (Turing, 1936).\nFor regular languages, membership, emptiness, finiteness and equivalence are decidable. For CFLs, membership, emptiness and finiteness are decidable, but equivalence, ambiguity of a grammar and 'is L = Σ*' are undecidable. Rice's theorem: any non-trivial property of the language a TM recognises is undecidable.",
        example: "No antivirus can perfectly decide for every program whether it will ever do something malicious — a consequence of these results.",
      },
    ],
  },
  compiler: {
    intro: "Compiler design explains how source code becomes machine code. Questions cover phases, parsing (FIRST/FOLLOW, LL vs LR) and optimisation names.",
    uses: ["Every program you write is translated by a compiler or interpreter", "Code editors' syntax checking uses lexers and parsers", "SQL engines parse and optimise queries the same way"],
    sections: [
      {
        explain: "Phases of a compiler: lexical analysis → syntax analysis → semantic analysis → intermediate code generation → code optimisation → target code generation. The front end (analysis) depends on the source language; the back end (synthesis) on the machine. The symbol table (identifiers, types, scopes) is used by every phase; an error handler reports errors.\nRelated tools: interpreter (executes line by line), assembler (assembly → machine code), linker (joins object files and libraries), loader (puts the program in memory).",
        example: "In 'total = price * 2;' the lexer finds tokens id(total), =, id(price), *, num(2), ;.",
      },
      {
        explain: "Lexical analysis groups characters into tokens using regular expressions/finite automata. Token = category (identifier, keyword, number, operator); lexeme = the actual text; pattern = the rule describing the token. The lexer also removes whitespace and comments. Tools: LEX/Flex.",
        example: "In 'if x1 >= 10', tokens: keyword(if), id(x1), relop(>=), num(10) — 4 tokens.",
      },
      {
        explain: "Syntax analysis (parsing) checks grammar and builds a parse tree. Top-down parsers start from the start symbol: recursive descent and predictive LL(1), which uses FIRST and FOLLOW sets to build a parsing table. An LL(1) grammar must not be left-recursive or ambiguous and should be left-factored.\nRemove left recursion: A → Aα | β becomes A → βA′, A′ → αA′ | ε.",
        example: "E → E + T | T becomes E → T E′, E′ → + T E′ | ε.",
      },
      {
        explain: "Bottom-up (shift-reduce) parsers build the tree from the leaves, finding handles to reduce. LR family in increasing power: LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1) (canonical LR). LALR has as many states as SLR but nearly CLR's power — YACC/Bison generate LALR parsers. Conflicts: shift-reduce and reduce-reduce. Operator-precedence parsing handles expression grammars.",
        example: "If a grammar gives a shift-reduce conflict in SLR but not in LALR, use an LALR parser generator.",
      },
      {
        explain: "Syntax-directed translation attaches semantic rules to grammar productions. Synthesised attributes get values from children; inherited attributes from the parent/siblings. S-attributed definitions use only synthesised attributes (evaluate bottom-up); L-attributed allow inherited attributes from the left.\nIntermediate code: three-address code (x = y op z) as quadruples, triples or indirect triples; also syntax trees, DAGs and postfix.",
        example: "a = b * c + d → t1 = b * c; t2 = t1 + d; a = t2.",
      },
      {
        explain: "Code optimisation makes code faster or smaller without changing results: constant folding (compute constants at compile time), constant/copy propagation, common sub-expression elimination, dead-code elimination, loop-invariant code motion (move unchanging work out of loops), strength reduction (replace costly operations with cheaper ones), loop unrolling, peephole optimisation (small instruction windows). Machine-dependent optimisation includes register allocation (graph colouring) and instruction scheduling.",
        example: "x = 2 * 3.14 * r inside a loop → precompute 6.28 (constant folding) and move it out if r does not change (loop-invariant code motion).",
      },
    ],
  },
  discrete: {
    intro: "Discrete mathematics is the language of computer science: logic, sets, relations, counting and graphs. It is UGC NET unit 1 and about 7 marks in GATE.",
    uses: ["Logic in SQL WHERE conditions and program branches", "Counting possible passwords/PINs for security analysis", "Graph theory in networks and social/fraud graphs"],
    sections: [
      {
        explain: "Propositional logic: connectives ¬, ∧, ∨, → (implication), ↔ (biconditional). p → q is false only when p is true and q false; it is equivalent to ¬p ∨ q and to its contrapositive ¬q → ¬p (the converse q → p and inverse ¬p → ¬q are NOT equivalent). Tautology = always true; contradiction = always false.\nPredicate logic adds quantifiers: ∀ (for all) and ∃ (there exists); ¬∀x P(x) ≡ ∃x ¬P(x).",
        example: "'If the PIN is correct, cash is dispensed' (p → q) is equivalent to 'if cash is not dispensed, the PIN was not correct'.",
      },
      {
        explain: "Sets: union, intersection, difference, complement; a set with n elements has 2^n subsets (power set). Relations on a set A with n elements: 2^(n²) relations; reflexive 2^(n²−n); symmetric 2^(n(n+1)/2).\nProperties: reflexive, symmetric, antisymmetric, transitive. Equivalence relation = reflexive + symmetric + transitive (splits the set into equivalence classes); partial order = reflexive + antisymmetric + transitive (drawn as a Hasse diagram; a lattice has a least upper bound and greatest lower bound for every pair).\nFunctions from A (m elements) to B (n elements): n^m in total; one-to-one only if m ≤ n.",
        example: "'Same branch as' on bank customers is an equivalence relation; '≤' on numbers is a partial (in fact total) order.",
      },
      {
        explain: "Counting:\n• Permutations (order matters): nPr = n!/(n − r)!.\n• Combinations (order does not matter): nCr = n!/(r!(n − r)!).\n• Pigeonhole principle: if n + 1 items go into n boxes, some box has at least 2.\n• Inclusion–exclusion: |A ∪ B| = |A| + |B| − |A ∩ B|.\n• Recurrence relations (e.g. Fibonacci) and generating functions.",
        example: "4-digit PINs with distinct digits: 10P4 = 5,040. Choosing 3 officers from 10: 10C3 = 120.",
      },
      {
        explain: "Graph theory: sum of degrees = 2E. An Euler circuit (uses every edge once, returns to start) exists if the graph is connected and every vertex has even degree; an Euler path if exactly 0 or 2 vertices have odd degree. Hamiltonian cycles visit every vertex once (no simple test — NP-complete).\nPlanar graphs: V − E + F = 2 (Euler's formula) and E ≤ 3V − 6 (simple, V ≥ 3); every planar graph is 4-colourable. K5 and K3,3 are not planar. A tree with n vertices has n − 1 edges; chromatic number of a bipartite graph is 2.",
        example: "A connected planar graph with 10 vertices and 15 edges has F = 2 − 10 + 15 = 7 faces.",
      },
      {
        explain: "Algebraic structures: a group is a set with an operation that is closed, associative, has an identity and inverses; abelian if also commutative. Lagrange's theorem: the order of a subgroup divides the order of the group. A cyclic group is generated by one element. Rings and fields add a second operation. Boolean algebra is a complemented distributive lattice.",
        example: "Integers under addition form an abelian group (identity 0, inverse −a); {1, −1} under multiplication is a group of order 2.",
      },
    ],
  },
  engmath: {
    intro: "Engineering mathematics (linear algebra, probability, calculus) carries about 13 marks in GATE and appears in UGC NET unit 1. The formulas are few — practise numericals.",
    uses: ["Probability in credit-risk and fraud models", "Matrices behind recommendation systems and machine learning", "Statistics in performance and reliability analysis"],
    sections: [
      {
        explain: "Matrices: the determinant shows whether a square matrix is invertible (det ≠ 0). Rank = number of linearly independent rows (= number of non-zero rows in echelon form). System Ax = b: consistent if rank(A) = rank([A | b]); unique solution if that rank equals the number of unknowns; infinitely many if it is smaller. Homogeneous Ax = 0 has a non-trivial solution iff det(A) = 0.",
        example: "x + y = 2, 2x + 2y = 4 → rank 1 < 2 unknowns → infinitely many solutions.",
      },
      {
        explain: "Eigenvalues λ satisfy Av = λv, found from det(A − λI) = 0. Properties: sum of eigenvalues = trace (sum of the diagonal); product = determinant; a triangular/diagonal matrix's eigenvalues are its diagonal entries; eigenvalues of A^k are λ^k, of A⁻¹ are 1/λ; a symmetric real matrix has real eigenvalues. A is singular iff 0 is an eigenvalue.",
        example: "[[2, 1], [1, 2]]: trace 4, det 3 → eigenvalues 1 and 3.",
      },
      {
        explain: "Probability: P(A ∪ B) = P(A) + P(B) − P(A ∩ B); conditional P(A|B) = P(A ∩ B)/P(B); independent events: P(A ∩ B) = P(A)·P(B). Bayes' theorem: P(A|B) = P(B|A)·P(A)/P(B) — used to update a probability after evidence.",
        example: "1% of transactions are fraud; a detector flags 90% of frauds and 5% of genuine ones. P(fraud | flagged) = 0.9 × 0.01 / (0.9 × 0.01 + 0.05 × 0.99) ≈ 0.154 — only about 15%.",
      },
      {
        explain: "Random variables and distributions: expectation E[X] = Σ x·P(x); variance = E[X²] − (E[X])²; E is linear and Var(aX + b) = a²Var(X).\n• Binomial(n, p): mean np, variance np(1 − p).\n• Poisson(λ): mean = variance = λ (rare events).\n• Uniform(a, b): mean (a + b)/2, variance (b − a)²/12.\n• Exponential(λ): mean 1/λ (waiting times; memoryless).\n• Normal(μ, σ²): bell curve; about 68% within 1σ, 95% within 2σ, 99.7% within 3σ.",
        example: "A fair coin tossed 10 times: number of heads has mean 5 and variance 2.5.",
      },
      {
        explain: "Calculus: limits (standard: lim sin x / x = 1 as x → 0; L'Hôpital's rule for 0/0 or ∞/∞ forms), continuity and differentiability (differentiable ⇒ continuous, not the reverse), derivatives, maxima/minima (f′(x) = 0; f″(x) < 0 → maximum, > 0 → minimum), mean value theorem, and standard integrals (∫xⁿ dx = xⁿ⁺¹/(n + 1)), definite integrals as area.",
        example: "f(x) = x³ − 3x: f′ = 3x² − 3 = 0 → x = ±1; f″(−1) = −6 < 0 → maximum at x = −1.",
      },
    ],
  },
  "ai-basics": {
    intro: "Artificial Intelligence is a full unit (about 10 questions) in UGC NET CS and is increasingly asked in bank IT exams. Learn search algorithms, knowledge representation and ML basics.",
    uses: ["Chatbots answering customer queries", "Fraud detection and credit scoring models", "Route planning and game playing (search algorithms)"],
    sections: [
      {
        explain: "AI builds systems that act intelligently. An agent perceives its environment through sensors and acts through actuators. Agent types: simple reflex, model-based reflex, goal-based, utility-based, learning agents. Environment properties: fully/partially observable, deterministic/stochastic, static/dynamic, discrete/continuous, single/multi-agent.\nThe Turing test (1950) checks whether a machine's conversation is indistinguishable from a human's.",
        example: "A self-driving car = partially observable, stochastic, dynamic, continuous, multi-agent environment.",
      },
      {
        explain: "Uninformed (blind) search:\n• BFS — explores level by level; complete; optimal when all steps cost the same; high memory O(b^d).\n• DFS — goes deep first; low memory; not complete in infinite spaces; not optimal.\n• Uniform-cost search — expands the cheapest path first; optimal for any positive costs.\n• Iterative deepening DFS — repeated depth-limited DFS; complete and optimal like BFS with DFS-like memory.\n(b = branching factor, d = depth of the shallowest goal.)",
        example: "Finding the fewest flights between two cities (each flight = 1 step) → BFS.",
      },
      {
        explain: "Informed (heuristic) search uses an estimate h(n) of the distance to the goal. Greedy best-first expands the node with the smallest h — fast but not optimal. A* expands the smallest f(n) = g(n) + h(n) (cost so far + estimate); it is optimal if h is admissible (never overestimates; consistency guarantees optimality in graph search). Hill climbing can get stuck in local maxima, plateaus and ridges; simulated annealing escapes them.\nGames: minimax chooses the best move assuming the opponent plays best; alpha–beta pruning skips branches that cannot change the decision (same result, fewer nodes).",
        example: "In route planning, straight-line distance is an admissible heuristic for road distance.",
      },
      {
        explain: "Knowledge representation: propositional and first-order predicate logic, semantic networks, frames, production rules (IF–THEN), scripts, ontologies. Inference: resolution (proof by refutation, needs clauses/CNF), forward chaining (data-driven — from facts to conclusions), backward chaining (goal-driven — from a goal back to facts, used in Prolog). Expert systems = knowledge base + inference engine (+ explanation facility), e.g. MYCIN.",
        example: "Rule: IF income > 50,000 AND credit score > 750 THEN pre-approve loan — a production rule in a credit expert system.",
      },
      {
        explain: "Reasoning under uncertainty: probability and Bayes' rule, Bayesian networks (directed acyclic graph of variables with conditional probability tables), certainty factors (MYCIN), Dempster–Shafer theory, and fuzzy logic — membership values between 0 and 1 instead of true/false, with fuzzy sets, membership functions and defuzzification.",
        example: "Fuzzy logic: a customer is 'high income' with membership 0.7 rather than simply yes/no.",
      },
      {
        explain: "Machine learning: supervised (labelled data — classification, regression), unsupervised (clustering, dimensionality reduction such as PCA), reinforcement learning (an agent learns from rewards — Q-learning). Overfitting = memorising training data, poor on new data (fix: more data, regularisation, cross-validation, early stopping).\nNeural networks: a perceptron computes a weighted sum + activation; a single perceptron only learns linearly separable functions (AND, OR — not XOR). Multilayer networks trained by back-propagation (gradient descent) solve non-linear problems. Activations: sigmoid, tanh, ReLU, softmax.",
        example: "Predicting loan default (yes/no) from past labelled loans = supervised classification.",
      },
    ],
  },
};
