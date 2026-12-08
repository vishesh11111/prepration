/**
 * Government CS/IT exams: pattern, stages, OBC-specific rules and topic weightage.
 *
 * Weightage = typical number of questions (or marks for GATE) per topic, estimated from recent previous-year papers
 * and published paper analyses. Every year varies, and patterns/fees/age limits change with each notification —
 * the UI always tells the student to verify against the official notification.
 */
import { TOPIC, type SubjectId } from "./topics";

export type Section = { name: string; questions: number; marks: number; minutes?: number };
export type Stage = { name: string; sections: Section[]; minutes: number; note?: string };
export type ExamId = "ibps-so-it" | "gate-cse" | "isro-cs" | "ugc-net-cs" | "ibps-po" | "sbi-so-it" | "lic-aao";

export type Exam = {
  id: ExamId;
  name: string;
  short: string;
  body: string;
  post: string;
  site: string;
  /** what the weight numbers mean */
  unit: "questions" | "marks";
  /** marking scheme for practice tests: marks per question and negative fraction (0.25 = −¼) */
  negative: number;
  stages: Stage[];
  eligibility: string[];
  obc: string[];
  timeline: string;
  /** stage the topic weights belong to (e.g. "Mains — Professional Knowledge") */
  weights: { stage: string; topics: Record<string, number>; /** marks per question in this stage (omit when `unit` is "marks") */ perQ?: number }[];
  tips: string[];
  /** pay after selection, in plain words */
  salary?: string;
  /** subjects outside the built-in question bank (listed in the syllabus only) */
  extra?: { name: string; questions: number; topics: string[] }[];
};

const IBPS_APT = {
  "quant-arith": 6, "quant-tsd": 4, "quant-di": 11, "quant-misc": 4, // Quant 25
  "reason-puzzle": 14, "reason-verbal": 6, "reason-misc": 5, // Reasoning 25
  "eng-grammar": 12, "eng-rc": 13, // English 25
};

