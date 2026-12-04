/**
 * Educational content for the 3D human-body explorer. Figures are typical adult values from standard
 * anatomy/physiology references (e.g. Gray's Anatomy, Guyton & Hall) and ACOG / NHS pregnancy guidance.
 * Bodies vary — these are averages, not medical advice.
 */

export type Sex = "male" | "female";
export type SystemId = "nervous" | "respiratory" | "circulatory" | "digestive" | "urinary" | "endocrine" | "reproductive" | "skeletal";
export type Bi = [string, string];

export const SYSTEMS: { id: SystemId; name: Bi; color: string }[] = [
  { id: "skeletal", name: ["Skeleton", "कंकाल"], color: "#e9e1cf" },
  { id: "nervous", name: ["Nervous system", "तंत्रिका तंत्र"], color: "#f2a7b8" },
  { id: "respiratory", name: ["Respiratory", "श्वसन तंत्र"], color: "#f08a9c" },
  { id: "circulatory", name: ["Heart & blood", "हृदय और रक्त"], color: "#d8343f" },
  { id: "digestive", name: ["Digestive", "पाचन तंत्र"], color: "#e8a35c" },
  { id: "urinary", name: ["Urinary", "मूत्र तंत्र"], color: "#c9a227" },
  { id: "endocrine", name: ["Hormones (endocrine)", "हार्मोन (अंतःस्रावी)"], color: "#9b7bd8" },
  { id: "reproductive", name: ["Reproductive", "प्रजनन तंत्र"], color: "#e07bb0" },
];

export type Organ = {
  id: string;
  name: Bi;
  system: SystemId;
  sex?: Sex;
  simple: Bi;
  where: string;
  size: string;
  functions: string[];
  facts: string[];
  problems?: string[];
};

