/**
 * Passing (qualifying) marks, previous cut-offs and selection targets per exam and category.
 * Figures are the most recent published/reported values (collected Dec 2026). Coaching sites sometimes
 * disagree — where they do, the note says so and the target uses the HIGHER figure to stay safe.
 * Always confirm with the official notice (links in `sources`).
 */
import type { ExamId } from "./exams";

export type CategoryId = "general" | "ews" | "obc-ncl" | "sc" | "st";
export const CATEGORY_ORDER: CategoryId[] = ["general", "ews", "obc-ncl", "sc", "st"];
export const CATEGORY_LABEL: Record<CategoryId, string> = { general: "General (UR)", ews: "EWS", "obc-ncl": "OBC-NCL", sc: "SC", st: "ST" };

export type CutoffTable = {
  title: string;
  /** maximum marks of this stage */
  outOf: number;
  /** column headings (e.g. years / posts) */
  cols: string[];
  rows: Record<CategoryId, (number | null)[]>;
  note?: string;
};
export type Target = {
  stage: string;
  /** what to aim for, per category (marks out of `outOf`) */
  outOf: number;
  aim: Record<CategoryId, number>;
  /** the same target in correct answers, when that is easier to think about */
  how: string;
};
export type ExamCutoffs = {
  /** the rule that decides pass/fail (qualifying minimums etc.) */
  passing: string[];
  tables: CutoffTable[];
  targets: Target[];
  sources: { label: string; url: string }[];
};