export const EXAMS: Exam[] = [
  {
    id: "ibps-so-it", name: "IBPS SO — IT Officer (Scale I)", short: "IBPS SO IT", body: "Institute of Banking Personnel Selection (IBPS)",
    post: "IT Officer in public-sector banks (the same preparation covers SBI SO Systems, RBI/NABARD IT and other bank IT posts)",
    site: "https://www.ibps.in", unit: "questions", negative: 0.25,
    stages: [
      { name: "Preliminary (qualifying)", minutes: 80, note: "New pattern from CRP SPL-XVI (2026): four separately timed tests. Sectional + overall cut-offs; Prelims marks are not counted in the final merit.", sections: [
        { name: "English Language", questions: 25, marks: 25, minutes: 20 },
        { name: "Reasoning", questions: 25, marks: 25, minutes: 20 },
        { name: "Quantitative Aptitude", questions: 25, marks: 25, minutes: 20 },
        { name: "Professional Knowledge (IT)", questions: 25, marks: 50, minutes: 20 },
      ] },
      { name: "Mains", minutes: 155, note: "Objective 150 Q / 200 marks / 125 min + a typed descriptive English paper (essay + comprehension, 2 Q, 25 marks, 30 min). Only Professional Knowledge (50 Q, 100 marks) counts for merit; English, Reasoning, Quant and the descriptive paper are qualifying — you must clear the minimum in each. Wrong answer: −¼ of the question's marks (−0.25; −0.50 in Professional Knowledge).", sections: [
        { name: "Professional Knowledge (IT) — counted for merit", questions: 50, marks: 100, minutes: 40 },
        { name: "Reasoning (qualifying)", questions: 40, marks: 40, minutes: 35 },
        { name: "English (qualifying)", questions: 30, marks: 30, minutes: 25 },
        { name: "Quantitative Aptitude (qualifying)", questions: 30, marks: 30, minutes: 25 },
        { name: "Descriptive English — essay + comprehension, typed (qualifying)", questions: 2, marks: 25, minutes: 30 },
      ] },
      { name: "Interview", minutes: 0, note: "100 marks. Final merit = Mains 80 : Interview 20.", sections: [] },
    ],
    eligibility: [
      "4-year engineering degree in CS / IT / Electronics / ECE / E&I, OR a postgraduate degree in Computer Science / Computer Applications / IT / Electronics (M.Sc. CS, MCA, M.Tech), OR any graduate with the NIELIT B-level certificate.",
      "No minimum percentage is prescribed — 10th, 12th and graduation marks do not affect eligibility.",
      "Age 20–30 years for General on the cut-off date in the notification.",
    ],
    obc: [
      "Age relaxation: +3 years for OBC (Non-Creamy Layer) → upper age limit 33.",
      "You must have an OBC-NCL certificate in the central government format, issued within the validity window stated in the notification. A state-format certificate or an expired one can lead to cancellation at document verification.",
      "If your family is in the creamy layer (income test under DoPT rules, currently ₹8 lakh per year), you must apply as General — not OBC.",
      "27% of vacancies are reserved for OBC-NCL; OBC cut-offs are usually lower than General, but you still need to clear every sectional cut-off.",
      "Application fee: OBC pays the same fee as General; only SC/ST/PwD pay the reduced fee.",
    ],
    timeline: "2026 cycle (CRP SPL-XVI): Prelims August · Mains November · Interviews early next year. Expect a similar calendar for the next cycle — notification around mid-year.",
    weights: [
      // 2026 syllabus lists (DBMS, DS, OS, networks, SE, programming incl. Python, OOP incl. exceptions, COA, cyber security,
      // web, cloud, AI/ML, data communication, banking technology); weights from recent memory-based papers.
      { stage: "Mains — Professional Knowledge (50 Q, 100 marks)", perQ: 2, topics: {
        "dbms-er": 2, "dbms-normal": 2, "dbms-sql": 3, "dbms-txn": 1, "dbms-index": 1, "dbms-adv": 1,
        "cn-models": 2, "cn-ip": 2, "cn-transport": 2, "cn-datalink": 1, "cn-app": 2,
        "os-process": 1, "os-sync": 1, "os-memory": 1, "os-storage": 1,
        "ds-linear": 1, "ds-trees": 1, "ds-graphs": 1, "algo-sort": 1,
        "se-sdlc": 1, "se-testing": 1, "digital-logic": 1, "coa-arch": 1,
        "sec-crypto": 2, "sec-threats": 1, "web-basics": 1, "prog-c": 1, "prog-oop": 1, "prog-python": 1, dwdm: 1, cloud: 1, "ai-basics": 1,
        "cn-physical": 1, "cn-advanced": 1, "coa-arith": 1, "coa-micro": 1, "os-advanced": 1, "os-linux": 1, "dbms-theory": 1, "se-advanced": 1, "prog-lang": 1,
      } },
      { stage: "Prelims — Professional Knowledge (25 Q, 50 marks)", perQ: 2, topics: {
        "dbms-er": 1, "dbms-normal": 1, "dbms-sql": 2, "dbms-txn": 1, "cn-models": 1, "cn-ip": 2, "cn-transport": 1, "cn-app": 1,
        "os-process": 1, "os-sync": 1, "os-memory": 1, "ds-linear": 1, "ds-trees": 1, "se-sdlc": 1, "se-testing": 1,
        "sec-crypto": 1, "sec-threats": 1, "web-basics": 1, "prog-oop": 1, "coa-arch": 1, cloud: 1, dwdm: 1, "cn-physical": 1,
      } },
      { stage: "Prelims — English, Reasoning, Quant (25 Q each)", perQ: 1, topics: IBPS_APT },
      { stage: "Mains — Descriptive English (2 Q, 25 marks, qualifying)", perQ: 12.5, topics: { "eng-descriptive": 2 } },
    ],
    salary: "Scale I officer (JMGS-I): basic pay ₹48,480 → about ₹80,000–90,000 gross a month with DA, HRA and allowances in a metro.",
    tips: [
      "Professional Knowledge now counts in BOTH stages: 25 Q (50 marks) in Prelims and 50 Q (100 marks) in Mains — your M.Sc. subjects are your biggest strength.",
      "DBMS + Networking + Security make up about 20 of the 50 Mains questions — master them first.",
      "English, Reasoning and Quant get only 20 minutes each in Prelims — speed comes from daily practice.",
      "Each wrong answer costs ¼ of that question's marks (−0.50 for a 2-mark Professional Knowledge question): attempt only what you are reasonably sure of.",
      "Mains also has a typed descriptive English paper (essay + comprehension, 30 min, qualifying) — practise typing one essay a week; there is no spell-check.",
    ],
  },
  {
    id: "gate-cse", name: "GATE — Computer Science & IT (CS)", short: "GATE CSE", body: "IITs and IISc (organising institute changes every year)",
    post: "M.Tech admission at IITs/NITs and recruitment by PSUs that hire through GATE scores",
    site: "https://gate2027.iitm.ac.in (GATE 2027 is organised by IIT Madras — the organising IIT and website change every year)", unit: "marks", negative: 1 / 3,
    stages: [
      { name: "Computer-based test", minutes: 180, note: "65 questions, 100 marks. MCQ (negative ⅓ for 1-mark and ⅔ for 2-mark questions), MSQ and NAT (no negative marking; MSQ has no partial credit). GATE 2027 revised the CS syllabus for Digital Logic, COA and Computer Networks.", sections: [
        { name: "General Aptitude", questions: 10, marks: 15 },
        { name: "Engineering Mathematics", questions: 9, marks: 13 },
        { name: "Computer Science core", questions: 46, marks: 72 },
      ] },
    ],
    eligibility: ["M.Sc. / MCA holders are eligible, as are engineering graduates and students from the 3rd year of a degree.", "No age limit and no minimum percentage to appear. The score is valid for 3 years.", "For an M.Sc. CS: most PSU jobs that recruit through GATE ask for a B.E./B.Tech, so GATE is mainly your route to M.Tech/Ph.D. and some research organisations."],
    obc: [
      "Qualifying cut-off for OBC-NCL is 90% of the General cut-off (SC/ST/PwD: two-thirds).",
      "Application fee: OBC pays the same as General — the fee concession is only for SC/ST/PwD and female candidates.",
      "For M.Tech admission (COAP/CCMT) and PSU jobs, upload a valid OBC-NCL certificate in the central format; PSU jobs also give +3 years age relaxation.",
    ],
    timeline: "GATE 2027 (IIT Madras): registration from late August · exams on weekends in February 2027 (6–21 Feb; check your paper's date on the official site) · result in March.",
    // GATE 2027 marks per section (IIT Madras pattern): GA 15, EM 13, DL 6, COA 8, PDS 15, Algo 7, TOC 6, CD 4, OS 9, DB 7, CN 10.
    weights: [{ stage: "GATE CSE (100 marks)", topics: {
      "quant-arith": 3, "quant-di": 3, "quant-misc": 2, "apt-spatial": 3, "reason-misc": 1, "eng-grammar": 2, "eng-rc": 1, // GA 15
      engmath: 4, "engmath-adv": 2, discrete: 5, "discrete-adv": 2, // EM 13
      "digital-logic": 5, "coa-arith": 1, // DL 6
      "coa-arch": 6, "coa-micro": 1, "coa-parallel": 1, // COA 8
      "ds-linear": 5, "ds-trees": 5, "prog-c": 5, // PDS 15
      "algo-sort": 2, "algo-design": 3, "ds-graphs": 2, // Algorithms 7
      toc: 5, "toc-advanced": 1, // TOC 6
      compiler: 2, "compiler-backend": 2, // CD 4
      "os-process": 2, "os-sync": 2, "os-memory": 2, "os-storage": 1, "os-advanced": 2, // OS 9
      "dbms-er": 1, "dbms-normal": 2, "dbms-sql": 1, "dbms-theory": 1, "dbms-txn": 1, "dbms-index": 1, // DB 7
      "cn-models": 1, "cn-physical": 2, "cn-datalink": 1, "cn-ip": 3, "cn-transport": 2, "cn-app": 1, // CN 10
    } }],
    salary: "GATE itself is not a job: M.Tech stipend ₹12,400 a month; PSU jobs through GATE pay ₹50,000+ basic but mostly ask for a B.E./B.Tech.",
    tips: [
      "General Aptitude (15 marks) + Engineering Maths (13) are the easiest marks — don't skip them.",
      "Practise NAT questions (no options) — they are a large share of the paper and need exact calculation.",
      "Solve previous-year GATE papers topic-wise; many concepts repeat.",
    ],
  },
  {
    id: "isro-cs", name: "ISRO Scientist/Engineer 'SC' — Computer Science", short: "ISRO SC CS", body: "Indian Space Research Organisation (ICRB)",
    post: "Scientist/Engineer 'SC' (Computer Science) at ISRO centres",
    site: "https://www.isro.gov.in/Careers.html", unit: "questions", negative: 1 / 3,
    stages: [
      { name: "Written test", minutes: 120, note: "About 80 MCQs on the CS syllabus (3 marks each, −1 for a wrong answer in recent papers). Shortlisted candidates go to interview.", sections: [{ name: "Computer Science", questions: 80, marks: 240 }] },
      { name: "Interview", minutes: 0, note: "Final selection is based on the written test and interview as stated in the advertisement.", sections: [] },
    ],
    eligibility: ["B.E./B.Tech in Computer Science or equivalent with at least 65% aggregate (or CGPA 6.84/10), as per recent advertisements.", "Age up to 28 years for General."],
    obc: [
      "Age relaxation: +3 years for OBC-NCL (up to 31).",
      "Upload an OBC-NCL certificate in the central format, valid as per the advertisement.",
      "ISRO recruitment notifications are irregular — keep checking the careers page.",
    ],
    timeline: "Notifications are irregular (not every year) — the written test is usually 2–4 months after the application window.",
    weights: [{ stage: "Written test (80 Q)", perQ: 3, topics: {
      "ds-linear": 4, "ds-trees": 4, "ds-graphs": 2, "prog-c": 6, "prog-oop": 2, "algo-sort": 4, "algo-design": 3,
      "os-process": 4, "os-sync": 3, "os-memory": 3, "os-storage": 1,
      "cn-models": 3, "cn-ip": 3, "cn-transport": 2, "cn-datalink": 2, "cn-app": 1,
      "dbms-normal": 3, "dbms-sql": 3, "dbms-txn": 2, "dbms-index": 1,
      "coa-arch": 5, "digital-logic": 5, toc: 3, compiler: 3, "se-sdlc": 2, "se-testing": 1, discrete: 2,
      "sec-crypto": 1, "web-basics": 1, cloud: 1,
    } }],
    tips: ["Questions are GATE-like but shorter — C output-prediction questions are frequent.", "With −1 for 3 marks, guessing among 4 options is roughly break-even — skip pure guesses."],
  },
  {
    id: "ugc-net-cs", name: "UGC NET — Computer Science & Applications", short: "UGC NET CS", body: "National Testing Agency (NTA)",
    post: "Assistant Professor eligibility and/or Junior Research Fellowship (JRF); scores also used by some PSUs",
    site: "https://ugcnet.nta.ac.in", unit: "questions", negative: 0,
    stages: [
      { name: "Computer-based test (one sitting)", minutes: 180, note: "No negative marking — attempt every question.", sections: [
        { name: "Paper 1 — Teaching & research aptitude", questions: 50, marks: 100 },
        { name: "Paper 2 — Computer Science & Applications", questions: 100, marks: 200 },
      ] },
    ],
    eligibility: ["Master's degree (M.Sc. CS / MCA / M.Tech…) with at least 55% for General (50% for OBC-NCL/SC/ST/PwD).", "JRF: age limit 30 for General (+5 for OBC-NCL); Assistant Professor: no upper age limit."],
    obc: [
      "Minimum marks in the master's degree: 50% for OBC-NCL (General needs 55%).",
      "JRF age limit relaxed by 5 years for OBC-NCL (up to 35).",
      "Application fee for OBC-NCL is lower than General (₹600 vs ₹1150 in recent cycles).",
      "Qualifying percentage for Assistant Professor is lower for OBC-NCL (35% aggregate vs 40% for General).",
    ],
    timeline: "Held twice a year — June and December cycles (the December 2025 CS paper was held on 2 January 2026).",
    // Paper 2: the 10 units of the NTA syllabus (code 87), about 10 questions each.
    weights: [
      { stage: "Paper 2 (100 Q, 10 units)", perQ: 2, topics: {
        discrete: 4, "discrete-adv": 3, optimization: 2, engmath: 1, // U1 discrete structures & optimization
        "digital-logic": 2, "coa-arith": 2, "coa-arch": 3, "coa-micro": 2, "coa-parallel": 1, // U2 computer system architecture
        "prog-c": 2, "prog-oop": 2, "prog-lang": 2, "web-basics": 1, cg: 2, "cg-advanced": 1, // U3 programming languages & computer graphics
        "dbms-er": 1, "dbms-normal": 2, "dbms-sql": 1, "dbms-theory": 1, "dbms-txn": 1, "dbms-index": 1, "dbms-adv": 1, dwdm: 1, // U4 DBMS
        syssoft: 1, "os-process": 2, "os-sync": 2, "os-memory": 2, "os-storage": 1, "os-advanced": 1, "os-linux": 1, // U5 system software & OS
        "se-sdlc": 4, "se-testing": 3, "se-advanced": 3, // U6 software engineering
        "ds-linear": 1, "ds-trees": 2, "ds-graphs": 2, "ds-advanced": 1, "algo-sort": 1, "algo-design": 2, "algo-advanced": 1, // U7 data structures & algorithms
        toc: 4, "toc-advanced": 2, compiler: 2, "compiler-backend": 2, // U8 theory of computation & compilers
        "cn-physical": 2, "cn-models": 1, "cn-ip": 1, "cn-transport": 1, "cn-datalink": 1, "cn-advanced": 1, "cn-app": 1, "cn-mobile": 1, "sec-crypto": 1, cloud: 1, // U9 networks
        "ai-basics": 4, "ai-advanced": 3, "ai-knowledge": 3, // U10 AI
      } },
      { stage: "Paper 1 (50 Q, 100 marks)", perQ: 2, topics: {
        "p1-teaching": 5, "p1-research": 5, "p1-comm": 10, "p1-reasoning": 15, "p1-ict": 5, "p1-env": 5, "p1-hes": 5,
      } },
    ],
    salary: "JRF fellowship ₹37,000 a month (+ HRA) for 2 years, then SRF ₹42,000; Assistant Professor (7th CPC Level 10) basic ₹57,700 when you are recruited by a college/university.",
    tips: ["No negative marking — never leave a question blank.", "AI (unit 10) and Software Engineering are scoring and often under-prepared by others."],
  },
  {
    id: "ibps-po", name: "Bank PO — IBPS PO / SBI PO / IBPS RRB Officer Scale I", short: "Bank PO", body: "IBPS (IBPS PO, RRB PO) and SBI (SBI PO)",
    post: "Probationary Officer (Scale I) in public-sector and regional rural banks — the same preparation covers IBPS PO, SBI PO and IBPS RRB PO",
    site: "https://www.ibps.in", unit: "questions", negative: 0.25,
    stages: [
      { name: "Preliminary (qualifying)", minutes: 60, note: "Three sections of 20 minutes each; sectional + overall cut-off. Recent IBPS PO pattern — SBI PO and RRB PO differ slightly; verify in each notification.", sections: [
        { name: "English Language", questions: 30, marks: 30, minutes: 20 },
        { name: "Quantitative Aptitude", questions: 35, marks: 35, minutes: 20 },
        { name: "Reasoning Ability", questions: 35, marks: 35, minutes: 20 },
      ] },
      { name: "Mains", minutes: 210, note: "Objective 150 Q / 200 marks + descriptive English (letter + essay, 25 marks, 30 min). Recent IBPS PO pattern; −¼ of the question's marks for a wrong answer.", sections: [
        { name: "Reasoning & Computer Aptitude", questions: 40, marks: 60, minutes: 50 },
        { name: "General / Economy / Banking Awareness", questions: 40, marks: 40, minutes: 35 },
        { name: "English Language", questions: 35, marks: 40, minutes: 40 },
        { name: "Data Analysis & Interpretation", questions: 35, marks: 60, minutes: 45 },
        { name: "Descriptive English — letter + essay (qualifying)", questions: 2, marks: 25, minutes: 30 },
      ] },
      { name: "Interview", minutes: 0, note: "100 marks. Final merit = Mains 80 : Interview 20.", sections: [] },
    ],
    eligibility: ["Graduation in any discipline (your M.Sc. CS qualifies).", "Age 20–30 years for General on the cut-off date (SBI PO: 21–30); OBC-NCL +3 years.", "No minimum percentage."],
    obc: ["Age relaxation +3 years for OBC-NCL.", "27% of vacancies reserved for OBC-NCL; use a central-format OBC-NCL certificate valid as per the notification.", "Application fee is the same as General."],
    timeline: "IBPS PO: notification around July–August, Prelims August–October, Mains October–November. SBI PO: notification usually early in the year. RRB PO: Prelims August–September.",
    weights: [
      { stage: "Prelims — English, Quant, Reasoning (100 Q)", perQ: 1, topics: {
        "eng-grammar": 15, "eng-rc": 15,
        "quant-arith": 10, "quant-tsd": 5, "quant-di": 14, "quant-misc": 6,
        "reason-puzzle": 20, "reason-verbal": 8, "reason-misc": 7,
      } },
      { stage: "Mains — Reasoning & Computer Aptitude (40 Q, 60 marks)", perQ: 1.5, topics: {
        "reason-puzzle": 20, "reason-misc": 8, "reason-verbal": 4, "web-basics": 2, "sec-threats": 2, "cloud": 2, "cn-models": 1, "dbms-er": 1,
      } },
      { stage: "Mains — General / Economy / Banking Awareness (40 Q, 40 marks)", perQ: 1, topics: { "ga-banking": 18, "ga-economy": 16, "ga-insurance": 6 } },
      { stage: "Mains — English (35 Q, 40 marks)", perQ: 1.14, topics: { "eng-grammar": 15, "eng-rc": 20 } },
      { stage: "Mains — Data Analysis & Interpretation (35 Q, 60 marks)", perQ: 1.71, topics: { "quant-di": 25, "quant-arith": 5, "quant-misc": 5 } },
      { stage: "Mains — Descriptive English (2 Q, 25 marks, qualifying)", perQ: 12.5, topics: { "eng-descriptive": 2 } },
    ],
    salary: "Scale I officer: basic pay ₹48,480 → about ₹80,000–90,000 gross a month in a metro (SBI PO slightly higher with its allowances).",
    tips: [
      "Prelims English/Quant/Reasoning is the SAME as IBPS SO Prelims aptitude — one preparation, two exams.",
      "Mains General/Banking Awareness (40 Q) needs daily newspaper reading for the last 6 months plus the static banking facts in this app.",
      "Data Analysis & Interpretation carries 60 marks — practise one DI set every day.",
      "Computer aptitude in Mains is easy marks for you as an M.Sc. CS student.",
    ],
  },
  {
    id: "sbi-so-it", name: "SBI SO — Assistant Manager (Systems)", short: "SBI SO IT", body: "State Bank of India (Central Recruitment & Promotion Department)",
    post: "Assistant Manager (Systems) — IT officer in SBI (JMGS-I)",
    site: "https://sbi.co.in/web/careers", unit: "questions", negative: 0.25,
    stages: [
      { name: "Online written test", minutes: 150, note: "Pattern of recent notifications (it changes) — Professional Knowledge counts for merit along with the interview; aptitude sections are qualifying. Verify in the current notification.", sections: [
        { name: "Professional Knowledge (IT)", questions: 50, marks: 75 },
        { name: "Reasoning", questions: 50, marks: 50 },
        { name: "Quantitative Aptitude", questions: 35, marks: 35 },
        { name: "English Language", questions: 35, marks: 35 },
      ] },
      { name: "Interview / interaction", minutes: 0, note: "Shortlisted candidates are interviewed; final merit is based on the written test (PK) and interview as stated in the notification.", sections: [] },
    ],
    eligibility: ["B.E./B.Tech in CS/IT/ECE, or MCA, or M.Tech/M.Sc. in CS/IT/ECE (your M.Sc. CS qualifies).", "Age usually 21–30 years for Assistant Manager; OBC-NCL +3 years.", "Notifications are irregular — keep an eye on sbi.co.in/careers."],
    obc: ["Age relaxation +3 years for OBC-NCL.", "Central-format OBC-NCL certificate valid as per the notification."],
    timeline: "Irregular — SBI releases specialist-officer (Systems) notifications once every year or two. Your IBPS SO IT preparation covers this exam fully.",
    weights: [
      { stage: "Professional Knowledge (50 Q, 75 marks)", perQ: 1.5, topics: {
        "dbms-sql": 4, "dbms-normal": 2, "dbms-er": 2, "dbms-txn": 1, "dbms-adv": 1,
        "cn-models": 2, "cn-ip": 3, "cn-transport": 2, "cn-app": 2, "cn-physical": 1,
        "os-process": 3, "os-memory": 2, "os-sync": 1, "ds-linear": 2, "ds-trees": 1, "ds-graphs": 1, "algo-sort": 1,
        "se-sdlc": 2, "se-testing": 1, "sec-crypto": 2, "sec-threats": 2, "web-basics": 2, "prog-oop": 2, "prog-c": 1, "prog-python": 1,
        "cloud": 2, "dwdm": 1, "ai-basics": 1, "coa-arch": 1, "os-linux": 1,
      } },
      { stage: "Aptitude — Reasoning, Quant, English (120 Q)", perQ: 1, topics: {
        "reason-puzzle": 28, "reason-verbal": 12, "reason-misc": 10,
        "quant-arith": 10, "quant-tsd": 6, "quant-di": 14, "quant-misc": 5,
        "eng-grammar": 17, "eng-rc": 18,
      } },
    ],
    salary: "JMGS-I (Assistant Manager): basic pay ₹48,480 → about ₹85,000–95,000 gross a month with SBI's allowances.",
    tips: [
      "Same Professional Knowledge syllabus as IBPS SO IT — no extra study needed, only practice in its pattern.",
      "Apply the day the notification comes out; the gap between notification and exam is short.",
    ],
  },
  {
    id: "lic-aao", name: "LIC AAO — Assistant Administrative Officer (Generalist)", short: "LIC AAO", body: "Life Insurance Corporation of India",
    post: "Assistant Administrative Officer (officer cadre) in LIC",
    site: "https://licindia.in/careers", unit: "questions", negative: 0.25,
    stages: [
      { name: "Preliminary (qualifying)", minutes: 60, note: "Qualifying only; English marks are not added to the total. Recent pattern — verify in the notification.", sections: [
        { name: "Reasoning Ability", questions: 35, marks: 35, minutes: 20 },
        { name: "Quantitative Aptitude", questions: 35, marks: 35, minutes: 20 },
        { name: "English Language (qualifying)", questions: 30, marks: 30, minutes: 20 },
      ] },
      { name: "Mains", minutes: 180, note: "Objective 120 Q / 300 marks (150 min) + descriptive English — letter + essay, 25 marks, 30 min (qualifying).", sections: [
        { name: "Reasoning Ability", questions: 30, marks: 90, minutes: 40 },
        { name: "General Knowledge & Current Affairs", questions: 30, marks: 60, minutes: 20 },
        { name: "Data Analysis & Interpretation", questions: 30, marks: 90, minutes: 40 },
        { name: "Insurance & Financial Market Awareness", questions: 30, marks: 60, minutes: 20 },
        { name: "Descriptive English — letter + essay (qualifying)", questions: 2, marks: 25, minutes: 30 },
      ] },
      { name: "Interview + medical", minutes: 0, note: "Final selection on Mains + interview.", sections: [] },
    ],
    eligibility: ["Graduation in any discipline for the Generalist post (your M.Sc. CS qualifies).", "Age 21–30 years; OBC-NCL +3 years.", "When LIC advertises an AAO (IT) specialist post, an IT degree (B.E./MCA/M.Sc. CS) is asked — check every notification."],
    obc: ["Age relaxation +3 years for OBC-NCL.", "Central-format OBC-NCL certificate valid as per the notification."],
    timeline: "Irregular — recent cycles in 2023 and 2025 (notification mid-year, Prelims a few months later).",
    weights: [
      { stage: "Prelims — Reasoning, Quant, English (100 Q)", perQ: 1, topics: {
        "reason-puzzle": 20, "reason-verbal": 8, "reason-misc": 7,
        "quant-arith": 10, "quant-tsd": 6, "quant-di": 13, "quant-misc": 6,
        "eng-grammar": 15, "eng-rc": 15,
      } },
      { stage: "Mains — Reasoning (30 Q, 90 marks)", perQ: 3, topics: { "reason-puzzle": 18, "reason-misc": 7, "reason-verbal": 5 } },
      { stage: "Mains — General Knowledge & Current Affairs (30 Q, 60 marks)", perQ: 2, topics: { "ga-economy": 15, "ga-banking": 10, "ga-insurance": 5 } },
      { stage: "Mains — Data Analysis & Interpretation (30 Q, 90 marks)", perQ: 3, topics: { "quant-di": 22, "quant-arith": 4, "quant-misc": 4 } },
      { stage: "Mains — Insurance & Financial Market Awareness (30 Q, 60 marks)", perQ: 2, topics: { "ga-insurance": 22, "ga-economy": 8 } },
      { stage: "Mains — Descriptive English (2 Q, 25 marks, qualifying)", perQ: 12.5, topics: { "eng-descriptive": 2 } },
    ],
    salary: "AAO basic pay ₹53,600 → about ₹88,000–92,000 gross a month in a metro, plus LIC benefits.",
    tips: [
      "Prelims is the same English/Reasoning/Quant you already prepare for bank exams.",
      "Mains has 120 marks of GA + Insurance awareness — learn the insurance chapter well and read business news daily.",
    ],
  },
];
export const EXAM = Object.fromEntries(EXAMS.map((e) => [e.id, e])) as Record<ExamId, Exam>;

