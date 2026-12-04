import type { EasySection } from "./types";

export const THEORY_EASY: Record<string, EasySection[]> = {
  "toc": [
    {
      simple: "An alphabet Σ is a set of symbols, e.g. {a, b}. A string is a finite sequence of them ('abba'); ε is the empty string. A language is any set of strings — e.g. 'all strings ending in b'.\n\nA regular expression is a short pattern describing a language:\n• a + b (or a | b): a OR b\n• ab: a followed by b\n• a*: zero or more a's (a⁺ = one or more)\nExample: (a + b)*b = all strings over {a, b} ending in b.",
      solved: {
        problem: "Write a regular expression for strings over {a, b} that contain 'aa' somewhere. Is 'babaab' in it?",
        steps: [
          "Anything before, then aa, then anything after: (a + b)* aa (a + b)*.",
          "'babaab' = bab + aa + b → it contains aa ✓.",
        ],
        answer: "(a + b)*aa(a + b)*; yes, 'babaab' is accepted.",
      },
      remember: "Number of strings of length n over k symbols = kⁿ. ε* = ε. (a + b)* = every string, including ε.",
    },
    {
      simple: "A DFA (Deterministic Finite Automaton) is a machine with a few states that reads a string letter by letter; from each state, each letter leads to EXACTLY ONE next state. If it ends in an accepting (final) state, the string is accepted. It has no memory except which state it is in.\n\nAn NFA can have zero, one or many choices per letter (and ε-moves). NFAs and DFAs accept exactly the same languages; any NFA can be converted to a DFA by subset construction (an n-state NFA may need up to 2ⁿ DFA states). Minimisation merges states that behave the same.",
      solved: {
        problem: "Minimum number of states of a DFA over {a, b} accepting strings whose length is divisible by 3?",
        steps: [
          "Track only (length mod 3): remainders 0, 1, 2 → 3 states.",
          "Start state = remainder 0, which is also the final state.",
          "Each letter (a or b) moves 0 → 1 → 2 → 0.",
        ],
        answer: "3 states.",
      },
      remember: "'Length mod n' or 'number mod n' → n states. 'Ends with a string of length k' → k + 1 states (in the minimal DFA, for simple patterns).",
      traps: ["For 'strings ending with ab' the minimal DFA has 3 states; for 'containing ab' also 3 — draw it, don't guess."],
    },
    {
      simple: "Regular languages are 'closed' under union, intersection, complement, concatenation, star and reversal — doing these operations on regular languages gives a regular language again.\n\nThe pumping lemma proves a language is NOT regular: any long enough string in a regular language can be split xyz so that repeating y ('pumping') keeps it in the language. If you can't pump it, the language isn't regular.\n\nIntuition: a finite automaton has no memory to COUNT without limit — so aⁿbⁿ (equal a's and b's) is not regular.",
      solved: {
        problem: "Which are regular? (a) aⁿbⁿ (b) aⁿbᵐ (any n, m) (c) strings with an even number of a's (d) palindromes over {a, b}.",
        steps: [
          "(a) Needs to count n and match it → not regular.",
          "(b) Just a*b* → regular.",
          "(c) Only 'even/odd' needs remembering → 2-state DFA → regular.",
          "(d) Needs to remember the whole first half → not regular (but context-free).",
        ],
        answer: "Regular: b, c. Not regular: a, d.",
      },
      remember: "Finite automata can't count without bound. aⁿbⁿ, palindromes, ww → not regular.",
    },
    {
      simple: "A context-free grammar (CFG) has rules like S → aSb | ε that generate strings by replacing variables. It can count in pairs, so S → aSb | ε generates aⁿbⁿ.\n\nA derivation is the sequence of replacements; leftmost derivation always replaces the leftmost variable. A grammar is ambiguous if some string has TWO different parse trees (or two leftmost derivations).\n\nA PDA (Pushdown Automaton) = finite automaton + a STACK — it is exactly the machine for context-free languages.",
      solved: {
        problem: "Grammar E → E + E | E * E | id. Show that it is ambiguous using 'id + id * id'.",
        steps: [
          "Tree 1: E → E + E, then the right E → E * E → means id + (id * id).",
          "Tree 2: E → E * E, then the left E → E + E → means (id + id) * id.",
          "Same string, two different parse trees.",
        ],
        answer: "Ambiguous — two parse trees exist.",
      },
      remember: "CFL ↔ PDA. Deterministic PDA is weaker than non-deterministic PDA. CFLs are NOT closed under intersection or complement.",
    },
    {
      simple: "The Chomsky hierarchy ranks grammars from simplest to most powerful:\n• Type 3: Regular → finite automaton.\n• Type 2: Context-free → pushdown automaton.\n• Type 1: Context-sensitive → linear bounded automaton.\n• Type 0: Unrestricted (recursively enumerable) → Turing machine.\nEach type includes all the ones below it.\n\nA Turing machine has an infinite tape it can read, write and move on — the model of any computer program.",
      solved: {
        problem: "Which machine is needed for: (a) a*b* (b) aⁿbⁿ (c) aⁿbⁿcⁿ?",
        steps: [
          "(a) No counting needed → finite automaton (Type 3).",
          "(b) One counter/stack → PDA (Type 2).",
          "(c) Needs to match three counts — a stack can't do it → linear bounded automaton (Type 1, context-sensitive).",
        ],
        answer: "FA, PDA, LBA.",
      },
      remember: "3 → FA, 2 → PDA, 1 → LBA, 0 → TM. Regular ⊂ CFL ⊂ CSL ⊂ REL.",
    },
    {
      simple: "Some problems can NEVER be solved by any program. A problem is decidable if a Turing machine always halts with yes/no.\n\nHalting problem (Turing, 1936): no program can look at ANY program + input and always correctly say whether it will stop or run forever. It is undecidable (but semi-decidable — you can say 'yes' if it halts).\n\nOther undecidable problems: whether a CFG is ambiguous, whether two CFGs generate the same language, Post Correspondence Problem.",
      solved: {
        problem: "Decidable or undecidable? (a) Does a DFA accept a given string? (b) Is a CFG ambiguous? (c) Is a CFG's language empty? (d) Does a TM halt on input w?",
        steps: [
          "(a) Just run the DFA → decidable.",
          "(b) Undecidable.",
          "(c) Check whether S can derive any terminal string → decidable.",
          "(d) Halting problem → undecidable.",
        ],
        answer: "Decidable: a, c. Undecidable: b, d.",
      },
      remember: "Recursive = decidable (always halts). RE = semi-decidable. Halting problem: RE but not recursive.",
    },
  ],
  "compiler": [
    {
      simple: "A compiler translates your whole program into machine code in phases, like a translator who first reads words, checks grammar, understands meaning, then writes it out:\n1. Lexical analysis — words (tokens)\n2. Syntax analysis — grammar (parse tree)\n3. Semantic analysis — meaning (type checks)\n4. Intermediate code generation\n5. Code optimisation\n6. Code generation\nThe symbol table (names, types, scopes) is shared by all phases; the error handler too.\n\nThe front end (phases 1–4) depends on the language; the back end depends on the machine.",
      solved: {
        problem: "Which phase finds each error? (a) int x = \"hello\"; (b) missing semicolon (c) an illegal character @ in a name.",
        steps: [
          "(a) Wrong type → semantic analysis.",
          "(b) Grammar broken → syntax analysis.",
          "(c) Not a valid token → lexical analysis.",
        ],
        answer: "Semantic, syntax, lexical.",
      },
      remember: "Lexer → tokens. Parser → parse tree. Semantic → type checking. Interpreter runs line by line; compiler translates the whole program first.",
    },
    {
      simple: "Lexical analysis reads characters and groups them into tokens, like separating a sentence into words. Each piece of the source text (lexeme) belongs to a token class (keyword, identifier, number, operator, punctuation), described by a pattern (regular expression). The lexer removes spaces and comments. Tools: Lex / Flex.",
      solved: {
        problem: "How many tokens are in: int sum = a + 10;",
        steps: [
          "int (keyword) 1, sum (identifier) 2, = (operator) 3,",
          "a (identifier) 4, + (operator) 5, 10 (number) 6, ; (punctuation) 7.",
        ],
        answer: "7 tokens.",
      },
      remember: "Lexeme = actual text; token = its category; pattern = rule. Lexers are built from finite automata.",
      traps: ["In printf(\"x = %d\", x); the whole string literal \"x = %d\" counts as ONE token."],
    },
    {
      simple: "A parser checks the token sequence against the grammar. Top-down parsers (LL) build the tree from the root; bottom-up parsers (LR) build it from the leaves.\n\nFor an LL(1) parser you compute:\n• FIRST(X): the terminals that can begin strings derived from X (include ε if X can vanish).\n• FOLLOW(A): the terminals that can come right after A ($ for the start symbol).\nThe LL(1) table entry M[A, a] says which rule to use. A grammar is LL(1) only if no cell gets two rules — it must have no left recursion and be left-factored.",
      solved: {
        problem: "Grammar: S → aB | b, B → c | ε. Find FIRST(S), FIRST(B), FOLLOW(B).",
        steps: [
          "FIRST(S): S starts with a or b → {a, b}.",
          "FIRST(B): {c, ε}.",
          "FOLLOW(S) = {$} (start symbol).",
          "B appears at the end of S → aB, so FOLLOW(B) includes FOLLOW(S) = {$}.",
        ],
        answer: "FIRST(S) = {a, b}, FIRST(B) = {c, ε}, FOLLOW(B) = {$}.",
      },
      remember: "FOLLOW never contains ε. Left recursion (A → Aα) must be removed for top-down parsing.",
    },
    {
      simple: "LR parsers are bottom-up shift–reduce parsers: SHIFT the next token onto a stack, or REDUCE when the top of the stack matches a rule's right side. They are more powerful than LL.\n\nPower order: LR(0) < SLR(1) < LALR(1) < CLR(1) = LR(1).\n• SLR uses FOLLOW sets for reductions.\n• CLR uses look-ahead in each item — the most powerful, many states.\n• LALR merges CLR states with the same core — same number of states as SLR; used by YACC/Bison.",
      solved: {
        problem: "Order these by power and say which has the most states: LALR, SLR, CLR, LR(0).",
        steps: [
          "Power: LR(0) < SLR < LALR < CLR.",
          "States: LR(0) = SLR = LALR ≤ CLR (CLR usually has the most).",
        ],
        answer: "LR(0) < SLR < LALR < CLR; CLR has the most states.",
      },
      remember: "Merging CLR states into LALR can create reduce–reduce conflicts but never new shift–reduce conflicts.",
    },
    {
      simple: "Syntax-directed translation (SDT) attaches rules to grammar productions to compute values while parsing — like a calculator built into the grammar. Synthesized attributes come up from children; inherited attributes come from parent/siblings. S-attributed = only synthesized (fits bottom-up parsing).\n\nThe compiler then produces intermediate code, often three-address code: each instruction has at most one operator, e.g. t1 = b * c.",
      solved: {
        problem: "Write three-address code for: a = b + c * d − e",
        steps: [
          "Multiplication first: t1 = c * d.",
          "Then addition: t2 = b + t1.",
          "Then subtraction: t3 = t2 − e.",
          "Assign: a = t3.",
        ],
        answer: "t1 = c * d; t2 = b + t1; t3 = t2 − e; a = t3.",
      },
      remember: "Three-address code forms: quadruples (op, arg1, arg2, result), triples (no result field), indirect triples.",
    },
    {
      simple: "Code optimisation makes the program faster or smaller WITHOUT changing what it does:\n• Constant folding: compute 2 * 3 at compile time → 6.\n• Constant propagation: replace a variable known to be constant.\n• Common sub-expression elimination: compute a*b once and reuse.\n• Dead code elimination: remove code that never runs or whose result is unused.\n• Loop optimisations: move unchanging code out of loops (code motion), strength reduction (replace i*4 with repeated +4), loop unrolling.\n• Peephole optimisation: look at a few instructions at a time.",
      solved: {
        problem: "Name the optimisation: (a) x = 4 * 2 becomes x = 8 (b) y = a*b + a*b becomes t = a*b; y = t + t (c) moving 'limit = n*2' out of a loop where n doesn't change.",
        steps: ["(a) Constant folding.", "(b) Common sub-expression elimination.", "(c) Loop-invariant code motion."],
        answer: "Folding, CSE, code motion.",
      },
      remember: "Basic block = straight-line code with one entry and one exit. Leaders: first statement, target of a jump, statement after a jump.",
    },
  ],
  "discrete": [
    {
      simple: "Propositional logic works with statements that are true or false, joined by connectives: ¬ (not), ∧ (and), ∨ (or), → (if-then), ↔ (if and only if).\n\nThe tricky one: p → q is FALSE only when p is true and q is false ('I promised and didn't deliver'). p → q is equivalent to ¬p ∨ q and to its contrapositive ¬q → ¬p.\n\nTautology = always true; contradiction = always false.\n\nPredicate logic adds quantifiers: ∀ (for all) and ∃ (there exists). ¬∀x P(x) ≡ ∃x ¬P(x).",
      solved: {
        problem: "Is (p → q) ∧ p → q a tautology?",
        steps: [
          "If p is false: (p → q) ∧ p is false, and false → anything = true.",
          "If p is true and q is true: q is true → true.",
          "If p is true and q is false: p → q is false → the left side is false → true.",
          "True in every case.",
        ],
        answer: "Yes — it is a tautology (modus ponens).",
      },
      remember: "p → q ≡ ¬p ∨ q ≡ ¬q → ¬p. Converse (q → p) and inverse (¬p → ¬q) are NOT equivalent to p → q.",
    },
    {
      simple: "A relation on set A is a set of pairs (a, b). Properties:\n• Reflexive: every a is related to itself.\n• Symmetric: if (a, b) then (b, a).\n• Antisymmetric: (a, b) and (b, a) only if a = b.\n• Transitive: (a, b) and (b, c) ⇒ (a, c).\nEquivalence relation = reflexive + symmetric + transitive. Partial order = reflexive + antisymmetric + transitive.\n\nA function maps every input to exactly ONE output. One-one (injective), onto (surjective), bijective (both).",
      solved: {
        problem: "Set A has 3 elements. How many relations on A? How many reflexive relations? How many functions from A to a 2-element set B?",
        steps: [
          "All pairs: 3 × 3 = 9 → relations = 2⁹ = 512.",
          "Reflexive: the 3 pairs (a, a) must be included; the other 6 are free → 2⁶ = 64.",
          "Functions A → B: each of 3 elements picks 1 of 2 images → 2³ = 8.",
        ],
        answer: "512 relations, 64 reflexive, 8 functions.",
      },
      remember: "Relations on n elements = 2^(n²). Reflexive = 2^(n²−n). Symmetric = 2^(n(n+1)/2). Functions A→B = |B|^|A|.",
    },
    {
      simple: "Counting:\n• Permutation (order matters): nPr = n! / (n − r)!.\n• Combination (order doesn't matter): nCr = n! / (r!(n − r)!).\n• Pigeonhole principle: if n + 1 pigeons sit in n holes, some hole has at least 2. General: at least ⌈N/k⌉ in one hole.\n• Inclusion–exclusion: |A ∪ B| = |A| + |B| − |A ∩ B|.",
      solved: {
        problem: "How many numbers from 1 to 100 are divisible by 2 or 5?",
        steps: [
          "Divisible by 2: 50. Divisible by 5: 20.",
          "Divisible by both (by 10): 10.",
          "Inclusion–exclusion: 50 + 20 − 10 = 60.",
        ],
        answer: "60.",
      },
      remember: "Arranging n distinct items: n!. In a circle: (n − 1)!. Choosing a committee = combination; arranging = permutation.",
    },
    {
      simple: "Graph theory:\n• Euler circuit (use every EDGE once and return): exists if the graph is connected and every vertex has EVEN degree. Euler path: exactly 0 or 2 odd-degree vertices.\n• Hamiltonian cycle: visit every VERTEX once — no simple test (NP-complete).\n• Planar graph: can be drawn without crossings; Euler's formula V − E + F = 2. K₅ and K₃,₃ are not planar.\n• Chromatic number: fewest colours so neighbours differ. Any planar graph needs at most 4 (four-colour theorem).",
      solved: {
        problem: "A connected planar graph has 10 vertices and 15 edges. How many faces (regions)?",
        steps: ["Euler: V − E + F = 2.", "10 − 15 + F = 2 → F = 7."],
        answer: "7 faces.",
      },
      remember: "Euler = Edges (all even degrees). Hamilton = vertices. V − E + F = 2. Planar simple graph: E ≤ 3V − 6.",
    },
    {
      simple: "A group is a set with an operation (like + on integers) that satisfies: closure, associativity, an identity element (0 for +), and an inverse for every element (−a). If the operation is also commutative (a·b = b·a), it's an abelian group.\n\nLagrange's theorem: in a finite group, the order (size) of any subgroup divides the order of the group.\n\nA lattice is a partially ordered set where every pair has a least upper bound (join) and greatest lower bound (meet) — e.g. divisors of 12 ordered by 'divides'.",
      solved: {
        problem: "A group has 12 elements. Which subgroup sizes are possible? Can there be a subgroup of size 5?",
        steps: ["By Lagrange the size must divide 12.", "Divisors of 12: 1, 2, 3, 4, 6, 12.", "5 does not divide 12."],
        answer: "Possible sizes 1, 2, 3, 4, 6, 12; no subgroup of size 5.",
      },
      remember: "Group = Closure, Associative, Identity, Inverse (CAII). Abelian adds commutative. Every group of prime order is cyclic.",
    },
  ],
  "engmath": [
    {
      simple: "The rank of a matrix = the number of truly independent rows (rows that are not combinations of others). Find it by reducing to row-echelon form and counting non-zero rows.\n\nFor a system Ax = b with n unknowns:\n• rank(A) ≠ rank([A|b]) → no solution.\n• rank(A) = rank([A|b]) = n → exactly one solution.\n• rank(A) = rank([A|b]) < n → infinitely many solutions.\n\nDeterminant = 0 ⇔ the matrix is singular (no inverse, rank < n).",
      solved: {
        problem: "Find the rank of [[1, 2, 3], [2, 4, 6], [1, 1, 1]].",
        steps: [
          "Row 2 = 2 × Row 1 → R2 − 2R1 gives a zero row.",
          "Row 3 − Row 1 = [0, −1, −2] → not zero and not a multiple of Row 1.",
          "Non-zero rows left: Row 1 and the new Row 3 → 2.",
        ],
        answer: "Rank = 2 (so the determinant is 0).",
      },
      remember: "det(AB) = det(A)·det(B). det(Aᵀ) = det(A). A row of zeros or two equal rows ⇒ det = 0.",
    },
    {
      simple: "An eigenvector of a matrix A is a special direction that A only stretches, not turns: A·v = λ·v. The stretch factor λ is the eigenvalue. Find λ from det(A − λI) = 0.\n\nUseful shortcuts:\n• Sum of eigenvalues = trace (sum of the diagonal).\n• Product of eigenvalues = determinant.\n• Triangular/diagonal matrix: eigenvalues = the diagonal entries.\n• Eigenvalues of A² are λ²; of A⁻¹ are 1/λ.",
      solved: {
        problem: "Find the eigenvalues of [[4, 1], [2, 3]].",
        steps: [
          "Trace = 4 + 3 = 7 = λ₁ + λ₂.",
          "Determinant = 4×3 − 1×2 = 10 = λ₁ × λ₂.",
          "Two numbers with sum 7 and product 10: 5 and 2.",
        ],
        answer: "λ = 5 and λ = 2.",
      },
      remember: "Σλ = trace, Πλ = det. Symmetric matrices have real eigenvalues. A zero eigenvalue ⇔ singular matrix.",
    },
    {
      simple: "Probability = favourable outcomes ÷ total outcomes (0 to 1).\n• P(A or B) = P(A) + P(B) − P(A and B).\n• Independent events: P(A and B) = P(A)·P(B).\n• Conditional: P(A | B) = P(A and B) ÷ P(B) — 'probability of A given B happened'.\n• Bayes' theorem flips it: P(A | B) = P(B | A)·P(A) ÷ P(B). Used in spam filters and medical tests.",
      solved: {
        problem: "1% of transactions are fraud. A detector flags 90% of frauds and wrongly flags 5% of genuine ones. If a transaction is flagged, what is the probability it is really fraud?",
        steps: [
          "P(flag) = 0.01 × 0.90 + 0.99 × 0.05 = 0.009 + 0.0495 = 0.0585.",
          "P(fraud | flag) = 0.009 ÷ 0.0585 ≈ 0.154.",
        ],
        answer: "About 15% — most flagged transactions are genuine.",
      },
      remember: "Bayes: P(A|B) = P(B|A)P(A) / P(B). Total probability for P(B) = Σ P(B|Aᵢ)P(Aᵢ).",
    },
    {
      simple: "A random variable gives a number to each outcome. Its mean (expected value) is the long-run average; the variance measures spread.\n• Binomial: number of successes in n tries with probability p → mean np, variance np(1 − p).\n• Poisson: count of rare events in a fixed interval with average λ → mean = variance = λ.\n• Uniform on [a, b]: mean (a + b)/2, variance (b − a)²/12.\n• Exponential with rate λ: mean 1/λ, memoryless.\n• Normal: bell curve; about 68% within 1σ, 95% within 2σ, 99.7% within 3σ.",
      solved: {
        problem: "A fair coin is tossed 4 times. Probability of exactly 2 heads? Mean and variance of the number of heads?",
        steps: [
          "P(X = 2) = 4C2 × (½)² × (½)² = 6 × 1/16 = 3/8.",
          "Mean = np = 4 × ½ = 2.",
          "Variance = np(1 − p) = 4 × ½ × ½ = 1.",
        ],
        answer: "3/8; mean 2; variance 1.",
      },
      remember: "Binomial: P(X = k) = nCk pᵏ (1−p)ⁿ⁻ᵏ. Poisson: P(X = k) = e^(−λ) λᵏ / k!.",
    },
    {
      simple: "Calculus basics:\n• A limit is the value a function approaches. For 0/0 forms use L'Hôpital's rule (differentiate top and bottom).\n• The derivative is the slope/rate of change: d/dx(xⁿ) = n·xⁿ⁻¹, d/dx(sin x) = cos x, d/dx(eˣ) = eˣ.\n• Maxima/minima: set f'(x) = 0; if f''(x) < 0 it's a maximum, if > 0 a minimum.\n• Integration is the reverse of differentiation (area under a curve): ∫xⁿ dx = xⁿ⁺¹/(n + 1).",
      solved: {
        problem: "Find the maximum value of f(x) = −x² + 4x + 1.",
        steps: [
          "f'(x) = −2x + 4 = 0 → x = 2.",
          "f''(x) = −2 < 0 → maximum.",
          "f(2) = −4 + 8 + 1 = 5.",
        ],
        answer: "Maximum value 5 at x = 2.",
      },
      remember: "lim (sin x)/x = 1 as x → 0. ∫₀¹ x dx = ½. f' = 0 and f'' < 0 → max.",
    },
  ],
  "ai-basics": [
    {
      simple: "AI is making machines act intelligently. An agent perceives its environment through sensors and acts through actuators — a robot vacuum senses dirt and moves.\n\nAgent types: simple reflex (if-then rules), model-based (keeps an internal picture), goal-based (plans toward a goal), utility-based (picks the best outcome), learning agent.\n\nEnvironments are described as: fully vs partially observable, deterministic vs stochastic, episodic vs sequential, static vs dynamic, discrete vs continuous, single vs multi-agent.",
      solved: {
        problem: "Describe the environment of a chess game with a clock.",
        steps: [
          "You see the whole board → fully observable.",
          "Moves have certain results → deterministic (strategic, because of the opponent).",
          "Each move affects the future → sequential.",
          "With a clock the state matters over time → semi-dynamic.",
          "Finite moves → discrete. Two players → multi-agent.",
        ],
        answer: "Fully observable, deterministic, sequential, semi-dynamic, discrete, multi-agent.",
      },
      remember: "PEAS = Performance measure, Environment, Actuators, Sensors. Turing test (1950) checks whether a machine can pass as human.",
    },
    {
      simple: "Uninformed (blind) search knows nothing about where the goal is:\n• BFS: level by level — complete and optimal when every step costs the same; uses lots of memory.\n• DFS: go deep first — little memory, but may get lost in an infinite path; not optimal.\n• Uniform-cost search: always expand the cheapest path so far — optimal for any positive step costs.\n• Iterative deepening (IDDFS): DFS with depth limit 0, 1, 2, … — BFS's optimality with DFS's small memory.",
      solved: {
        problem: "Branching factor b = 10, goal at depth d = 3. Roughly how many nodes does BFS generate? Which search uses only O(bd) memory and is still optimal for unit costs?",
        steps: [
          "BFS generates about 1 + 10 + 100 + 1000 = 1111 nodes (O(bᵈ)).",
          "IDDFS uses only linear memory O(bd) and finds the shallowest goal.",
        ],
        answer: "≈ 1111 nodes; IDDFS.",
      },
      remember: "BFS → queue, O(bᵈ) memory. DFS → stack, O(bm) memory. IDDFS → best uninformed choice for big search spaces.",
    },
    {
      simple: "Informed search uses a heuristic h(n) — an estimate of the distance to the goal (like the straight-line distance to a city).\n• Greedy best-first: expand the node with the smallest h(n) — fast but not optimal.\n• A*: expand the smallest f(n) = g(n) + h(n) (cost so far + estimate). Optimal if h never OVERestimates (admissible).\n\nGames: minimax assumes both players play their best; alpha–beta pruning skips branches that can't change the decision — same answer, far fewer nodes.",
      solved: {
        problem: "Node A has g = 5, h = 4. Node B has g = 7, h = 1. Which does A* expand first? Which does greedy best-first expand first?",
        steps: [
          "A*: f(A) = 5 + 4 = 9; f(B) = 7 + 1 = 8 → expand B (smaller f).",
          "Greedy uses only h: h(A) = 4, h(B) = 1 → expand B.",
        ],
        answer: "Both expand B first (A* because f = 8 < 9).",
      },
      remember: "A*: f = g + h; admissible h ⇒ optimal. Alpha–beta with best ordering examines about O(b^(d/2)) nodes.",
    },
    {
      simple: "Knowledge representation stores facts so a machine can reason: propositional logic, first-order (predicate) logic, semantic networks, frames, production rules (IF-THEN).\n\nInference with rules:\n• Forward chaining: start from known FACTS and apply rules until you reach the goal (data-driven) — used in expert systems that monitor.\n• Backward chaining: start from the GOAL and look for rules/facts that prove it (goal-driven) — used in diagnosis, Prolog.\nResolution is a single rule used for automated proofs (works on clauses in CNF).",
      solved: {
        problem: "Rules: A → B, B → C. Fact: A. Show forward chaining to conclude C.",
        steps: ["Fact A is known; rule A → B fires → add B.", "Rule B → C fires → add C.", "C is now derived."],
        answer: "A ⇒ B ⇒ C (forward chaining).",
      },
      remember: "Forward = data-driven (bottom-up). Backward = goal-driven (top-down), Prolog. Resolution needs CNF.",
    },
    {
      simple: "Real life is uncertain, so AI uses:\n• Probability and Bayes' theorem to update beliefs from evidence.\n• Bayesian networks: a graph of variables with arrows for direct influence and probability tables — compactly represents joint probabilities.\n• Fuzzy logic: truth values between 0 and 1 ('the water is 0.7 hot') instead of just true/false — used in washing machines, ACs, metro braking. Fuzzy AND = min, OR = max, NOT = 1 − x.",
      solved: {
        problem: "Fuzzy values: Hot = 0.7, Humid = 0.4. Find Hot AND Humid, Hot OR Humid, NOT Hot.",
        steps: ["AND = min(0.7, 0.4) = 0.4.", "OR = max(0.7, 0.4) = 0.7.", "NOT Hot = 1 − 0.7 = 0.3."],
        answer: "0.4, 0.7, 0.3.",
      },
      remember: "Fuzzy: AND = min, OR = max, NOT = 1 − μ. Bayesian network = DAG + conditional probability tables.",
    },
    {
      simple: "Machine learning = learning patterns from data instead of hand-written rules.\n• Supervised: learn from labelled examples (loan approved / rejected) — classification and regression.\n• Unsupervised: find structure in unlabelled data — clustering (k-means).\n• Reinforcement: learn by rewards and penalties (game-playing agents).\n\nNeural networks are layers of simple 'neurons' (weighted sum + activation function like ReLU or sigmoid), trained by backpropagation and gradient descent. A single perceptron can only separate data with a straight line — it cannot learn XOR. Overfitting = memorising the training data and failing on new data.",
      solved: {
        problem: "Which type of learning? (a) Predicting house prices from past sales (b) Grouping customers by spending without labels (c) A robot learning to walk by trial and error.",
        steps: ["(a) Labelled, numeric output → supervised (regression).", "(b) No labels → unsupervised (clustering).", "(c) Rewards → reinforcement learning."],
        answer: "Supervised, unsupervised, reinforcement.",
      },
      remember: "Classification = categories; regression = numbers. Single perceptron can't do XOR. Overfitting → use more data, regularisation, dropout.",
    },
  ],
};