export const ORGANS: Organ[] = [
  // ---------------- nervous
  {
    id: "brain", name: ["Brain", "मस्तिष्क"], system: "nervous",
    simple: ["The control centre: it thinks, remembers, feels and runs every other organ.", "नियंत्रण केंद्र: सोचता, याद रखता, महसूस करता और बाक़ी सभी अंगों को चलाता है।"],
    where: "Inside the skull", size: "≈ 1.3–1.4 kg; ≈ 86 billion neurons",
    functions: ["Cerebrum: thinking, language, voluntary movement, senses (left half controls the right side of the body and vice versa).", "Cerebellum: balance, coordination and smooth movement.", "Brainstem: automatic life functions — breathing, heart rate, blood pressure, swallowing, sleep–wake.", "Hypothalamus: body temperature, hunger, thirst, and it commands the pituitary 'master gland'."],
    facts: ["Uses about 20% of the body's energy while being only ~2% of body weight.", "Floats in cerebrospinal fluid, which cushions it.", "Signals travel along nerves at up to ~120 m/s."],
    problems: ["Stroke (blocked or burst blood vessel) — act FAST: Face drooping, Arm weakness, Speech difficulty, Time to call help.", "Migraine, epilepsy, concussion."],
  },
  {
    id: "spinalCord", name: ["Spinal cord", "मेरुरज्जु"], system: "nervous",
    simple: ["The main cable carrying messages between the brain and the body.", "मस्तिष्क और शरीर के बीच संदेश ले जाने वाली मुख्य तार।"],
    where: "Inside the spine (vertebral canal)", size: "≈ 45 cm long, about finger-thick",
    functions: ["Carries sensory signals (touch, pain, temperature) up to the brain.", "Carries movement commands down to muscles.", "Runs reflexes on its own — pulling your hand off a hot pan happens before you feel the pain."],
    facts: ["31 pairs of spinal nerves branch from it.", "It ends around the first–second lumbar vertebra; below that is a bundle of nerve roots (cauda equina)."],
  },
  // ---------------- endocrine
  {
    id: "thyroid", name: ["Thyroid gland", "थायरॉइड ग्रंथि"], system: "endocrine",
    simple: ["A butterfly-shaped gland in the neck that sets the body's speed (metabolism).", "गर्दन की तितली-आकार की ग्रंथि जो शरीर की गति (मेटाबॉलिज़्म) तय करती है।"],
    where: "Front of the neck, below the Adam's apple", size: "≈ 20–25 g",
    functions: ["Makes T3 and T4 hormones that control metabolism, heart rate and body temperature.", "Needs iodine — that is why salt in India is iodised.", "Essential for a baby's brain development during pregnancy."],
    facts: ["Too little hormone (hypothyroidism) → tiredness, weight gain, feeling cold; too much (hyperthyroidism) → weight loss, fast heartbeat, anxiety."],
  },
  {
    id: "adrenals", name: ["Adrenal glands", "अधिवृक्क ग्रंथियाँ"], system: "endocrine",
    simple: ["Small glands on top of the kidneys that make stress hormones like adrenaline.", "गुर्दों के ऊपर छोटी ग्रंथियाँ जो एड्रेनालिन जैसे तनाव हार्मोन बनाती हैं।"],
    where: "On top of each kidney", size: "≈ 4–5 g each",
    functions: ["Adrenaline: 'fight or flight' — faster heart, more blood to muscles.", "Cortisol: stress response, blood sugar, reduces inflammation.", "Aldosterone: keeps salt and water balance (and so blood pressure)."],
    facts: ["Adrenaline acts within seconds — the racing heart you feel when frightened."],
  },
  // ---------------- respiratory
  {
    id: "trachea", name: ["Windpipe (trachea)", "श्वासनली"], system: "respiratory",
    simple: ["The tube that carries air from the throat to the lungs.", "गले से फेफड़ों तक हवा ले जाने वाली नली।"],
    where: "Neck and upper chest, in front of the food pipe", size: "≈ 10–12 cm long, ≈ 2 cm wide",
    functions: ["Held open by C-shaped rings of cartilage.", "Lined with mucus and tiny hairs (cilia) that sweep dust and germs back up.", "Splits into the left and right bronchi."],
    facts: ["The epiglottis, a small flap, closes over it when you swallow so food goes down the oesophagus instead."],
  },
  {
    id: "lungs", name: ["Lungs", "फेफड़े"], system: "respiratory",
    simple: ["Two spongy organs that take oxygen into the blood and remove carbon dioxide.", "दो स्पंजी अंग जो रक्त में ऑक्सीजन लेते हैं और कार्बन डाइऑक्साइड निकालते हैं।"],
    where: "Chest, on both sides of the heart, protected by the ribs", size: "≈ 1.3 kg together; right lung has 3 lobes, left has 2 (room for the heart)",
    functions: ["Air flows trachea → bronchi → bronchioles → ≈ 300–500 million tiny air sacs (alveoli).", "In the alveoli oxygen passes into the blood and carbon dioxide passes out — gas exchange.", "The diaphragm pulls down to breathe in; relaxing it breathes out."],
    facts: ["Alveoli have a surface area of ≈ 70 m² — about a badminton court.", "At rest we breathe ≈ 12–20 times a minute."],
    problems: ["Asthma, pneumonia, tuberculosis (TB), COPD — smoking and air pollution are major causes."],
  },
  {
    id: "diaphragm", name: ["Diaphragm", "डायाफ्राम (मध्यपट)"], system: "respiratory",
    simple: ["A dome-shaped muscle under the lungs — the main breathing muscle.", "फेफड़ों के नीचे गुंबद-आकार की मांसपेशी — साँस लेने की मुख्य मांसपेशी।"],
    where: "Separates the chest from the abdomen", size: "Thin sheet of muscle",
    functions: ["Contracts and flattens → chest space grows → air is sucked in.", "Relaxes → air flows out.", "Hiccups are sudden involuntary spasms of the diaphragm."],
    facts: ["In late pregnancy the growing uterus pushes up on it — one reason pregnant women feel breathless."],
  },
  // ---------------- circulatory
  {
    id: "heart", name: ["Heart", "हृदय"], system: "circulatory",
    simple: ["A muscular pump that pushes blood around the body non-stop.", "मांसपेशियों का पंप जो बिना रुके पूरे शरीर में रक्त पहुँचाता है।"],
    where: "Centre of the chest, tilted slightly to the left, behind the breastbone", size: "≈ 250–350 g, about the size of a fist",
    functions: ["4 chambers: right atrium & ventricle send used blood to the lungs; left atrium & ventricle pump fresh, oxygen-rich blood to the body.", "Valves stop blood flowing backwards — their closing makes the 'lub-dub' sound.", "Its own electrical pacemaker (the SA node) starts every beat."],
    facts: ["Beats ≈ 100,000 times a day and pumps ≈ 5 litres of blood per minute at rest.", "The left ventricle wall is the thickest because it pumps to the whole body.", "An adult has ≈ 5 litres of blood."],
    problems: ["Heart attack: a blocked coronary artery — chest pain spreading to the arm/jaw, sweating, breathlessness → emergency.", "High blood pressure, high cholesterol, smoking and diabetes raise the risk."],
  },
  {
    id: "vessels", name: ["Blood vessels (aorta & vena cava)", "रक्त वाहिकाएँ (महाधमनी व महाशिरा)"], system: "circulatory",
    simple: ["Arteries carry blood away from the heart; veins bring it back.", "धमनियाँ रक्त को हृदय से दूर ले जाती हैं; शिराएँ वापस लाती हैं।"],
    where: "Throughout the body; the aorta and vena cava run along the spine", size: "Aorta ≈ 2.5 cm wide; all vessels together ≈ 100,000 km",
    functions: ["Aorta: the biggest artery, leaving the left ventricle.", "Vena cava: the biggest veins, returning blood to the right atrium.", "Capillaries: microscopic vessels where oxygen and nutrients pass into tissues."],
    facts: ["One full trip of blood around the body takes about a minute at rest."],
  },
  {
    id: "spleen", name: ["Spleen", "तिल्ली (प्लीहा)"], system: "circulatory",
    simple: ["Filters the blood, removes old red cells and helps fight infection.", "रक्त छानती है, पुरानी लाल कोशिकाएँ हटाती है और संक्रमण से लड़ने में मदद करती है।"],
    where: "Upper left abdomen, behind the stomach, under the ribs", size: "≈ 150 g, ≈ 12 cm",
    functions: ["Removes worn-out red blood cells (they live ≈ 120 days).", "Stores white blood cells and platelets.", "Part of the immune (lymphatic) system."],
    facts: ["You can live without it, but infections become more dangerous.", "It often enlarges in malaria."],
  },
  // ---------------- digestive
  {
    id: "esophagus", name: ["Food pipe (oesophagus)", "भोजन नली (ग्रासनली)"], system: "digestive",
    simple: ["The muscular tube that moves swallowed food to the stomach.", "मांसपेशियों की नली जो निगला हुआ भोजन पेट तक पहुँचाती है।"],
    where: "Behind the windpipe, through the chest", size: "≈ 25 cm long",
    functions: ["Wave-like muscle squeezes (peristalsis) push food down — it works even upside down.", "A ring muscle at the bottom (lower oesophageal sphincter) stops stomach acid coming back up."],
    facts: ["Food takes about 5–8 seconds to travel through it."],
    problems: ["Acidity / heartburn (GERD) when the bottom ring muscle leaks."],
  },
  {
    id: "stomach", name: ["Stomach", "पेट (आमाशय)"], system: "digestive",
    simple: ["A stretchy bag that churns food with acid and enzymes into a paste.", "लचीली थैली जो भोजन को एसिड और एंज़ाइम के साथ मथकर लेई बनाती है।"],
    where: "Upper left abdomen, below the diaphragm", size: "Holds ≈ 1–1.5 L comfortably; can stretch to ≈ 3–4 L",
    functions: ["Hydrochloric acid (pH ≈ 1.5–3.5) kills most germs.", "Pepsin starts digesting protein.", "Muscle walls churn food into chyme; it releases it slowly into the small intestine."],
    facts: ["A thick mucus layer stops the acid digesting the stomach itself.", "The lining renews itself every few days.", "Food usually stays 2–4 hours (fatty meals longer)."],
    problems: ["Ulcers — often caused by H. pylori bacteria or painkillers (NSAIDs), not by spicy food alone."],
  },
  {
    id: "liver", name: ["Liver", "यकृत (लिवर)"], system: "digestive",
    simple: ["The body's chemical factory: makes bile, cleans the blood and stores energy.", "शरीर की रासायनिक फ़ैक्ट्री: पित्त बनाता है, रक्त साफ़ करता है और ऊर्जा जमा करता है।"],
    where: "Upper right abdomen, under the ribs", size: "≈ 1.4–1.6 kg — the largest internal organ",
    functions: ["Makes bile (≈ 0.5–1 L a day) to digest fats.", "Receives all nutrient-rich blood from the intestines first (portal vein) and processes it.", "Stores sugar as glycogen and vitamins (A, D, B12, iron).", "Breaks down alcohol, medicines and toxins; makes blood-clotting proteins."],
    facts: ["It can regrow — a part of the liver can regenerate to near full size.", "Performs hundreds of different jobs."],
    problems: ["Fatty liver, hepatitis (A, B, C, E), cirrhosis from alcohol."],
  },
  {
    id: "gallbladder", name: ["Gallbladder", "पित्ताशय"], system: "digestive",
    simple: ["A small pouch that stores bile and squeezes it out when you eat fat.", "छोटी थैली जो पित्त जमा करती है और वसा खाने पर उसे छोड़ती है।"],
    where: "Under the liver, right side", size: "≈ 7–10 cm, holds ≈ 30–50 mL",
    functions: ["Concentrates bile made by the liver.", "Releases it into the duodenum after a fatty meal."],
    facts: ["Gallstones are hardened bile; the gallbladder can be removed and people live normally."],
  },
  {
    id: "pancreas", name: ["Pancreas", "अग्न्याशय"], system: "digestive",
    simple: ["Makes digestive juices and the hormones insulin and glucagon that control blood sugar.", "पाचक रस और ब्लड शुगर नियंत्रित करने वाले हार्मोन इंसुलिन व ग्लूकागन बनाता है।"],
    where: "Behind the stomach", size: "≈ 15 cm long, ≈ 80–100 g",
    functions: ["Exocrine: ≈ 1–1.5 L/day of enzyme juice (amylase, lipase, proteases) and bicarbonate that neutralises stomach acid.", "Endocrine: islets of Langerhans make insulin (lowers sugar) and glucagon (raises it)."],
    facts: ["Diabetes = not enough insulin (type 1) or the body not responding to it well (type 2). India has one of the largest numbers of people with diabetes."],
  },
  {
    id: "smallIntestine", name: ["Small intestine", "छोटी आंत"], system: "digestive",
    simple: ["A long coiled tube where food is fully digested and nutrients are absorbed.", "लंबी कुंडलित नली जहाँ भोजन पूरी तरह पचता है और पोषक तत्व सोखे जाते हैं।"],
    where: "Centre of the abdomen", size: "≈ 6 m long (3–7 m), ≈ 2.5 cm wide",
    functions: ["Duodenum: bile and pancreatic juice arrive and finish digestion.", "Jejunum & ileum: millions of finger-like villi absorb sugars, amino acids, fats, vitamins and most of the water.", "Absorbed nutrients go to the liver first through the portal vein."],
    facts: ["Villi and microvilli give an absorbing surface of ≈ 30 m².", "Food spends about 3–6 hours here."],
  },
  {
    id: "largeIntestine", name: ["Large intestine (colon)", "बड़ी आंत"], system: "digestive",
    simple: ["Absorbs remaining water and salts and forms stool; home to trillions of helpful bacteria.", "बचा हुआ पानी और लवण सोखती है और मल बनाती है; खरबों अच्छे बैक्टीरिया का घर।"],
    where: "Frames the small intestine: up the right side, across, down the left", size: "≈ 1.5 m long, ≈ 6 cm wide",
    functions: ["Absorbs water and electrolytes, turning liquid waste into stool.", "Gut bacteria ferment fibre and make vitamins K and some B vitamins.", "Rectum stores stool until it is passed out through the anus."],
    facts: ["Contents stay ≈ 12–48 hours.", "Fibre (vegetables, dal, whole grains) and water keep it working well."],
    problems: ["Constipation, diarrhoea (dehydration risk — use ORS), appendicitis (the appendix is a small pouch at the start of the colon)."],
  },
  // ---------------- urinary
  {
    id: "kidneys", name: ["Kidneys", "गुर्दे (किडनी)"], system: "urinary",
    simple: ["Two bean-shaped filters that clean the blood and make urine.", "सेम के आकार के दो फ़िल्टर जो रक्त साफ़ करते हैं और पेशाब बनाते हैं।"],
    where: "Back of the abdomen, either side of the spine, at the lowest ribs", size: "≈ 10–12 cm, ≈ 150 g each",
    functions: ["Each has ≈ 1 million filtering units (nephrons).", "Filter ≈ 180 L of blood plasma a day and return ≈ 99% of the water — leaving ≈ 1–2 L of urine.", "Control water, salt, potassium and acid balance; make hormones for blood pressure (renin) and red-blood-cell production (erythropoietin); activate vitamin D."],
    facts: ["They receive ≈ 20–25% of all the blood the heart pumps.", "You can live a normal life with one healthy kidney."],
    problems: ["Kidney stones, infections; diabetes and high blood pressure are the main causes of kidney failure."],
  },
  {
    id: "ureters", name: ["Ureters", "मूत्रवाहिनियाँ"], system: "urinary",
    simple: ["Two thin tubes that carry urine from the kidneys to the bladder.", "दो पतली नलियाँ जो पेशाब को गुर्दों से मूत्राशय तक ले जाती हैं।"],
    where: "From each kidney down to the bladder", size: "≈ 25–30 cm long, a few mm wide",
    functions: ["Muscle waves push urine down in small spurts every few seconds."],
    facts: ["A kidney stone stuck here causes severe, wave-like pain (renal colic)."],
  },
  {
    id: "bladder", name: ["Urinary bladder", "मूत्राशय"], system: "urinary",
    simple: ["A stretchy muscular bag that stores urine until you go to the toilet.", "लचीली मांसपेशी की थैली जो शौचालय जाने तक पेशाब जमा रखती है।"],
    where: "Lower front of the pelvis, behind the pubic bone", size: "Holds ≈ 400–600 mL",
    functions: ["Stretch sensors tell the brain when it is filling — the first urge comes at ≈ 150–300 mL.", "Two sphincter muscles keep urine in; the brain decides when to relax them.", "Urine leaves through the urethra (≈ 4 cm in women, ≈ 20 cm in men)."],
    facts: ["Women's shorter urethra is why urinary infections (UTIs) are more common in women.", "In pregnancy the growing uterus presses on the bladder → frequent urination."],
  },
  // ---------------- female reproductive
  {
    id: "ovaries", name: ["Ovaries", "अंडाशय"], system: "reproductive", sex: "female",
    simple: ["Two almond-sized glands that store eggs and make the hormones oestrogen and progesterone.", "बादाम के आकार की दो ग्रंथियाँ जो अंडे रखती हैं और एस्ट्रोजन व प्रोजेस्टेरोन हार्मोन बनाती हैं।"],
    where: "Either side of the uterus, in the pelvis", size: "≈ 3–4 cm each",
    functions: ["A girl is born with ≈ 1–2 million immature eggs; ≈ 300,000–400,000 remain at puberty.", "Roughly once a month one egg matures and is released — ovulation (around day 14 of a 28-day cycle).", "Make oestrogen (female development, thickens the uterus lining) and progesterone (prepares and maintains pregnancy)."],
    facts: ["Only about 400–500 eggs are ever ovulated in a lifetime.", "Menopause (usually 45–55 years) is when ovulation and periods stop."],
    problems: ["PCOS (polycystic ovary syndrome) — irregular periods, common in India; ovarian cysts."],
  },
  {
    id: "fallopianTubes", name: ["Fallopian tubes", "फ़ैलोपियन ट्यूब (डिंबवाहिनी)"], system: "reproductive", sex: "female",
    simple: ["Two thin tubes where the egg meets the sperm — fertilisation happens here.", "दो पतली नलियाँ जहाँ अंडा और शुक्राणु मिलते हैं — निषेचन यहीं होता है।"],
    where: "From the top corners of the uterus towards each ovary", size: "≈ 10–12 cm long",
    functions: ["Finger-like fimbriae sweep the released egg into the tube.", "Tiny hairs (cilia) and muscle movements carry the egg (or embryo) towards the uterus over ≈ 3–5 days.", "Fertilisation usually happens in the widest part (ampulla)."],
    facts: ["If an embryo implants in the tube instead of the uterus it is an ectopic pregnancy — a medical emergency."],
  },
  {
    id: "uterus", name: ["Uterus (womb)", "गर्भाशय"], system: "reproductive", sex: "female",
    simple: ["The muscular organ where a baby grows during pregnancy.", "मांसपेशियों का अंग जिसमें गर्भावस्था के दौरान शिशु बढ़ता है।"],
    where: "Centre of the pelvis, between the bladder and the rectum", size: "Normally ≈ 7–8 cm, pear-sized, ≈ 60 g; at full term ≈ 1 kg and ≈ 5 L capacity",
    functions: ["Endometrium (lining) thickens every month to receive an embryo; if no pregnancy, it is shed — the menstrual period.", "Myometrium (muscle wall) stretches enormously in pregnancy and contracts powerfully in labour.", "Houses the placenta, which feeds the baby."],
    facts: ["Its volume can increase about 500-fold during pregnancy.", "After birth it shrinks back over ≈ 6 weeks."],
    problems: ["Fibroids (non-cancerous lumps), endometriosis, painful or heavy periods."],
  },
  {
    id: "cervix", name: ["Cervix", "गर्भाशय ग्रीवा"], system: "reproductive", sex: "female",
    simple: ["The narrow neck of the uterus that opens into the vagina.", "गर्भाशय की संकरी गर्दन जो योनि में खुलती है।"],
    where: "Lower end of the uterus", size: "≈ 2.5–3 cm long",
    functions: ["Makes mucus that becomes thin and slippery around ovulation to help sperm through, and thick at other times as a barrier.", "Stays tightly closed during pregnancy (a mucus plug seals it).", "Opens (dilates) to 10 cm during labour so the baby can pass."],
    facts: ["Cervical cancer is largely preventable: the HPV vaccine and regular screening (Pap/HPV test)."],
  },
  {
    id: "vagina", name: ["Vagina (birth canal)", "योनि (जन्म नलिका)"], system: "reproductive", sex: "female",
    simple: ["The muscular canal from the cervix to the outside of the body — also the birth canal.", "गर्भाशय ग्रीवा से शरीर के बाहर तक मांसपेशियों की नलिका — यही जन्म नलिका भी है।"],
    where: "Between the urethra (front) and the anus (back)", size: "≈ 7–10 cm, very elastic",
    functions: ["Menstrual blood leaves the body through it.", "Sperm enter here and swim up through the cervix.", "Stretches greatly to let the baby out during a vaginal birth."],
    facts: ["Its natural acidity and good bacteria (lactobacilli) protect against infection."],
  },
  {
    id: "breasts", name: ["Breasts (mammary glands)", "स्तन (स्तन ग्रंथियाँ)"], system: "reproductive", sex: "female",
    simple: ["Glands that make milk to feed a baby after birth.", "ग्रंथियाँ जो जन्म के बाद शिशु के लिए दूध बनाती हैं।"],
    where: "Front of the chest", size: "Varies widely",
    functions: ["Milk is made in lobules and flows through ducts to the nipple.", "Prolactin makes milk; oxytocin releases it ('let-down') when the baby suckles.", "The first milk, colostrum, is rich in antibodies."],
    facts: ["WHO recommends exclusive breastfeeding for the first 6 months.", "Regular self-examination helps detect lumps early."],
  },
  // ---------------- male reproductive
  {
    id: "testes", name: ["Testes (testicles)", "वृषण"], system: "reproductive", sex: "male",
    simple: ["Two glands that make sperm and the hormone testosterone.", "दो ग्रंथियाँ जो शुक्राणु और टेस्टोस्टेरोन हार्मोन बनाती हैं।"],
    where: "In the scrotum, outside the body cavity", size: "≈ 4–5 cm each",
    functions: ["Seminiferous tubules make millions of sperm every day; one sperm takes ≈ 64–74 days to develop.", "Make testosterone: male puberty, muscle, bone density, beard, deep voice, sperm production.", "The scrotum keeps them ≈ 2–3 °C cooler than the body, which sperm production needs."],
    facts: ["Each ejaculation contains roughly tens to hundreds of millions of sperm.", "A sperm is ≈ 0.05 mm long and swims with its tail (flagellum)."],
  },
  {
    id: "epididymis", name: ["Epididymis", "अधिवृषण"], system: "reproductive", sex: "male",
    simple: ["A tightly coiled tube behind each testis where sperm mature and are stored.", "हर वृषण के पीछे कसकर लिपटी नली जहाँ शुक्राणु परिपक्व होते और जमा रहते हैं।"],
    where: "Back of each testis", size: "≈ 6 m of tube coiled into ≈ 5 cm",
    functions: ["Sperm spend about 2 weeks here gaining the ability to swim and fertilise."],
    facts: ["Uncoiled it would be about 6 metres long."],
  },
  {
    id: "vasDeferens", name: ["Vas deferens (sperm duct)", "शुक्रवाहिका"], system: "reproductive", sex: "male",
    simple: ["The tube that carries mature sperm from the epididymis towards the urethra.", "वह नली जो परिपक्व शुक्राणुओं को अधिवृषण से मूत्रमार्ग की ओर ले जाती है।"],
    where: "From the scrotum, up into the pelvis, looping over the bladder", size: "≈ 30–45 cm",
    functions: ["Muscular contractions push sperm forward during ejaculation."],
    facts: ["Cutting and sealing it (vasectomy) is a permanent, simple method of male contraception."],
  },
  {
    id: "seminalVesicles", name: ["Seminal vesicles", "शुक्राशय"], system: "reproductive", sex: "male",
    simple: ["Two glands that add a sugary fluid that gives sperm energy.", "दो ग्रंथियाँ जो शर्करा युक्त द्रव जोड़ती हैं जिससे शुक्राणुओं को ऊर्जा मिलती है।"],
    where: "Behind the bladder", size: "≈ 5 cm each",
    functions: ["Produce ≈ 60–70% of the volume of semen, rich in fructose (energy for sperm)."],
    facts: ["Sperm themselves make up only a small fraction of semen volume."],
  },
  {
    id: "prostate", name: ["Prostate gland", "प्रोस्टेट ग्रंथि"], system: "reproductive", sex: "male",
    simple: ["A walnut-sized gland below the bladder that adds protective fluid to semen.", "मूत्राशय के नीचे अखरोट के आकार की ग्रंथि जो वीर्य में सुरक्षात्मक द्रव जोड़ती है।"],
    where: "Below the bladder, around the urethra", size: "≈ 20 g, walnut-sized",
    functions: ["Adds ≈ 20–30% of semen — a fluid that protects and helps sperm move.", "Muscles help push semen out and close the bladder during ejaculation."],
    facts: ["It often enlarges after 50 (BPH), squeezing the urethra → weak or frequent urination."],
  },
  {
    id: "penis", name: ["Penis & urethra", "शिश्न और मूत्रमार्ग"], system: "reproductive", sex: "male",
    simple: ["External organ through which both urine and semen leave the body (via the urethra).", "बाहरी अंग जिससे पेशाब और वीर्य दोनों (मूत्रमार्ग से) बाहर निकलते हैं।"],
    where: "Front of the pelvis", size: "Urethra ≈ 20 cm",
    functions: ["The urethra carries urine from the bladder, and semen during ejaculation — never both at once (a valve closes the bladder).", "Spongy erectile tissue fills with blood during an erection."],
    facts: ["Erection problems can be an early warning sign of heart disease or diabetes."],
  },
  // ---------------- skeleton
  {
    id: "skull", name: ["Skull", "खोपड़ी"], system: "skeletal",
    simple: ["A helmet of fused bones protecting the brain.", "जुड़ी हड्डियों का हेलमेट जो मस्तिष्क की रक्षा करता है।"],
    where: "Head", size: "22 bones (8 cranial + 14 facial)",
    functions: ["Protects the brain and sense organs.", "The jaw (mandible) is the only freely moving skull bone."],
    facts: ["A newborn's skull has soft gaps (fontanelles) so the head can mould during birth; they close by ≈ 18 months."],
  },
  {
    id: "spine", name: ["Spine (backbone)", "रीढ़ की हड्डी"], system: "skeletal",
    simple: ["A column of 33 small bones that holds you upright and protects the spinal cord.", "33 छोटी हड्डियों का स्तंभ जो आपको सीधा रखता है और मेरुरज्जु की रक्षा करता है।"],
    where: "Back, from the skull to the pelvis", size: "7 neck + 12 chest + 5 lower-back vertebrae, sacrum and coccyx",
    functions: ["Supports the head and body; allows bending and twisting.", "Discs between vertebrae act as shock absorbers."],
    facts: ["Its natural S-curve spreads body weight; posture at a desk matters."],
  },
  {
    id: "ribcage", name: ["Rib cage", "पसली पिंजर"], system: "skeletal",
    simple: ["12 pairs of ribs forming a protective cage around the heart and lungs.", "12 जोड़ी पसलियाँ जो हृदय और फेफड़ों के चारों ओर सुरक्षा पिंजरा बनाती हैं।"],
    where: "Chest", size: "24 ribs + breastbone (sternum)",
    functions: ["Protects the heart, lungs, liver and spleen.", "Moves up and out when you breathe in."],
    facts: ["Men and women have the same number of ribs."],
  },
  {
    id: "pelvis", name: ["Pelvis (hip bones)", "श्रोणि (कूल्हे की हड्डी)"], system: "skeletal",
    simple: ["A bony basin that carries the body's weight to the legs and protects pelvic organs.", "हड्डियों का कटोरा जो शरीर का भार पैरों तक पहुँचाता है और श्रोणि अंगों की रक्षा करता है।"],
    where: "Base of the spine, connecting to the legs", size: "Hip bones + sacrum + coccyx",
    functions: ["Protects the bladder, reproductive organs and rectum.", "Female pelvis is wider with a rounder opening — adapted for childbirth."],
    facts: ["During pregnancy the hormone relaxin loosens pelvic joints to prepare for birth."],
  },
  {
    id: "limbs", name: ["Arm & leg bones", "हाथ और पैर की हड्डियाँ"], system: "skeletal",
    simple: ["Long bones that act as levers for movement.", "लंबी हड्डियाँ जो गति के लिए लीवर का काम करती हैं।"],
    where: "Arms and legs", size: "Adults have 206 bones in total (babies ≈ 270–300 that later fuse)",
    functions: ["The femur (thigh bone) is the longest and strongest bone.", "Bone marrow inside long bones makes blood cells — ≈ billions every day."],
    facts: ["Bone is living tissue that is constantly rebuilt; calcium, vitamin D and exercise keep it strong."],
  },
];
export const ORGAN = Object.fromEntries(ORGANS.map((o) => [o.id, o])) as Record<string, Organ>;

