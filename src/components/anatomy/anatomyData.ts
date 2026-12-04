/**
 * Classification of the real anatomy meshes (Z-Anatomy / BodyParts3D, built by scripts/build-anatomy.mjs):
 * which body-system layer each structure belongs to, its tissue colour, which detailed organ article it maps to,
 * and a readable name.
 */
import type { Bi } from "./content";

export type FileId = "visceral" | "skeletal" | "cardio" | "muscular" | "nervous" | "lymphoid" | "skin";
export type Layer =
  | "skin" | "skeletal" | "joints" | "muscular" | "fascia" | "nervous" | "nerves" | "circulatory" | "respiratory"
  | "digestive" | "urinary" | "endocrine" | "reproductive" | "lymphatic" | "membranes";

export const LAYERS: { id: Layer; name: Bi; color: string; file: FileId; on: boolean }[] = [
  { id: "skin", name: ["Skin (X-ray)", "त्वचा (X-ray)"], color: "#e8b996", file: "skin", on: true },
  { id: "skeletal", name: ["Skeleton (206 bones)", "कंकाल (206 हड्डियाँ)"], color: "#e3d5b8", file: "skeletal", on: true },
  { id: "joints", name: ["Cartilage & ligaments", "उपास्थि और स्नायुबंधन"], color: "#b9c9d3", file: "skeletal", on: false },
  { id: "muscular", name: ["Muscles", "मांसपेशियाँ"], color: "#a8322b", file: "muscular", on: false },
  { id: "fascia", name: ["Fascia & tendon sheaths", "प्रावरणी और कंडरा आवरण"], color: "#e6dccb", file: "muscular", on: false },
  { id: "nervous", name: ["Brain & spinal cord", "मस्तिष्क और मेरुरज्जु"], color: "#d9a3a3", file: "nervous", on: true },
  { id: "nerves", name: ["Nerves", "तंत्रिकाएँ"], color: "#f0cf74", file: "nervous", on: false },
  { id: "circulatory", name: ["Heart & blood vessels", "हृदय और रक्त वाहिकाएँ"], color: "#b5202a", file: "cardio", on: true },
  { id: "respiratory", name: ["Lungs & airways", "फेफड़े और श्वासनली"], color: "#d88a8a", file: "visceral", on: true },
  { id: "digestive", name: ["Digestive organs", "पाचन अंग"], color: "#d4917f", file: "visceral", on: true },
  { id: "urinary", name: ["Kidneys & bladder", "गुर्दे और मूत्राशय"], color: "#d9b25a", file: "visceral", on: true },
  { id: "endocrine", name: ["Hormone glands", "हार्मोन ग्रंथियाँ"], color: "#9c6bd0", file: "visceral", on: true },
  { id: "reproductive", name: ["Reproductive organs", "प्रजनन अंग"], color: "#e07bb0", file: "visceral", on: true },
  { id: "lymphatic", name: ["Lymphatic & immune", "लसीका और प्रतिरक्षा"], color: "#7fae5c", file: "lymphoid", on: false },
  { id: "membranes", name: ["Membranes (pleura, omentum, dura)", "झिल्लियाँ (प्लूरा, ओमेंटम, ड्यूरा)"], color: "#e8d29a", file: "visceral", on: false },
];
export const LAYER = Object.fromEntries(LAYERS.map((l) => [l.id, l])) as Record<Layer, (typeof LAYERS)[number]>;

const has = (re: RegExp, name: string, chain: string[]) => re.test(name) || chain.some((c) => re.test(c));

