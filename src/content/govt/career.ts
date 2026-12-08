/**
 * The student's job plan: which exams to prepare together, when they usually happen, and what they pay.
 * Dates are the usual months of recent cycles — every notification can move them, so the UI says "expected".
 */
import type { ExamId } from "./exams";

export type PlanRole = "main" | "together" | "free" | "optional";
export type CareerExam = { examId: ExamId; role: PlanRole; when: string; why: string; resultBy: string };

/** Recommended set for an M.Sc. CS candidate who wants a ₹35,000+ government job as early as possible. */
export const CAREER_EXAMS: CareerExam[] = [
  { examId: "ugc-net-cs", role: "together", when: "June 2027 cycle (apply ~April–May) and December 2027 cycle", resultBy: "Result about 1–2 months after the exam — the earliest income: JRF ₹37,000 a month",
    why: "Its biggest units (DBMS, networks, OS, software engineering, data structures, security) are the same CS syllabus as IBPS SO — about 40–45% of Paper 2 marks; the rest (TOC, compilers, AI, graphics, discrete maths, Paper 1) is extra. Two attempts a year, no negative marking, no upper age limit for Assistant Professor." },
  { examId: "ibps-so-it", role: "main", when: "Notification ~July 2027 · Prelims ~August · Mains ~November · Interview Jan–Feb 2028", resultBy: "Final result ~March 2028, joining 2028",
    why: "Your strongest exam: Professional Knowledge is exactly your M.Sc. subjects, and IT officer vacancies come every year." },
  { examId: "sbi-so-it", role: "free", when: "Whenever SBI notifies Assistant Manager (Systems) — often with only a few weeks' notice", resultBy: "Usually 3–5 months from notification to result",
    why: "Same Professional Knowledge syllabus as IBPS SO — zero extra study, only apply on time." },
  { examId: "ibps-po", role: "optional", when: "SBI PO notification ~early 2027 · IBPS PO / RRB PO Prelims ~Aug–Oct 2027", resultBy: "SBI PO final ~mid-2027 (if notified early); IBPS PO ~March 2028",
    why: "The most vacancies (thousands every year). Prelims is the same English/Reasoning/Quant as IBPS SO; Mains adds General/Banking Awareness (40 Q) — this app now covers its static part." },
  { examId: "lic-aao", role: "optional", when: "Irregular (recent cycles 2023, 2025) — prepare when the notification comes", resultBy: "About 4–6 months from notification",
    why: "₹88,000+ salary; Prelims is the same aptitude; Mains needs Insurance & Financial awareness (covered here)." },
  { examId: "gate-cse", role: "optional", when: "GATE 2027 registration has closed (Aug–Oct 2026) — consider GATE 2028 only for M.Tech", resultBy: "—",
    why: "For an M.Sc. CS, GATE mainly opens M.Tech admission; most PSU jobs through GATE ask for a B.E./B.Tech. Not needed for your 2027 job target." },
];

export const ROLE_LABEL: Record<PlanRole, { en: string; hi: string; tone: string }> = {
  main: { en: "Main exam", hi: "मुख्य परीक्षा", tone: "bg-accent text-accent-fg" },
  together: { en: "Prepare together", hi: "साथ में तैयारी", tone: "bg-ok/15 text-ok ring-1 ring-ok/40" },
  free: { en: "Free with the main exam", hi: "मुख्य के साथ मुफ़्त", tone: "bg-sky-500/15 text-sky-700 ring-1 ring-sky-500/40 dark:text-sky-300" },
  optional: { en: "Optional", hi: "वैकल्पिक", tone: "bg-panel-2 text-muted ring-1 ring-border" },
};

/** The study phases from today to a job. */
export const CAREER_PHASES: { title: string; when: string; points: string[] }[] = [
  { title: "Phase 1 — Core CS + daily aptitude", when: "Dec 2026 – Mar 2027",
    points: ["Learn every CS chapter once in the merged IBPS SO + NET order (one chapter a day, 5 hours a day).", "Daily: English, Reasoning and Quant practice in the Prelims session + NET Paper 1 block.", "Weekly tests every 7th day; keep the mistake notebook."] },
  { title: "Phase 2 — UGC NET June 2027", when: "Apr – Jun 2027",
    points: ["Apply for UGC NET (June cycle) as soon as the form opens.", "Last 4 weeks: one full NET mock (Paper 1 + Paper 2) every day, NET-only revision of Paper 1.", "Target: 156+/300 for Assistant Professor, 186+ for JRF (OBC-NCL)."] },
  { title: "Phase 3 — Bank exams", when: "Jul – Nov 2027",
    points: ["Apply for IBPS SO IT (and IBPS PO / RRB PO if you chose them) in July–August.", "Prelims sprint: a full Prelims mock every day for the last 3 weeks.", "Between Prelims and Mains: Mains PK papers daily (+ GA for PO)."] },
  { title: "Phase 4 — Interviews and second attempts", when: "Dec 2027 – Mar 2028",
    points: ["UGC NET December 2027 cycle if June did not give JRF.", "Bank interviews (Jan–Feb): banking awareness, your M.Sc. project, current tech (UPI, cyber security, AI).", "Keep OBC-NCL certificate (central format, current year), photos and marksheets ready."] },
];