/* ------------------------------------------------------------------ processes */

export type Step = { id: string; organ: string; title: Bi; time: string; t: [number, number]; detail: string[]; simple: Bi };

export const FOOD_STEPS: Step[] = [
  { id: "mouth", organ: "mouth", t: [0, 0.07], title: ["1. Mouth: chewing & saliva", "1. मुँह: चबाना और लार"], time: "≈ 10–30 seconds", simple: ["Teeth break food into small pieces; saliva starts digesting starch.", "दाँत भोजन को छोटे टुकड़ों में तोड़ते हैं; लार स्टार्च का पाचन शुरू करती है।"], detail: ["Mechanical digestion: teeth grind food, the tongue mixes it into a soft ball (bolus).", "Chemical digestion: salivary amylase starts breaking starch (roti, rice) into sugar — chew a piece of bread long enough and it tastes sweet.", "We make ≈ 1–1.5 L of saliva a day.", "Swallowing: the epiglottis closes the windpipe so food goes down the oesophagus."] },
  { id: "esophagus", organ: "esophagus", t: [0.07, 0.16], title: ["2. Food pipe: peristalsis", "2. भोजन नली: क्रमाकुंचन"], time: "≈ 5–8 seconds", simple: ["Muscle waves squeeze the food down to the stomach.", "मांसपेशियों की लहरें भोजन को पेट तक धकेलती हैं।"], detail: ["Rings of muscle contract behind the bolus and relax in front of it (peristalsis).", "Gravity is not needed — astronauts can swallow in space.", "The lower oesophageal sphincter opens to let food into the stomach, then closes."] },
  { id: "stomach", organ: "stomach", t: [0.16, 0.34], title: ["3. Stomach: acid & churning", "3. पेट: एसिड और मंथन"], time: "≈ 2–4 hours", simple: ["Acid and enzymes break down protein; muscles churn food into a liquid (chyme).", "एसिड और एंज़ाइम प्रोटीन तोड़ते हैं; मांसपेशियाँ भोजन को तरल (काइम) में बदलती हैं।"], detail: ["Hydrochloric acid (pH ≈ 2) kills germs and activates pepsin, which digests protein.", "Three muscle layers churn food 3 times a minute.", "The pyloric sphincter lets small squirts of chyme into the small intestine.", "Carbohydrate meals leave fastest, protein slower, fatty meals slowest."] },
  { id: "duodenum", organ: "pancreas", t: [0.34, 0.42], title: ["4. Duodenum: bile & pancreatic juice", "4. ग्रहणी: पित्त और अग्न्याशय रस"], time: "minutes", simple: ["Bile from the liver/gallbladder and enzymes from the pancreas join in.", "लिवर/पित्ताशय का पित्त और अग्न्याशय के एंज़ाइम मिलते हैं।"], detail: ["The first 25 cm of the small intestine.", "Pancreatic bicarbonate neutralises stomach acid.", "Pancreatic enzymes: amylase (starch), lipase (fat), trypsin (protein).", "Bile emulsifies fat into tiny droplets, like washing-up liquid does with oil."] },
  { id: "small", organ: "smallIntestine", t: [0.42, 0.7], title: ["5. Small intestine: absorption", "5. छोटी आंत: अवशोषण"], time: "≈ 3–6 hours", simple: ["Nutrients pass through millions of villi into the blood and go to the liver.", "पोषक तत्व लाखों विलाई से होकर रक्त में जाते हैं और लिवर तक पहुँचते हैं।"], detail: ["Digestion is completed: proteins → amino acids, carbohydrates → glucose, fats → fatty acids & glycerol.", "Villi and microvilli give ≈ 30 m² of absorbing surface.", "Sugars and amino acids enter blood capillaries → portal vein → liver (watch the glowing particles).", "Fats enter lymph vessels (lacteals) first.", "Most of the water you drink is absorbed here too."] },
  { id: "large", organ: "largeIntestine", t: [0.7, 0.93], title: ["6. Large intestine: water & bacteria", "6. बड़ी आंत: पानी और बैक्टीरिया"], time: "≈ 12–48 hours", simple: ["Water is absorbed and gut bacteria break down fibre; stool forms.", "पानी सोखा जाता है और आंत के बैक्टीरिया फ़ाइबर तोड़ते हैं; मल बनता है।"], detail: ["Path: caecum (with the appendix) → ascending colon → transverse colon → descending colon → sigmoid colon.", "Trillions of bacteria ferment fibre, producing short-chain fatty acids that feed colon cells, plus vitamin K.", "Water and salts are absorbed, turning liquid waste into stool."] },
  { id: "rectum", organ: "largeIntestine", t: [0.93, 1], title: ["7. Rectum & anus: elimination", "7. मलाशय और गुदा: मल त्याग"], time: "Total trip ≈ 24–72 hours", simple: ["Stool is stored in the rectum and leaves through the anus.", "मल मलाशय में जमा होता है और गुदा से बाहर निकलता है।"], detail: ["Stretch receptors in the rectum create the urge.", "An inner (automatic) and outer (voluntary) sphincter control the exit.", "Stool is ≈ 75% water; the rest is bacteria, fibre, dead cells and bile pigments (which give the brown colour)."] },
];