export type WeightedTopic = { topicId: string; subject: SubjectId; weight: number; stage: string; priority: "high" | "medium" | "low" };

/** All topics of an exam with weight and a priority band (top third = high chance of being asked). */
export function examTopics(examId: ExamId): WeightedTopic[] {
  const exam = EXAM[examId];
  const rows: WeightedTopic[] = [];
  for (const w of exam.weights) for (const [topicId, weight] of Object.entries(w.topics)) {
    const t = TOPIC[topicId];
    if (!t) continue;
    rows.push({ topicId, subject: t.subject, weight, stage: w.stage, priority: "low" });
  }
  // priority bands are ranked within each stage (a 25-Q prelims topic must not outrank every mains topic)
  for (const w of exam.weights) {
    const stageRows = rows.filter((r) => r.stage === w.stage);
    // relative to the stage's average topic weight: ≥ 1.15× average = high chance, ≥ 0.75× = medium
    const avg = stageRows.reduce((s, r) => s + r.weight, 0) / (stageRows.length || 1);
    for (const r of stageRows) r.priority = r.weight >= avg * 1.15 ? "high" : r.weight >= avg * 0.75 ? "medium" : "low";
  }
  return rows;
}

/** One row per topic: weights of all stages added up, best priority kept (used for planning and readiness). */
export function examTopicsMerged(examId: ExamId): WeightedTopic[] {
  const rank = { high: 3, medium: 2, low: 1 } as const;
  const m = new Map<string, WeightedTopic>();
  for (const r of examTopics(examId)) {
    const cur = m.get(r.topicId);
    if (!cur) m.set(r.topicId, { ...r });
    else { cur.weight += r.weight; if (rank[r.priority] > rank[cur.priority]) cur.priority = r.priority; }
  }
  return [...m.values()];
}

