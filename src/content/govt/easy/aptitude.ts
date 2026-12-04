import type { EasySection } from "./types";

export const APT_EASY: Record<string, EasySection[]> = {
  "quant-arith": [
    {
      simple: "Percent means 'out of 100'. 25% of 80 = 80 × 25/100 = 20. Learn the fractions by heart — they make calculation instant: 50% = ½, 25% = ¼, 20% = 1/5, 12.5% = 1/8, 33⅓% = 1/3, 16⅔% = 1/6, 10% = 1/10.\n\nSuccessive change: two changes of a% and b% one after another give a net change of a + b + (a × b)/100 (use minus signs for decreases).",
      solved: {
        problem: "A price rises by 20% and then falls by 10%. What is the net change?",
        steps: [
          "a = +20, b = −10.",
          "Net = a + b + ab/100 = 20 − 10 + (20 × −10)/100 = 10 − 2 = 8.",
          "Check with ₹100: +20% → 120; −10% → 108 → up 8%.",
        ],
        answer: "Net increase of 8%.",
      },
      remember: "Net % = a + b + ab/100. If A is x% more than B, B is x/(100 + x) × 100 % less than A.",
      traps: ["+10% then −10% is NOT 0% — it is −1%."],
    },
    {
      simple: "Profit = Selling price − Cost price. Profit % is always calculated on the COST price: Profit% = Profit / CP × 100.\n\nDiscount is given on the MARKED price: SP = MP × (100 − discount%)/100.\n\nShortcut: SP = CP × (100 + profit%)/100.",
      solved: {
        problem: "A shopkeeper marks a phone 40% above cost and gives a 25% discount. Profit or loss %?",
        steps: [
          "Take CP = 100. MP = 140.",
          "SP = 140 × 75/100 = 105.",
          "Profit = 105 − 100 = 5 → 5%.",
        ],
        answer: "5% profit.",
      },
      remember: "Profit/loss % on CP; discount % on MP. Assume CP = 100 to solve quickly.",
      traps: ["Two articles sold at the same price, one at x% profit and one at x% loss → always a LOSS of x²/100 %."],
    },
    {
      simple: "Simple interest (SI): interest only on the original amount. SI = P × R × T / 100.\n\nCompound interest (CI): interest on interest too. Amount A = P (1 + R/100)ᵀ; CI = A − P.\n\nDifference between CI and SI for 2 years = P (R/100)².",
      solved: {
        problem: "Find the difference between CI and SI on ₹10,000 at 10% per annum for 2 years.",
        steps: [
          "SI = 10000 × 10 × 2 / 100 = 2000.",
          "A = 10000 × 1.1² = 12100 → CI = 2100.",
          "Difference = 100. Shortcut: P(R/100)² = 10000 × 0.01 = 100 ✓.",
        ],
        answer: "₹100.",
      },
      remember: "2-year CI − SI = P(R/100)². 3-year CI − SI = P(R/100)²(3 + R/100). Money doubles in SI at rate R in 100/R years.",
    },
    {
      simple: "A ratio compares quantities: a : b. To share an amount in ratio a : b, give a/(a + b) and b/(a + b) of it.\n\nPartnership: profit is shared in the ratio of (money × time) invested.\n\nAverage = sum ÷ count. If a new item changes the average, new item = old average + (change × new count).",
      solved: {
        problem: "A invests ₹20,000 for 12 months; B invests ₹30,000 for 6 months. Total profit ₹14,000. A's share?",
        steps: [
          "Money × time: A = 20000 × 12 = 2,40,000; B = 30000 × 6 = 1,80,000.",
          "Ratio = 240 : 180 = 4 : 3.",
          "A's share = 4/7 × 14000 = 8000.",
        ],
        answer: "₹8,000.",
      },
      remember: "Partnership ratio = capital × time. Average of first n natural numbers = (n + 1)/2.",
    },
    {
      simple: "Alligation finds the ratio in which two things at different prices (or strengths) must be mixed to get a mean price. Draw a cross:\n   cheaper (c)      dearer (d)\n            mean (m)\n   (d − m)        (m − c)\nRatio cheaper : dearer = (d − m) : (m − c).",
      solved: {
        problem: "Rice at ₹40/kg is mixed with rice at ₹60/kg to get a mixture worth ₹45/kg. In what ratio?",
        steps: [
          "Cheaper c = 40, dearer d = 60, mean m = 45.",
          "Cheaper : dearer = (60 − 45) : (45 − 40) = 15 : 5 = 3 : 1.",
        ],
        answer: "3 : 1.",
      },
      remember: "Cheaper : Dearer = (Dearer − Mean) : (Mean − Cheaper). Replacement: after n replacements, pure left = initial × (1 − x/total)ⁿ.",
    },
  ],
  "quant-tsd": [
    {
      simple: "Time and work: if A finishes a job in a days, A does 1/a of it each day. Together A and B do 1/a + 1/b per day, so they need ab/(a + b) days.\n\nEasy LCM method: total work = LCM of the days; each person's daily units = total ÷ their days.\n\nPipes and cisterns are the same idea: a filling pipe adds work, an emptying pipe subtracts it.",
      solved: {
        problem: "A can do a job in 12 days, B in 18 days. How long together?",
        steps: [
          "Total work = LCM(12, 18) = 36 units.",
          "A does 36/12 = 3 units/day; B does 36/18 = 2 units/day.",
          "Together 5 units/day → 36/5 = 7.2 days.",
        ],
        answer: "7.2 days (7 days and about 5 hours).",
      },
      remember: "Together = ab/(a + b). Pipe filling in a hours and leak emptying in b hours → net ab/(b − a).",
    },
    {
      simple: "Speed = distance ÷ time. Convert km/h → m/s by multiplying by 5/18 (and m/s → km/h by 18/5).\n\nAverage speed = TOTAL distance ÷ TOTAL time — never just the average of the speeds. For equal distances at speeds x and y: average = 2xy/(x + y).",
      solved: {
        problem: "A car goes to a city at 40 km/h and returns at 60 km/h. Average speed for the trip?",
        steps: [
          "Equal distances → use 2xy/(x + y).",
          "= 2 × 40 × 60 / 100 = 4800/100 = 48 km/h.",
        ],
        answer: "48 km/h (not 50).",
      },
      remember: "km/h × 5/18 = m/s. Equal distance average = 2xy/(x + y).",
    },
    {
      simple: "Trains: to cross a pole or a person, a train covers its own length. To cross a platform or bridge, it covers its length + the platform length.\n\nTwo objects: moving in opposite directions → add speeds (relative speed); same direction → subtract.\n\nBoats: downstream speed = boat + stream; upstream = boat − stream. Boat speed = (down + up)/2; stream speed = (down − up)/2.",
      solved: {
        problem: "A 200 m train at 72 km/h crosses a 300 m platform. How long does it take?",
        steps: [
          "Speed = 72 × 5/18 = 20 m/s.",
          "Distance = 200 + 300 = 500 m.",
          "Time = 500 / 20 = 25 seconds.",
        ],
        answer: "25 seconds.",
      },
      remember: "Platform: length of train + platform. Opposite directions: add speeds. Boat = (D + U)/2, stream = (D − U)/2.",
    },
  ],
  "quant-di": [
    {
      simple: "In number series, find the rule linking the numbers. Check in this order:\n1. Differences (and differences of differences).\n2. Multiplication/division (×2, ×3, ×1.5 …).\n3. Mixed (×2 + 1, ×3 − 2 …).\n4. Squares/cubes nearby (n² ± 1).\n5. Two alternating series.\nWrong-number questions: find the rule from most terms, then spot the one that breaks it.",
      solved: {
        problem: "Find the missing number: 3, 7, 15, 31, 63, ?",
        steps: [
          "Differences: 4, 8, 16, 32 — doubling.",
          "Next difference 64 → 63 + 64 = 127.",
          "(Also: each term = previous × 2 + 1.)",
        ],
        answer: "127.",
      },
      remember: "Try differences first. Fast-growing series → multiplication. Know squares to 30 and cubes to 15.",
    },
    {
      simple: "Simplification: follow BODMAS — Brackets, Orders (powers/roots), Division and Multiplication (left to right), Addition and Subtraction (left to right).\n\nApproximation: round each number to an easy nearby value and calculate; options are usually far apart, so a rough answer is enough. Learn % ↔ fraction values and squares to save time.",
      solved: {
        problem: "Approximately: 24.98% of 801.2 + 14.97 × 6.02 = ?",
        steps: [
          "24.98% ≈ 25% = ¼; 801.2 ≈ 800 → 200.",
          "14.97 × 6.02 ≈ 15 × 6 = 90.",
          "Total ≈ 290.",
        ],
        answer: "≈ 290.",
      },
      remember: "BODMAS. Round smartly: 49.9% → ½, 33.2% → ⅓, 12.4% → ⅛.",
    },
    {
      simple: "Quadratic comparison: solve two equations (one in x, one in y) and compare the roots.\nQuick method for ax² + bx + c = 0: find two numbers whose product = a × c and sum = b; the roots are those numbers divided by a, with the SIGNS REVERSED.\nThen compare every x with every y: x > y, x < y, x ≥ y, x ≤ y, or 'cannot be determined' (x = y or no relation).",
      solved: {
        problem: "I. x² − 7x + 12 = 0  II. y² − 3y + 2 = 0. Compare x and y.",
        steps: [
          "I: product 12, sum −7 → −3, −4 → roots x = 3, 4.",
          "II: product 2, sum −3 → −1, −2 → roots y = 1, 2.",
          "Every x (3, 4) is bigger than every y (1, 2).",
        ],
        answer: "x > y.",
      },
      remember: "Signs of the equation (b, c): (+, +) → both roots negative; (−, +) → both positive; c negative → one positive, one negative.",
    },
    {
      simple: "Data interpretation (DI) gives a table, bar graph, line graph, pie chart or a paragraph (caselet) and asks several questions. Read the headings and units first, answer only what is asked, and use approximation.\n\nPie chart: value = (percentage or angle/360) × total. Percentage change = (new − old)/old × 100.",
      solved: {
        problem: "A pie chart of ₹50,000 monthly spending shows Rent = 72°. How much is rent? What % is that?",
        steps: [
          "Fraction = 72/360 = 1/5.",
          "Rent = 50000 / 5 = ₹10,000.",
          "Percentage = 1/5 = 20%.",
        ],
        answer: "₹10,000, which is 20%.",
      },
      remember: "1% of a pie = 3.6°. % change = change/old × 100. Ratio questions — cancel common factors before multiplying.",
    },
  ],
  "reason-puzzle": [
    {
      simple: "Seating arrangement: draw the diagram FIRST, then place people using the surest clues (exact positions), then the relative ones. Make separate diagrams when two cases are possible and remove the wrong one using later clues.\n\nCircular, facing the centre: your RIGHT is anticlockwise, your LEFT is clockwise. Facing outward: the opposite. Linear row facing north: right = your right on paper.",
      solved: {
        problem: "Five friends A, B, C, D, E sit in a row facing north. C sits in the middle. A sits at the extreme left. B sits immediately to the right of C. D is not an immediate neighbour of B. Who sits between A and C, and who is at the extreme right?",
        steps: [
          "Number the seats 1–5 from left to right. A = 1 (extreme left), C = 3 (middle).",
          "B is immediately right of C → B = 4.",
          "Seats left: 2 and 5 for D and E.",
          "D must not be next to B (seat 4) → D cannot be 5 → D = 2, E = 5.",
          "Final row: A D C B E.",
        ],
        answer: "D sits between A and C; E is at the extreme right.",
      },
      remember: "Draw first, fix definite positions, branch into cases, eliminate. Watch 'immediate right' vs 'right'.",
      traps: ["Most mistakes come from confusing 'to the right' (anywhere) with 'immediate right' (next seat)."],
    },
    {
      simple: "Floor, box and scheduling puzzles use a TABLE: one row per floor/box/day, columns for each attribute (person, colour, city…). Fill definite clues first; write 'not' (✗) marks for negative clues; split into cases when needed. Floors are usually numbered from the bottom (1 = lowest) unless stated.",
      solved: {
        problem: "Floors 1–4 (1 = bottom). P lives above Q. R lives on floor 1. S lives immediately above R. Where does each live?",
        steps: [
          "R = floor 1. S immediately above R → S = 2.",
          "P and Q take floors 3 and 4; P is above Q → P = 4, Q = 3.",
        ],
        answer: "R 1, S 2, Q 3, P 4.",
      },
      remember: "Make a table. 'Immediately above' = next floor. Check the numbering direction (bottom = 1 is usual).",
    },
    {
      simple: "Syllogisms test what MUST follow from statements, using Venn diagrams:\n• All A are B: circle A inside B.\n• Some A are B: circles overlap.\n• No A is B: separate circles.\nA conclusion follows only if it is true in EVERY possible diagram. Possibility questions ('Some A being C is a possibility') follow if at least ONE diagram allows it without breaking the statements.",
      solved: {
        problem: "Statements: All cats are dogs. Some dogs are birds. Conclusions: I. Some cats are birds. II. Some birds being cats is a possibility.",
        steps: [
          "Draw cats inside dogs; birds overlap dogs.",
          "Birds may or may not touch the cats area → 'Some cats are birds' is not certain → I does not follow.",
          "We CAN draw birds overlapping cats without breaking any statement → II (possibility) follows.",
        ],
        answer: "Only II follows.",
      },
      remember: "Definite conclusion → must hold in all diagrams. Possibility → holds in at least one. 'All A are B' ⇒ 'Some B are A' (always).",
    },
    {
      simple: "Inequality questions chain symbols: A > B ≥ C = D < E. To compare two letters, follow the chain between them:\n• All signs point the same way (or are =) → combine (strongest is > if any > appears).\n• Signs point opposite ways (> then <) → no relation.\nEither-or: when neither conclusion is definite alone, but together they cover all cases (e.g. A > B and A = B from A ≥ B) → 'either I or II follows'.",
      solved: {
        problem: "P ≥ Q > R = S ≤ T. Conclusions: I. P > S  II. T ≥ R.",
        steps: [
          "P to S: P ≥ Q > R = S → same direction, contains > → P > S ✓.",
          "T to R: T ≥ S = R → T ≥ R ✓.",
        ],
        answer: "Both I and II follow.",
      },
      remember: "Opposite signs in the path (>…< or <…>) → no relation. Any > in a same-direction chain makes it strict.",
    },
  ],
  "reason-verbal": [
    {
      simple: "Learn alphabet positions: A = 1 … Z = 26. Memory hook EJOTY = 5, 10, 15, 20, 25. Reverse position = 27 − position (A ↔ Z, B ↔ Y …).\n\nAlphanumeric series give a mix of letters, numbers and symbols; questions ask e.g. 'how many numbers are immediately preceded by a letter?' Count carefully left to right, and mark what you've counted.",
      solved: {
        problem: "Which letter is 7th to the right of the 10th letter from the left in the English alphabet? What is its opposite letter?",
        steps: [
          "10th letter from the left = J.",
          "7 to the right → position 17 = Q.",
          "Opposite = 27 − 17 = 10 → J.",
        ],
        answer: "Q; its opposite is J.",
      },
      remember: "EJOTY = 5, 10, 15, 20, 25. Opposite pairs add up to 27.",
    },
    {
      simple: "Coding-decoding: a word is changed by a fixed rule; find the rule from the example and apply it. Common rules: shift each letter forward/back by n, reverse the word, opposite letters, letters replaced by their position numbers, or a mix.\n\nNew-pattern (sentence) coding: compare two sentences — the common word has the common code.",
      solved: {
        problem: "If CAT is coded as DBU, how is DOG coded?",
        steps: [
          "C → D (+1), A → B (+1), T → U (+1). Rule: each letter +1.",
          "D → E, O → P, G → H.",
        ],
        answer: "EPH.",
      },
      remember: "Write the positions under the letters and look at the differences. Check reversal and opposite letters too.",
    },
    {
      simple: "Blood relations: draw a family tree. Use symbols: + male, − female, a horizontal line for married couples, a vertical line for generations. Read the sentence from the END ('my grandfather's only son' = my father).\n\nNever assume gender from a name — only from words like 'he', 'son', 'mother'.",
      solved: {
        problem: "Pointing to a man, Rita says, 'He is the son of my grandfather's only son.' How is the man related to Rita?",
        steps: [
          "Rita's grandfather's only son = Rita's father.",
          "The son of Rita's father = Rita's brother.",
        ],
        answer: "Brother.",
      },
      remember: "Draw it. Same generation on the same line. 'My (paternal) grandfather's only son' = my father.",
    },
    {
      simple: "Direction sense: draw N at the top, E right, S bottom, W left. Track every turn from the person's CURRENT facing direction: a right turn = clockwise 90°, left = anticlockwise 90°.\n\nShortest distance from start = straight-line distance — use Pythagoras: √(x² + y²) with total east-west and north-south movement.",
      solved: {
        problem: "Ravi walks 6 km north, turns right and walks 8 km. How far and in which direction is he from the start?",
        steps: [
          "North 6, then right from north = east, 8 km.",
          "Distance = √(6² + 8²) = √100 = 10 km.",
          "He is north-east of the start.",
        ],
        answer: "10 km north-east.",
      },
      remember: "Right turn = clockwise. Shadow in the morning falls to the WEST (sun in the east); in the evening, to the EAST.",
    },
  ],
  "eng-grammar": [
    {
      simple: "Parts of speech: noun (name), pronoun (he, it), verb (action), adjective (describes a noun), adverb (describes a verb/adjective), preposition (in, on, at), conjunction (and, but), interjection (wow!).\n\nSubject–verb agreement: a singular subject takes a singular verb (He WRITES), plural takes plural (They WRITE). Watch out:\n• 'One of the students IS…' (subject = one).\n• 'Each/every/either/neither' + singular verb.\n• 'Neither A nor B' → verb agrees with B (the nearer one).\n• 'The team' (as one unit) IS; 'a number of' + plural; 'the number of' + singular.",
      solved: {
        problem: "Find the error: 'One of my friends have gone to Delhi.'",
        steps: [
          "The real subject is 'One' (not 'friends').",
          "'One' is singular → verb should be 'has'.",
        ],
        answer: "'have' → 'has': One of my friends has gone to Delhi.",
      },
      remember: "Find the TRUE subject (ignore phrases like 'of the …', 'along with', 'as well as').",
    },
    {
      simple: "Tenses: present, past, future — each simple, continuous, perfect, perfect continuous. Common exam rules:\n• 'Since' + point of time, 'for' + period: 'I have lived here since 2020 / for five years'.\n• No future tense after 'if/when/unless' in time clauses: 'If it rains, I will stay' (not 'will rain').\n• Past perfect for the earlier of two past actions: 'The train had left before I reached.'\n\nArticles: 'a' before consonant SOUNDS, 'an' before vowel SOUNDS (an hour, a university, an MBA). 'The' for specific/unique things.\n\nPrepositions: at (exact time/point), on (day/date/surface), in (month/year/inside).",
      solved: {
        problem: "Correct the sentence: 'He is working in this bank since 2019.'",
        steps: [
          "'since 2019' shows an action that started in the past and continues now.",
          "That needs the present perfect continuous: 'has been working'.",
        ],
        answer: "He has been working in this bank since 2019.",
      },
      remember: "Since = point of time, for = period. 'a/an' depends on SOUND: an honest man, a European.",
    },
    {
      simple: "Error spotting: the sentence is split into parts; find the part with the mistake. Check in this order:\n1. Subject–verb agreement.\n2. Tense consistency.\n3. Pronoun (case and agreement: 'between you and ME').\n4. Articles and prepositions.\n5. Adjective/adverb form and comparison ('more better' is wrong).\n6. Word choice and redundancy ('return back', 'cousin brother').\nSentence improvement: choose the option that fixes the bold part without changing the meaning.",
      solved: {
        problem: "Find the error: 'Neither the manager (A) / nor his assistants (B) / was present (C) / at the meeting. (D)'",
        steps: [
          "Neither … nor → the verb agrees with the nearer subject.",
          "Nearer subject = 'assistants' (plural) → 'were'.",
        ],
        answer: "Part C: 'was' → 'were'.",
      },
      remember: "Common traps: 'each of them HAS', 'one of the best …', 'scarcely … WHEN', 'no sooner … THAN', 'hardly … WHEN'.",
    },
    {
      simple: "Fillers and cloze tests: a word is missing. Read the WHOLE sentence (or paragraph) first, decide the meaning (positive/negative), then the grammar (noun/verb/adjective; singular/plural; tense), then choose. Collocations matter: 'heavy rain' (not 'strong rain'), 'make a decision', 'take a step'.\n\nCloze test: read the full passage once before filling, because later lines give clues.",
      solved: {
        problem: "Fill in: 'Despite his ______ efforts, he could not clear the exam.' (a) lazy (b) relentless (c) careless (d) poor",
        steps: [
          "'Despite' signals contrast: he did NOT clear the exam even though his efforts were good.",
          "So the blank needs a POSITIVE word.",
          "Only 'relentless' (never stopping) is positive.",
        ],
        answer: "(b) relentless.",
      },
      remember: "Contrast words: despite, although, but, yet → opposite tone. Cause words: because, since, as → same tone.",
    },
  ],
  "eng-rc": [
    {
      simple: "Reading comprehension (RC) has the most marks in English. Strategy:\n1. Read the questions first (not the options) — know what to look for.\n2. Skim the passage once for the main idea and the author's tone.\n3. For each question, go back to the right paragraph and locate the answer.\n4. Answer from the PASSAGE, not from your own knowledge. Eliminate options that are too extreme ('always', 'never') or out of scope.",
      solved: {
        problem: "A passage says: 'Digital payments have grown rapidly, though rural adoption still lags due to poor connectivity.' Which inference is correct? (a) Rural people dislike digital payments (b) Connectivity limits rural adoption (c) Digital payments are failing (d) Cash will disappear soon.",
        steps: [
          "(a) 'dislike' is not stated — out of scope.",
          "(b) Directly supported: 'lags due to poor connectivity'.",
          "(c) Contradicts 'grown rapidly'.",
          "(d) Extreme and not stated.",
        ],
        answer: "(b).",
      },
      remember: "Answer only from the passage. Extreme words in options are usually wrong. Main idea = what the whole passage is about.",
    },
    {
      simple: "Vocabulary is built daily, not in a week. Learn words in context with a sentence, and revise them on day 1, 3, 7 and 30.\n• Synonyms: same meaning (abundant = plentiful).\n• Antonyms: opposite (scarce ↔ abundant).\n• Idioms: 'a blessing in disguise' = something good that first looked bad; 'to bite the bullet' = face something difficult bravely.\n• One-word substitution: 'one who can speak many languages' = polyglot.",
      solved: {
        problem: "Choose the synonym of 'METICULOUS': (a) careless (b) careful and precise (c) quick (d) lazy",
        steps: [
          "Meticulous describes someone who pays great attention to every detail.",
          "Option (a) is the opposite; (c) and (d) are unrelated.",
        ],
        answer: "(b) careful and precise.",
      },
      remember: "Use roots: 'bene' = good (benefit), 'mal' = bad (malfunction), 'omni' = all (omnipresent), 'poly' = many.",
    },
    {
      simple: "Para-jumbles: put shuffled sentences in a logical order.\n1. Find the opening sentence — it introduces the topic and doesn't start with 'this', 'he', 'however', 'therefore'.\n2. Find mandatory pairs: a pronoun refers back to a noun; 'however' follows a contrasting idea; an example follows its general statement.\n3. Check the options — often eliminating 1–2 lets you pick quickly.\n\nOdd sentence out: the one that doesn't fit the main theme of the rest.",
      solved: {
        problem: "Order: (A) However, many still lack internet access. (B) The government launched a digital literacy drive. (C) India has seen a boom in smartphone use. (D) This drive aims to train one crore citizens.",
        steps: [
          "Opening: C introduces the topic (no linking word).",
          "A ('However') contrasts with C → C-A.",
          "B responds to the problem in A → A-B.",
          "D ('This drive') refers to B → B-D.",
        ],
        answer: "C A B D.",
      },
      remember: "Opening = independent sentence. Pronouns and connectors ('this', 'however', 'thus') create fixed pairs.",
    },
    {
      simple: "The best long-term preparation for English is reading a newspaper editorial EVERY day (The Hindu / Indian Express) for 20–30 minutes:\n1. Read once for the main idea; write it in one line.\n2. Underline 5 new words; find the meaning and write your own sentence.\n3. Note good phrases and idioms.\n4. Once a week, summarise one editorial in 100 words.\nThis builds RC speed, vocabulary and banking/economy awareness together.",
      solved: {
        problem: "Plan a 25-minute daily routine for English.",
        steps: [
          "10 min: read one editorial; write its main idea in one line.",
          "5 min: 5 new words with meaning and your own sentence.",
          "5 min: revise words from 1, 3 and 7 days ago.",
          "5 min: 5 error-spotting or filler questions.",
        ],
        answer: "Read → words → revise → practise, every day.",
      },
      remember: "Daily editorial + spaced revision of words (1, 3, 7, 30 days) = steady improvement in RC and vocabulary.",
    },
  ],
};
