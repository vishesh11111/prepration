import type { HinglishTopic } from "./types";

export const HL_APTITUDE: Record<string, HinglishTopic> = {
  "quant-arith": {
    notes: [
      "Percentage change = (change / original) × 100. Lagaataar a% aur b% ke changes milkar a + b + ab/100 % dete hain.",
      "Profit% = (profit / cost price) × 100. Discount marked price par calculate hota hai. SP = CP × (100 + profit%) / 100.",
      "Simple interest = P × R × T / 100. Compound amount = P(1 + R/100)^T; 2 saal ke CI aur SI ka antar = P(R/100)².",
      "Average = sum / count. Ratio a : b aur total T → parts aT/(a+b) aur bT/(a+b).",
      "Mixtures/alligation: (mehnga − mean) : (mean − sasta) = saste ki quantity : mehnge ki quantity.",
    ],
    simple: [
      "Percent matlab '100 mein se'. 80 ka 25% = 80 × 25/100 = 20. Fractions ratt lo — calculation turant ho jaati hai: 50% = ½, 25% = ¼, 20% = 1/5, 12.5% = 1/8, 33⅓% = 1/3, 16⅔% = 1/6, 10% = 1/10.\n\nLagaataar change: ek ke baad ek a% aur b% ke do changes ka net change a + b + (a × b)/100 hota hai (kami ke liye minus sign lagao).",
      "Profit = Selling price − Cost price. Profit % hamesha COST price par nikalta hai: Profit% = Profit / CP × 100.\n\nDiscount MARKED price par milta hai: SP = MP × (100 − discount%)/100.\n\nShortcut: SP = CP × (100 + profit%)/100.",
      "Simple interest (SI): sirf original amount par interest. SI = P × R × T / 100.\n\nCompound interest (CI): interest par bhi interest. Amount A = P (1 + R/100)ᵀ; CI = A − P.\n\n2 saal ke CI aur SI ka antar = P (R/100)².",
      "Ratio quantities ko compare karta hai: a : b. Kisi amount ko a : b mein baantne ke liye uska a/(a + b) aur b/(a + b) do.\n\nPartnership: profit (paisa × time) ke ratio mein baant'ta hai.\n\nAverage = sum ÷ count. Naya item average badle to, naya item = purana average + (change × nayi count).",
      "Alligation wo ratio nikalta hai jisme alag-alag price (ya strength) ki do cheezein mila kar mean price paani hai. Cross banao:\n   sasta (c)      mehnga (d)\n            mean (m)\n   (d − m)        (m − c)\nRatio sasta : mehnga = (d − m) : (m − c).",
    ],
    remember: [
      "Net % = a + b + ab/100. A agar B se x% zyada hai, to B A se x/(100 + x) × 100 % kam hai.",
      "Profit/loss % CP par; discount % MP par. Jaldi solve karne ke liye CP = 100 maan lo.",
      "2 saal CI − SI = P(R/100)². 3 saal CI − SI = P(R/100)²(3 + R/100). SI mein rate R par paisa 100/R saal mein double.",
      "Partnership ratio = capital × time. Pehle n natural numbers ka average = (n + 1)/2.",
      "Sasta : Mehnga = (Mehnga − Mean) : (Mean − Sasta). Replacement: n replacements ke baad bacha pure = initial × (1 − x/total)ⁿ.",
    ],
  },
  "quant-tsd": {
    notes: [
      "A ek kaam a din mein aur B b din mein khatam kare, to dono saath ab/(a+b) din lete hain.",
      "Speed = distance / time; km/h × 5/18 = m/s. Barabar distances ke liye average speed = 2xy/(x+y).",
      "Trains: pole cross karne ka time = length / speed; platform cross karne ka = (train + platform length) / speed. Relative speed: opposite directions mein jodo, same direction mein ghatao.",
      "Boats: downstream = boat + stream, upstream = boat − stream; boat speed = (down + up)/2.",
      "Pipes: bharne wala pipe har ghante tank ka 1/a jodta hai, khaali karne wala 1/b ghatata hai.",
    ],
    simple: [
      "Time and work: A ek kaam a din mein khatam kare, to A roz uska 1/a karta hai. A aur B saath roz 1/a + 1/b karte hain, isliye unhe ab/(a + b) din lagte hain.\n\nAasaan LCM method: total work = dinon ka LCM; har insaan ki roz ki units = total ÷ uske din.\n\nPipes and cisterns same idea hai: bharne wala pipe kaam jodta hai, khaali karne wala ghatata hai.",
      "Speed = distance ÷ time. km/h → m/s ke liye 5/18 se multiply karo (aur m/s → km/h ke liye 18/5 se).\n\nAverage speed = KUL distance ÷ KUL time — kabhi bhi sirf speeds ka average nahi. x aur y speed par barabar distances ke liye: average = 2xy/(x + y).",
      "Trains: pole ya insaan ko cross karne mein train apni length cover karti hai. Platform ya pul cross karne mein length + platform length cover karti hai.\n\nDo cheezein: opposite directions mein chalein → speeds jodo (relative speed); same direction mein → ghatao.\n\nBoats: downstream speed = boat + stream; upstream = boat − stream. Boat speed = (down + up)/2; stream speed = (down − up)/2.",
    ],
    remember: [
      "Saath = ab/(a + b). a ghante mein bharne wala pipe aur b ghante mein khaali karne wala leak → net ab/(b − a).",
      "km/h × 5/18 = m/s. Barabar distance ka average = 2xy/(x + y).",
      "Platform: train ki length + platform. Opposite directions: speeds jodo. Boat = (D + U)/2, stream = (D − U)/2.",
    ],
  },
  "quant-di": {
    notes: [
      "Number series patterns: differences (ya differences ke differences), ×/÷ ke saath +/−, squares aur cubes ± k, primes, alternating series.",
      "Simplification BODMAS use karta hai; approximation questions — aasaan numbers mein round karo aur sabse paas wala option chuno.",
      "Quadratic equations comparison (bank exams): dono equations solve karo, x ke har root ko y ke har root se compare karo — answer x > y, x < y, x ≥ y, x ≤ y ya 'relationship cannot be established'.",
      "Data interpretation (tables, bar, line, pie charts): IBPS-pattern quant ka sabse bada hissa — percentage change, ratio aur average calculations tezi se practice karo.",
    ],
    simple: [
      "Number series mein numbers ko jodne wala rule dhoondho. Is order mein check karo:\n1. Differences (aur differences ke differences).\n2. Multiplication/division (×2, ×3, ×1.5 …).\n3. Mixed (×2 + 1, ×3 − 2 …).\n4. Paas ke squares/cubes (n² ± 1).\n5. Do alternating series.\nWrong-number questions: zyadatar terms se rule nikalo, phir wo dhoondho jo rule todta hai.",
      "Simplification: BODMAS follow karo — Brackets, Orders (powers/roots), Division aur Multiplication (left to right), Addition aur Subtraction (left to right).\n\nApproximation: har number ko paas ki aasaan value mein round karke calculate karo; options aam taur par door-door hote hain, isliye mota answer kaafi hai. Time bachane ke liye % ↔ fraction values aur squares yaad karo.",
      "Quadratic comparison: do equations (ek x mein, ek y mein) solve karke roots compare karo.\nax² + bx + c = 0 ka quick method: aise do numbers dhoondho jinka product = a × c aur sum = b; roots wahi numbers a se divide karke, SIGNS ULTE karke.\nPhir har x ko har y se compare karo: x > y, x < y, x ≥ y, x ≤ y, ya 'cannot be determined' (x = y ya koi relation nahi).",
      "Data interpretation (DI) mein table, bar graph, line graph, pie chart ya paragraph (caselet) diya hota hai aur kai sawaal poochhe jaate hain. Pehle headings aur units padho, sirf jo poochha hai wahi answer karo, aur approximation use karo.\n\nPie chart: value = (percentage ya angle/360) × total. Percentage change = (new − old)/old × 100.",
    ],
    remember: [
      "Pehle differences try karo. Tez badhne wali series → multiplication. 30 tak squares aur 15 tak cubes yaad rakho.",
      "BODMAS. Smartly round karo: 49.9% → ½, 33.2% → ⅓, 12.4% → ⅛.",
      "Equation ke signs (b, c): (+, +) → dono roots negative; (−, +) → dono positive; c negative → ek positive, ek negative.",
      "Pie ka 1% = 3.6°. % change = change/old × 100. Ratio questions — multiply karne se pehle common factors cancel karo.",
    ],
  },
  "reason-puzzle": {
    notes: [
      "Puzzles aur seating arrangements (linear, circular, floor, box, scheduling) bank reasoning mein sabse zyada marks ke hote hain — table banao, sabse pakke clue se shuru karo.",
      "Circular seating: decide karo log centre ki taraf face kar rahe hain (tab unka left clockwise hai) ya bahar ki taraf.",
      "Syllogism: Venn diagrams use karo; 'Some A are B' ulta bhi sach hai; 'All A are B' ka matlab 'All B are A' nahi; possibility questions — check karo ki statements ko tode bina case sach ho sakta hai ya nahi.",
      "Inequalities: common term ke through statements jodo; A ≥ B > C se A > C milta hai; opposite signs (A > B < C) se koi conclusion nahi.",
    ],
    simple: [
      "Seating arrangement: PEHLE diagram banao, phir logon ko sabse pakke clues (exact positions) se bithao, phir relative wale. Do cases possible hon to alag diagrams banao aur baad ke clues se galat wala hatao.\n\nCircular, centre ki taraf face: aapka RIGHT anticlockwise, LEFT clockwise. Bahar ki taraf face: ulta. North face karti linear row: right = kaagaz par aapka right.",
      "Floor, box aur scheduling puzzles TABLE use karte hain: har floor/box/din ki ek row, har attribute (person, colour, city…) ke columns. Pehle pakke clues bharo; negative clues ke liye 'not' (✗) lagao; zaroorat ho to cases mein baanto. Floors aam taur par neeche se gine jaate hain (1 = sabse neeche) jab tak alag na bataya ho.",
      "Syllogisms test karte hain ki statements se kya ZAROOR nikalta hai, Venn diagrams se:\n• All A are B: circle A B ke andar.\n• Some A are B: circles overlap.\n• No A is B: alag circles.\nConclusion tabhi follow karta hai jab wo HAR possible diagram mein sach ho. Possibility questions ('Some A being C is a possibility') tab follow karte hain jab kam se kam EK diagram statements tode bina use allow kare.",
      "Inequality questions symbols ki chain hote hain: A > B ≥ C = D < E. Do letters compare karne ke liye unke beech ki chain follow karo:\n• Saare signs ek hi taraf (ya =) → jodo (koi bhi > ho to strongest > hai).\n• Signs ulti taraf (> phir <) → koi relation nahi.\nEither-or: jab koi conclusion akela pakka na ho, par dono milkar saare cases cover karein (jaise A ≥ B se A > B aur A = B) → 'either I or II follows'.",
    ],
    remember: [
      "Pehle draw karo, pakki positions fix karo, cases mein baanto, galat hatao. 'Immediate right' vs 'right' ka dhyan rakho.",
      "Table banao. 'Immediately above' = agla floor. Numbering ki direction check karo (aam taur par neeche = 1).",
      "Definite conclusion → saare diagrams mein sach hona chahiye. Possibility → kam se kam ek mein. 'All A are B' ⇒ 'Some B are A' (hamesha).",
      "Path mein opposite signs (>…< ya <…>) → koi relation nahi. Same-direction chain mein ek bhi > use strict bana deta hai.",
    ],
  },
  "reason-verbal": {
    notes: [
      "Letter positions: A=1 … Z=26; reverse position = 27 − position. Jaldi ginne ke liye 'EJOTY' (5, 10, 15, 20, 25) yaad karo.",
      "Coding-decoding: shifts (+1, −2…), reversal, ya position-based codes dhoondho.",
      "Blood relations: symbols se family tree banao (+ male, − female, = couple).",
      "Direction sense: north upar; north se right mudne par east face; shortest distance ke liye Pythagoras use karo.",
      "Alphanumeric series: left/right se positions dhyan se gino; 'left se 12th ke right mein 7th' = left se 19th.",
    ],
    simple: [
      "Alphabet positions yaad karo: A = 1 … Z = 26. Memory hook EJOTY = 5, 10, 15, 20, 25. Reverse position = 27 − position (A ↔ Z, B ↔ Y …).\n\nAlphanumeric series mein letters, numbers aur symbols ka mix hota hai; sawaal jaise 'kitne numbers ke turant pehle letter hai?' Left se right dhyan se gino, aur jo gin liya use mark karo.",
      "Coding-decoding: word ek fixed rule se badla jaata hai; example se rule nikalo aur lagao. Aam rules: har letter ko n se aage/peeche khiskana, word ulta karna, opposite letters, letters ki jagah unke position numbers, ya mix.\n\nNew-pattern (sentence) coding: do sentences compare karo — common word ka common code hota hai.",
      "Blood relations: family tree banao. Symbols: + male, − female, married couple ke liye horizontal line, generations ke liye vertical line. Sentence ko END se padho ('mere grandfather ka iklauta beta' = mere father).\n\nNaam se gender kabhi assume mat karo — sirf 'he', 'son', 'mother' jaise words se.",
      "Direction sense: N upar, E right, S neeche, W left draw karo. Har turn insaan ki ABHI ki direction se track karo: right turn = clockwise 90°, left = anticlockwise 90°.\n\nStart se shortest distance = seedhi line ki doori — Pythagoras use karo: kul east-west aur north-south movement ke saath √(x² + y²).",
    ],
    remember: [
      "EJOTY = 5, 10, 15, 20, 25. Opposite pairs ka jod 27.",
      "Letters ke neeche positions likho aur differences dekho. Reversal aur opposite letters bhi check karo.",
      "Draw karo. Same generation same line par. 'Mere (paternal) grandfather ka iklauta beta' = mere father.",
      "Right turn = clockwise. Subah parchhai WEST mein girti hai (suraj east mein); shaam ko EAST mein.",
    ],
  },
  "eng-grammar": {
    notes: [
      "Subject–verb agreement: 'Each/every/either/neither + singular verb'; 'The number of + singular'; 'A number of + plural'.",
      "Tenses: time aur condition clauses mein 'if/when/unless' ke baad future tense nahi ('If it rains, we will stay').",
      "Articles: vowel sounds se pehle 'an' (an hour, an MBA), consonant sounds se pehle 'a' (a university, a one-rupee coin).",
      "Prepositions & idioms: 'comply with', 'prefer to', 'senior to', 'abstain from', 'insist on'.",
      "Fillers aur cloze tests: poora sentence padho, har blank ka tone aur grammar check karo.",
    ],
    simple: [
      "Parts of speech: noun (naam), pronoun (he, it), verb (action), adjective (noun ko describe kare), adverb (verb/adjective ko describe kare), preposition (in, on, at), conjunction (and, but), interjection (wow!).\n\nSubject–verb agreement: singular subject ke saath singular verb (He WRITES), plural ke saath plural (They WRITE). Dhyan do:\n• 'One of the students IS…' (subject = one).\n• 'Each/every/either/neither' + singular verb.\n• 'Neither A nor B' → verb B se agree karta hai (jo paas hai).\n• 'The team' (ek unit) IS; 'a number of' + plural; 'the number of' + singular.",
      "Tenses: present, past, future — har ek simple, continuous, perfect, perfect continuous. Exam ke aam rules:\n• 'Since' + point of time, 'for' + period: 'I have lived here since 2020 / for five years'.\n• Time clauses mein 'if/when/unless' ke baad future tense nahi: 'If it rains, I will stay' ('will rain' nahi).\n• Do past actions mein pehle wale ke liye past perfect: 'The train had left before I reached.'\n\nArticles: consonant SOUNDS se pehle 'a', vowel SOUNDS se pehle 'an' (an hour, a university, an MBA). Specific/unique cheezon ke liye 'the'.\n\nPrepositions: at (exact time/point), on (day/date/surface), in (month/year/andar).",
      "Error spotting: sentence hisson mein bata hota hai; galti wala hissa dhoondho. Is order mein check karo:\n1. Subject–verb agreement.\n2. Tense consistency.\n3. Pronoun (case aur agreement: 'between you and ME').\n4. Articles aur prepositions.\n5. Adjective/adverb form aur comparison ('more better' galat hai).\n6. Word choice aur redundancy ('return back', 'cousin brother').\nSentence improvement: wo option chuno jo bold hissa theek kare bina matlab badle.",
      "Fillers aur cloze tests: ek word gayab hai. PEHLE poora sentence (ya paragraph) padho, matlab decide karo (positive/negative), phir grammar (noun/verb/adjective; singular/plural; tense), phir chuno. Collocations zaroori hain: 'heavy rain' ('strong rain' nahi), 'make a decision', 'take a step'.\n\nCloze test: bharne se pehle poora passage ek baar padho, kyunki baad ki lines clues deti hain.",
    ],
    remember: [
      "ASLI subject dhoondho ('of the …', 'along with', 'as well as' jaise phrases ignore karo).",
      "Since = point of time, for = period. 'a/an' SOUND par depend karta hai: an honest man, a European.",
      "Aam jaal: 'each of them HAS', 'one of the best …', 'scarcely … WHEN', 'no sooner … THAN', 'hardly … WHEN'.",
      "Contrast words: despite, although, but, yet → ulta tone. Cause words: because, since, as → same tone.",
    ],
  },
  "eng-rc": {
    notes: [
      "Bank English mein RC ke sabse zyada marks — pehle questions padho, phir keywords ke liye scan karo; answer passage se do, general knowledge se nahi.",
      "Synonyms/antonyms: roots seekho — 'bene' (achha), 'mal' (bura), 'chron' (time), 'ver' (sach).",
      "Para-jumbles: opening sentence dhoondho (subject introduce kare, peeche refer karne wala pronoun na ho), phir pronouns aur connectors (however, therefore) se pairs jodo.",
      "Roz ki aadat: ek editorial (The Hindu / Indian Express) padho aur 5 naye words unke use ke saath note karo.",
    ],
    simple: [
      "Reading comprehension (RC) English mein sabse zyada marks ka hai. Strategy:\n1. Pehle questions padho (options nahi) — pata ho kya dhoondhna hai.\n2. Main idea aur author ke tone ke liye passage ek baar jaldi padho.\n3. Har question ke liye sahi paragraph par wapas jaakar answer dhoondho.\n4. PASSAGE se answer do, apni knowledge se nahi. Bahut extreme ('always', 'never') ya scope se bahar wale options hatao.",
      "Vocabulary roz banti hai, ek hafte mein nahi. Words context mein sentence ke saath seekho, aur din 1, 3, 7 aur 30 par revise karo.\n• Synonyms: same matlab (abundant = plentiful).\n• Antonyms: ulta (scarce ↔ abundant).\n• Idioms: 'a blessing in disguise' = kuch achha jo pehle bura laga; 'to bite the bullet' = mushkil cheez ka himmat se saamna karna.\n• One-word substitution: 'jo bahut bhashayein bol sake' = polyglot.",
      "Para-jumbles: mile-jule sentences ko logical order mein lagao.\n1. Opening sentence dhoondho — topic introduce karta hai aur 'this', 'he', 'however', 'therefore' se shuru nahi hota.\n2. Zaroori pairs dhoondho: pronoun pichhle noun ko refer karta hai; 'however' ulte idea ke baad aata hai; example apne general statement ke baad aata hai.\n3. Options check karo — aksar 1–2 hatane se jaldi chun lete ho.\n\nOdd sentence out: wo jo baaki ke main theme mein fit na ho.",
      "English ki sabse achhi long-term taiyari HAR din 20–30 minute newspaper editorial padhna hai (The Hindu / Indian Express):\n1. Main idea ke liye ek baar padho; ek line mein likho.\n2. 5 naye words underline karo; matlab dhoondho aur apna sentence likho.\n3. Achhe phrases aur idioms note karo.\n4. Hafte mein ek baar ek editorial 100 words mein summarise karo.\nIsse RC speed, vocabulary aur banking/economy awareness saath badhte hain.",
    ],
    remember: [
      "Sirf passage se answer do. Options mein extreme words aam taur par galat. Main idea = poora passage kis baare mein hai.",
      "Roots use karo: 'bene' = achha (benefit), 'mal' = bura (malfunction), 'omni' = sab (omnipresent), 'poly' = bahut.",
      "Opening = independent sentence. Pronouns aur connectors ('this', 'however', 'thus') fixed pairs banate hain.",
      "Roz editorial + words ka spaced revision (1, 3, 7, 30 din) = RC aur vocabulary mein lagaataar sudhaar.",
    ],
  },
  "eng-descriptive": {
    notes: [
      "IBPS SO Mains descriptive paper: 2 questions (essay + comprehension/précis), 25 marks, 30 minutes, computer par type, qualifying.",
      "Essay structure: introduction (define + kyun zaroori) → 2–3 body paragraphs (har ek mein ek idea, example ya fact ke saath) → conclusion (aage ka raasta).",
      "Comprehension/précis: do baar padho, central idea dhoondho, apne words mein likho, original ka lagbhag ek-tihaai, koi nayi opinion nahi.",
      "Spell-check nahi hota: simple words use karo jinki spelling aati ho, chhote sentences, aur proof-read ke liye 3 minute rakho.",
      "Typical topics: digital banking, UPI, cyber fraud, banking mein AI, financial inclusion, green finance, startup India, data privacy.",
    ],
    simple: [
      "Essay likhi hui chhoti speech jaisa hai: batao kis baare mein baat karoge (intro), kuch saaf hisson mein uspar baat karo (body), aur aage kya hona chahiye uspar khatam karo (conclusion). Har paragraph mein ek idea.",
      "Précis chhota, saaf summary hai — original ka lagbhag ek-tihaai — apne words mein, writer ka main idea rakhte hue aur examples aur apni opinion chhodte hue.",
      "Asli challenge bina spell-check ke 30 minute mein achha type karna hai. Typing practice karo, aam banking topics par points ready rakho, aur apna kaam check karne ke liye kuch minute bachao.",
    ],
    remember: [
      "Plan 3 min, likho 20, proof-read 3. 4–5 paragraphs, ~250 words, har ek mein ek idea.",
      "Do baar padho → 1 line mein central idea → apne words mein ⅓ length likho → maanga ho to chhota title jodo.",
      "Hafte mein ek typed essay spell-check OFF karke practice karo. 10 banking/tech topics 3-3 facts ke saath ready rakho.",
    ],
  },
};
