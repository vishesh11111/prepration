import type { Chapter } from "./types";

export const APT_BOOK: Record<string, Chapter> = {
  "quant-arith": {
    intro: "Arithmetic word problems appear in every bank Prelims and Mains. The trick is a fixed method for each type plus fast mental calculation — learn the formula, then practise daily in the aptitude drill.",
    uses: ["Calculating interest, EMIs and discounts in banking work", "Percentage growth in business reports", "Speed in the 20-minute Prelims section"],
    sections: [
      {
        explain: "Percentage = part/whole × 100. Percentage change = (new − old)/old × 100. Successive changes of a% and b% give a net change of a + b + ab/100 % (use a negative value for a decrease). If A is x% more than B, then B is x/(100 + x) × 100 % less than A.\nMemorise fractions: 1/2 = 50%, 1/3 = 33.33%, 1/4 = 25%, 1/5 = 20%, 1/6 = 16.67%, 1/8 = 12.5%, 1/9 = 11.11%, 1/11 = 9.09%, 1/12 = 8.33%.",
        example: "Price up 20% then down 10%: 20 − 10 − 2 = +8%. If A is 25% more than B, B is 25/125 = 20% less than A.",
      },
      {
        explain: "Profit = SP − CP; profit % = profit/CP × 100 (always on cost price). SP = CP × (100 + profit%)/100. Discount is on the marked price (MP): SP = MP × (100 − discount%)/100. Successive discounts a% and b% = a + b − ab/100 %. A dishonest shopkeeper using a false weight: gain % = error/(true value − error) × 100.",
        example: "MP ₹1,000, discount 20% → SP ₹800; if CP is ₹640, profit = 160/640 = 25%.",
      },
      {
        explain: "Simple interest SI = P × R × T/100. Compound interest amount A = P(1 + R/100)^T; CI = A − P. Half-yearly compounding: rate R/2, time 2T. Difference between CI and SI for 2 years = P(R/100)²; for 3 years = P(R/100)²(3 + R/100).",
        example: "₹10,000 at 10% for 2 years: SI = 2,000; CI = 10,000 × 1.21 − 10,000 = 2,100; difference = 10,000 × 0.01 = 100.",
      },
      {
        explain: "Ratio a : b — to divide an amount T: parts aT/(a + b) and bT/(a + b). Proportion a : b = c : d ⇒ ad = bc. Partnership: profit is shared in the ratio of capital × time. Average = sum/count; if one value changes by x, the average changes by x/n; when a person joins, new average = (old sum + new value)/(n + 1).",
        example: "A invests ₹50,000 for 12 months and B ₹60,000 for 10 months: ratio 600,000 : 600,000 = 1 : 1 — equal profit share.",
      },
      {
        explain: "Mixtures and alligation: to mix two items of prices (or concentrations) c (cheaper) and d (dearer) to get mean price m: quantity of cheaper : quantity of dearer = (d − m) : (m − c). Replacement: after removing x litres from a vessel of V litres and refilling with water n times, the pure liquid left = V(1 − x/V)ⁿ.",
        example: "Rice at ₹40 and ₹60 mixed to sell at ₹45: (60 − 45) : (45 − 40) = 15 : 5 = 3 : 1.",
      },
    ],
  },
  "quant-tsd": {
    intro: "Time-and-work and speed-distance problems are formula-based and quick once you think in 'work per day' and 'relative speed'.",
    uses: ["Planning project manpower", "Travel-time estimates", "A guaranteed 3–5 questions in Prelims"],
    sections: [
      {
        explain: "Work method: if A finishes a job in a days, A does 1/a of it per day. Together A and B do 1/a + 1/b per day, so they need ab/(a + b) days. LCM method: take total work = LCM of the days, find each person's daily units, divide. Wages are shared in the ratio of work done.\nPipes and cisterns are the same: a filling pipe adds 1/a per hour, an emptying pipe subtracts 1/b.",
        example: "A: 12 days, B: 24 days → together 12 × 24/36 = 8 days. LCM way: work = 24 units, A 2/day, B 1/day → 24/3 = 8 days.",
      },
      {
        explain: "Speed = distance/time. Convert km/h to m/s by × 5/18 (m/s to km/h by × 18/5). Average speed for equal distances at x and y = 2xy/(x + y) (not the simple average). If speed ratio is a : b for the same distance, time ratio is b : a.",
        example: "Going at 40 km/h and returning at 60 km/h: average = 2 × 40 × 60/100 = 48 km/h.",
      },
      {
        explain: "Trains: time to pass a pole/person = train length/speed; to pass a platform or bridge = (train + platform length)/speed. Two trains: relative speed = sum (opposite directions) or difference (same direction); time to cross = (sum of lengths)/relative speed.\nBoats: downstream speed = boat + stream; upstream = boat − stream; boat speed = (down + up)/2; stream speed = (down − up)/2.",
        example: "A 200 m train at 72 km/h (20 m/s) crosses a 300 m platform in (200 + 300)/20 = 25 s.",
      },
    ],
  },
  "quant-di": {
    intro: "Data interpretation and number series are the largest part of bank-exam quant. The skill is fast approximation and spotting patterns.",
    uses: ["Reading MIS tables and charts at work", "Quick percentage and ratio comparisons", "Scoring 10–12 of 25 Prelims quant questions"],
    sections: [
      {
        explain: "Number series patterns to test in this order: (1) differences — constant, increasing, or differences of differences; (2) multiply/divide with ± a constant (×2 + 1); (3) squares/cubes ± k; (4) primes; (5) two alternating series; (6) mixed operations (×1 + 1, ×2 + 2, ×3 + 3 …).",
        example: "3, 7, 15, 31, 63, ? → ×2 + 1 → 127. 2, 6, 12, 20, 30, ? → n(n + 1) → 42.",
      },
      {
        explain: "Simplification follows BODMAS (brackets, orders, division/multiplication, addition/subtraction). Approximation questions: round each number to a convenient value, compute, pick the nearest option. Learn squares to 30, cubes to 20, and fraction–percentage equivalents for speed.",
        example: "≈ 24.98% of 801 + 19.97 × 5.02 ≈ 200 + 100 = 300.",
      },
      {
        explain: "Quadratic equation comparison (bank pattern): solve both equations, then compare every x root with every y root. Answers: x > y, x < y, x ≥ y, x ≤ y, or 'x = y / relationship cannot be established'. Quick factorisation: for x² − Sx + P = 0, the roots add to S and multiply to P; sign rule — '+ +' coefficients give two negative roots, '− +' two positive.",
        example: "I. x² − 7x + 12 = 0 → x = 3, 4. II. y² − 3y + 2 = 0 → y = 1, 2. Every x > every y → x > y.",
      },
      {
        explain: "Data interpretation (tables, bar/line/pie charts, caselets): read the units first; for percentage change use (new − old)/old; compare ratios by cross-multiplying instead of dividing; for pie charts, sector % × total = value (360° = 100%, so 1% = 3.6°). Do the easiest questions of a set first and approximate whenever options are far apart.",
        example: "Deposits rose from ₹450 cr to ₹540 cr: change = 90/450 = 20%.",
      },
    ],
  },
  "reason-puzzle": {
    intro: "Puzzles and seating arrangements carry the most reasoning marks in bank exams. A systematic table and starting from the definite clue solves almost all of them.",
    uses: ["Logical planning and scheduling at work", "Structured thinking in interviews", "8–10 of 25 Prelims reasoning questions"],
    sections: [
      {
        explain: "Linear seating: draw positions 1 … n; note facing direction (north/south changes left and right). Circular seating: if people face the centre, their left is clockwise; if they face outward, their left is anticlockwise. Start with fixed facts ('A sits at an end', 'B is third to the left of C'), then use negative clues ('D is not next to E') to eliminate cases. Keep alternative cases side by side until one breaks.",
        example: "Five people facing north in a row: 'C sits in the middle' fixes position 3 immediately; 'A is second to the left of C' gives position 1.",
      },
      {
        explain: "Floor, box and scheduling puzzles: make a table with the fixed variable as rows (floors 1–7, days Monday–Sunday, boxes top–bottom) and fill columns for each attribute. Mark impossible options with ✗. Count clues ('as many people between A and B as between B and C') carefully, and check every clue at the end.",
        example: "Seven people on floors 1–7: 'only two people live above P' → P is on floor 5.",
      },
      {
        explain: "Syllogism: draw Venn diagrams for each statement. 'All A are B' (A inside B); 'Some A are B' (overlap — also means some B are A); 'No A is B' (separate). A conclusion follows only if it is true in every possible diagram. Possibility questions ('Some A being C is a possibility') follow if at least one valid diagram makes them true without breaking the statements. Complementary pair: if neither 'Some A are C' nor 'No A is C' follows definitely, 'either I or II' follows.",
        example: "All banks are offices; some offices are hotels → 'Some banks are hotels' does not follow (banks may lie outside the hotel overlap).",
      },
      {
        explain: "Inequalities: combine statements through a common term. A ≥ B > C → A > C. If the signs point in opposite directions (A > B < C), no relation between A and C can be concluded. Coded inequalities (@, #, $ meaning >, <, = …): decode first, then apply the same rules. Ordering/ranking: draw a line from tallest to shortest and place people clue by clue; rank from top + rank from bottom − 1 = total.",
        example: "P > Q ≥ R = S < T → P > S is true; T > P cannot be determined.",
      },
    ],
  },
  "reason-verbal": {
    intro: "Coding-decoding, blood relations, direction sense and alphabet series are quick scoring questions if you know the standard methods.",
    uses: ["Quick marks in Prelims and Mains reasoning", "Pattern recognition useful in data and security work", "Practising accuracy under time pressure"],
    sections: [
      {
        explain: "Alphabet positions: A = 1 … Z = 26; opposite letter = 27 − position (A↔Z, B↔Y, M↔N). Memory aid EJOTY = 5, 10, 15, 20, 25. 'k-th to the right of the m-th from the left' = (m + k)-th from the left; position from right = 27 − position from left.",
        example: "The 7th letter to the right of the 10th letter from the left: 10 + 7 = 17th letter = Q.",
      },
      {
        explain: "Coding-decoding: compare the word with its code letter by letter; look for a constant shift (+1, −2), an alternating shift, reversal, opposite letters (27 − n), or position numbers. For sentence codes, find common words across lines and match their common codes.",
        example: "BANK → CBOL (+1 each). So LOAN → MPBO.",
      },
      {
        explain: "Blood relations: draw a family tree — men as squares (+), women as circles (−), = for couples, vertical lines for generations. Resolve 'pointing to a photograph' statements from the end: 'my mother's only son' = myself (if speaker is male) or my brother (if female).",
        example: "Pointing to a man, Riya says 'He is the son of my mother's only son.' Her mother's only son is her brother; his son is her nephew.",
      },
      {
        explain: "Direction sense: draw north up. Turning right (clockwise) from north faces east; left faces west. Track net displacement east–west and north–south; the shortest distance = √(x² + y²) (Pythagoras). Shadows: in the morning the sun is in the east, so shadows fall west; in the evening they fall east.",
        example: "Walk 6 km north, turn right and walk 8 km → 6 north, 8 east → distance √(36 + 64) = 10 km, direction north-east.",
      },
    ],
  },
  "eng-grammar": {
    intro: "English carries a sectional cut-off in Prelims and is qualifying in Mains — you must clear it. Grammar errors follow a limited set of rules that repeat every year.",
    uses: ["Writing correct official emails and reports in a bank", "Interview communication", "Clearing the English sectional cut-off"],
    sections: [
      {
        explain: "Subject–verb agreement: singular subject → singular verb. Each, every, either, neither, everyone, the number of → singular. 'A number of', both, many → plural. With 'either…or / neither…nor' the verb agrees with the nearer subject. Words joined by 'as well as / along with / together with' do not change the subject's number.",
        example: "The manager, along with his clerks, IS present. Neither the clerk nor the managers WERE present.",
      },
      {
        explain: "Tenses: no 'will' in time/condition clauses (if, when, unless, as soon as): 'If it rains, we will stay.' Present perfect with since/for for ongoing periods ('I have worked here since 2022'); simple past with a finished time ('yesterday, in 2020'). Articles: 'a' before consonant sounds (a university, a one-rupee coin), 'an' before vowel sounds (an hour, an MBA); 'the' for specific or unique things.",
        example: "Wrong: 'He has joined the bank in 2023.' Right: 'He joined the bank in 2023.'",
      },
      {
        explain: "Error spotting method: read the whole sentence; check subject–verb, tense consistency, pronoun case (between you and me), preposition (comply with, prefer to, senior to, abstain from, insist on, congratulate on), parallel structure, comparatives (superior to — not 'than'), and redundancy (return back, repeat again). Sentence improvement: choose the shortest grammatically correct option that keeps the meaning.",
        example: "'She prefers tea than coffee' → 'She prefers tea to coffee.'",
      },
      {
        explain: "Fillers and cloze tests: read the full passage/sentence first to get the tone (positive/negative) and tense; check that the word fits both grammar and meaning; with two blanks, test pairs together; in cloze tests, link words like however, therefore and moreover show contrast, result or addition.",
        example: "'Despite heavy losses, the bank ____ its expansion plan' → 'continued' (despite = contrast).",
      },
    ],
  },
  "eng-rc": {
    intro: "Reading comprehension is the largest English block. Vocabulary and para-jumbles build on the same reading habit — a daily editorial is the best preparation.",
    uses: ["Understanding RBI circulars and policy documents", "Interview and group-discussion confidence", "Reading speed for every section of the exam"],
    sections: [
      {
        explain: "RC strategy: read the questions first (not options), then skim the passage for structure — main idea of each paragraph — and scan back for the details asked. Answer only from the passage, not from outside knowledge. Question types: main idea/title, detail, inference ('it can be inferred'), tone (critical, optimistic, neutral), vocabulary in context. Eliminate options that are too extreme ('always', 'never') or not mentioned.",
        example: "For 'the author's tone', look at adjectives: 'alarming', 'unsustainable' → critical/concerned tone.",
      },
      {
        explain: "Vocabulary: learn words with roots and usage, not alone. Roots: bene (good) — benevolent; mal (bad) — malfunction; chron (time) — chronic; ver (truth) — verify; ambi (both) — ambiguous. Practise synonyms, antonyms, idioms (burn the midnight oil, a blessing in disguise, bite the bullet) and one-word substitutions (polyglot, philanthropist, ambivert).",
        example: "'Meticulous' = very careful and precise; antonym 'careless'.",
      },
      {
        explain: "Para-jumbles: find the opening sentence (introduces the topic, contains no pronoun or connector referring back), then build mandatory pairs using pronouns (it, they, this), connectors (however, therefore) and time order. Odd-sentence-out: the sentence that breaks the topic or the logical flow.",
        example: "A sentence starting 'However, this approach…' cannot be first — it refers back to an earlier approach.",
      },
      {
        explain: "Daily routine (15 minutes): read one editorial from The Hindu or Indian Express, write a 2-line summary, note 5 new words with a sentence each, and revise them on the weekend. This one habit improves RC, vocabulary, descriptive writing and banking awareness together.",
        example: "Editorial on 'digital payments growth' → new words: ubiquitous, penetration, interoperable, frictionless, robust.",
      },
    ],
  },
};