export const WATER_STEPS: Step[] = [
  { id: "drink", organ: "mouth", t: [0, 0.1], title: ["1. You drink water", "1. आप पानी पीते हैं"], time: "seconds", simple: ["Water goes down the food pipe to the stomach.", "पानी भोजन नली से होकर पेट में जाता है।"], detail: ["Thirst is triggered by the hypothalamus when blood becomes slightly too concentrated.", "Adults need roughly 2–3 L of fluid a day (more in heat, exercise, pregnancy and breastfeeding); about 20% comes from food."] },
  { id: "stomach", organ: "stomach", t: [0.1, 0.22], title: ["2. Stomach", "2. पेट"], time: "≈ 5–20 minutes (empty stomach)", simple: ["Very little is absorbed here; water moves on quickly.", "यहाँ बहुत कम पानी सोखा जाता है; पानी जल्दी आगे बढ़ जाता है।"], detail: ["On an empty stomach water passes through within minutes; with food it takes longer.", "Alcohol and some medicines are partly absorbed in the stomach — water mostly is not."] },
  { id: "absorb", organ: "smallIntestine", t: [0.22, 0.42], title: ["3. Small intestine → blood", "3. छोटी आंत → रक्त"], time: "≈ 15–60 minutes", simple: ["Most water is absorbed into the blood through the intestinal wall.", "अधिकांश पानी आंत की दीवार से होकर रक्त में सोखा जाता है।"], detail: ["Water follows salts and sugars by osmosis — that is why ORS (salt + sugar + water) rehydrates faster than plain water during diarrhoea.", "The small intestine absorbs ≈ 80–90% of all fluid entering the gut (including ≈ 7 L of digestive juices the body makes daily).", "The colon absorbs most of the rest."] },
  { id: "blood", organ: "heart", t: [0.42, 0.55], title: ["4. Around the body in the blood", "4. रक्त के साथ पूरे शरीर में"], time: "≈ 1 minute per circuit", simple: ["The heart pumps the water-rich blood to every cell.", "हृदय पानी से भरपूर रक्त हर कोशिका तक पहुँचाता है।"], detail: ["The body is ≈ 50–60% water (more in men, less in women, highest in babies).", "Water carries nutrients, removes waste, cushions joints and the brain, and cools you through sweat."] },
  { id: "kidney", organ: "kidneys", t: [0.55, 0.72], title: ["5. Kidneys filter the blood", "5. गुर्दे रक्त छानते हैं"], time: "continuous", simple: ["Kidneys filter the blood, keep what you need and send extra water and waste to the bladder.", "गुर्दे रक्त छानते हैं, ज़रूरी चीज़ें रखते हैं और अतिरिक्त पानी व अपशिष्ट मूत्राशय भेजते हैं।"], detail: ["≈ 1 million nephrons per kidney: the glomerulus filters, the tubules reabsorb.", "≈ 180 L of plasma is filtered daily; ≈ 99% of the water is reabsorbed → ≈ 1–2 L urine.", "Antidiuretic hormone (ADH) from the pituitary decides how much water to keep: dehydrated → dark, concentrated urine; well hydrated → pale urine.", "Urea (from protein breakdown), extra salt and toxins leave in the urine."] },
  { id: "ureter", organ: "ureters", t: [0.72, 0.84], title: ["6. Ureters → bladder", "6. मूत्रवाहिनी → मूत्राशय"], time: "continuous spurts", simple: ["Urine trickles down the ureters and fills the bladder.", "पेशाब मूत्रवाहिनियों से नीचे आकर मूत्राशय भरता है।"], detail: ["Peristaltic waves push urine down every 10–15 seconds.", "Watch the bladder swell as it fills."] },
  { id: "pee", organ: "bladder", t: [0.84, 1], title: ["7. Bladder & urination", "7. मूत्राशय और पेशाब"], time: "every ≈ 3–5 hours", simple: ["When the bladder is full, the brain signals and urine leaves through the urethra.", "मूत्राशय भरने पर मस्तिष्क संकेत देता है और पेशाब मूत्रमार्ग से निकलता है।"], detail: ["First urge ≈ 150–300 mL; capacity ≈ 400–600 mL.", "The bladder muscle (detrusor) contracts while the sphincters relax.", "We also lose water in sweat (≈ 0.5 L+), breath (≈ 0.3–0.4 L) and stool (≈ 0.1–0.2 L) every day.", "Urine colour is a quick hydration check: aim for pale straw-yellow."] },
];