export function layerOf(file: FileId, name: string, chain: string[]): Layer {
  switch (file) {
    case "skin": return "skin";
    case "cardio": return "circulatory";
    case "lymphoid": return "lymphatic";
    case "muscular": return chain[0] === "Fasciae" || /fascia|bursa|tendon_sheath|retinacul|aponeuros/i.test(name) ? "fascia" : "muscular";
    case "skeletal": return /ligament|cartilage|disc|menisc|labrum|membrane|capsule|bursa|tendon|joint|symphysis/i.test(name) ? "joints" : "skeletal";
    case "nervous":
      if (/dura|falx|tentorium|arachnoid|pia_mater/i.test(name)) return "membranes";
      // Z-Anatomy groups: "Central nervous system", "Peripheral nervous system", "Sense organs"
      if (chain[0] === "Peripheral nervous system") return "nerves";
      if (chain[0] === "Central nervous system" || chain[0] === "Sense organs") return "nervous";
      return /nerve|plexus|ganglion|ramus|branch/i.test(name) ? "nerves" : "nervous";
    case "visceral":
      if (/pleura|omentum|mesocolon|meso-|thoracic_cavity|peritone/i.test(name)) return "membranes";
      if (/kidney|renal|ureter|urinary_bladder|urethra/i.test(name)) return "urinary";
      if (/thyroid|parathyroid|suprarenal|adrenal|pineal|hypophysis|pituitary/i.test(name)) return "endocrine";
      if (/penis|glans|corpus_|testis|epididym|ductus_deferens|ejaculatory|seminal|prostate|scrot|ovary|uter|vagin/i.test(name) || has(/genital/i, name, chain)) return "reproductive";
      if (/lung|bronch|trachea|larynx|epiglott|nasal|nose|vocal|glottis|thyroid_cartilage|cricoid/i.test(name) || has(/lung|tracheobronch|larynx|nose/i, name, chain)) return "respiratory";
      return "digestive";
  }
}

/** Real-tissue colours (by name first, then by layer). */
export function colorOf(layer: Layer, name: string): string {
  const n = name.toLowerCase();
  switch (layer) {
    case "skeletal": return "#e3d5b8";
    case "joints": return /disc|menisc|cartilage/.test(n) ? "#cfdce3" : "#d9d2c0";
    case "muscular": return /tendon|linea/.test(n) ? "#e9dfcf" : /^(platysma|orbicularis|zygomatic|levator_labii|depressor|risorius|mentalis|nasalis|buccinator)/.test(n) ? "#b0453a" : "#9a2a24";
    case "fascia": return /bursa/.test(n) ? "#cfe0e6" : "#e6dccb";
    case "nervous": return /spinal|cauda|conus/.test(n) ? "#f1dfa0" : /eye|retina/.test(n) ? "#f2f2f2" : /cerebell/.test(n) ? "#cf9a96" : "#d9a8a6";
    case "nerves": return "#f0cf74";
    case "circulatory":
      if (/ventric|atri|auricle|heart|papillary|septum|cordae|chordae|trabecul|myocard|apex/.test(n)) return "#8e1f26";
      if (/valve|leaflet|cusp/.test(n)) return "#e8c8b8";
      if (/vein|vena|sinus|venous|plexus/.test(n)) return "#2c4aa8";
      return "#b5202a";
    case "respiratory": return /lung|lobe/.test(n) ? "#d98b8b" : /nasal/.test(n) ? "#d98f8a" : "#e0c3b5";
    case "digestive":
      if (/liver/.test(n)) return "#6e2119";
      if (/gallbladder|bile/.test(n)) return "#3e7d3a";
      if (/pancrea/.test(n)) return "#e3b878";
      if (/stomach/.test(n)) return "#d4917f";
      if (/colon|appendix|caecum|cecum|rect|taenia/.test(n)) return "#c98666";
      if (/jejunum|ileum|duoden/.test(n)) return "#d99c88";
      if (/tongue/.test(n)) return "#c96a6a";
      if (/gingiva/.test(n)) return "#e08a8a";
      if (/gland|duct/.test(n)) return "#c99a6a";
      return "#d39b8a";
    case "urinary": return /kidney/.test(n) ? "#7e2d27" : /bladder/.test(n) ? "#d9b25a" : "#e0c060";
    case "endocrine": return /thyroid/.test(n) ? "#9c4f62" : "#b9875a";
    case "reproductive": return /testis/.test(n) ? "#e4b3a8" : /prostate/.test(n) ? "#c08060" : /epididym|ductus|ejacul|seminal/.test(n) ? "#d79a8a" : "#d39a85";
    case "lymphatic": return /spleen/.test(n) ? "#6b2340" : /thymus/.test(n) ? "#d9b29a" : "#8fb56b";
    case "membranes": return "#e8d29a";
    case "skin": return "#e8b996";
  }
}