export const CUTOFFS: Partial<Record<ExamId, ExamCutoffs>> = {
  "ibps-so-it": {
    passing: [
      "Prelims: clear the sectional cut-off in each of the 4 tests AND the overall cut-off. Prelims marks are NOT added to the final merit.",
      "Mains: clear the minimum in Professional Knowledge (merit) and in each qualifying test (English, Reasoning, Quant, descriptive English). Only PK marks count for merit.",
      "Interview: minimum 40% (35% for SC/ST/OBC/PwBD) as per IBPS rules. Final merit = Mains 80 : Interview 20, out of 100.",
      "Negative marking: −¼ of the question's marks for every wrong answer (−0.25 for 1-mark, −0.50 for 2-mark PK questions). Unattempted = 0.",
    ],
    tables: [
      { title: "Prelims cut-off — IT Officer (overall)", outOf: 125, cols: ["2026 (CRP-SPL-XVI)", "2025"],
        rows: { general: [75.5, 58.25], ews: [70.75, 55], "obc-ncl": [74.5, 58.25], sc: [67.25, 58.25], st: [56.5, 48.63] },
        note: "2026 figures are as reported by coaching sites from the IBPS notice image — verify on ibps.in." },
      { title: "Mains cut-off — IT Officer (2025, old pattern: PK 60 Q × 1 mark)", outOf: 60, cols: ["2025 overall", "2025 PK sectional"],
        rows: { general: [23.25, 17.5], ews: [21, 17.5], "obc-ncl": [21.5, 13.25], sc: [14.75, 13.25], st: [15.25, 13.25] },
        note: "From 2026 the Mains PK paper is 50 Q × 2 marks = 100. The 2025 cut-off ≈ 36–39% of the paper for General/OBC; 2026 Mains cut-offs are awaited." },
      { title: "Final cut-off — IT Officer (Mains 80 + Interview 20)", outOf: 100, cols: ["2025", "2024"],
        rows: { general: [58.67, 47], ews: [52.67, 42], "obc-ncl": [50.27, 40.4], sc: [42.33, 37.33], st: [41.67, 33.8] },
        note: "Reported final (minimum) scores of selected candidates. Sources differ for older years — confirm on ibps.in." },
    ],
    targets: [
      { stage: "Prelims", outOf: 125, aim: { general: 88, ews: 84, "obc-ncl": 86, sc: 78, st: 68 },
        how: "OBC: about 86/125 — e.g. English 17/25, Reasoning 18/25, Quant 17/25 and PK 17 correct × 2 = 34/50, with very few wrong answers." },
      { stage: "Mains — Professional Knowledge", outOf: 100, aim: { general: 55, ews: 52, "obc-ncl": 52, sc: 45, st: 45 },
        how: "OBC: about 52/100 — roughly 28 correct out of 50 with no more than 4–5 wrong (each wrong costs 0.5). Also clear every qualifying test (aim 40%+ in each)." },
      { stage: "Final (Mains 80 : Interview 20)", outOf: 100, aim: { general: 62, ews: 56, "obc-ncl": 55, sc: 47, st: 46 },
        how: "OBC: final ≈ 55/100 — e.g. Mains PK 52% (→ 41.6 of 80) + Interview 65% (→ 13 of 20) = 54.6." },
    ],
    sources: [
      { label: "IBPS (official)", url: "https://www.ibps.in" },
      { label: "Mahendras — IBPS SO cut-off", url: "https://www.mahendras.org/blogs/ibps-so-cut-off" },
      { label: "Oliveboard — IT Officer cut-off", url: "https://www.oliveboard.in/blog/ibps-so-it-officer-cut-off/" },
    ],
  },
  "ugc-net-cs": {
    passing: [
      "Minimum aggregate to be considered (Paper 1 + Paper 2 together, out of 300): General/EWS 40% = 120 marks; OBC-NCL, SC, ST, PwD 35% = 105 marks.",
      "Of the candidates who appear in both papers, only about the top 6% (decided subject- and category-wise among those above the minimum) are declared qualified for Assistant Professor; JRF goes to a smaller top group — so the real cut-off is much higher than the minimum.",
      "Every question carries 2 marks; there is NO negative marking — attempt all 150 questions.",
    ],
    tables: [
      { title: "Computer Science (087) cut-off — December 2025", outOf: 300, cols: ["JRF", "Assistant Professor"],
        rows: { general: [186, 158], ews: [172, 144], "obc-ncl": [172, 142], sc: [158, 136], st: [160, 136] },
        note: "Another source reports General 192 / 162 and OBC-NCL 176 / 146 for the same session — the targets below use the higher figures." },
    ],
    targets: [
      { stage: "Assistant Professor (both papers, out of 300)", outOf: 300, aim: { general: 170, ews: 156, "obc-ncl": 156, sc: 146, st: 146 },
        how: "OBC: about 156/300 = 78 correct out of 150 — e.g. Paper 1: 34/50 and Paper 2: 44/100." },
      { stage: "JRF (both papers, out of 300)", outOf: 300, aim: { general: 200, ews: 186, "obc-ncl": 186, sc: 170, st: 170 },
        how: "OBC: about 186/300 = 93 correct out of 150 — e.g. Paper 1: 38/50 and Paper 2: 55/100." },
    ],
    sources: [
      { label: "NTA UGC NET (official)", url: "https://ugcnet.nta.ac.in" },
      { label: "PW — UGC NET CS cut-off", url: "https://www.pw.live/ugc-net/exams/ugc-net-computer-science-cut-off" },
    ],
  },
  "ibps-po": {
    passing: [
      "Prelims: clear each section's cut-off and the overall cut-off (qualifying only).",
      "Mains: sectional + overall cut-off in the objective paper, and the minimum in descriptive English. Final merit = Mains 80 : Interview 20.",
      "Negative marking: −¼ of the question's marks for every wrong answer.",
    ],
    tables: [
      { title: "IBPS PO — reported cut-offs (General)", outOf: 100, cols: ["2025 Prelims (out of 100)", "2025 Final (out of 100)"],
        rows: { general: [49.21, 46.11], ews: [null, null], "obc-ncl": [49.21, null], sc: [null, null], st: [null, null] },
        note: "Only these values were found in reliable reports; check the full category-wise PDF on ibps.in. SBI PO and RRB PO have their own cut-offs." },
    ],
    targets: [
      { stage: "Prelims (100 Q, 100 marks)", outOf: 100, aim: { general: 65, ews: 62, "obc-ncl": 62, sc: 55, st: 50 },
        how: "OBC: about 62/100 — English 20/30, Quant 21/35, Reasoning 22/35 with few wrong answers." },
      { stage: "Mains objective (200 marks, approx.)", outOf: 200, aim: { general: 90, ews: 85, "obc-ncl": 85, sc: 75, st: 70 },
        how: "OBC: about 85/200 — Reasoning & CA 28/60, GA 22/40, English 18/40, DI 20/60 (+ clear the descriptive paper)." },
    ],
    sources: [
      { label: "IBPS (official)", url: "https://www.ibps.in" },
      { label: "Mahendras — IBPS PO cut-off", url: "https://www.mahendras.org/blogs/ibps-po-cut-off" },
    ],
  },
  "sbi-so-it": {
    passing: [
      "Aptitude sections (Reasoning, Quant, English) are usually qualifying; merit is decided by Professional Knowledge and the interview.",
      "Negative marking: −¼ of the question's marks for every wrong answer.",
      "Cut-offs are published only after each recruitment — aim for the same level as IBPS SO IT (about 50%+ in Professional Knowledge).",
    ],
    tables: [], targets: [],
    sources: [{ label: "SBI careers (official)", url: "https://sbi.co.in/web/careers" }],
  },
  "lic-aao": {
    passing: [
      "Prelims is qualifying (English marks are not counted in the total).",
      "Mains: clear the sectional minimum and be high enough in the merit list; descriptive English is qualifying.",
      "Negative marking: −¼ of the question's marks for every wrong answer.",
    ],
    tables: [], targets: [],
    sources: [{ label: "LIC careers (official)", url: "https://licindia.in/careers" }],
  },
  "ssc-cgl": {
    passing: [
      "Minimum qualifying marks in Tier 1 and in each Tier 2 module: General 30%, OBC/EWS 25%, all others 20% — then selection is by Tier 2 merit (390 marks) and post preference.",
      "Tier 1: −0.50 for a wrong answer (2-mark questions); Tier 2: −1 for a wrong answer (3-mark questions). Computer module and DEST are qualifying only.",
      "Cut-offs are declared post-wise and category-wise after each tier — Inspector/ASO posts need a much higher Tier 2 score than the qualifying minimum.",
    ],
    tables: [], targets: [],
    sources: [{ label: "SSC (official)", url: "https://ssc.gov.in" }],
  },
  "ibps-clerk": {
    passing: [
      "Prelims is qualifying with sectional and overall cut-offs set STATE-WISE and category-wise; Mains marks alone decide selection (no interview).",
      "Negative marking: −¼ of the question's marks for every wrong answer.",
      "You must also clear the language proficiency test of your state (unless you studied that language in 10th/12th).",
    ],
    tables: [], targets: [],
    sources: [{ label: "IBPS (official)", url: "https://www.ibps.in" }],
  },
  "rrb-ntpc": {
    passing: [
      "Minimum marks to be considered in each CBT: UR/EWS 40%, OBC-NCL 30%, SC 30%, ST 25% (2% lower for PwBD) — then shortlisting by merit, post-wise.",
      "Negative marking: −⅓ mark for each wrong answer in both CBTs.",
      "Station Master and Traffic Assistant also need the CBAT (minimum T-score 42); typist posts a typing test.",
    ],
    tables: [], targets: [],
    sources: [{ label: "RRB apply portal (official)", url: "https://www.rrbapply.gov.in" }],
  },
  "gate-cse": {
    passing: [
      "Qualifying marks (out of 100) for CSE in GATE 2026: General 30, OBC-NCL/EWS 27, SC/ST/PwD 20. Qualifying only makes the score valid — admissions and PSU calls need much higher marks.",
      "MCQ: 1-mark wrong = −⅓, 2-mark wrong = −⅔. MSQ and NAT: no negative marking, no partial credit.",
      "GATE score (out of 1000) is normalised across sessions; it stays valid for 3 years.",
    ],
    tables: [
      { title: "GATE CSE qualifying cut-off", outOf: 100, cols: ["2026"],
        rows: { general: [30], ews: [27], "obc-ncl": [27], sc: [20], st: [20] },
        note: "As reported with the GATE 2026 results (IIT Guwahati). Verify each year on the organising institute's site." },
    ],
    targets: [
      { stage: "M.Tech CSE at NITs / newer IITs (approx.)", outOf: 100, aim: { general: 55, ews: 48, "obc-ncl": 48, sc: 35, st: 30 },
        how: "OBC: about 48/100 — GA 11/15 + Engineering Maths 9/13 + about 28/72 in CS core." },
      { stage: "M.Tech CSE at older IITs (approx.)", outOf: 100, aim: { general: 65, ews: 58, "obc-ncl": 58, sc: 45, st: 40 },
        how: "OBC: about 58/100 — GA 12/15 + EM 10/13 + about 36/72 in CS core. Admission cut-offs vary by IIT and year (COAP rounds)." },
    ],
    sources: [
      { label: "GATE 2027 (IIT Madras)", url: "https://gate2027.iitm.ac.in" },
      { label: "GATE 2026 cut-off page (IIT Guwahati)", url: "https://gate2026.iitg.ac.in/cut-off.html" },
    ],
  },
};