export const CONCEPTION_STEPS: (Step & { phase: "ovulation" | "sperm" | "fertilise" | "cleave" | "implant" | "hcg" })[] = [
  { id: "cycle", phase: "ovulation", organ: "ovaries", t: [0, 0.18], title: ["1. Ovulation: an egg is released", "1. ओव्यूलेशन: अंडा निकलता है"], time: "≈ day 14 of a 28-day cycle", simple: ["Hormones make one egg mature; it bursts out of the ovary and is caught by the fallopian tube.", "हार्मोन एक अंडे को परिपक्व करते हैं; वह अंडाशय से निकलता है और फ़ैलोपियन ट्यूब उसे पकड़ लेती है।"], detail: ["Days 1–5: menstrual period (the old uterus lining is shed).", "Follicle-stimulating hormone (FSH) makes a follicle grow; it makes oestrogen, which rebuilds the uterus lining.", "A surge of luteinising hormone (LH) triggers ovulation.", "The egg (≈ 0.1 mm — the largest human cell, just visible to the eye) survives only ≈ 12–24 hours.", "The empty follicle becomes the corpus luteum and makes progesterone to prepare the lining."] },
  { id: "sperm", phase: "sperm", organ: "uterus", t: [0.18, 0.4], title: ["2. The sperm's journey", "2. शुक्राणुओं की यात्रा"], time: "minutes to hours; sperm survive up to ≈ 5 days", simple: ["Millions of sperm enter the vagina; only a few hundred reach the egg.", "लाखों शुक्राणु योनि में प्रवेश करते हैं; केवल कुछ सौ ही अंडे तक पहुँचते हैं।"], detail: ["After sexual intercourse, semen containing tens to hundreds of millions of sperm is deposited near the cervix.", "Around ovulation the cervical mucus becomes thin and stretchy, helping sperm swim through.", "Sperm swim through the uterus and into the fallopian tubes — but only one tube holds the egg.", "Most are lost along the way; only ≈ a few hundred arrive near the egg.", "Because sperm can live up to ≈ 5 days, the 'fertile window' is the ≈ 6 days ending on ovulation day."] },
  { id: "fertilise", phase: "fertilise", organ: "fallopianTubes", t: [0.4, 0.55], title: ["3. Fertilisation", "3. निषेचन"], time: "within ≈ 24 hours of ovulation", simple: ["One sperm enters the egg; their DNA combines into a single new cell — the zygote.", "एक शुक्राणु अंडे में प्रवेश करता है; दोनों का DNA मिलकर एक नई कोशिका — युग्मनज (ज़ाइगोट) बनता है।"], detail: ["Happens in the ampulla of the fallopian tube.", "Sperm release enzymes to get through the egg's outer layer; once one gets in, the egg's coat hardens to block all others.", "The egg carries an X chromosome; the sperm carries X or Y — so the father's sperm determines the baby's sex (XX girl, XY boy).", "The zygote has 46 chromosomes: 23 from each parent.", "Twins: identical twins come from one zygote that splits; fraternal twins from two eggs fertilised by two sperm."] },
  { id: "cleave", phase: "cleave", organ: "fallopianTubes", t: [0.55, 0.75], title: ["4. Cell division on the way to the uterus", "4. गर्भाशय की ओर जाते हुए कोशिका विभाजन"], time: "days 1–5 after fertilisation", simple: ["The zygote divides again and again while moving down the tube.", "युग्मनज बार-बार विभाजित होता है और ट्यूब से नीचे बढ़ता है।"], detail: ["Day 1: 2 cells → day 2: 4 cells → day 3: 8–16 cells (morula, like a mulberry).", "Day 5: a hollow ball of ≈ 100+ cells — the blastocyst.", "Its inner cell mass becomes the baby; the outer layer (trophoblast) becomes the placenta."] },
  { id: "implant", phase: "implant", organ: "uterus", t: [0.75, 0.9], title: ["5. Implantation", "5. प्रत्यारोपण (इम्प्लांटेशन)"], time: "≈ 6–10 days after ovulation", simple: ["The blastocyst burrows into the thick lining of the uterus — pregnancy has begun.", "ब्लास्टोसिस्ट गर्भाशय की मोटी परत में धँस जाता है — गर्भावस्था शुरू हो गई।"], detail: ["The blastocyst 'hatches' from its shell and attaches to the endometrium, usually in the upper part of the uterus.", "Some women notice light spotting (implantation bleeding).", "The trophoblast starts forming the placenta and connects to the mother's blood supply."] },
  { id: "hcg", phase: "hcg", organ: "uterus", t: [0.9, 1], title: ["6. Pregnancy hormone (hCG) & a positive test", "6. गर्भावस्था हार्मोन (hCG) और पॉज़िटिव टेस्ट"], time: "≈ 2 weeks after ovulation", simple: ["The embryo releases hCG, which stops the period and is what a pregnancy test detects.", "भ्रूण hCG छोड़ता है, जो माहवारी रोकता है और यही प्रेगनेंसी टेस्ट पकड़ता है।"], detail: ["hCG keeps the corpus luteum making progesterone, so the lining is not shed — the period is missed.", "Home urine tests are reliable from around the first day of the missed period.", "Doctors date pregnancy from the first day of the last menstrual period (LMP), so at conception a woman is already '2 weeks pregnant'. Full term ≈ 40 weeks from LMP."] },
];

