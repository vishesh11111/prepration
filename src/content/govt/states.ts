/**
 * States and UTs: official language (bank-clerk language test, state-wise vacancies) and the state Public Service
 * Commission (state government jobs). Sites were checked to respond in Dec 2026; a missing site means the check failed.
 */
export type StateInfo = { id: string; name: string; hi: string; lang: string; psc: string; site?: string };

export const STATES: StateInfo[] = [
  { id: "AP", name: "Andhra Pradesh", hi: "आंध्र प्रदेश", lang: "Telugu", psc: "APPSC", site: "https://psc.ap.gov.in" },
  { id: "AR", name: "Arunachal Pradesh", hi: "अरुणाचल प्रदेश", lang: "English", psc: "APPSC (Arunachal)", site: "https://appsc.gov.in" },
  { id: "AS", name: "Assam", hi: "असम", lang: "Assamese / Bengali / Bodo", psc: "APSC", site: "https://apsc.nic.in" },
  { id: "BR", name: "Bihar", hi: "बिहार", lang: "Hindi", psc: "BPSC", site: "https://bpsc.bihar.gov.in" },
  { id: "CG", name: "Chhattisgarh", hi: "छत्तीसगढ़", lang: "Hindi", psc: "CGPSC", site: "https://psc.cg.gov.in" },
  { id: "GA", name: "Goa", hi: "गोवा", lang: "Konkani", psc: "Goa PSC", site: "https://gpsc.goa.gov.in" },
  { id: "GJ", name: "Gujarat", hi: "गुजरात", lang: "Gujarati", psc: "GPSC", site: "https://gpsc.gujarat.gov.in" },
  { id: "HR", name: "Haryana", hi: "हरियाणा", lang: "Hindi", psc: "HPSC (also HSSC for Group C)", site: "https://hpsc.gov.in" },
  { id: "HP", name: "Himachal Pradesh", hi: "हिमाचल प्रदेश", lang: "Hindi", psc: "HPPSC", site: "https://hppsc.hp.gov.in" },
  { id: "JH", name: "Jharkhand", hi: "झारखंड", lang: "Hindi", psc: "JPSC", site: "https://jpsc.gov.in" },
  { id: "KA", name: "Karnataka", hi: "कर्नाटक", lang: "Kannada", psc: "KPSC", site: "https://kpsc.kar.nic.in" },
  { id: "KL", name: "Kerala", hi: "केरल", lang: "Malayalam", psc: "Kerala PSC", site: "https://www.keralapsc.gov.in" },
  { id: "MP", name: "Madhya Pradesh", hi: "मध्य प्रदेश", lang: "Hindi", psc: "MPPSC (also MPESB for Group C)", site: "https://mppsc.mp.gov.in" },
  { id: "MH", name: "Maharashtra", hi: "महाराष्ट्र", lang: "Marathi", psc: "MPSC", site: "https://mpsc.gov.in" },
  { id: "MN", name: "Manipur", hi: "मणिपुर", lang: "Manipuri", psc: "MPSC (Manipur)", site: "https://mpscmanipur.gov.in" },
  { id: "ML", name: "Meghalaya", hi: "मेघालय", lang: "English / Garo / Khasi", psc: "MPSC (Meghalaya)", site: "https://mpsc.meghalaya.gov.in" },
  { id: "MZ", name: "Mizoram", hi: "मिज़ोरम", lang: "Mizo", psc: "MPSC (Mizoram)", site: "https://mpsc.mizoram.gov.in" },
  { id: "NL", name: "Nagaland", hi: "नागालैंड", lang: "English", psc: "NPSC", site: "https://npsc.nagaland.gov.in" },
  { id: "OD", name: "Odisha", hi: "ओडिशा", lang: "Odia", psc: "OPSC (also OSSC for Group C)", site: "https://www.opsc.gov.in" },
  { id: "PB", name: "Punjab", hi: "पंजाब", lang: "Punjabi", psc: "PPSC", site: "https://ppsc.gov.in" },
  { id: "RJ", name: "Rajasthan", hi: "राजस्थान", lang: "Hindi", psc: "RPSC (also RSSB for Group C)", site: "https://rpsc.rajasthan.gov.in" },
  { id: "SK", name: "Sikkim", hi: "सिक्किम", lang: "Nepali / English", psc: "SPSC (Sikkim)", site: "https://spsc.sikkim.gov.in" },
  { id: "TN", name: "Tamil Nadu", hi: "तमिलनाडु", lang: "Tamil", psc: "TNPSC", site: "https://www.tnpsc.gov.in" },
  { id: "TS", name: "Telangana", hi: "तेलंगाना", lang: "Telugu / Urdu", psc: "TSPSC (TGPSC)", site: "https://www.tgpsc.gov.in" },
  { id: "TR", name: "Tripura", hi: "त्रिपुरा", lang: "Bengali / Kokborok", psc: "TPSC" },
  { id: "UP", name: "Uttar Pradesh", hi: "उत्तर प्रदेश", lang: "Hindi", psc: "UPPSC (also UPSSSC for Group C)", site: "https://uppsc.up.nic.in" },
  { id: "UK", name: "Uttarakhand", hi: "उत्तराखंड", lang: "Hindi", psc: "UKPSC (also UKSSSC)", site: "https://psc.uk.gov.in" },
  { id: "WB", name: "West Bengal", hi: "पश्चिम बंगाल", lang: "Bengali / Nepali", psc: "WBPSC", site: "https://psc.wb.gov.in" },
  { id: "DL", name: "Delhi (NCT)", hi: "दिल्ली", lang: "Hindi", psc: "DSSSB (Delhi has no PSC; UPSC fills Group A/B)", site: "https://dsssb.delhi.gov.in" },
  { id: "JK", name: "Jammu & Kashmir", hi: "जम्मू और कश्मीर", lang: "Urdu / Hindi", psc: "JKPSC (also JKSSB)", site: "https://jkpsc.nic.in" },
  { id: "LA", name: "Ladakh", hi: "लद्दाख", lang: "Hindi / English", psc: "UT administration / UPSC" },
  { id: "CH", name: "Chandigarh", hi: "चंडीगढ़", lang: "Hindi / Punjabi", psc: "UT administration / UPSC" },
  { id: "PY", name: "Puducherry", hi: "पुडुचेरी", lang: "Tamil", psc: "UT administration / UPSC" },
  { id: "AN", name: "Andaman & Nicobar", hi: "अंडमान और निकोबार", lang: "Hindi / English", psc: "UT administration / UPSC" },
  { id: "DD", name: "Dadra & Nagar Haveli and Daman & Diu", hi: "दादरा नगर हवेली और दमन दीव", lang: "Gujarati", psc: "UT administration / UPSC" },
  { id: "LD", name: "Lakshadweep", hi: "लक्षद्वीप", lang: "Malayalam", psc: "UT administration / UPSC" },
];
export const STATE = Object.fromEntries(STATES.map((s) => [s.id, s])) as Record<string, StateInfo>;
