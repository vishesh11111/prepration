/**
 * Government CS/IT exams: pattern, stages, OBC-specific rules and topic weightage.
 *
 * Weightage = typical number of questions (or marks for GATE) per topic, estimated from recent previous-year papers
 * and published paper analyses. Every year varies, and patterns/fees/age limits change with each notification —
 * the UI always tells the student to verify against the official notification.
 */
import { TOPIC, type SubjectId } from "./topics";

export type Section = { name: string; questions: number; marks: number; minutes?: number };
/** negative = fraction of a question's marks lost per wrong answer in this stage (overrides the exam's) */
export type Stage = { name: string; sections: Section[]; minutes: number; note?: string; negative?: number };
export type ExamId = "ibps-so-it" | "gate-cse" | "isro-cs" | "ugc-net-cs" | "ibps-po" | "sbi-so-it" | "lic-aao" | "ssc-cgl" | "ibps-clerk" | "rrb-ntpc";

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
  weights: { stage: string; topics: Record<string, number>; /** marks per question in this stage (omit when `unit` is "marks") */ perQ?: number; /** negative fraction for this stage when it differs from the exam's */ negative?: number }[];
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
  {
    id: "ssc-cgl", name: "SSC CGL — Combined Graduate Level (Inspector, ASO, Auditor, Tax Assistant …)", short: "SSC CGL", body: "Staff Selection Commission (SSC)",
    post: "Group B and C posts in central ministries and departments — Inspector (Income Tax / CGST / Customs / Excise), Assistant Section Officer, Auditor, Accountant, Sub-Inspector (CBI/NIA), Tax Assistant, Upper Division Clerk and more",
    site: "https://ssc.gov.in", unit: "questions", negative: 0.25,
    stages: [
      { name: "Tier 1 (qualifying)", minutes: 60, negative: 0.25, note: "Computer-based, 100 Q / 200 marks / 60 min; −0.50 for each wrong answer. Tier 1 only shortlists for Tier 2 — its marks are not added to the final merit (recent pattern; verify in the notification).", sections: [
        { name: "General Intelligence & Reasoning", questions: 25, marks: 50 },
        { name: "General Awareness", questions: 25, marks: 50 },
        { name: "Quantitative Aptitude", questions: 25, marks: 50 },
        { name: "English Comprehension", questions: 25, marks: 50 },
      ] },
      { name: "Tier 2 — Paper I (all posts)", minutes: 150, negative: 1 / 3, note: "Every question 3 marks, −1 for a wrong answer in Sections I and II and in the Computer module. Section I (Maths + Reasoning) 60 min, Section II (English + GA) 60 min, Section III (Computer 15 min + Data Entry Speed Test 15 min). Computer and DEST are qualifying; final merit = Maths + Reasoning + English + GA (390 marks). Paper II (Statistics, for JSO) and Paper III (General Studies — Finance & Economics, for AAO) are extra papers for those posts only.", sections: [
        { name: "Section I — Mathematical Abilities", questions: 30, marks: 90 },
        { name: "Section I — Reasoning & General Intelligence", questions: 30, marks: 90 },
        { name: "Section II — English Language & Comprehension", questions: 45, marks: 135 },
        { name: "Section II — General Awareness", questions: 25, marks: 75 },
        { name: "Section III — Computer Knowledge (qualifying)", questions: 20, marks: 60 },
      ] },
      { name: "Document verification / skill test", minutes: 0, note: "Data Entry Speed Test (2,000 key depressions in 15 min) for all; CPT for ASO-type posts; physical standards for Inspector/SI posts. No interview.", sections: [] },
    ],
    eligibility: [
      "Bachelor's degree in any discipline from a recognised university (final-year students can apply if they graduate by the cut-off date).",
      "Age depends on the post: most posts 18–27 or 20–30; some (e.g. ASO in some ministries, Inspector posts) 18–30/32 — counted on 1 August of the exam year (recent notifications).",
      "No minimum percentage (Statistical Investigator / JSO posts need Statistics or Maths in graduation/12th).",
    ],
    obc: [
      "Age relaxation +3 years for OBC-NCL (SC/ST +5, PwBD +10; ex-servicemen as per rules).",
      "Women, SC, ST, PwBD and ex-servicemen do not pay the fee; OBC pays the normal ₹100.",
      "Central-format OBC-NCL certificate valid as per the notification.",
    ],
    timeline: "SSC calendar: notification usually June–July · Tier 1 August–September · Tier 2 November–January · final result about February–April of the next year.",
    weights: [
      { stage: "Tier 1 — Reasoning, GA, Quant, English (100 Q, 200 marks)", perQ: 2, negative: 0.25, topics: {
        "reason-verbal": 10, "reason-misc": 8, "apt-spatial": 7,
        "gs-polity": 4, "gs-history": 4, "gs-geography": 4, "gs-science": 5, "gs-static": 5, "ga-economy": 3,
        "quant-adv": 10, "quant-arith": 8, "quant-misc": 4, "quant-tsd": 2, "quant-di": 1,
        "eng-grammar": 17, "eng-rc": 8,
      } },
      { stage: "Tier 2 — Maths + Reasoning (60 Q, 180 marks)", perQ: 3, negative: 1 / 3, topics: {
        "quant-adv": 12, "quant-arith": 10, "quant-misc": 4, "quant-tsd": 2, "quant-di": 2,
        "reason-verbal": 12, "reason-misc": 10, "apt-spatial": 5, "reason-puzzle": 3,
      } },
      { stage: "Tier 2 — English + General Awareness (70 Q, 210 marks)", perQ: 3, negative: 1 / 3, topics: {
        "eng-grammar": 30, "eng-rc": 15,
        "gs-polity": 4, "gs-history": 4, "gs-geography": 4, "gs-science": 5, "gs-static": 5, "ga-economy": 3,
      } },
      { stage: "Tier 2 — Computer Knowledge (20 Q, 60 marks, qualifying)", perQ: 3, negative: 1 / 3, topics: {
        "web-basics": 7, "sec-threats": 5, "cn-models": 3, "coa-arch": 3, "os-process": 2,
      } },
    ],
    salary: "Pay Level 4–8 (basic ₹25,500–₹47,600). The popular posts — Inspector (Income Tax / CGST / Customs), Assistant Section Officer — are Level 7: basic ₹44,900 → about ₹70,000–80,000 gross a month in a big city. Level 4–5 posts (Tax Assistant, UDC) start around ₹40,000–50,000 gross.",
    tips: [
      "Tier 1 is only a filter — Tier 2 decides the post. In Tier 2 every wrong answer costs 1 mark: attempt only what you are sure of.",
      "English carries 135 of 390 merit marks — daily vocabulary (synonyms, idioms, one-word substitution) and grammar practice pays the most.",
      "Advanced maths (algebra, geometry, trigonometry) is about 40% of SSC maths — bank exams don't ask it, so give it extra time.",
      "General Awareness = static GS (polity, history, geography, science, static GK) + 6 months of current affairs.",
      "The Computer module is qualifying but easy marks for you as a CS student.",
    ],
  },
  {
    id: "ibps-clerk", name: "IBPS Clerk — Customer Service Associate (CRP CSA)", short: "IBPS Clerk", body: "Institute of Banking Personnel Selection (IBPS)",
    post: "Clerk / Customer Service Associate in public-sector banks — posting inside the state you apply for (SBI Clerk / Junior Associate is very similar)",
    site: "https://www.ibps.in", unit: "questions", negative: 0.25,
    stages: [
      { name: "Preliminary (qualifying)", minutes: 60, note: "Three sections of 20 minutes each; sectional + overall cut-off decided state-wise. −¼ for a wrong answer.", sections: [
        { name: "English Language", questions: 30, marks: 30, minutes: 20 },
        { name: "Numerical Ability", questions: 35, marks: 35, minutes: 20 },
        { name: "Reasoning Ability", questions: 35, marks: 35, minutes: 20 },
      ] },
      { name: "Mains", minutes: 160, note: "190 Q / 200 marks / 160 min; final merit is on Mains only (no interview). Recent IBPS Clerk pattern — verify in the notification.", sections: [
        { name: "General / Financial Awareness", questions: 50, marks: 50, minutes: 35 },
        { name: "General English", questions: 40, marks: 40, minutes: 35 },
        { name: "Reasoning Ability & Computer Aptitude", questions: 50, marks: 60, minutes: 45 },
        { name: "Quantitative Aptitude", questions: 50, marks: 50, minutes: 45 },
      ] },
      { name: "Language Proficiency Test", minutes: 0, note: "Qualifying test of the official language of the state you applied for (not needed if you studied that language in 10th/12th — proof required).", sections: [] },
    ],
    eligibility: [
      "Graduation in any discipline; working knowledge of computers.",
      "You must read, write and speak the official language of the state/UT you apply for.",
      "Age 20–28 years on the cut-off date in the notification (usually 1 August).",
    ],
    obc: ["Age relaxation +3 years for OBC-NCL (SC/ST +5, PwBD +10).", "Vacancies and cut-offs are state-wise — apply for the state whose language you know best.", "Central-format OBC-NCL certificate valid as per the notification."],
    timeline: "IBPS calendar: notification July–August · Prelims October · Mains November–December · provisional allotment around March–April of the next year.",
    weights: [
      { stage: "Prelims — English, Numerical, Reasoning (100 Q)", perQ: 1, topics: {
        "eng-grammar": 15, "eng-rc": 15,
        "quant-arith": 12, "quant-tsd": 6, "quant-di": 10, "quant-misc": 7,
        "reason-puzzle": 18, "reason-verbal": 9, "reason-misc": 8,
      } },
      { stage: "Mains — General / Financial Awareness (50 Q, 50 marks)", perQ: 1, topics: { "ga-banking": 22, "ga-economy": 18, "ga-insurance": 4, "gs-static": 6 } },
      { stage: "Mains — General English (40 Q, 40 marks)", perQ: 1, topics: { "eng-grammar": 18, "eng-rc": 22 } },
      { stage: "Mains — Reasoning & Computer Aptitude (50 Q, 60 marks)", perQ: 1.2, topics: {
        "reason-puzzle": 25, "reason-misc": 10, "reason-verbal": 5, "web-basics": 4, "sec-threats": 3, "cn-models": 2, "dbms-er": 1,
      } },
      { stage: "Mains — Quantitative Aptitude (50 Q, 50 marks)", perQ: 1, topics: { "quant-di": 20, "quant-arith": 16, "quant-tsd": 6, "quant-misc": 8 } },
    ],
    salary: "Basic pay ₹24,050 (12th Bipartite Settlement) → about ₹40,000–45,000 gross a month in a metro; promotion to officer after a few years.",
    tips: [
      "Same Prelims aptitude as Bank PO and IBPS SO — one preparation for all bank exams.",
      "No interview: Mains marks alone decide selection, so Mains GA (50 marks) is where toppers are separated.",
      "Fill the state carefully — you will work in that state and must clear its language test.",
    ],
  },
  {
    id: "rrb-ntpc", name: "RRB NTPC (Graduate) — Station Master, Goods Train Manager, Commercial Supervisor …", short: "RRB NTPC", body: "Railway Recruitment Boards (RRB)",
    post: "Non-technical graduate posts in Indian Railways — Station Master and Chief Commercial cum Ticket Supervisor (Level 6), Goods Train Manager, Junior Account Assistant cum Typist, Senior Clerk cum Typist (Level 5)",
    site: "https://www.rrbapply.gov.in", unit: "questions", negative: 1 / 3,
    stages: [
      { name: "CBT 1 (screening)", minutes: 90, note: "100 Q / 100 marks / 90 min; −⅓ for a wrong answer. Only shortlists for CBT 2 (15 × vacancies, post-wise).", sections: [
        { name: "General Awareness", questions: 40, marks: 40 },
        { name: "Mathematics", questions: 30, marks: 30 },
        { name: "General Intelligence & Reasoning", questions: 30, marks: 30 },
      ] },
      { name: "CBT 2", minutes: 90, note: "120 Q / 120 marks / 90 min; −⅓. Merit for the posts comes from CBT 2 (plus a qualifying typing test or computer-based aptitude test for some posts).", sections: [
        { name: "General Awareness", questions: 50, marks: 50 },
        { name: "Mathematics", questions: 35, marks: 35 },
        { name: "General Intelligence & Reasoning", questions: 35, marks: 35 },
      ] },
      { name: "CBAT / typing skill test + document verification + medical", minutes: 0, note: "Station Master and Traffic Assistant need the Computer Based Aptitude Test (qualifying, minimum T-score 42); typist posts need a typing test.", sections: [] },
    ],
    eligibility: [
      "Graduation in any discipline (for typist posts, also typing in English/Hindi).",
      "Age 18–33 years on 1 January of the year after the notification (recent CEN; one-time relaxations sometimes extend this).",
      "Medical standard depends on the post (Station Master and Goods Train Manager need A2/B1 vision).",
    ],
    obc: ["Age relaxation +3 years for OBC-NCL (SC/ST +5, PwBD +10).", "Minimum marks in CBTs to be considered: UR/EWS 40%, OBC-NCL/SC 30%, ST 25% (2% lower for PwBD).", "Women, SC/ST, PwBD, ex-servicemen and minorities pay ₹250 (refunded on appearing); others ₹500 (₹400 refunded)."],
    timeline: "RRB annual calendar: NTPC graduate notification around July–September · CBT 1 a few months later · CBT 2 3–6 months after CBT 1 · joining often 12–18 months after the notification.",
    weights: [
      { stage: "CBT 1 — GA, Maths, Reasoning (100 Q)", perQ: 1, topics: {
        "gs-science": 10, "gs-history": 6, "gs-geography": 6, "gs-polity": 6, "gs-static": 8, "ga-economy": 4,
        "quant-arith": 12, "quant-adv": 8, "quant-misc": 5, "quant-tsd": 3, "quant-di": 2,
        "reason-verbal": 12, "reason-misc": 10, "apt-spatial": 4, "reason-puzzle": 4,
      } },
      { stage: "CBT 2 — GA, Maths, Reasoning (120 Q)", perQ: 1, topics: {
        "gs-science": 12, "gs-history": 8, "gs-geography": 8, "gs-polity": 8, "gs-static": 10, "ga-economy": 4,
        "quant-arith": 14, "quant-adv": 10, "quant-misc": 6, "quant-tsd": 3, "quant-di": 2,
        "reason-verbal": 14, "reason-misc": 12, "apt-spatial": 5, "reason-puzzle": 4,
      } },
    ],
    salary: "Level 6 (Station Master, Commercial cum Ticket Supervisor): basic ₹35,400 → about ₹55,000–60,000 gross; Level 5 (Goods Train Manager, JAA, Senior Clerk): basic ₹29,200 → about ₹45,000–50,000 gross, plus railway passes and quarters.",
    tips: [
      "General Awareness is 40–50% of the paper and science-heavy — learn the GS chapters well and read current affairs daily.",
      "No English section — good for students who are weaker in English.",
      "−⅓ per wrong answer: in CBT 2 an accurate 90 attempts beat 110 risky ones.",
      "Railway exams take long from notification to joining — prepare a bank or SSC exam alongside.",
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