/** Whether an exam includes bank-style aptitude (daily quant/reasoning drill). */
export const hasAptitude = (examId: ExamId) => examTopics(examId).some((t) => t.subject === "quant" || t.subject === "reasoning");

/**
 * Topics of several exams prepared together. Each exam's weights are scaled to a share of 100 first
 * (so a 150-question paper does not drown a 50-question one), then shared topics add up — a topic
 * asked in both exams rises to the top of the study order.
 */
export function examTopicsFor(ids: ExamId[]): WeightedTopic[] {
  const list = [...new Set(ids)].filter((x) => x in EXAM);
  if (list.length <= 1) return examTopicsMerged(list[0] ?? "ibps-so-it");
  const rank = { high: 3, medium: 2, low: 1 } as const;
  const m = new Map<string, WeightedTopic>();
  for (const id of list) {
    const rows = examTopicsMerged(id);
    const tot = rows.reduce((a, r) => a + r.weight, 0) || 1;
    for (const r of rows) {
      const w = (r.weight / tot) * 100;
      const cur = m.get(r.topicId);
      if (!cur) m.set(r.topicId, { ...r, weight: w, stage: EXAM[id].short });
      else { cur.weight += w; cur.stage = `${cur.stage} + ${EXAM[id].short}`; if (rank[r.priority] > rank[cur.priority]) cur.priority = r.priority; }
    }
  }
  return [...m.values()].map((r) => ({ ...r, weight: Math.round(r.weight * 100) / 100 }));
}