/** Which detailed organ article (content.ts ORGANS) a structure belongs to, if any. */
export function organOf(file: FileId, layer: Layer, name: string, chain: string[]): string | null {
  const n = name;
  if (file === "cardio") return has(/^heart$|ventric|atri|auricle|valve|leaflet|papillary|cusp|coronary_sinus/i, n, chain) ? "heart" : "vessels";
  if (file === "lymphoid") return /spleen/i.test(n) ? "spleen" : null;
  if (file === "muscular") return /diaphragm/i.test(n) ? "diaphragm" : null;
  if (file === "nervous") {
    if (layer !== "nervous") return null;
    if (has(/spinal cord|spinal_cord|cauda|conus|filum/i, n, chain)) return "spinalCord";
    if (chain[0] === "Sense organs" || has(/eye|retina|ear|cochlea|vestibul|lens|cornea|iris/i, n, chain)) return null;
    return "brain";
  }
  if (file === "skeletal") {
    if (layer !== "skeletal") return null;
    if (/frontal_bone|parietal|occipital_bone|temporal_bone|sphenoid|ethmoid|mandible|maxilla|zygomatic|nasal_bone|lacrimal|palatine|vomer|inferior_nasal_concha|hyoid|cranium|skull/i.test(n)) return "skull";
    if (/vertebra|sacrum|coccyx|atlas|axis|^c[1-7]|^t[0-9]|^l[1-5]/i.test(n)) return "spine";
    if (/rib|sternum|costal|xiphoid|manubrium/i.test(n)) return "ribcage";
    if (/hip_bone|ilium|ischium|pubi|pelvi|acetabul/i.test(n)) return "pelvis";
    if (/femur|tibia|fibula|patella|humerus|radius|ulna|carpal|metacarp|phalan|tarsal|metatars|calcaneus|talus|navicular|cuboid|cuneiform|scaphoid|lunate|triquetr|pisiform|trapez|capitate|hamate|sesamoid/i.test(n)) return "limbs";
    return null;
  }
  if (file === "visceral") {
    if (/lung|lobe_of_(left|right)_lung/i.test(n) || has(/lung/i, n, chain)) return "lungs";
    if (/trachea|bronch/i.test(n)) return "trachea";
    if (/liver/i.test(n) && !/impression/i.test(n)) return "liver";
    if (/gallbladder|bile_duct/i.test(n)) return "gallbladder";
    if (/pancrea/i.test(n)) return "pancreas";
    if (/^stomach/i.test(n)) return "stomach";
    if (/oesophagus|esophagus/i.test(n)) return "esophagus";
    if (/duoden|jejun|ileum/i.test(n)) return "smallIntestine";
    if (/colon|appendix|caecum|cecum|rectum|taenia/i.test(n)) return "largeIntestine";
    if (/kidney|renal_pelvis/i.test(n)) return "kidneys";
    if (/ureter/i.test(n)) return "ureters";
    if (/urinary_bladder/i.test(n)) return "bladder";
    if (/urethra|penis|glans|corpus_/i.test(n)) return "penis";
    if (/parathyroid|thyroid_gland/i.test(n)) return "thyroid";
    if (/suprarenal/i.test(n)) return "adrenals";
    if (/testis/i.test(n)) return "testes";
    if (/epididym/i.test(n)) return "epididymis";
    if (/ductus_deferens|ejaculatory/i.test(n)) return "vasDeferens";
    if (/seminal/i.test(n)) return "seminalVesicles";
    if (/prostate/i.test(n)) return "prostate";
  }
  return null;
}

export const MALE_ONLY = /penis|glans|corpus_cavernosum|corpus_spongiosum|testis|epididym|ductus_deferens|ejaculatory|seminal_gland|prostate|urethra/i;

