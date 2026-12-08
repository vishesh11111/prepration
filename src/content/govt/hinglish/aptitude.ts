import type { HinglishTopic } from "./types";

/** हिंदी + English (technical terms English में). */
export const HL_APTITUDE: Record<string, HinglishTopic> = {
  "quant-arith": {
    "notes": [
      "Percentage change = (change / original) × 100. लगातार a% और b% के changes मिलकर a + b + ab/100 % देते हैं।",
      "Profit% = (profit / cost price) × 100. Discount marked price पर calculate होता है। SP = CP × (100 + profit%) / 100.",
      "Simple interest = P × R × T / 100. Compound amount = P(1 + R/100)^T; 2 साल के CI और SI का अंतर = P(R/100)².",
      "Average = sum / count. Ratio a : b और total T → parts aT/(a+b) और bT/(a+b).",
      "Mixtures/alligation: (महँगा − mean) : (mean − सस्ता) = सस्ते की quantity : महँगे की quantity."
    ],
    "simple": [
      "Percent मतलब '100 में से'. 80 का 25% = 80 × 25/100 = 20. Fractions रट लो — calculation तुरंत हो जाती है: 50% = ½, 25% = ¼, 20% = 1/5, 12.5% = 1/8, 33⅓% = 1/3, 16⅔% = 1/6, 10% = 1/10.\n\nलगातार change: एक के बाद एक a% और b% के दो changes का net change a + b + (a × b)/100 होता है (कमी के लिए minus sign लगाओ).",
      "Profit = Selling price − Cost price. Profit % हमेशा COST price पर निकलता है: Profit% = Profit / CP × 100.\n\nDiscount MARKED price पर मिलता है: SP = MP × (100 − discount%)/100.\n\nShortcut: SP = CP × (100 + profit%)/100.",
      "Simple interest (SI): सिर्फ़ original amount पर interest. SI = P × R × T / 100.\n\nCompound interest (CI): interest पर भी interest. Amount A = P (1 + R/100)ᵀ; CI = A − P.\n\n2 साल के CI और SI का अंतर = P (R/100)².",
      "Ratio quantities को compare करता है: a : b. किसी amount को a : b में बाँटने के लिए उसका a/(a + b) और b/(a + b) दो।\n\nPartnership: profit (पैसा × time) के ratio में बाँटता है।\n\nAverage = sum ÷ count. नया item average बदले तो, नया item = पुराना average + (change × नई count).",
      "Alligation वो ratio निकलता है जिसमें अलग-अलग price (या strength) की दो चीज़ें मिला कर mean price पानी है। Cross बनाओ:\n   सस्ता (c)      महँगा (d)\n            mean (m)\n   (d − m)        (m − c)\nRatio सस्ता : महँगा = (d − m) : (m − c)."
    ],
    "remember": [
      "Net % = a + b + ab/100. A अगर B से x% ज़्यादा है, तो B A से x/(100 + x) × 100 % कम है।",
      "Profit/loss % CP पर; discount % MP पर। जल्दी solve करने के लिए CP = 100 मान लो।",
      "2 साल CI − SI = P(R/100)². 3 साल CI − SI = P(R/100)²(3 + R/100). SI में rate R पर पैसा 100/R साल में double.",
      "Partnership ratio = capital × time. पहले n natural numbers का average = (n + 1)/2.",
      "सस्ता : महँगा = (महँगा − Mean) : (Mean − सस्ता). Replacement: n replacements के बाद बचा pure = initial × (1 − x/total)ⁿ."
    ]
  },
  "quant-tsd": {
    "notes": [
      "A एक काम a दिन में और B b दिन में ख़त्म करे, तो दोनों साथ ab/(a+b) दिन लेते हैं।",
      "Speed = distance / time; km/h × 5/18 = m/s. बराबर distances के लिए average speed = 2xy/(x+y).",
      "Trains: pole cross करने का time = length / speed; platform cross करने का = (train + platform length) / speed. Relative speed: opposite directions में जोड़ो, same direction में घटाओ।",
      "Boats: downstream = boat + stream, upstream = boat − stream; boat speed = (down + up)/2.",
      "Pipes: भरने वाला pipe हर घंटे tank का 1/a जोड़ता है, ख़ाली करने वाला 1/b घटाता है।"
    ],
    "simple": [
      "Time and work: A एक काम a दिन में ख़त्म करे, तो A रोज़ उसका 1/a करता है। A और B साथ रोज़ 1/a + 1/b करते हैं, इसलिए उन्हें ab/(a + b) दिन लगते हैं।\n\nआसान LCM method: total work = दिनों का LCM; हर इंसान की रोज़ की units = total ÷ उसके दिन।\n\nPipes and cisterns same idea है: भरने वाला pipe काम जोड़ता है, ख़ाली करने वाला घटाता है।",
      "Speed = distance ÷ time. km/h → m/s के लिए 5/18 से multiply करो (और m/s → km/h के लिए 18/5 से).\n\nAverage speed = कुल distance ÷ कुल time — कभी भी सिर्फ़ speeds का average नहीं। x और y speed पर बराबर distances के लिए: average = 2xy/(x + y).",
      "Trains: pole या इंसान को cross करने में train अपनी length cover करती है। Platform या पुल cross करने में length + platform length cover करती है।\n\nदो चीज़ें: opposite directions में चलें → speeds जोड़ो (relative speed); same direction में → घटाओ।\n\nBoats: downstream speed = boat + stream; upstream = boat − stream. Boat speed = (down + up)/2; stream speed = (down − up)/2."
    ],
    "remember": [
      "साथ = ab/(a + b). a घंटे में भरने वाला pipe और b घंटे में ख़ाली करने वाला leak → net ab/(b − a).",
      "km/h × 5/18 = m/s. बराबर distance का average = 2xy/(x + y).",
      "Platform: train की length + platform. Opposite directions: speeds जोड़ो। Boat = (D + U)/2, stream = (D − U)/2."
    ]
  },
  "quant-di": {
    "notes": [
      "Number series patterns: differences (या differences के differences), ×/÷ के साथ +/−, squares और cubes ± k, primes, alternating series.",
      "Simplification BODMAS use करता है; approximation questions — आसान numbers में round करो और सबसे पास वाला option चुनो।",
      "Quadratic equations comparison (bank exams): दोनों equations solve करो, x के हर root को y के हर root से compare करो — answer x > y, x < y, x ≥ y, x ≤ y या 'relationship cannot be established'.",
      "Data interpretation (tables, bar, line, pie charts): IBPS-pattern quant का सबसे बड़ा हिस्सा — percentage change, ratio और average calculations तेज़ी से practice करो।"
    ],
    "simple": [
      "Number series में numbers को जोड़ने वाला rule ढूँढो। Is order में check करो:\n1. Differences (और differences के differences).\n2. Multiplication/division (×2, ×3, ×1.5 …).\n3. Mixed (×2 + 1, ×3 − 2 …).\n4. पास के squares/cubes (n² ± 1).\n5. दो alternating series.\nWrong-number questions: ज़्यादातर terms से rule निकालो, फिर वो ढूँढो जो rule तोड़ता है।",
      "Simplification: BODMAS follow करो — Brackets, Orders (powers/roots), Division और Multiplication (left to right), Addition और Subtraction (left to right).\n\nApproximation: हर number को पास की आसान value में round करके calculate करो; options आम तौर पर दूर-दूर होते हैं, इसलिए मोटा answer काफ़ी है। Time बचाने के लिए % ↔ fraction values और squares याद करो।",
      "Quadratic comparison: दो equations (एक x में, एक y में) solve करके roots compare करो।\nax² + bx + c = 0 का quick method: ऐसे दो numbers ढूँढो जिनका product = a × c और sum = b; roots वही numbers a से divide करके, SIGNS उल्टे करके।\nफिर हर x को हर y से compare करो: x > y, x < y, x ≥ y, x ≤ y, या 'cannot be determined' (x = y या कोई relation नहीं).",
      "Data interpretation (DI) में table, bar graph, line graph, pie chart या paragraph (caselet) दिया होता है और कई सवाल पूछे जाते हैं। पहले headings और units पढ़ो, सिर्फ़ जो पूछा है वही answer करो, और approximation use करो।\n\nPie chart: value = (percentage या angle/360) × total. Percentage change = (new − old)/old × 100."
    ],
    "remember": [
      "पहले differences try करो। तेज़ बढ़ने वाली series → multiplication. 30 तक squares और 15 तक cubes याद रखो।",
      "BODMAS. Smartly round करो: 49.9% → ½, 33.2% → ⅓, 12.4% → ⅛.",
      "Equation के signs (b, c): (+, +) → दोनों roots negative; (−, +) → दोनों positive; c negative → एक positive, एक negative.",
      "Pie का 1% = 3.6°. % change = change/old × 100. Ratio questions — multiply करने से पहले common factors cancel करो।"
    ]
  },
  "reason-puzzle": {
    "notes": [
      "Puzzles और seating arrangements (linear, circular, floor, box, scheduling) bank reasoning में सबसे ज़्यादा marks के होते हैं — table बनाओ, सबसे पक्के clue से शुरू करो।",
      "Circular seating: decide करो log centre की तरफ़ face कर रहे हैं (तब उनका left clockwise है) या बाहर की तरफ़।",
      "Syllogism: Venn diagrams use करो; 'Some A are B' उल्टा भी सच है; 'All A are B' का मतलब 'All B are A' नहीं; possibility questions — check करो कि statements को तोड़े बिना case सच हो सकता है या नहीं।",
      "Inequalities: common term के through statements जोड़ो; A ≥ B > C से A > C मिलता है; opposite signs (A > B < C) से कोई conclusion नहीं।"
    ],
    "simple": [
      "Seating arrangement: पहले diagram बनाओ, फिर लोगों को सबसे पक्के clues (exact positions) से बिठाओ, फिर relative वाले। दो cases possible हों तो अलग diagrams बनाओ और बाद के clues से ग़लत वाला हटाओ।\n\nCircular, centre की तरफ़ face: आपका RIGHT anticlockwise, LEFT clockwise. बाहर की तरफ़ face: उल्टा। North face करती linear row: right = काग़ज़ पर आपका right.",
      "Floor, box और scheduling puzzles TABLE use करते हैं: हर floor/box/दिन की एक row, हर attribute (person, colour, city…) के columns. पहले पक्के clues भरो; negative clues के लिए 'not' (✗) लगाओ; ज़रूरत हो तो cases में बाँटो। Floors आम तौर पर नीचे से गिने जाते हैं (1 = सबसे नीचे) जब तक अलग न बताया हो।",
      "Syllogisms test करते हैं कि statements से क्या ज़रूर निकलता है, Venn diagrams से:\n• All A are B: circle A B के अंदर।\n• Some A are B: circles overlap.\n• No A is B: अलग circles.\nConclusion तभी follow करता है जब वो हर possible diagram में सच हो। Possibility questions ('Some A being C is a possibility') तब follow करते हैं जब कम से कम एक diagram statements तोड़े बिना उसे allow करे।",
      "Inequality questions symbols की chain होते हैं: A > B ≥ C = D < E. दो letters compare करने के लिए उनके बीच की chain follow करो:\n• सारे signs एक ही तरफ़ (या =) → जोड़ो (कोई भी > हो तो strongest > है).\n• Signs उल्टी तरफ़ (> फिर <) → कोई relation नहीं।\nEither-or: जब कोई conclusion अकेला पक्का न हो, पर दोनों मिलकर सारे cases cover करें (जैसे A ≥ B से A > B और A = B) → 'either I or II follows'."
    ],
    "remember": [
      "पहले draw करो, पक्की positions fix करो, cases में बाँटो, ग़लत हटाओ। 'Immediate right' vs 'right' का ध्यान रखो।",
      "Table बनाओ। 'Immediately above' = अगला floor. Numbering की direction check करो (आम तौर पर नीचे = 1).",
      "Definite conclusion → सारे diagrams में सच होना चाहिए। Possibility → कम से कम एक में। 'All A are B' ⇒ 'Some B are A' (हमेशा).",
      "Path में opposite signs (>…< या <…>) → कोई relation नहीं। Same-direction chain में एक भी > use strict बना देता है।"
    ]
  },
  "reason-verbal": {
    "notes": [
      "Letter positions: A=1 … Z=26; reverse position = 27 − position. जल्दी गिनने के लिए 'EJOTY' (5, 10, 15, 20, 25) याद करो।",
      "Coding-decoding: shifts (+1, −2…), reversal, या position-based codes ढूँढो।",
      "Blood relations: symbols से family tree बनाओ (+ male, − female, = couple).",
      "Direction sense: north ऊपर; north से right मुड़ने पर east face; shortest distance के लिए Pythagoras use करो।",
      "Alphanumeric series: left/right से positions ध्यान से गिनो; 'left से 12th के right में 7th' = left से 19th."
    ],
    "simple": [
      "Alphabet positions याद करो: A = 1 … Z = 26. Memory hook EJOTY = 5, 10, 15, 20, 25. Reverse position = 27 − position (A ↔ Z, B ↔ Y …).\n\nAlphanumeric series में letters, numbers और symbols का mix होता है; सवाल जैसे 'कितने numbers के तुरंत पहले letter है?' Left से right ध्यान से गिनो, और जो गिन लिया उसे mark करो।",
      "Coding-decoding: word एक fixed rule से बदला जाता है; example से rule निकालो और लगाओ। आम rules: हर letter को n से आगे/पीछे खिसकाना, word उल्टा करना, opposite letters, letters की जगह उनके position numbers, या mix.\n\nNew-pattern (sentence) coding: दो sentences compare करो — common word का common code होता है।",
      "Blood relations: family tree बनाओ। Symbols: + male, − female, married couple के लिए horizontal line, generations के लिए vertical line. Sentence को END से पढ़ो ('मेरे grandfather का इकलौता beta' = मेरे father).\n\nनाम से gender कभी assume मत करो — सिर्फ़ 'he', 'son', 'mother' जैसे words से।",
      "Direction sense: N ऊपर, E right, S नीचे, W left draw करो। हर turn इंसान की अभी की direction से track करो: right turn = clockwise 90°, left = anticlockwise 90°.\n\nStart से shortest distance = सीधी line की दूरी — Pythagoras use करो: कुल east-west और north-south movement के साथ √(x² + y²)."
    ],
    "remember": [
      "EJOTY = 5, 10, 15, 20, 25. Opposite pairs का जोड़ 27.",
      "Letters के नीचे positions लिखो और differences देखो। Reversal और opposite letters भी check करो।",
      "Draw करो। Same generation same line पर। 'मेरे (paternal) grandfather का इकलौता beta' = मेरे father.",
      "Right turn = clockwise. सुबह परछाईं WEST में गिरती है (सूरज east में); शाम को EAST में।"
    ]
  },
  "eng-grammar": {
    "notes": [
      "Subject–verb agreement: 'Each/every/either/neither + singular verb'; 'The number of + singular'; 'A number of + plural'.",
      "Tenses: time और condition clauses में 'if/when/unless' के बाद future tense नहीं ('If it rains, we will stay').",
      "Articles: vowel sounds से पहले 'an' (an hour, an MBA), consonant sounds से पहले 'a' (a university, a one-rupee coin).",
      "Prepositions & idioms: 'comply with', 'prefer to', 'senior to', 'abstain from', 'insist on'.",
      "Fillers और cloze tests: पूरा sentence पढ़ो, हर blank का tone और grammar check करो।"
    ],
    "simple": [
      "Parts of speech: noun (नाम), pronoun (he, it), verb (action), adjective (noun को describe करे), adverb (verb/adjective को describe करे), preposition (in, on, at), conjunction (and, but), interjection (wow!).\n\nSubject–verb agreement: singular subject के साथ singular verb (He WRITES), plural के साथ plural (They WRITE). ध्यान दो:\n• 'One of the students IS…' (subject = one).\n• 'Each/every/either/neither' + singular verb.\n• 'Neither A nor B' → verb B से agree करता है (जो पास है).\n• 'The team' (एक unit) IS; 'a number of' + plural; 'the number of' + singular.",
      "Tenses: present, past, future — हर एक simple, continuous, perfect, perfect continuous. Exam के आम rules:\n• 'Since' + point of time, 'for' + period: 'I have lived here since 2020 / for five years'.\n• Time clauses में 'if/when/unless' के बाद future tense नहीं: 'If it rains, I will stay' ('will rain' नहीं).\n• दो past actions में पहले वाले के लिए past perfect: 'The train had left before I reached.'\n\nArticles: consonant SOUNDS से पहले 'a', vowel SOUNDS से पहले 'an' (an hour, a university, an MBA). Specific/unique चीज़ों के लिए 'थे'.\n\nPrepositions: at (exact time/point), on (day/date/surface), in (month/year/अंदर).",
      "Error spotting: sentence हिस्सों में बता होता है; ग़लती वाला हिस्सा ढूँढो। Is order में check करो:\n1. Subject–verb agreement.\n2. Tense consistency.\n3. Pronoun (case और agreement: 'between you and ME').\n4. Articles और prepositions.\n5. Adjective/adverb form और comparison ('more better' ग़लत है).\n6. Word choice और redundancy ('return back', 'cousin brother').\nSentence improvement: वो option चुनो जो bold हिस्सा ठीक करे बिना मतलब बदले।",
      "Fillers और cloze tests: एक word ग़ायब है। पहले पूरा sentence (या paragraph) पढ़ो, मतलब decide करो (positive/negative), फिर grammar (noun/verb/adjective; singular/plural; tense), फिर चुनो। Collocations ज़रूरी हैं: 'heavy rain' ('strong rain' नहीं), 'make a decision', 'take a step'.\n\nCloze test: भरने से पहले पूरा passage एक बार पढ़ो, क्योंकि बाद की lines clues देती हैं।"
    ],
    "remember": [
      "असली subject ढूँढो ('of the …', 'along with', 'as well as' जैसे phrases ignore करो).",
      "Since = point of time, for = period. 'a/an' SOUND पर depend करता है: an honest man, a European.",
      "आम जाल: 'each of them HAS', 'one of the best …', 'scarcely … WHEN', 'no sooner … THAN', 'hardly … WHEN'.",
      "Contrast words: despite, although, but, yet → उल्टा tone. Cause words: because, since, as → same tone."
    ]
  },
  "eng-rc": {
    "notes": [
      "Bank English में RC के सबसे ज़्यादा marks — पहले questions पढ़ो, फिर keywords के लिए scan करो; answer passage से दो, general knowledge से नहीं।",
      "Synonyms/antonyms: roots सीखो — 'bene' (अच्छा), 'mal' (बुरा), 'chron' (time), 'ver' (सच).",
      "Para-jumbles: opening sentence ढूँढो (subject introduce करे, पीछे refer करने वाला pronoun न हो), फिर pronouns और connectors (however, therefore) से pairs जोड़ो।",
      "रोज़ की आदत: एक editorial (The Hindu / Indian Express) पढ़ो और 5 नए words उनके use के साथ note करो।"
    ],
    "simple": [
      "Reading comprehension (RC) English में सबसे ज़्यादा marks का है। Strategy:\n1. पहले questions पढ़ो (options नहीं) — पता हो क्या ढूँढना है।\n2. Main idea और author के tone के लिए passage एक बार जल्दी पढ़ो।\n3. हर question के लिए सही paragraph पर वापस जाकर answer ढूँढो।\n4. PASSAGE से answer दो, अपनी knowledge से नहीं। बहुत extreme ('always', 'never') या scope से बाहर वाले options हटाओ।",
      "Vocabulary रोज़ बनती है, एक हफ़्ते में नहीं। Words context में sentence के साथ सीखो, और दिन 1, 3, 7 और 30 पर revise करो।\n• Synonyms: same मतलब (abundant = plentiful).\n• Antonyms: उल्टा (scarce ↔ abundant).\n• Idioms: 'a blessing in disguise' = कुछ अच्छा जो पहले बुरा लगा; 'to bite the bullet' = मुश्किल चीज़ का हिम्मत से सामना करना।\n• One-word substitution: 'जो बहुत भाषाएँ बोल सके' = polyglot.",
      "Para-jumbles: मिले-जुले sentences को logical order में लगाओ।\n1. Opening sentence ढूँढो — topic introduce करता है और 'this', 'he', 'however', 'therefore' से शुरू नहीं होता।\n2. ज़रूरी pairs ढूँढो: pronoun पिछले noun को refer करता है; 'however' उल्टे idea के बाद आता है; example अपने general statement के बाद आता है।\n3. Options check करो — अक्सर 1–2 हटाने से जल्दी चुन लेते हो।\n\nOdd sentence out: वो जो बाक़ी के main theme में fit न हो।",
      "English की सबसे अच्छी long-term तैयारी हर दिन 20–30 minute newspaper editorial पढ़ना है (The Hindu / Indian Express):\n1. Main idea के लिए एक बार पढ़ो; एक line में लिखो।\n2. 5 नए words underline करो; मतलब ढूँढो और अपना sentence लिखो।\n3. अच्छे phrases और idioms note करो।\n4. हफ़्ते में एक बार एक editorial 100 words में summarise करो।\nइससे RC speed, vocabulary और banking/economy awareness साथ बढ़ते हैं।"
    ],
    "remember": [
      "सिर्फ़ passage से answer दो। Options में extreme words आम तौर पर ग़लत। Main idea = पूरा passage किस बारे में है।",
      "Roots use करो: 'bene' = अच्छा (benefit), 'mal' = बुरा (malfunction), 'omni' = सब (omnipresent), 'poly' = बहुत।",
      "Opening = independent sentence. Pronouns और connectors ('this', 'however', 'thus') fixed pairs बनाते हैं।",
      "रोज़ editorial + words का spaced revision (1, 3, 7, 30 दिन) = RC और vocabulary में लगातार सुधार।"
    ]
  },
  "eng-descriptive": {
    "notes": [
      "IBPS SO Mains descriptive paper: 2 questions (essay + comprehension/précis), 25 marks, 30 minutes, computer पर type, qualifying.",
      "Essay structure: introduction (define + क्यों ज़रूरी) → 2–3 body paragraphs (हर एक में एक idea, example या fact के साथ) → conclusion (आगे का रास्ता).",
      "Comprehension/précis: दो बार पढ़ो, central idea ढूँढो, अपने words में लिखो, original का लगभग एक-तिहाई, कोई नई opinion नहीं।",
      "Spell-check नहीं होता: simple words use करो जिनकी spelling आती हो, छोटे sentences, और proof-read के लिए 3 minute रखो।",
      "Typical topics: digital banking, UPI, cyber fraud, banking में AI, financial inclusion, green finance, startup India, data privacy."
    ],
    "simple": [
      "Essay लिखी हुई छोटी speech जैसा है: बताओ किस बारे में बात करोगे (intro), कुछ साफ़ हिस्सों में उसपर बात करो (body), और आगे क्या होना चाहिए उसपर ख़त्म करो (conclusion). हर paragraph में एक idea.",
      "Précis छोटा, साफ़ summary है — original का लगभग एक-तिहाई — अपने words में, writer का main idea रखते हुए और examples और अपनी opinion छोड़ते हुए।",
      "असली challenge बिना spell-check के 30 minute में अच्छा type करना है। Typing practice करो, आम banking topics पर points ready रखो, और अपना काम check करने के लिए कुछ minute बचाओ।"
    ],
    "remember": [
      "Plan 3 min, लिखो 20, proof-read 3. 4–5 paragraphs, ~250 words, हर एक में एक idea.",
      "दो बार पढ़ो → 1 line में central idea → अपने words में ⅓ length लिखो → माँगा हो तो छोटा title जोड़ो।",
      "हफ़्ते में एक typed essay spell-check OFF करके practice करो। 10 banking/tech topics 3-3 facts के साथ ready रखो।"
    ]
  }
};
