import type { HinglishTopic } from "./types";

export const HL_MATH_AI: Record<string, HinglishTopic> = {
  engmath: {
    notes: [
      "Eigenvalues ka sum = trace; eigenvalues ka product = determinant. Matrix singular ⇔ det = 0 ⇔ 0 ek eigenvalue hai. Triangular matrix ke eigenvalues uski diagonal entries hain.",
      "Rank = linearly independent rows ki ginti; Ax = b consistent ⇔ rank(A) = rank([A|b]); wo rank unknowns ki ginti ke barabar ho to unique solution.",
      "Probability: P(A ∪ B) = P(A) + P(B) − P(A ∩ B); conditional P(A|B) = P(A ∩ B)/P(B); Bayes' theorem; independent ⇔ P(A ∩ B) = P(A)P(B).",
      "Distributions: binomial mean np, variance np(1−p); Poisson mean = variance = λ; uniform(a, b) mean (a+b)/2, variance (b−a)²/12; exponential mean 1/λ.",
      "Expectation linear hai: E[X + Y] = E[X] + E[Y]; Var(aX + b) = a²Var(X).",
      "Calculus: limits (0/0 aur ∞/∞ ke liye L'Hôpital's rule), maxima/minima (f'(x) = 0, maximum ke liye f''(x) < 0), standard integrals aur mean value theorem.",
    ],
    simple: [
      "Matrix ka rank = sach mein independent rows ki ginti (aisi rows jo dusri rows ka combination nahi). Row-echelon form mein laakar non-zero rows gino.\n\nn unknowns wale system Ax = b ke liye:\n• rank(A) ≠ rank([A|b]) → koi solution nahi.\n• rank(A) = rank([A|b]) = n → exactly ek solution.\n• rank(A) = rank([A|b]) < n → infinite solutions.\n\nDeterminant = 0 ⇔ matrix singular hai (inverse nahi, rank < n).",
      "Matrix A ka eigenvector ek khaas direction hai jise A sirf kheenchta hai, ghumata nahi: A·v = λ·v. Kheenchne ka factor λ eigenvalue hai. λ ko det(A − λI) = 0 se nikalo.\n\nKaam ke shortcuts:\n• Eigenvalues ka sum = trace (diagonal ka sum).\n• Eigenvalues ka product = determinant.\n• Triangular/diagonal matrix: eigenvalues = diagonal entries.\n• A² ke eigenvalues λ²; A⁻¹ ke 1/λ.",
      "Probability = favourable outcomes ÷ total outcomes (0 se 1).\n• P(A ya B) = P(A) + P(B) − P(A aur B).\n• Independent events: P(A aur B) = P(A)·P(B).\n• Conditional: P(A | B) = P(A aur B) ÷ P(B) — 'B ho chuka hai to A ki probability'.\n• Bayes' theorem ise palat deta hai: P(A | B) = P(B | A)·P(A) ÷ P(B). Spam filters aur medical tests mein use.",
      "Random variable har outcome ko ek number deta hai. Uska mean (expected value) lambe time ka average hai; variance failaav naapta hai.\n• Binomial: n koshishon mein probability p ke saath successes ki ginti → mean np, variance np(1 − p).\n• Poisson: fixed interval mein rare events ki ginti, average λ → mean = variance = λ.\n• [a, b] par Uniform: mean (a + b)/2, variance (b − a)²/12.\n• Rate λ wala Exponential: mean 1/λ, memoryless.\n• Normal: bell curve; lagbhag 68% 1σ ke andar, 95% 2σ ke andar, 99.7% 3σ ke andar.",
      "Calculus basics:\n• Limit wo value hai jiske paas function pahunchta hai. 0/0 forms ke liye L'Hôpital's rule use karo (upar aur neeche differentiate karo).\n• Derivative slope/rate of change hai: d/dx(xⁿ) = n·xⁿ⁻¹, d/dx(sin x) = cos x, d/dx(eˣ) = eˣ.\n• Maxima/minima: f'(x) = 0 rakho; f''(x) < 0 ho to maximum, > 0 ho to minimum.\n• Integration differentiation ka ulta hai (curve ke neeche ka area): ∫xⁿ dx = xⁿ⁺¹/(n + 1).",
    ],
    remember: [
      "det(AB) = det(A)·det(B). det(Aᵀ) = det(A). Zeros ki row ya do barabar rows ⇒ det = 0.",
      "Σλ = trace, Πλ = det. Symmetric matrices ke eigenvalues real hote hain. Zero eigenvalue ⇔ singular matrix.",
      "Bayes: P(A|B) = P(B|A)P(A) / P(B). P(B) ke liye total probability = Σ P(B|Aᵢ)P(Aᵢ).",
      "Binomial: P(X = k) = nCk pᵏ (1−p)ⁿ⁻ᵏ. Poisson: P(X = k) = e^(−λ) λᵏ / k!.",
      "x → 0 par lim (sin x)/x = 1. ∫₀¹ x dx = ½. f' = 0 aur f'' < 0 → max.",
    ],
  },
  "ai-basics": {
    notes: [
      "Search: uninformed — BFS (complete, barabar costs par optimal), DFS (kam memory, infinite depth par complete nahi), uniform cost, iterative deepening. Informed — greedy best-first, A* (f = g + h; admissible heuristic jo kabhi overestimate na kare, to optimal).",
      "Game playing: minimax alpha–beta pruning ke saath (result nahi badalta; best case mein lagbhag b^(d/2) nodes dekhta hai).",
      "Knowledge representation: propositional aur first-order logic, resolution, semantic networks, frames, production rules. Forward chaining data-driven hai; backward chaining goal-driven.",
      "Uncertainty: Bayesian networks, fuzzy logic ([0, 1] mein membership values), certainty factors.",
      "Machine learning: supervised (classification, regression), unsupervised (clustering), reinforcement (agent, reward). Overfitting = training data par achha, test data par kharab — zyada data, regularisation, cross-validation se fix.",
      "Neural networks: perceptron (sirf linearly separable problems solve karta hai — XOR nahi), multilayer networks back-propagation se train hote hain; activation functions sigmoid, tanh, ReLU.",
    ],
    simple: [
      "AI machines ko samajhdaari se kaam karwana hai. Agent sensors se apna environment samajhta hai aur actuators se kaam karta hai — robot vacuum dhool mehsoos karke chalta hai.\n\nAgent types: simple reflex (if-then rules), model-based (andar ek tasveer rakhta hai), goal-based (goal ki taraf plan karta hai), utility-based (best outcome chunta hai), learning agent.\n\nEnvironments aise describe hote hain: fully vs partially observable, deterministic vs stochastic, episodic vs sequential, static vs dynamic, discrete vs continuous, single vs multi-agent.",
      "Uninformed (andha) search ko pata nahi goal kahan hai:\n• BFS: level by level — har step ki cost same ho to complete aur optimal; bahut memory leta hai.\n• DFS: pehle gehra jao — kam memory, par infinite path mein kho sakta hai; optimal nahi.\n• Uniform-cost search: hamesha ab tak ka sabse sasta path expand karo — kisi bhi positive step cost ke liye optimal.\n• Iterative deepening (IDDFS): depth limit 0, 1, 2, … ke saath DFS — BFS ki optimality aur DFS ki kam memory.",
      "Informed search heuristic h(n) use karta hai — goal tak doori ka andaaza (jaise kisi shehar tak seedhi line ki doori).\n• Greedy best-first: sabse chhote h(n) wala node expand karo — fast par optimal nahi.\n• A*: sabse chhota f(n) = g(n) + h(n) expand karo (ab tak ki cost + andaaza). Optimal agar h kabhi ZYADA andaaza na lagaye (admissible).\n\nGames: minimax maanta hai dono players best khelte hain; alpha–beta pruning wo branches chhod deta hai jo decision nahi badal sakti — same answer, bahut kam nodes.",
      "Knowledge representation facts aise store karta hai ki machine reasoning kar sake: propositional logic, first-order (predicate) logic, semantic networks, frames, production rules (IF-THEN).\n\nRules se inference:\n• Forward chaining: jaane-pehchaane FACTS se shuru karke rules lagao jab tak goal na mile (data-driven) — monitor karne wale expert systems mein.\n• Backward chaining: GOAL se shuru karke wo rules/facts dhoondho jo use prove karein (goal-driven) — diagnosis, Prolog mein.\nResolution automated proofs ke liye ek single rule hai (CNF ke clauses par kaam karta hai).",
      "Asli zindagi uncertain hai, isliye AI use karta hai:\n• Probability aur Bayes' theorem — saboot se vishwaas update karne ke liye.\n• Bayesian networks: variables ka graph jisme seedhe asar ke arrows aur probability tables — joint probabilities ko compact tarike se dikhata hai.\n• Fuzzy logic: sirf true/false ki jagah 0 aur 1 ke beech truth values ('paani 0.7 garam hai') — washing machines, ACs, metro braking mein use. Fuzzy AND = min, OR = max, NOT = 1 − x.",
      "Machine learning = haath se likhe rules ki jagah data se patterns seekhna.\n• Supervised: labelled examples se seekho (loan approved / rejected) — classification aur regression.\n• Unsupervised: bina label ke data mein structure dhoondho — clustering (k-means).\n• Reinforcement: inaam aur saza se seekho (game khelne wale agents).\n\nNeural networks simple 'neurons' ki layers hain (weighted sum + ReLU ya sigmoid jaisa activation function), backpropagation aur gradient descent se train hoti hain. Single perceptron data ko sirf seedhi line se alag kar sakta hai — XOR nahi seekh sakta. Overfitting = training data ratna aur naye data par fail hona.",
    ],
    remember: [
      "PEAS = Performance measure, Environment, Actuators, Sensors. Turing test (1950) check karta hai ki machine insaan ki tarah pass ho sakti hai ya nahi.",
      "BFS → queue, O(bᵈ) memory. DFS → stack, O(bm) memory. IDDFS → bade search spaces ke liye best uninformed choice.",
      "A*: f = g + h; admissible h ⇒ optimal. Best ordering ke saath alpha–beta lagbhag O(b^(d/2)) nodes dekhta hai.",
      "Forward = data-driven (bottom-up). Backward = goal-driven (top-down), Prolog. Resolution ko CNF chahiye.",
      "Fuzzy: AND = min, OR = max, NOT = 1 − μ. Bayesian network = DAG + conditional probability tables.",
      "Classification = categories; regression = numbers. Single perceptron XOR nahi kar sakta. Overfitting → zyada data, regularisation, dropout.",
    ],
  },
  "ai-advanced": {
    notes: [
      "STRIPS planning: har action ke preconditions, add list aur delete list hote hain. Goal-stack planning linear hai (Sussman anomaly par fail ho sakti hai); partial-order planning order tabhi tay karti hai jab zaroori ho.",
      "NLP phases: morphological/lexical → syntactic (parsing) → semantic → discourse → pragmatic. Ambiguity: lexical, syntactic (structural), semantic, anaphoric (pronoun reference).",
      "Genetic algorithm loop: initial population → fitness evaluation → selection (roulette wheel, tournament) → crossover → mutation → nayi generation; elitism best ko bachata hai.",
      "Neural networks: perceptron (single layer, sirf linearly separable problems — XOR nahi seekh sakta); multilayer perceptron back-propagation (gradient descent) se train; Kohonen SOM unsupervised hai; Hopfield network recurrent hai (associative memory).",
      "Expert system = knowledge base + inference engine + explanation facility + user interface (MYCIN — medical diagnosis, DENDRAL — chemistry). Multi-agent systems: agents jo cooperate, coordinate ya negotiate karte hain.",
    ],
    simple: [
      "Planning goal tak pahunchne wali to-do list banana hai. STRIPS mein har action ke 'pehle kya sach hona chahiye' (preconditions), 'kya sach ho jaata hai' (add list) aur 'kya sach nahi rehta' (delete list) hote hain.",
      "NLP computers ko step by step bhasha padhna sikhata hai: words → grammar → matlab → sentences jodna → asli irada. Ambiguity (ek sentence, kai matlab) ise mushkil banati hai.",
      "Genetic algorithm prakriti ki nakal karta hai: possible answers ka ek group rakho, behtar walon ke 'bachche' hone do (crossover), chhote random badlaav jodo (mutation), aur repeat karo — generations ke saath answers behtar hote jaate hain.",
      "Neural network bahut saare simple 'neurons' hain jo har ek weighted inputs jodkar decide karta hai kitna zor se fire kare. Ek layer sirf seedhi baantne wali line kheench sakti hai (isliye XOR par fail); back-propagation se train hui zyada layers complex patterns seekh sakti hain.",
    ],
    remember: [
      "STRIPS = preconditions + add + delete. Sussman anomaly linear (goal-stack) planning tod deta hai. Partial-order = least commitment.",
      "Phases: morphological → syntactic → semantic → discourse → pragmatic. Stemming suffixes kaat'ta hai; lemmatization dictionary form deta hai.",
      "Population → fitness → selection → crossover → mutation → repeat. Mutation diversity rakhta hai; elitism best ko bachata hai.",
      "Perceptron: sirf linearly separable. MLP + back-propagation. SOM = unsupervised. Hopfield = recurrent associative memory. Expert system = KB + inference engine + explanation.",
    ],
  },
  cg: {
    notes: [
      "Raster scan frame buffer se screen ko line by line refresh karta hai; random (vector) scan display file se seedha lines draw karta hai. Frame buffer size = horizontal × vertical resolution × bits per pixel.",
      "Line drawing: DDA floating-point increments use karta hai (steps = max(|dx|, |dy|)); Bresenham sirf integers use karta hai, decision parameter p0 = 2dy − dx. Midpoint circle: p0 = 1 − r, 8-way symmetry.",
      "Homogeneous coordinates (3×3 matrices) mein 2D transformations: translation, rotation (x' = x cosθ − y sinθ, y' = x sinθ + y cosθ), scaling, reflection, shear. Point P ke around rotation = T(P) · R(θ) · T(−P).",
      "Clipping: Cohen–Sutherland 4-bit region codes use karta hai (dono 0000 to accept, AND ≠ 0000 to reject); Liang–Barsky parametric hai; Sutherland–Hodgman polygons clip karta hai; Weiler–Atherton concave polygons sambhalta hai.",
      "Projections: parallel (orthographic, oblique — cavalier, cabinet) vs perspective (1, 2 ya 3 vanishing points). Degree n ke Bézier curve mein n + 1 control points hote hain aur ye pehle aur aakhri se guzarta hai; B-spline local control deta hai.",
      "Hidden-surface removal: Z-buffer (depth buffer, image space), painter's / depth-sort, back-face culling, scan-line, BSP tree. Colour models: RGB (additive), CMY (subtractive, C = 1 − R), HSV.",
    ],
    simple: [
      "Screen chhote dots (pixels) ka grid hai. Raster display grid ko row by row rangta hai jaise kitaab ki lines padhna, ek memory (frame buffer) use karke jo har pixel ka colour rakhti hai. Random-scan display sirf lines draw karta hai, pen plotter jaisa.",
      "Screen par line pixels ki seedhi (staircase) hoti hai. DDA chhote decimal steps jodkar round karta hai; Bresenham sirf poore numbers se decide karta hai 'isi row mein raho ya ek upar jao?' — zyada fast.",
      "Transformations shapes ko hilate hain: khiskana (translate), ghumana (rotate), size badalna (scale), aaina (reflect) ya tirchha karna (shear). Points ko (x, y, 1) likhne se SAB matrices multiply karke ho jaate hain, isliye kai moves ek mein jod sakte ho.",
      "Clipping window ke bahar wale drawing ke hisse kaat deta hai — jaise photo frame bahar wala chhupa deta hai. Cohen–Sutherland line ke har end ko 4-bit code deta hai jo batata hai wo kahan hai (top, bottom, right, left).",
      "3D drawing ko flat screen par projection chahiye: parallel projection size same rakhta hai (engineering drawings), perspective door ki cheezein chhoti dikhata hai (asli zindagi). Dusron ke peeche chhupi surfaces hatane ke liye Z-buffer har pixel ki sabse paas wali depth yaad rakhta hai.",
    ],
    remember: [
      "Frame buffer = W × H × bits/pixel ÷ 8 bytes. Colours = 2^(bits per pixel).",
      "Bresenham p₀ = 2dy − dx; p < 0 → same y, p += 2dy; warna y+1, p += 2dy − 2dx. Circle p₀ = 1 − r, 8-way symmetry.",
      "Rotation: x' = x cos θ − y sin θ, y' = x sin θ + y cos θ. Composite: sabse right wali matrix pehle lagti hai. P ke around rotation = T(P)·R·T(−P).",
      "Code TBRL. Dono 0000 → accept; AND ≠ 0000 → reject; warna clip. Polygons: Sutherland–Hodgman (convex window), Weiler–Atherton (concave).",
      "Bézier: degree n → n + 1 control points, pehle aur aakhri se guzarta hai, global control. Z-buffer = image-space. CMY = 1 − RGB.",
    ],
  },
  optimization: {
    notes: [
      "Linear programming: linear constraints aur x ≥ 0 ke saath linear objective optimise karo; bounded feasible LP ka optimum feasible region ke kisi corner point par hota hai.",
      "Simplex: slack (≤), surplus + artificial (≥) variables; entering variable = objective row ka sabse negative coefficient (maximisation); leaving variable minimum-ratio test se. Big-M aur two-phase methods artificial variables sambhalte hain.",
      "Duality: m constraints aur n variables wale primal ka dual n constraints aur m variables wala hota hai; dual ka dual primal hai; optimality par dono objective values barabar (strong duality).",
      "Transportation: balanced jab total supply = total demand (warna dummy row/column jodo); non-degenerate basic solution mein m + n − 1 allocations. Initial solution: North-West Corner, Least Cost, Vogel's Approximation (aam taur par best); optimality: MODI (u–v) ya stepping-stone.",
      "Assignment (n × n): Hungarian method — row minima ghatao, phir column minima, zeros ko sabse kam lines se cover karo; lines = n ho to optimal. Unbalanced → dummy jodo; maximisation → sabse badi value se ghatao.",
      "PERT/CPM: critical path = sabse lamba path (zero total float); float = LS − ES. PERT expected time tₑ = (a + 4m + b)/6, variance = ((b − a)/6)².",
    ],
    simple: [
      "LPP limited resources mein best result (sabse zyada profit, sabse kam cost) paane ke baare mein hai. Do variables ke saath limits ko lines ki tarah draw karo; allowed area ek polygon hai, aur best answer hamesha uske kisi corner par hota hai — bas corners test karo.",
      "Simplex bahut variables ke liye corner-se-corner koodne ka method hai: ek corner se shuru karo aur behtar padosi corner par jaate raho jab tak sudhaar possible na ho. Duality kehti hai har 'profit maximise karo' problem ki ek aaina 'cost minimise karo' problem hoti hai jiski best value same hai.",
      "Transportation: godaamon se dukaanon tak samaan sabse kam cost mein bhejo. Pehle koi bhi starting plan banao (North-West Corner sabse simple, Vogel's sabse smart), phir MODI test se sudhaaro.",
      "Assignment: har job exactly ek insaan ko do taaki total cost sabse kam ho. Hungarian method minimums ghatata hai jab tak kaafi zeros na aa jaayein, phir har row aur column mein ek zero chunta hai.",
      "PERT/CPM activities se bane project ko plan karta hai. Critical path activities ki sabse lambi chain hai — uspar koi bhi deri poore project ko late karti hai. Baaki activities mein thoda khaali time (float) hota hai.",
    ],
    remember: [
      "Optimum bounded feasible region ke corner point par hota hai. Koi common region nahi = infeasible.",
      "Slack (≤), surplus + artificial (≥). Entering = Z-row mein sabse negative (max); leaving = minimum ratio. Dual ka dual = primal.",
      "Balanced: supply = demand (warna dummy). Allocations = m + n − 1. VAM penalty = do sabse chhoti costs ka antar.",
      "Row minima → column minima → zeros ko min lines se cover; lines = n → optimal. Unbalanced → dummy; maximise → sabse bade se ghatao.",
      "tₑ = (a + 4m + b)/6, σ² = ((b − a)/6)². Critical path = sabse lamba path, zero float. Float = LS − ES.",
    ],
  },
};