/* ------------------------------------------------------------------ pregnancy, week by week */

export type WeekInfo = { w: number; lengthCm: number; weightG: number; like: Bi; baby: string[]; mother: string[]; care: string[] };
/** Typical sizes: crown–rump length up to ~20 weeks, crown–heel after (standard ultrasound references). */
export const WEEKS: WeekInfo[] = [
  { w: 4, lengthCm: 0.1, weightG: 0, like: ["a poppy seed", "खसखस का दाना"], baby: ["Blastocyst has implanted; cells are forming 3 layers that will become every organ.", "The amniotic sac and yolk sac form; the placenta begins."], mother: ["Missed period; a home pregnancy test becomes positive.", "Possible tiredness, breast tenderness."], care: ["Start folic acid (ideally before conception) to prevent spine defects.", "Avoid alcohol, smoking and unprescribed medicines."] },
  { w: 8, lengthCm: 1.6, weightG: 1, like: ["a raspberry", "रसभरी"], baby: ["Heart has been beating since ≈ week 6 (seen on ultrasound).", "Arms, legs, fingers and toes are forming; the brain is growing fast.", "All major organs have started to develop — the most sensitive period for defects."], mother: ["Morning sickness (nausea can be any time of day), frequent urination, food aversions.", "Uterus is about the size of a lemon."], care: ["First antenatal check-up: blood tests, blood group, haemoglobin, thyroid, ultrasound dating scan."] },
  { w: 12, lengthCm: 5.4, weightG: 14, like: ["a lime", "नींबू"], baby: ["Now called a fetus (since ≈ week 10); all organs are formed and now grow and mature.", "Fingernails form; the baby can open and close fists and make sucking movements.", "Kidneys begin making urine."], mother: ["End of the first trimester; nausea usually eases.", "Risk of miscarriage drops considerably."], care: ["NT scan (11–14 weeks) screens for chromosomal conditions.", "Note: in India, telling or finding the baby's sex by ultrasound is illegal (PCPNDT Act)."] },
  { w: 16, lengthCm: 11.6, weightG: 100, like: ["an avocado", "एवोकाडो"], baby: ["Skeleton hardens from cartilage to bone.", "Eyes move; the baby can hear muffled sounds soon.", "Fine hair (lanugo) covers the body."], mother: ["More energy — the 'honeymoon' second trimester.", "The belly begins to show.", "Some women feel the first flutters (quickening) between 16–25 weeks."], care: ["Iron and calcium supplements are usually started.", "Tetanus/Td vaccination as advised."] },
  { w: 20, lengthCm: 25.6, weightG: 300, like: ["a banana", "केला"], baby: ["Halfway! Movements, kicks and somersaults are felt by most mothers.", "Vernix (a white waxy coating) protects the skin from the amniotic fluid.", "Sleep–wake cycles begin."], mother: ["The top of the uterus reaches the navel.", "Possible back ache, leg cramps."], care: ["Anomaly scan (18–22 weeks) checks the baby's organs and growth."] },
  { w: 24, lengthCm: 30, weightG: 600, like: ["an ear of corn", "भुट्टा"], baby: ["Lungs develop branches and start making surfactant (helps them inflate after birth).", "Responds to sounds and the mother's voice.", "≈ 24 weeks is the edge of viability with intensive neonatal care."], mother: ["Fundal height (cm) roughly equals weeks of pregnancy from now on.", "Glucose test for gestational diabetes (24–28 weeks)."], care: ["Watch for warning signs: bleeding, severe headache or swelling, reduced movements → see a doctor."] },
  { w: 28, lengthCm: 37.6, weightG: 1000, like: ["an aubergine (brinjal)", "बैंगन"], baby: ["Eyes open and close; can sense light.", "Brain grows rapidly; regular movement patterns.", "Third trimester begins."], mother: ["Breathlessness and heartburn as the uterus presses up.", "Braxton Hicks ('practice') contractions may start — irregular and painless."], care: ["Count kicks daily — a clear drop in movements needs same-day checking."] },
  { w: 32, lengthCm: 42.4, weightG: 1700, like: ["a pineapple", "अनानास"], baby: ["Gaining fat — skin becomes less wrinkled.", "Practises breathing movements and swallowing amniotic fluid.", "Most babies turn head-down between 32 and 36 weeks."], mother: ["Swelling of feet, poor sleep, frequent urination.", "Weight gain so far is typically ≈ 8–11 kg."], care: ["Growth scan if advised; plan where to deliver and how to get there."] },
  { w: 36, lengthCm: 47.4, weightG: 2600, like: ["a papaya", "पपीता"], baby: ["Lungs are almost mature.", "Usually head-down and 'dropping' into the pelvis (engagement).", "Lanugo hair is shed."], mother: ["Breathing may ease as the baby drops, but pelvic pressure increases.", "Weekly check-ups."], care: ["Pack the hospital bag; learn signs of labour."] },
  { w: 40, lengthCm: 51, weightG: 3400, like: ["a small watermelon", "छोटा तरबूज़"], baby: ["Full term (39–40 weeks). Average birth weight ≈ 3.3 kg worldwide (≈ 2.8–3 kg in India); 2.5–4 kg is the normal range.", "Ready to breathe, suck and feed."], mother: ["Labour can start any day: regular painful contractions, waters breaking or a 'show' (mucus plug).", "Only ≈ 4–5% of babies arrive exactly on the due date."], care: ["Go to hospital for regular contractions, waters breaking, bleeding or reduced movements."] },
];

