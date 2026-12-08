/**
 * When each exam usually happens in a year (months of recent cycles). Official dates move every year — the UI
 * always says "expected" and links the official site. Months are 1–12; an event with `to` < `from` runs over New Year.
 */
import type { ExamId } from "./exams";

export type CalKind = "notify" | "exam" | "result" | "interview";
export type CalEvent = { from: number; to: number; kind: CalKind; what: string };
export type ExamCalendar = {
  /** how often the exam is held */
  frequency: "twice" | "yearly" | "irregular";
  /** plain-words summary */
  note: string;
  events: CalEvent[];
  /** months from notification to joining / first income (typical) */
  monthsToJob: number;
};

export const CAL_KIND: Record<CalKind, { en: string; hi: string; tone: string }> = {
  notify: { en: "Notification / apply", hi: "Notification / आवेदन", tone: "bg-sky-500/20 text-sky-800 dark:text-sky-200" },
  exam: { en: "Exam", hi: "परीक्षा", tone: "bg-accent/25 text-fg" },
  interview: { en: "Interview / DV", hi: "Interview / DV", tone: "bg-warn/25 text-fg" },
  result: { en: "Result / joining", hi: "Result / joining", tone: "bg-ok/25 text-fg" },
};

export const CALENDAR: Record<ExamId, ExamCalendar> = {
  "ibps-so-it": { frequency: "yearly", monthsToJob: 10, note: "Every year (IBPS calendar): apply July, Prelims August, Mains November, interview Jan–Feb, allotment around April.",
    events: [
      { from: 7, to: 7, kind: "notify", what: "IBPS SO notification + apply" },
      { from: 8, to: 8, kind: "exam", what: "IBPS SO Prelims" },
      { from: 11, to: 11, kind: "exam", what: "IBPS SO Mains" },
      { from: 1, to: 2, kind: "interview", what: "IBPS SO interview" },
      { from: 4, to: 4, kind: "result", what: "IBPS SO final result / allotment" },
    ] },
  "sbi-so-it": { frequency: "irregular", monthsToJob: 5, note: "Not on a fixed calendar — SBI notifies Systems officer posts once every year or two, often with a short window. Keep checking sbi.co.in/careers.", events: [] },
  "ugc-net-cs": { frequency: "twice", monthsToJob: 2, note: "Twice a year (NTA): June cycle (apply March–April) and December cycle (apply September–October); result about 1–2 months after the exam.",
    events: [
      { from: 3, to: 4, kind: "notify", what: "UGC NET June cycle — apply" },
      { from: 6, to: 6, kind: "exam", what: "UGC NET June exam" },
      { from: 7, to: 8, kind: "result", what: "UGC NET June result" },
      { from: 9, to: 10, kind: "notify", what: "UGC NET December cycle — apply" },
      { from: 12, to: 1, kind: "exam", what: "UGC NET December exam" },
      { from: 2, to: 2, kind: "result", what: "UGC NET December result" },
    ] },
  "gate-cse": { frequency: "yearly", monthsToJob: 8, note: "Once a year: registration August–October, exam in February, result in March (M.Tech admissions April–July).",
    events: [
      { from: 8, to: 10, kind: "notify", what: "GATE registration" },
      { from: 2, to: 2, kind: "exam", what: "GATE exam" },
      { from: 3, to: 3, kind: "result", what: "GATE result" },
    ] },
  "isro-cs": { frequency: "irregular", monthsToJob: 9, note: "Irregular — ICRB notifications do not come every year.", events: [] },
  "ibps-po": { frequency: "yearly", monthsToJob: 9, note: "IBPS PO every year: apply July–August, Prelims August–October, Mains October–November, interview January–February. SBI PO has its own cycle (notification often around year-end).",
    events: [
      { from: 7, to: 8, kind: "notify", what: "IBPS PO / RRB PO apply" },
      { from: 8, to: 10, kind: "exam", what: "Bank PO Prelims" },
      { from: 10, to: 11, kind: "exam", what: "Bank PO Mains" },
      { from: 1, to: 2, kind: "interview", what: "Bank PO interview" },
      { from: 3, to: 4, kind: "result", what: "Bank PO final result / allotment" },
    ] },
  "lic-aao": { frequency: "irregular", monthsToJob: 6, note: "Irregular (recent cycles 2023 and 2025) — notification mid-year, Prelims a few months later.", events: [] },
  "ssc-cgl": { frequency: "yearly", monthsToJob: 12, note: "Every year (SSC calendar): notification June–July, Tier 1 August–September, Tier 2 November–January, final result February–April.",
    events: [
      { from: 6, to: 7, kind: "notify", what: "SSC CGL notification + apply" },
      { from: 8, to: 9, kind: "exam", what: "SSC CGL Tier 1" },
      { from: 11, to: 1, kind: "exam", what: "SSC CGL Tier 2" },
      { from: 2, to: 4, kind: "result", what: "SSC CGL final result" },
    ] },
  "ibps-clerk": { frequency: "yearly", monthsToJob: 9, note: "Every year (IBPS calendar): apply July–August, Prelims October, Mains November–December, allotment around March–April.",
    events: [
      { from: 7, to: 8, kind: "notify", what: "IBPS Clerk apply" },
      { from: 10, to: 10, kind: "exam", what: "IBPS Clerk Prelims" },
      { from: 11, to: 12, kind: "exam", what: "IBPS Clerk Mains" },
      { from: 3, to: 4, kind: "result", what: "IBPS Clerk allotment" },
    ] },
  "rrb-ntpc": { frequency: "yearly", monthsToJob: 15, note: "RRB annual calendar: graduate NTPC notification July–September; CBT 1 and CBT 2 follow over the next year; joining often 12–18 months after applying.",
    events: [
      { from: 7, to: 9, kind: "notify", what: "RRB NTPC notification + apply" },
      { from: 2, to: 4, kind: "exam", what: "RRB NTPC CBT 1 (next year)" },
      { from: 6, to: 8, kind: "exam", what: "RRB NTPC CBT 2" },
    ] },
};

/** Months (1–12) an event covers. */
export const monthsOf = (e: CalEvent) => {
  const out: number[] = [];
  for (let m = e.from; ; m = (m % 12) + 1) { out.push(m); if (m === e.to) break; }
  return out;
};

const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monthName = (m: number) => MONTH[(m - 1) % 12]!;

export type Upcoming = { examId: ExamId; ev: CalEvent; year: number; month: number; key: string };

/** The next `months` calendar months from `today` ("YYYY-MM-DD") with every expected event of the given exams. */
export function upcomingEvents(examIds: ExamId[], today: string, months = 15): Upcoming[] {
  const y0 = Number(today.slice(0, 4));
  const m0 = Number(today.slice(5, 7));
  const out: Upcoming[] = [];
  for (const id of examIds) {
    for (const ev of CALENDAR[id].events) {
      // the first window (start month) that has not finished yet
      for (let k = -12; k < months; k++) {
        const abs = m0 - 1 + k;
        const year = y0 + Math.floor(abs / 12);
        const month = (((abs % 12) + 12) % 12) + 1;
        if (month !== ev.from) continue;
        const span = monthsOf(ev).length;
        if (k + span - 1 < 0) continue; // already over
        if (k >= months) continue;
        out.push({ examId: id, ev, year, month, key: `${id}|${ev.what}|${year}` });
      }
    }
  }
  return out.sort((a, b) => a.year - b.year || a.month - b.month || a.examId.localeCompare(b.examId));
}