/** "Superior_lobe_of_left_lung" → "Superior lobe of left lung"; "Kidneyl" → "Kidney (left)". */
export function displayName(raw: string, allNames: Set<string>): { name: string; side: "left" | "right" | null } {
  let n = raw.replace(/#\d+$/, "");
  let side: "left" | "right" | null = null;
  const last = n.slice(-1);
  if ((last === "l" || last === "r") && n.length > 2) {
    const base = n.slice(0, -1);
    if (allNames.has(base + (last === "l" ? "r" : "l"))) { side = last === "l" ? "left" : "right"; n = base; }
  }
  n = n.replace(/_/g, " ").replace(/\*/g, "").replace(/\s+/g, " ").trim();
  // Z-Anatomy wraps optional/variant structures in brackets, e.g. "(Abdominal part of pectoralis major muscle)"
  if (/^\(.*\)$/.test(n)) n = n.slice(1, -1).trim();
  return { name: n.charAt(0).toUpperCase() + n.slice(1), side };
}

/** Short explanation for any structure that has no dedicated organ article. */
export function kindOf(layer: Layer, name: string): { kind: Bi; about: Bi } {
  const n = name.toLowerCase();
  if (layer === "fascia") return /bursa/.test(n)
    ? { kind: ["Bursa", "बर्सा (थैली)"], about: ["A small fluid-filled sac that reduces friction where a tendon, muscle or skin slides over bone — e.g. at the knee, shoulder and elbow. Inflamed bursae (bursitis) cause joint pain.", "तरल से भरी छोटी थैली जो वहाँ घर्षण कम करती है जहाँ कंडरा, मांसपेशी या त्वचा हड्डी पर फिसलती है — जैसे घुटने और कंधे में।"] }
    : { kind: ["Fascia / tendon sheath", "प्रावरणी / कंडरा आवरण"], about: ["Fascia is a sheet of tough connective tissue that wraps muscles, groups them into compartments and transmits force; tendon sheaths are slippery tubes that let tendons glide (especially at the wrist and ankle).", "प्रावरणी मज़बूत संयोजी ऊतक की परत है जो मांसपेशियों को लपेटती है; कंडरा आवरण फिसलन भरी नलियाँ हैं जिनमें कंडराएँ सरकती हैं।"] };
  if (layer === "muscular") {
    if (/tendon|aponeuros/.test(n)) return { kind: ["Tendon", "कंडरा (टेंडन)"], about: ["Tough cords of collagen that attach muscles to bones and transmit their pull.", "कोलेजन की मज़बूत डोरियाँ जो मांसपेशियों को हड्डियों से जोड़ती हैं और उनका खिंचाव पहुँचाती हैं।"] };
    return { kind: ["Skeletal muscle", "कंकाल पेशी"], about: ["A voluntary muscle: bundles of long muscle fibres that contract when a motor nerve signals them, pulling on bones via tendons to move the body. Muscles work in opposing pairs (one bends a joint, the other straightens it). The body has about 600 skeletal muscles — roughly 35–40% of body weight.", "ऐच्छिक मांसपेशी: लंबे पेशी-तंतुओं के गुच्छे जो तंत्रिका के संकेत पर सिकुड़ते हैं और कंडराओं के ज़रिए हड्डियों को खींचकर शरीर को हिलाते हैं। मांसपेशियाँ जोड़ों में काम करती हैं (एक मोड़ती है, दूसरी सीधा करती है)। शरीर में लगभग 600 कंकाल पेशियाँ हैं।"] };
  }
  if (layer === "skeletal") return { kind: ["Bone", "हड्डी"], about: ["Living tissue made of collagen hardened with calcium phosphate. Bones support and protect the body, act as levers for muscles, store calcium, and their marrow makes blood cells. Bone is constantly remodelled — the whole skeleton is replaced roughly every 10 years.", "कैल्शियम फ़ॉस्फ़ेट से कठोर बना कोलेजन — जीवित ऊतक। हड्डियाँ शरीर को सहारा और सुरक्षा देती हैं, मांसपेशियों के लिए लीवर का काम करती हैं, कैल्शियम जमा करती हैं, और इनकी मज्जा रक्त कोशिकाएँ बनाती है।"] };
  if (layer === "joints") return /ligament/.test(n)
    ? { kind: ["Ligament", "स्नायुबंधन (लिगामेंट)"], about: ["A strong band of connective tissue joining bone to bone, keeping joints stable while allowing movement.", "संयोजी ऊतक की मज़बूत पट्टी जो हड्डी को हड्डी से जोड़ती है और जोड़ों को स्थिर रखती है।"] }
    : { kind: ["Cartilage / joint structure", "उपास्थि / जोड़ संरचना"], about: ["Smooth, flexible tissue that cushions joints, shapes the nose, ears and airway, and forms the discs between vertebrae. It has no blood vessels, so it heals slowly.", "चिकना, लचीला ऊतक जो जोड़ों को गद्दी देता है और कशेरुकाओं के बीच डिस्क बनाता है। इसमें रक्त वाहिकाएँ नहीं होतीं, इसलिए यह धीरे ठीक होता है।"] };
  if (layer === "nerves") return { kind: ["Peripheral nerve", "परिधीय तंत्रिका"], about: ["A bundle of nerve fibres (axons) carrying signals between the brain/spinal cord and the body: sensory fibres bring touch, pain and temperature in; motor fibres carry commands to muscles out. Fast fibres conduct at up to ~120 m/s.", "तंत्रिका तंतुओं का गुच्छा जो मस्तिष्क/मेरुरज्जु और शरीर के बीच संकेत ले जाता है: संवेदी तंतु स्पर्श, दर्द, तापमान लाते हैं; प्रेरक तंतु मांसपेशियों तक आदेश ले जाते हैं।"] };
  if (layer === "nervous") return { kind: ["Brain / spinal-cord structure", "मस्तिष्क / मेरुरज्जु संरचना"], about: ["Part of the central nervous system. In the brain's outer layer (cortex), ridges are called gyri and grooves sulci — folding packs a large surface into the skull. Different regions specialise in movement, senses, language, memory and emotion.", "केंद्रीय तंत्रिका तंत्र का भाग। मस्तिष्क की बाहरी परत (कॉर्टेक्स) के उभार गाइरस और खाँचे सल्कस कहलाते हैं — मोड़ों से बड़ी सतह खोपड़ी में समा जाती है।"] };
  if (layer === "circulatory") return /vein|vena|sinus|venous/.test(n)
    ? { kind: ["Vein", "शिरा"], about: ["Carries blood back to the heart. Veins have thinner walls than arteries, low pressure and one-way valves (especially in the legs) that stop blood flowing backwards.", "रक्त को हृदय तक वापस लाती है। शिराओं की दीवारें पतली होती हैं और इनमें एक-दिशा वाल्व होते हैं।"] }
    : { kind: ["Artery", "धमनी"], about: ["Carries blood away from the heart under high pressure. Its thick, elastic, muscular wall stretches with each heartbeat — that is the pulse you can feel.", "रक्त को उच्च दाब पर हृदय से दूर ले जाती है। इसकी मोटी लचीली दीवार हर धड़कन के साथ फैलती है — यही नब्ज़ है।"] };
  if (layer === "lymphatic") return { kind: ["Lymphatic / immune organ", "लसीका / प्रतिरक्षा अंग"], about: ["Part of the immune system: lymph nodes filter lymph fluid and trap germs; the thymus trains T-cells; tonsils guard the throat; the spleen filters blood.", "प्रतिरक्षा तंत्र का भाग: लसीका ग्रंथियाँ लसीका द्रव छानकर कीटाणु पकड़ती हैं; थाइमस T-कोशिकाओं को प्रशिक्षित करता है।"] };
  if (layer === "membranes") return { kind: ["Membrane", "झिल्ली"], about: ["A thin protective sheet: the pleura wraps the lungs, the peritoneum and omentum cover the abdominal organs, and the dura mater surrounds the brain.", "पतली सुरक्षात्मक परत: प्लूरा फेफड़ों को, पेरिटोनियम और ओमेंटम पेट के अंगों को, और ड्यूरा मैटर मस्तिष्क को ढकती है।"] };
  if (layer === "skin") return { kind: ["Body region (skin surface)", "शरीर क्षेत्र (त्वचा)"], about: ["Skin is the body's largest organ (≈ 1.5–2 m²): it protects against germs and water loss, controls temperature through sweat and blood flow, makes vitamin D in sunlight and senses touch, pain and temperature.", "त्वचा शरीर का सबसे बड़ा अंग है (≈ 1.5–2 m²): कीटाणुओं से बचाती है, पसीने से तापमान नियंत्रित करती है, धूप में विटामिन D बनाती है और स्पर्श महसूस करती है।"] };
  return { kind: ["Organ structure", "अंग संरचना"], about: ["A part of an internal organ. Click around it to see the organ it belongs to.", "किसी आंतरिक अंग का भाग।"] };
}