export function weekData(w: number): WeekInfo & { from: WeekInfo; to: WeekInfo } {
  const wk = Math.max(4, Math.min(40, w));
  let i = WEEKS.findIndex((x) => x.w >= wk);
  if (i <= 0) i = 1;
  const a = WEEKS[i - 1]!, b = WEEKS[i]!;
  const k = (wk - a.w) / (b.w - a.w);
  const near = k < 0.5 ? a : b;
  return { ...near, w: wk, lengthCm: a.lengthCm + (b.lengthCm - a.lengthCm) * k, weightG: a.weightG + (b.weightG - a.weightG) * k, from: a, to: b };
}
export const trimester = (w: number) => (w <= 13 ? 1 : w <= 27 ? 2 : 3);

/* ------------------------------------------------------------------ delivery */

export type Stage = { id: string; title: Bi; time: string; dilation?: [number, number]; simple: Bi; detail: string[] };
export const DELIVERY: Stage[] = [
  { id: "early", title: ["Stage 1a — Early labour", "पहला चरण (क) — शुरुआती प्रसव"], time: "Hours to a day (often longer for a first baby)", dilation: [0, 6], simple: ["Contractions start and the cervix softens, thins and opens to about 6 cm.", "संकुचन शुरू होते हैं और गर्भाशय ग्रीवा नरम, पतली होकर ≈ 6 cm तक खुलती है।"], detail: ["The hormone oxytocin makes the uterus muscle contract in waves.", "Contractions become more regular, longer and stronger.", "The cervix thins (effacement) and opens (dilation).", "The mucus plug may come out ('show'); the waters (amniotic sac) may break."] },
  { id: "active", title: ["Stage 1b — Active labour", "पहला चरण (ख) — सक्रिय प्रसव"], time: "≈ 4–8 hours (shorter in later births)", dilation: [6, 10], simple: ["Strong contractions every 2–3 minutes open the cervix fully to 10 cm.", "हर 2–3 मिनट में तेज़ संकुचन ग्रीवा को पूरी तरह 10 cm तक खोलते हैं।"], detail: ["Each contraction lasts ≈ 60–90 seconds.", "The baby's head presses down and moves deeper into the pelvis.", "Pain relief options: breathing, movement, warm water, epidural or other medicines."] },
  { id: "birth", title: ["Stage 2 — Pushing & birth", "दूसरा चरण — ज़ोर लगाना और जन्म"], time: "Minutes to ≈ 2–3 hours", dilation: [10, 10], simple: ["The mother pushes with contractions; the baby turns and passes through the birth canal, head first.", "माँ संकुचन के साथ ज़ोर लगाती है; शिशु घूमते हुए सिर की ओर से जन्म नलिका से निकलता है।"], detail: ["The baby's head tucks its chin and rotates to fit the pelvis (cardinal movements).", "Crowning: the head becomes visible and stays visible.", "After the head is born, it turns to the side, then the shoulders and body follow.", "The soft skull bones overlap slightly (moulding) to fit through."] },
  { id: "placenta", title: ["Stage 3 — Delivery of the placenta", "तीसरा चरण — अपरा (प्लेसेंटा) का निकलना"], time: "≈ 5–30 minutes", simple: ["Mild contractions push out the placenta; the umbilical cord is clamped and cut.", "हल्के संकुचन प्लेसेंटा बाहर निकालते हैं; गर्भनाल को बाँधकर काटा जाता है।"], detail: ["An oxytocin injection is usually given to reduce bleeding (prevents postpartum haemorrhage).", "The doctor checks the placenta is complete.", "The uterus contracts firmly to close the blood vessels where the placenta was attached."] },
  { id: "newborn", title: ["After birth — The newborn", "जन्म के बाद — नवजात"], time: "First hour ('golden hour')", simple: ["The baby takes its first breath, the lungs inflate and circulation switches to the lungs.", "शिशु पहली साँस लेता है, फेफड़े फूलते हैं और रक्त-संचार फेफड़ों की ओर मुड़ जाता है।"], detail: ["First cry clears fluid from the lungs; openings in the heart (foramen ovale, ductus arteriosus) start to close.", "APGAR score at 1 and 5 minutes checks colour, heart rate, reflexes, muscle tone and breathing.", "Skin-to-skin contact and breastfeeding within the first hour; colostrum is the first milk.", "Vaccines at birth (BCG, OPV-0, Hepatitis B) and vitamin K."] },
  { id: "csection", title: ["Caesarean section (C-section)", "सिज़ेरियन (सी-सेक्शन)"], time: "≈ 45–60 minutes operation", dilation: [0, 0], simple: ["When vaginal birth is unsafe, the baby is delivered through a cut in the abdomen and uterus.", "जब सामान्य प्रसव सुरक्षित न हो, तो पेट और गर्भाशय में चीरा लगाकर शिशु को निकाला जाता है।"], detail: ["Reasons include: baby in breech (feet-first) or transverse position, labour not progressing, fetal distress, placenta covering the cervix (placenta praevia), previous C-sections.", "Done under spinal anaesthesia — the mother is usually awake.", "Recovery takes longer than a vaginal birth (≈ 6 weeks)."] },
];
