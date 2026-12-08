import type { HinglishTopic } from "./types";

/** हिंदी + English: General Studies (SSC / Railway / bank clerk) और SSC advanced maths. */
export const HL_GS: Record<string, HinglishTopic> = {
  "gs-polity": {
    notes: [
      "Constituent Assembly की पहली बैठक 9 Dec 1946 को हुई; Dr Rajendra Prasad इसके President थे और Dr B. R. Ambedkar Drafting Committee के chairman. Constitution 26 Nov 1949 को adopt हुआ (Constitution Day) और 26 Jan 1950 से लागू हुआ (Republic Day).",
      "Preamble: Sovereign, Socialist, Secular, Democratic Republic ('Socialist', 'Secular' और 'Integrity' 42nd Amendment, 1976 से जोड़े गए); लक्ष्य — justice, liberty, equality, fraternity.",
      "Fundamental Rights (Part III, Articles 12–35): equality (14–18), freedom (19–22), against exploitation (23–24), religion (25–28), cultural & educational (29–30), constitutional remedies (32 — Ambedkar के शब्दों में 'heart and soul'). Right to property 44th Amendment (1978) से हटाया गया; अब यह legal right है (Art. 300A).",
      "DPSP: Part IV (Art. 36–51), court में लागू नहीं करवा सकते (non-justiciable), Ireland से लिया गया। Fundamental Duties: Part IVA, Art. 51A, 42nd Amendment से Swaran Singh Committee की सलाह पर जोड़े गए (अब 11 duties).",
      "Union executive और Parliament: President (Art. 52, electoral college से चुना जाता है, 5 साल का term, कम से कम 35 साल उम्र), Vice-President Rajya Sabha का ex-officio Chairman है; Lok Sabha max 552 members (अभी 543 elected), Rajya Sabha max 250 (अभी 245); money bill सिर्फ़ Lok Sabha में (Art. 110); joint sitting (Art. 108).",
      "Judiciary और बाक़ी: Supreme Court (Art. 124; writs Art. 32 में), High Courts (Art. 214; writs Art. 226 में); Emergency — national (Art. 352), President's rule (Art. 356), financial (Art. 360); amendment procedure Art. 368; Panchayati Raj — 73rd Amendment (1992), municipalities — 74th Amendment.",
    ],
    simple: [
      "Constitution भारत की rule-book है, जिसे Constituent Assembly ने 1946 से 1949 के बीच लिखा। यह 26 November 1949 को स्वीकार हुआ और 26 January 1950 से काम करने लगा — इसीलिए उस दिन Republic Day मनाते हैं। Preamble इसकी भूमिका है: भारत एक sovereign, socialist, secular, democratic republic है।",
      "Fundamental Rights आपके guaranteed अधिकार हैं जिनकी रक्षा court करता है (equality, freedom, against exploitation, religion, culture, remedies). Directive Principles सरकार का homework हैं — अच्छे लक्ष्य जिन्हें court ज़बरदस्ती लागू नहीं करवा सकता। Fundamental Duties वो हैं जो बदले में नागरिकों को करने चाहिए।",
      "President देश का head है, पर Prime Minister और ministers की सलाह पर चलता है — असली सरकार वही चलाते हैं। Parliament के दो houses हैं: Lok Sabha (सीधे चुनी जाती है, पैसों के मामले में ज़्यादा ताक़तवर) और Rajya Sabha (states का house, permanent).",
      "Courts Constitution की रक्षा करते हैं: सबसे ऊपर Supreme Court, states में High Courts. संकट में Constitution emergency की अनुमति देता है। Parliament Article 368 के तहत amendment से Constitution बदल सकती है, और गाँव व शहर panchayats और municipalities से ख़ुद को चलाते हैं (73rd और 74th Amendments).",
    ],
    remember: [
      "Adopt 26 Nov 1949, लागू 26 Jan 1950. Drafting Committee — Ambedkar; Assembly President — Rajendra Prasad. 42nd Amendment ने Socialist, Secular, Integrity जोड़े।",
      "FR Part III (12–35), Art. 32 = 'heart and soul'. DPSP Part IV (36–51, Ireland से). Duties Part IVA, Art. 51A (42nd Amendment, Swaran Singh Committee).",
      "President 35+, 5 साल, electoral college. Lok Sabha 25+, max 552; Rajya Sabha 30+, max 250 (12 nominated). Money bill → सिर्फ़ Lok Sabha (Art. 110). Joint sitting Art. 108.",
      "SC Art. 124, HC Art. 214; writs Art. 32 और 226. Emergencies: 352 national, 356 state, 360 financial. Amendment Art. 368. 73rd panchayats, 74th municipalities.",
    ],
  },
  "gs-history": {
    notes: [
      "Ancient: Indus Valley Civilisation (लगभग 2500–1900 BCE; Harappa, Mohenjo-daro — Great Bath, Lothal — dockyard, Dholavira); Vedic period (Rigveda सबसे पुराना); Mahavira (Jainism) और Gautama Buddha (Buddhism — पहला उपदेश Sarnath में).",
      "Empires: Maurya (Chandragupta Maurya, Chanakya/Arthashastra; Ashoka — Kalinga war 261 BCE, edicts, dhamma); Gupta 'golden age' (Chandragupta II, Kalidasa, Aryabhata); Harsha (Hiuen Tsang आया).",
      "Medieval: Delhi Sultanate (1206, Qutb-ud-din Aibak; dynasties Slave, Khalji, Tughlaq, Sayyid, Lodi); Mughals — Babur ने First Battle of Panipat (1526) जीती, Akbar (Din-i-Ilahi, Mansabdari), Shah Jahan (Taj Mahal); Vijayanagara (Krishnadevaraya); Shivaji (Maratha, 1674 में राज्याभिषेक).",
      "Company rule: Battle of Plassey (1757), Battle of Buxar (1764); 1857 का Revolt Meerut से शुरू हुआ (10 May 1857); Government of India Act 1858 — शासन Crown के हाथ गया।",
      "National movement: INC की स्थापना 1885 (A. O. Hume; पहला session Bombay, president W. C. Bonnerjee); Partition of Bengal 1905; Jallianwala Bagh 13 April 1919; Non-Cooperation 1920; Dandi March 12 March 1930 (Civil Disobedience); Quit India 8 August 1942; आज़ादी 15 August 1947.",
      "मुख्य लोग: Raja Ram Mohan Roy (Brahmo Samaj, 1829 में सती प्रथा ख़त्म), Dayanand Saraswati (Arya Samaj), Subhas Chandra Bose (INA, 'Delhi Chalo'), Bhagat Singh, Sardar Patel (princely states का विलय), Jawaharlal Nehru (पहले PM).",
    ],
    simple: [
      "भारत की कहानी Indus Valley के planned शहरों से शुरू होती है, फिर Vedic age, Buddha और Mahavira की शिक्षाएँ, और Mauryas (Ashoka) व Guptas के बड़े साम्राज्य आते हैं — Guptas के दौर को कला और विज्ञान के लिए 'golden age' कहते हैं।",
      "1206 से Delhi पर Sultans का राज रहा, फिर 1526 से Mughals का, जिन्होंने Taj Mahal जैसे किले और इमारतें बनाईं। दक्षिण में Vijayanagara फला-फूला, और बाद में Shivaji ने Maratha ताक़त खड़ी की।",
      "British East India Company ने Plassey (1757) और Buxar (1764) में Bengal जीता और धीरे-धीरे भारत पर क़ब्ज़ा कर लिया। 1857 का बड़ा revolt नाकाम रहा, पर उसके बाद British Crown ने सीधा राज किया। Raja Ram Mohan Roy जैसे सुधारकों ने सती जैसी बुराइयों से लड़ाई की।",
      "आज़ादी की लड़ाई क़दम-दर-क़दम बढ़ी: Congress (1885), Bengal partition के ख़िलाफ़ विरोध (1905), और फिर Gandhi के जन-आंदोलन — Non-Cooperation (1920), Salt March (1930) और Quit India (1942) — जब तक 15 August 1947 को आज़ादी नहीं मिली।",
    ],
    remember: [
      "Harappa (Ravi), Mohenjo-daro (Great Bath), Lothal (dockyard). Buddha: Bodh Gaya → Sarnath → Kushinagar. Ashoka: Kalinga 261 BCE. Guptas: Aryabhata, Kalidasa.",
      "Sultanate 1206 (Aibak) → 1526. Panipat I 1526 (Babur), II 1556 (Akbar), III 1761 (Marathas हारे). Shivaji का राज्याभिषेक 1674.",
      "Plassey 1757, Buxar 1764, Revolt 10 May 1857 (Meerut), GoI Act 1858. सती प्रथा ख़त्म 1829; Arya Samaj 1875.",
      "INC 1885, Bengal partition 1905, Jallianwala 13 Apr 1919, NCM 1920, Dandi 12 Mar 1930, Quit India 8 Aug 1942, आज़ादी 15 Aug 1947.",
    ],
  },
  "gs-geography": {
    notes: [
      "Earth: layers — crust, mantle, core; atmosphere की layers — troposphere (मौसम), stratosphere (ozone layer), mesosphere, thermosphere, exosphere; latitudes (Tropic of Cancer 8 Indian states से गुज़रती है), longitudes (IST = 82.5° E, Mirzapur).",
      "India: area ≈ 3.287 million km² (7th सबसे बड़ा), 28 states और 8 Union Territories; सबसे लंबी coastline वाला state Gujarat; भारत की सबसे ऊँची चोटी K2 (दावा) / Kangchenjunga; सबसे दक्षिणी बिंदु Indira Point.",
      "Rivers: Himalayan — Ganga (भारत में सबसे लंबी, ≈ 2,525 km), Yamuna, Brahmaputra; Peninsular — Godavari ('Dakshin Ganga', सबसे लंबी peninsular), Krishna, Kaveri (पूर्व की ओर बहने वाली), Narmada और Tapi (पश्चिम की ओर, rift valleys).",
      "Climate और soils: भारत की जलवायु tropical monsoon है — south-west monsoon (June–September), north-east/retreating monsoon (October–December, Tamil Nadu में बारिश); Mawsynram/Cherrapunji सबसे ज़्यादा बारिश वाले; soils — alluvial (सबसे बड़ा area), black/regur (cotton), red, laterite, arid.",
      "World: सबसे बड़ा ocean Pacific, सबसे बड़ा continent Asia, सबसे लंबी river Nile (पानी की मात्रा में Amazon), सबसे ऊँची चोटी Mount Everest (8,849 m), सबसे बड़ा desert Sahara (गर्म), सबसे गहरा बिंदु Mariana Trench.",
      "Environment: biosphere reserves, national parks (Jim Corbett — पहला, 1936), tiger reserves (Project Tiger 1973), Ramsar wetlands, greenhouse gases (CO₂, CH₄, N₂O), CFCs से ozone depletion (Montreal Protocol 1987).",
    ],
    simple: [
      "Earth आड़ू (peach) जैसी है: पतला छिलका (crust), मोटा गूदा (mantle) और सख़्त गुठली (core). हमारे चारों ओर की हवा की layers हैं; हम troposphere में रहते हैं जहाँ मौसम बनता है, और stratosphere की ozone layer हमें UV rays से बचाती है।",
      "भारत की नदियाँ दो तरह की हैं: Ganga जैसी Himalayan नदियाँ बर्फ़ की वजह से साल भर बहती हैं, जबकि Godavari जैसी peninsular नदियाँ बारिश पर निर्भर हैं। ज़्यादातर peninsular नदियाँ पूर्व में Bay of Bengal की ओर बहती हैं; Narmada और Tapi rift valleys से पश्चिम की ओर बहती हैं।",
      "World geography के सवाल ज़्यादातर records के होते हैं: सबसे बड़ा, सबसे लंबा, सबसे ऊँचा। एक छोटी list याद करो — Pacific (सबसे बड़ा ocean), Nile (सबसे लंबी river), Everest (सबसे ऊँची चोटी), Sahara (सबसे बड़ा गर्म desert) — और मशहूर boundary lines.",
      "Protected areas wildlife को सुरक्षित रखते हैं: national parks सबसे सख़्त हैं, sanctuaries में कुछ गतिविधि की छूट है, और biosphere reserves पूरे ecosystem को बचाते हैं। Global समझौते pollution से लड़ते हैं — ozone layer के लिए Montreal, climate change के लिए Paris.",
    ],
    remember: [
      "N₂ 78%, O₂ 21%. Troposphere = मौसम; stratosphere = ozone. Tropic of Cancer → 8 states. IST 82.5° E; 15° = 1 घंटा।",
      "Ganga सबसे लंबी (≈ 2,525 km). Godavari = Dakshin Ganga. Narmada, Tapi → पश्चिम। Alluvial soil सबसे ज़्यादा फैली; black soil = cotton. Mawsynram सबसे गीला।",
      "Asia सबसे बड़ा continent, Australia सबसे छोटा। Pacific सबसे बड़ा, Arctic सबसे छोटा। McMahon (India–China), Radcliffe (India–Pak), Durand (Pak–Afg).",
      "Corbett 1936 पहला NP. Project Tiger 1973. Kaziranga rhino, Gir lion. Ramsar 1971. Montreal 1987 (ozone), Paris 2015 (climate).",
    ],
  },
  "gs-science": {
    notes: [
      "Physics units: force — newton, work/energy — joule, power — watt, pressure — pascal, current — ampere, resistance — ohm, frequency — hertz; light की speed ≈ 3 × 10⁸ m/s; sound vacuum में नहीं चल सकती।",
      "Laws: Newton के motion के तीन laws; Ohm's law V = IR; Archimedes' principle (buoyancy); Pascal's law (hydraulic press); convex lens hypermetropia ठीक करता है, concave lens myopia ठीक करता है।",
      "Chemistry: acids blue litmus को red करते हैं (pH < 7), bases red litmus को blue (pH > 7); आम नाम — baking soda NaHCO₃, washing soda Na₂CO₃·10H₂O, bleaching powder CaOCl₂, plaster of Paris CaSO₄·½H₂O; noble gases inert होती हैं; सबसे कठोर प्राकृतिक पदार्थ diamond.",
      "Biology: cell — जीवन की इकाई; mitochondria — powerhouse; DNA nucleus में; human blood groups A, B, AB, O (O− universal donor, AB+ universal recipient); सामान्य body temperature 37 °C; सबसे बड़ी gland liver, सबसे बड़ा organ skin.",
      "Vitamins और बीमारियाँ: A — night blindness, B1 — beriberi, C — scurvy, D — rickets, K — blood clotting; bacteria से बीमारियाँ (TB, cholera, typhoid), viruses से (COVID-19, measles, AIDS), protozoa से (malaria — Plasmodium, female Anopheles mosquito से फैलता है).",
      "Plants: photosynthesis के लिए chlorophyll, sunlight, CO₂ और पानी चाहिए और oxygen निकलती है; xylem पानी ले जाता है, phloem भोजन।",
    ],
    simple: [
      "GA में physics के सवाल ज़्यादातर units और आसान laws के होते हैं। Unit table, Newton के तीन laws, lens आँखों की नज़र कैसे ठीक करते हैं, और यह कि sound को चलने के लिए हवा या कोई और medium चाहिए — यह सब सीख लो।",
      "Acids खट्टे होते हैं और blue litmus को red करते हैं; bases कड़वे होते हैं और red litmus को blue करते हैं। रोज़मर्रा के chemicals के आम नाम सीखो — baking soda, washing soda, bleaching powder, plaster of Paris — ये बार-बार पूछे जाते हैं।",
      "आपका शरीर cells से बना है; mitochondria उन्हें energy देते हैं। कुछ record facts याद करो (206 bones, सबसे बड़ी gland liver, सबसे बड़ा organ skin) और blood groups — O negative सबको blood दे सकता है।",
      "Vitamins की कमी से ख़ास बीमारियाँ होती हैं, और अलग-अलग तरह के germs अलग बीमारियाँ करते हैं। दो columns की list बनाओ: vitamin → बीमारी, और बीमारी → germ (bacteria, virus या protozoa). Plants photosynthesis से भोजन बनाते हैं और oxygen छोड़ते हैं।",
    ],
    remember: [
      "N, J, W, Pa, Hz, Ω. F = ma. Light 3 × 10⁸ m/s. Myopia → concave; hypermetropia → convex. Sound vacuum में नहीं चलती।",
      "pH < 7 acid, > 7 base, 7 neutral. NaHCO₃ baking soda, Na₂CO₃ washing soda, CaOCl₂ bleaching powder, CaSO₄·½H₂O POP. दही → lactic acid.",
      "206 bones; femur सबसे बड़ी, stapes सबसे छोटी। Liver सबसे बड़ी gland, skin सबसे बड़ा organ. O− universal donor, AB+ universal recipient. 37 °C.",
      "A night blindness, B1 beriberi, C scurvy, D rickets, K clotting. TB/cholera/typhoid = bacteria; COVID/polio/AIDS = virus; malaria = protozoa (Anopheles).",
    ],
  },
  "gs-static": {
    notes: [
      "National symbols: anthem 'Jana Gana Mana' (Rabindranath Tagore, 52 seconds; 24 Jan 1950 को adopt), song 'Vande Mataram' (Bankim Chandra Chatterjee, Anandmath), animal — tiger, bird — peacock, flower — lotus, tree — banyan, aquatic animal — Ganges river dolphin, emblem Sarnath के Ashoka Lion Capital से ('Satyameva Jayate' Mundaka Upanishad से).",
      "Awards: Bharat Ratna (सबसे बड़ा civilian award, 1954 से), Padma Vibhushan > Padma Bhushan > Padma Shri; Dadasaheb Phalke Award (cinema), Jnanpith (literature), Major Dhyan Chand Khel Ratna (sports), Dronacharya (coaches), Arjuna (खिलाड़ी); Param Vir Chakra (युद्ध के समय सबसे बड़ा gallantry award).",
      "महत्वपूर्ण दिन: 12 Jan National Youth Day, 26 Jan Republic Day, 28 Feb National Science Day (Raman effect), 8 Mar Women's Day, 22 Mar World Water Day, 5 Jun World Environment Day, 21 Jun International Yoga Day, 15 Aug Independence Day, 5 Sept Teachers' Day, 2 Oct Gandhi Jayanti, 31 Oct National Unity Day, 14 Nov Children's Day, 26 Nov Constitution Day.",
      "Sports: cricket 11 players, hockey 11, football 11, volleyball 6, basketball 5, kabaddi 7; trophies — Ranji (cricket), Durand Cup (football), Thomas Cup (badminton, पुरुष); Olympics हर 4 साल में।",
      "Firsts: पहले President Dr Rajendra Prasad, पहले PM Jawaharlal Nehru, पहली महिला PM Indira Gandhi, पहली महिला President Pratibha Patil, space में पहले भारतीय Rakesh Sharma (1984), पहले भारतीय Nobel laureate Rabindranath Tagore (1913, literature).",
      "Books और authors / organisations: Discovery of India — Nehru, Gitanjali — Tagore, Wings of Fire — A. P. J. Abdul Kalam; UN HQ New York, UNESCO Paris, WHO Geneva, ISRO Bengaluru. नई appointments और नए awards हर साल बदलते हैं — उन्हें current affairs से सीखो।",
    ],
    simple: [
      "National symbols ऐसे facts हैं जो एक बार सीखो तो ज़िंदगी भर काम आते हैं: Tagore का anthem, Bankim Chandra का song, Sarnath से लिया emblem जिस पर 'Satyameva Jayate' लिखा है, और tiger, peacock, lotus, banyan जैसे जानवर और पेड़-पौधे।",
      "Awards (Bharat Ratna सबसे बड़ा civilian सम्मान है), sports facts (हर team में players, trophies) और महत्वपूर्ण दिनों के flash-cards बनाओ। रोज़ दस cards, हर हफ़्ते revise — इतना काफ़ी है।",
      "Firsts, books और headquarters सीधे matching वाले facts हैं। इन्हें छोटे groups (एक बार में 5) में सीखो और एक column ढककर ख़ुद को test करो। जो हर साल बदलता है — नई appointments, award winners — वो current affairs से आता है।",
    ],
    remember: [
      "Flag 3:2, 24 spokes, Pingali Venkayya. Anthem 24 Jan 1950, 52 s. Emblem Sarnath, Mundaka Upanishad. Tiger, peacock, lotus, banyan, Ganges dolphin.",
      "Bharat Ratna > Padma Vibhushan > Bhushan > Shri. Khel Ratna सबसे बड़ा sports award. Cricket/football/hockey 11, kabaddi 7, volleyball 6, basketball 5. 28 Feb Science Day.",
      "पहले President Rajendra Prasad, PM Nehru, महिला PM Indira Gandhi. Wings of Fire — Kalam. UN NY, UNESCO Paris, WHO Geneva, ISRO Bengaluru.",
    ],
  },
  "quant-adv": {
    notes: [
      "Algebra identities: (a + b)² = a² + 2ab + b², (a − b)² = a² − 2ab + b², a² − b² = (a + b)(a − b), (a + b)³ = a³ + b³ + 3ab(a + b), a³ + b³ = (a + b)(a² − ab + b²), a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca); अगर a + b + c = 0 तो a³ + b³ + c³ = 3abc.",
      "अगर x + 1/x = k तो x² + 1/x² = k² − 2 और x³ + 1/x³ = k³ − 3k. Options जल्दी check करने के लिए आसान values रखो (x = 1, a = b = c).",
      "Triangles: angles का जोड़ 180°; exterior angle = सामने के दो interior angles का जोड़; Pythagoras a² + b² = c²; triples (3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25); centroid हर median को 2 : 1 में बाँटता है; equilateral triangle का area = (√3/4)a².",
      "Circles: centre पर angle = 2 × circumference पर angle; semicircle में angle = 90°; cyclic quadrilateral के आमने-सामने के angles का जोड़ 180°; tangent ⟂ radius; बाहर के एक point से दोनों tangents बराबर; chord की लंबाई = 2√(r² − d²).",
      "Trigonometry: sin²θ + cos²θ = 1, 1 + tan²θ = sec²θ, 1 + cot²θ = cosec²θ; 0°, 30°, 45°, 60°, 90° पर values — sin: 0, 1/2, 1/√2, √3/2, 1; sin(90° − θ) = cos θ; अगर A + B = 90° तो tan A · tan B = 1.",
      "Heights and distances: tan θ = height / base; angle of elevation ज़मीन से ऊपर देखने पर, angle of depression ऊपर से नीचे देखने पर (alternate angles होने से बराबर). Coordinate geometry: distance √((x₂ − x₁)² + (y₂ − y₁)²), slope (y₂ − y₁)/(x₂ − x₁).",
    ],
    simple: [
      "SSC में algebra के सवाल लंबे equations हल करने के नहीं होते — ये कुछ identities को test करते हैं। Squares और cubes की identities और 'x + 1/x' वाला परिवार सीखो, और शक हो तो सवाल और options में आसान numbers रखकर देखो।",
      "Geometry तस्वीरों के नियमों का set है। Triangle में तीनों angles मिलकर 180° होते हैं, और centroid हर median को 2 : 1 में काटता है। Circle में centre किसी arc को किनारे से दोगुने angle पर देखता है, और semicircle में angle हमेशा 90° होता है।",
      "Trigonometry right triangle की sides के बारे में है। 0°, 30°, 45°, 60°, 90° की table और तीन identities सीखो। Heights and distances में triangle बनाओ — height को base से भाग दो तो उस angle का tan मिलता है।",
    ],
    remember: [
      "x + 1/x = k → x² + 1/x² = k² − 2, x³ + 1/x³ = k³ − 3k. a + b + c = 0 → a³ + b³ + c³ = 3abc.",
      "Triples 3-4-5, 5-12-13, 8-15-17. Centroid 2 : 1. ∠BIC = 90° + A/2, ∠BOC = 2A. Cyclic quad के आमने-सामने के angles = 180°. Equilateral area (√3/4)a².",
      "sin: 0, 1/2, 1/√2, √3/2, 1 (cos उल्टा). sin² + cos² = 1, sec² − tan² = 1. sec + tan = p → sec − tan = 1/p. 45° → height = distance.",
    ],
  },
};
