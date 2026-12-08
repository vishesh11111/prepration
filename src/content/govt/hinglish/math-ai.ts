import type { HinglishTopic } from "./types";

/** हिंदी + English (technical terms English में). */
export const HL_MATH_AI: Record<string, HinglishTopic> = {
  "engmath": {
    "notes": [
      "Eigenvalues का sum = trace; eigenvalues का product = determinant. Matrix singular ⇔ det = 0 ⇔ 0 एक eigenvalue है। Triangular matrix के eigenvalues उसकी diagonal entries हैं।",
      "Rank = linearly independent rows की गिनती; Ax = b consistent ⇔ rank(A) = rank([A|b]); वो rank unknowns की गिनती के बराबर हो तो unique solution.",
      "Probability: P(A ∪ B) = P(A) + P(B) − P(A ∩ B); conditional P(A|B) = P(A ∩ B)/P(B); Bayes' theorem; independent ⇔ P(A ∩ B) = P(A)P(B).",
      "Distributions: binomial mean np, variance np(1−p); Poisson mean = variance = λ; uniform(a, b) mean (a+b)/2, variance (b−a)²/12; exponential mean 1/λ.",
      "Expectation linear है: E[X + Y] = E[X] + E[Y]; Var(aX + b) = a²Var(X).",
      "Calculus: limits (0/0 और ∞/∞ के लिए L'Hôpital's rule), maxima/minima (f'(x) = 0, maximum के लिए f''(x) < 0), standard integrals और mean value theorem."
    ],
    "simple": [
      "Matrix का rank = सच में independent rows की गिनती (ऐसी rows जो दूसरी rows का combination नहीं). Row-echelon form में लाकर non-zero rows गिनो।\n\nn unknowns वाले system Ax = b के लिए:\n• rank(A) ≠ rank([A|b]) → कोई solution नहीं।\n• rank(A) = rank([A|b]) = n → exactly एक solution.\n• rank(A) = rank([A|b]) < n → infinite solutions.\n\nDeterminant = 0 ⇔ matrix singular है (inverse नहीं, rank < n).",
      "Matrix A का eigenvector एक ख़ास direction है जिसे A सिर्फ़ खींचता है, घुमाता नहीं: A·v = λ·v. खींचने का factor λ eigenvalue है। λ को det(A − λI) = 0 से निकालो।\n\nकाम के shortcuts:\n• Eigenvalues का sum = trace (diagonal का sum).\n• Eigenvalues का product = determinant.\n• Triangular/diagonal matrix: eigenvalues = diagonal entries.\n• A² के eigenvalues λ²; A⁻¹ के 1/λ.",
      "Probability = favourable outcomes ÷ total outcomes (0 से 1).\n• P(A या B) = P(A) + P(B) − P(A और B).\n• Independent events: P(A और B) = P(A)·P(B).\n• Conditional: P(A | B) = P(A और B) ÷ P(B) — 'B हो चुका है तो A की probability'.\n• Bayes' theorem इसे पलट देता है: P(A | B) = P(B | A)·P(A) ÷ P(B). Spam filters और medical tests में use.",
      "Random variable हर outcome को एक number देता है। उसका mean (expected value) लंबे time का average है; variance फैलाव नापता है।\n• Binomial: n कोशिशों में probability p के साथ successes की गिनती → mean np, variance np(1 − p).\n• Poisson: fixed interval में rare events की गिनती, average λ → mean = variance = λ.\n• [a, b] पर Uniform: mean (a + b)/2, variance (b − a)²/12.\n• Rate λ वाला Exponential: mean 1/λ, memoryless.\n• Normal: bell curve; लगभग 68% 1σ के अंदर, 95% 2σ के अंदर, 99.7% 3σ के अंदर।",
      "Calculus basics:\n• Limit वो value है जिसके पास function पहुँचता है। 0/0 forms के लिए L'Hôpital's rule use करो (ऊपर और नीचे differentiate करो).\n• Derivative slope/rate of change है: d/dx(xⁿ) = n·xⁿ⁻¹, d/dx(sin x) = cos x, d/dx(eˣ) = eˣ.\n• Maxima/minima: f'(x) = 0 रखो; f''(x) < 0 हो तो maximum, > 0 हो तो minimum.\n• Integration differentiation का उल्टा है (curve के नीचे का area): ∫xⁿ dx = xⁿ⁺¹/(n + 1)."
    ],
    "remember": [
      "det(AB) = det(A)·det(B). det(Aᵀ) = det(A). Zeros की row या दो बराबर rows ⇒ det = 0.",
      "Σλ = trace, Πλ = det. Symmetric matrices के eigenvalues real होते हैं। Zero eigenvalue ⇔ singular matrix.",
      "Bayes: P(A|B) = P(B|A)P(A) / P(B). P(B) के लिए total probability = Σ P(B|Aᵢ)P(Aᵢ).",
      "Binomial: P(X = k) = nCk pᵏ (1−p)ⁿ⁻ᵏ. Poisson: P(X = k) = e^(−λ) λᵏ / k!.",
      "x → 0 पर lim (sin x)/x = 1. ∫₀¹ x dx = ½. f' = 0 और f'' < 0 → max."
    ]
  },
  "ai-basics": {
    "notes": [
      "Search: uninformed — BFS (complete, बराबर costs पर optimal), DFS (कम memory, infinite depth पर complete नहीं), uniform cost, iterative deepening. Informed — greedy best-first, A* (f = g + h; admissible heuristic जो कभी overestimate न करे, तो optimal).",
      "Game playing: minimax alpha–beta pruning के साथ (result नहीं बदलता; best case में लगभग b^(d/2) nodes देखता है).",
      "Knowledge representation: propositional और first-order logic, resolution, semantic networks, frames, production rules. Forward chaining data-driven है; backward chaining goal-driven.",
      "Uncertainty: Bayesian networks, fuzzy logic ([0, 1] में membership values), certainty factors.",
      "Machine learning: supervised (classification, regression), unsupervised (clustering), reinforcement (agent, reward). Overfitting = training data पर अच्छा, test data पर ख़राब — ज़्यादा data, regularisation, cross-validation से fix.",
      "Neural networks: perceptron (सिर्फ़ linearly separable problems solve करता है — XOR नहीं), multilayer networks back-propagation से train होते हैं; activation functions sigmoid, tanh, ReLU."
    ],
    "simple": [
      "AI machines को समझदारी से काम करवाना है। Agent sensors से अपना environment समझता है और actuators से काम करता है — robot vacuum धूल महसूस करके चलता है।\n\nAgent types: simple reflex (if-then rules), model-based (अंदर एक तस्वीर रखता है), goal-based (goal की तरफ़ plan करता है), utility-based (best outcome चुनता है), learning agent.\n\nEnvironments ऐसे describe होते हैं: fully vs partially observable, deterministic vs stochastic, episodic vs sequential, static vs dynamic, discrete vs continuous, single vs multi-agent.",
      "Uninformed (अंधा) search को पता नहीं goal कहाँ है:\n• BFS: level by level — हर step की cost same हो तो complete और optimal; बहुत memory लेता है।\n• DFS: पहले गहरा जाओ — कम memory, पर infinite path में खो सकता है; optimal नहीं।\n• Uniform-cost search: हमेशा अब तक का सबसे सस्ता path expand करो — किसी भी positive step cost के लिए optimal.\n• Iterative deepening (IDDFS): depth limit 0, 1, 2, … के साथ DFS — BFS की optimality और DFS की कम memory.",
      "Informed search heuristic h(n) use करता है — goal तक दूरी का अंदाज़ा (जैसे किसी शहर तक सीधी line की दूरी).\n• Greedy best-first: सबसे छोटे h(n) वाला node expand करो — fast पर optimal नहीं।\n• A*: सबसे छोटा f(n) = g(n) + h(n) expand करो (अब तक की cost + अंदाज़ा). Optimal अगर h कभी ज़्यादा अंदाज़ा न लगाए (admissible).\n\nGames: minimax मानता है दोनों players best खेलते हैं; alpha–beta pruning वो branches छोड़ देता है जो decision नहीं बदल सकती — same answer, बहुत कम nodes.",
      "Knowledge representation facts ऐसे store करता है कि machine reasoning कर सके: propositional logic, first-order (predicate) logic, semantic networks, frames, production rules (IF-THEN).\n\nRules से inference:\n• Forward chaining: जाने-पहचाने FACTS से शुरू करके rules लगाओ जब तक goal न मिले (data-driven) — monitor करने वाले expert systems में।\n• Backward chaining: GOAL से शुरू करके वो rules/facts ढूँढो जो उसे prove करें (goal-driven) — diagnosis, Prolog में।\nResolution automated proofs के लिए एक single rule है (CNF के clauses पर काम करता है).",
      "असली ज़िंदगी uncertain है, इसलिए AI use करता है:\n• Probability और Bayes' theorem — सबूत से विश्वास update करने के लिए।\n• Bayesian networks: variables का graph जिसमें सीधे असर के arrows और probability tables — joint probabilities को compact तरीक़े से दिखाता है।\n• Fuzzy logic: सिर्फ़ true/false की जगह 0 और 1 के बीच truth values ('पानी 0.7 गरम है') — washing machines, ACs, metro braking में use. Fuzzy AND = min, OR = max, NOT = 1 − x.",
      "Machine learning = हाथ से लिखे rules की जगह data से patterns सीखना।\n• Supervised: labelled examples से सीखो (loan approved / rejected) — classification और regression.\n• Unsupervised: बिना label के data में structure ढूँढो — clustering (k-means).\n• Reinforcement: इनाम और सज़ा से सीखो (game खेलने वाले agents).\n\nNeural networks simple 'neurons' की layers हैं (weighted sum + ReLU या sigmoid जैसा activation function), backpropagation और gradient descent से train होती हैं। Single perceptron data को सिर्फ़ सीधी line से अलग कर सकता है — XOR नहीं सीख सकता। Overfitting = training data रटना और नए data पर fail होना।"
    ],
    "remember": [
      "PEAS = Performance measure, Environment, Actuators, Sensors. Turing test (1950) check करता है कि machine इंसान की तरह pass हो सकती है या नहीं।",
      "BFS → queue, O(bᵈ) memory. DFS → stack, O(bm) memory. IDDFS → बड़े search spaces के लिए best uninformed choice.",
      "A*: f = g + h; admissible h ⇒ optimal. Best ordering के साथ alpha–beta लगभग O(b^(d/2)) nodes देखता है।",
      "Forward = data-driven (bottom-up). Backward = goal-driven (top-down), Prolog. Resolution को CNF चाहिए।",
      "Fuzzy: AND = min, OR = max, NOT = 1 − μ. Bayesian network = DAG + conditional probability tables.",
      "Classification = categories; regression = numbers. Single perceptron XOR नहीं कर सकता। Overfitting → ज़्यादा data, regularisation, dropout."
    ]
  },
  "ai-advanced": {
    "notes": [
      "STRIPS planning: हर action के preconditions, add list और delete list होते हैं। Goal-stack planning linear है (Sussman anomaly पर fail हो सकती है); partial-order planning order तभी तय करती है जब ज़रूरी हो।",
      "NLP phases: morphological/lexical → syntactic (parsing) → semantic → discourse → pragmatic. Ambiguity: lexical, syntactic (structural), semantic, anaphoric (pronoun reference).",
      "Genetic algorithm loop: initial population → fitness evaluation → selection (roulette wheel, tournament) → crossover → mutation → नई generation; elitism best को बचाता है।",
      "Neural networks: perceptron (single layer, सिर्फ़ linearly separable problems — XOR नहीं सीख सकता); multilayer perceptron back-propagation (gradient descent) से train; Kohonen SOM unsupervised है; Hopfield network recurrent है (associative memory).",
      "Expert system = knowledge base + inference engine + explanation facility + user interface (MYCIN — medical diagnosis, DENDRAL — chemistry). Multi-agent systems: agents जो cooperate, coordinate या negotiate करते हैं।"
    ],
    "simple": [
      "Planning goal तक पहुँचने वाली to-do list बनाना है। STRIPS में हर action के 'पहले क्या सच होना चाहिए' (preconditions), 'क्या सच हो जाता है' (add list) और 'क्या सच नहीं रहता' (delete list) होते हैं।",
      "NLP computers को step by step भाषा पढ़ना सिखाता है: words → grammar → मतलब → sentences जोड़ना → असली इरादा। Ambiguity (एक sentence, कई मतलब) इसे मुश्किल बनाती है।",
      "Genetic algorithm प्रकृति की नक़ल करता है: possible answers का एक group रखो, बेहतर वालों के 'बच्चे' होने दो (crossover), छोटे random बदलाव जोड़ो (mutation), और repeat करो — generations के साथ answers बेहतर होते जाते हैं।",
      "Neural network बहुत सारे simple 'neurons' हैं जो हर एक weighted inputs जोड़कर decide करता है कितना ज़ोर से fire करे। एक layer सिर्फ़ सीधी बाँटने वाली line खींच सकती है (इसलिए XOR पर fail); back-propagation से train हुई ज़्यादा layers complex patterns सीख सकती हैं।"
    ],
    "remember": [
      "STRIPS = preconditions + add + delete. Sussman anomaly linear (goal-stack) planning तोड़ देता है। Partial-order = least commitment.",
      "Phases: morphological → syntactic → semantic → discourse → pragmatic. Stemming suffixes काटता है; lemmatization dictionary form देता है।",
      "Population → fitness → selection → crossover → mutation → repeat. Mutation diversity रखता है; elitism best को बचाता है।",
      "Perceptron: सिर्फ़ linearly separable. MLP + back-propagation. SOM = unsupervised. Hopfield = recurrent associative memory. Expert system = KB + inference engine + explanation."
    ]
  },
  "cg": {
    "notes": [
      "Raster scan frame buffer से screen को line by line refresh करता है; random (vector) scan display file से सीधा lines draw करता है। Frame buffer size = horizontal × vertical resolution × bits per pixel.",
      "Line drawing: DDA floating-point increments use करता है (steps = max(|dx|, |dy|)); Bresenham सिर्फ़ integers use करता है, decision parameter p0 = 2dy − dx. Midpoint circle: p0 = 1 − r, 8-way symmetry.",
      "Homogeneous coordinates (3×3 matrices) में 2D transformations: translation, rotation (x' = x cosθ − y sinθ, y' = x sinθ + y cosθ), scaling, reflection, shear. Point P के around rotation = T(P) · R(θ) · T(−P).",
      "Clipping: Cohen–Sutherland 4-bit region codes use करता है (दोनों 0000 तो accept, AND ≠ 0000 तो reject); Liang–Barsky parametric है; Sutherland–Hodgman polygons clip करता है; Weiler–Atherton concave polygons सँभालता है।",
      "Projections: parallel (orthographic, oblique — cavalier, cabinet) vs perspective (1, 2 या 3 vanishing points). Degree n के Bézier curve में n + 1 control points होते हैं और ये पहले और आख़िरी से गुज़रता है; B-spline local control देता है।",
      "Hidden-surface removal: Z-buffer (depth buffer, image space), painter's / depth-sort, back-face culling, scan-line, BSP tree. Colour models: RGB (additive), CMY (subtractive, C = 1 − R), HSV."
    ],
    "simple": [
      "Screen छोटे dots (pixels) का grid है। Raster display grid को row by row रँगता है जैसे किताब की lines पढ़ना, एक memory (frame buffer) use करके जो हर pixel का colour रखती है। Random-scan display सिर्फ़ lines draw करता है, pen plotter जैसा।",
      "Screen पर line pixels की सीढ़ी (staircase) होती है। DDA छोटे decimal steps जोड़कर round करता है; Bresenham सिर्फ़ पूरे numbers से decide करता है 'इसी row में रहो या एक ऊपर जाओ?' — ज़्यादा fast.",
      "Transformations shapes को हिलाते हैं: खिसकाना (translate), घुमाना (rotate), size बदलना (scale), आईना (reflect) या तिरछा करना (shear). Points को (x, y, 1) लिखने से सब matrices multiply करके हो जाते हैं, इसलिए कई moves एक में जोड़ सकते हो।",
      "Clipping window के बाहर वाले drawing के हिस्से काट देता है — जैसे photo frame बाहर वाला छिपा देता है। Cohen–Sutherland line के हर end को 4-bit code देता है जो बताता है वो कहाँ है (top, bottom, right, left).",
      "3D drawing को flat screen पर projection चाहिए: parallel projection size same रखता है (engineering drawings), perspective दूर की चीज़ें छोटी दिखाता है (असली ज़िंदगी). दूसरों के पीछे छिपी surfaces हटाने के लिए Z-buffer हर pixel की सबसे पास वाली depth याद रखता है।"
    ],
    "remember": [
      "Frame buffer = W × H × bits/pixel ÷ 8 bytes. Colours = 2^(bits per pixel).",
      "Bresenham p₀ = 2dy − dx; p < 0 → same y, p += 2dy; वरना y+1, p += 2dy − 2dx. Circle p₀ = 1 − r, 8-way symmetry.",
      "Rotation: x' = x cos θ − y sin θ, y' = x sin θ + y cos θ. Composite: सबसे right वाली matrix पहले लगती है। P के around rotation = T(P)·R·T(−P).",
      "Code TBRL. दोनों 0000 → accept; AND ≠ 0000 → reject; वरना clip. Polygons: Sutherland–Hodgman (convex window), Weiler–Atherton (concave).",
      "Bézier: degree n → n + 1 control points, पहले और आख़िरी से गुज़रता है, global control. Z-buffer = image-space. CMY = 1 − RGB."
    ]
  },
  "optimization": {
    "notes": [
      "Linear programming: linear constraints और x ≥ 0 के साथ linear objective optimise करो; bounded feasible LP का optimum feasible region के किसी corner point पर होता है।",
      "Simplex: slack (≤), surplus + artificial (≥) variables; entering variable = objective row का सबसे negative coefficient (maximisation); leaving variable minimum-ratio test से। Big-M और two-phase methods artificial variables सँभालते हैं।",
      "Duality: m constraints और n variables वाले primal का dual n constraints और m variables वाला होता है; dual का dual primal है; optimality पर दोनों objective values बराबर (strong duality).",
      "Transportation: balanced जब total supply = total demand (वरना dummy row/column जोड़ो); non-degenerate basic solution में m + n − 1 allocations. Initial solution: North-West Corner, Least Cost, Vogel's Approximation (आम तौर पर best); optimality: MODI (u–v) या stepping-stone.",
      "Assignment (n × n): Hungarian method — row minima घटाओ, फिर column minima, zeros को सबसे कम lines से cover करो; lines = n हो तो optimal. Unbalanced → dummy जोड़ो; maximisation → सबसे बड़ी value से घटाओ।",
      "PERT/CPM: critical path = सबसे लंबा path (zero total float); float = LS − ES. PERT expected time tₑ = (a + 4m + b)/6, variance = ((b − a)/6)²."
    ],
    "simple": [
      "LPP limited resources में best result (सबसे ज़्यादा profit, सबसे कम cost) पाने के बारे में है। दो variables के साथ limits को lines की तरह draw करो; allowed area एक polygon है, और best answer हमेशा उसके किसी corner पर होता है — बस corners test करो।",
      "Simplex बहुत variables के लिए corner-se-corner कूदने का method है: एक corner से शुरू करो और बेहतर पड़ोसी corner पर जाते रहो जब तक सुधार possible न हो। Duality कहती है हर 'profit maximise करो' problem की एक आईना 'cost minimise करो' problem होती है जिसकी best value same है।",
      "Transportation: गोदामों से दुकानों तक सामान सबसे कम cost में भेजो। पहले कोई भी starting plan बनाओ (North-West Corner सबसे simple, Vogel's सबसे smart), फिर MODI test से सुधारो।",
      "Assignment: हर job exactly एक इंसान को दो ताकि total cost सबसे कम हो। Hungarian method minimums घटाता है जब तक काफ़ी zeros न aa जाएँ, फिर हर row और column में एक zero चुनता है।",
      "PERT/CPM activities से बने project को plan करता है। Critical path activities की सबसे लंबी chain है — उसपर कोई भी देरी पूरे project को late करती है। बाक़ी activities में थोड़ा ख़ाली time (float) होता है।"
    ],
    "remember": [
      "Optimum bounded feasible region के corner point पर होता है। कोई common region नहीं = infeasible.",
      "Slack (≤), surplus + artificial (≥). Entering = Z-row में सबसे negative (max); leaving = minimum ratio. Dual का dual = primal.",
      "Balanced: supply = demand (वरना dummy). Allocations = m + n − 1. VAM penalty = दो सबसे छोटी costs का अंतर।",
      "Row minima → column minima → zeros को min lines से cover; lines = n → optimal. Unbalanced → dummy; maximise → सबसे बड़े से घटाओ।",
      "tₑ = (a + 4m + b)/6, σ² = ((b − a)/6)². Critical path = सबसे लंबा path, zero float. Float = LS − ES."
    ]
  }
};
