/**
 * Which government exams suit this student best: eligible exams ranked by how much of the syllabus they already
 * know (degree), how hard the competition is, pay, how often the exam is held and how fast it leads to a job.
 */
import { EXAM, EXAMS, examTopicsMerged, type ExamId } from "@/content/govt/exams";
import { CALENDAR } from "@/content/govt/calendar";
import { SUBJECT } from "@/content/govt/topics";
import { checkEligibility, isCsDegree, type Profile } from "./eligibility";

/** Typical monthly gross pay at joining (₹, metro) — 0 when the exam itself is not a job. */
export const GROSS: Record<ExamId, number> = {
  "ibps-so-it": 80000, "sbi-so-it": 85000, "ibps-po": 80000, "lic-aao": 88000, "isro-cs": 85000,
  "ssc-cgl": 55000, "rrb-ntpc": 45000, "ibps-clerk": 40000, "ugc-net-cs": 37000, "gate-cse": 0,
};

/** Competition: 1 = lakhs of applicants for few seats … 10 = qualifying exam with a fixed share passing. */
const EASE: Record<ExamId, number> = {
  "ugc-net-cs": 8, "ibps-so-it": 7, "sbi-so-it": 6, "ibps-clerk": 5, "lic-aao": 4, "ibps-po": 4, "ssc-cgl": 4, "rrb-ntpc": 4, "gate-cse": 3, "isro-cs": 2,
};

/** Exams that end in a permanent post (UGC NET gives a fellowship / eligibility, GATE an admission or PSU call). */
export const PERMANENT = new Set<ExamId>(["ibps-so-it", "sbi-so-it", "ibps-po", "lic-aao", "isro-cs", "ssc-cgl", "rrb-ntpc", "ibps-clerk"]);

const APT = new Set(["quant", "reasoning", "english", "paper1", "ga", "gs"]);

/** Share (0–100) of exam B's weighted syllabus that is also in exam A's syllabus. */
export function syllabusShare(a: ExamId, b: ExamId) {
  const aSet = new Set(examTopicsMerged(a).map((x) => x.topicId));
  const rows = examTopicsMerged(b);
  const tot = rows.reduce((s, x) => s + x.weight, 0) || 1;
  return Math.round((rows.filter((x) => aSet.has(x.topicId)).reduce((s, x) => s + x.weight, 0) / tot) * 100);
}

/** Share (0–100) of an exam's marks that come from computer-science subjects (what a CS degree already covers). */
export function csShare(id: ExamId) {
  const rows = examTopicsMerged(id);
  const tot = rows.reduce((s, x) => s + x.weight, 0) || 1;
  return Math.round((rows.filter((x) => !APT.has(x.subject) && SUBJECT[x.subject]).reduce((s, x) => s + x.weight, 0) / tot) * 100);
}

export type Tier = "best" | "good" | "optional";
export type Recommendation = {
  examId: ExamId;
  score: number;
  tier: Tier;
  status: "eligible" | "check";
  gross: number;
  monthsToJob: number;
  /** last cycle the student is age-eligible for, if limited */
  lastYear?: number;
  /** short reasons (English; the UI localises them) */
  reasons: string[];
};

/** Eligible exams, best first. `minPay` = the student's salary target per month. */
export function recommend(p: Profile, today: string, minPay = 35000): Recommendation[] {
  const cs = isCsDegree(p.degree);
  const out: Recommendation[] = [];
  for (const e of checkEligibility(p, today)) {
    if (e.status === "not-eligible") continue;
    const id = e.examId;
    const cal = CALENDAR[id];
    const share = csShare(id);
    const reasons: string[] = [];
    // fit: a CS graduate already knows the CS part; others are judged on the aptitude part only
    const fit = cs ? 15 + Math.round(share * 0.25) : Math.round((100 - share) * 0.4);
    if (cs && share >= 40) reasons.push(`${share}% of the marks are computer science you studied in your degree`);
    if (!cs && share === 0) reasons.push("Only aptitude, English and general awareness — no technical subject needed");
    const ease = EASE[id] * 3;
    if (EASE[id] >= 6) reasons.push("Smaller competition than the big general exams");
    const gross = GROSS[id];
    const pay = gross === 0 ? 0 : gross >= minPay ? 20 : 8;
    if (gross >= minPay) reasons.push(`Pay about ₹${gross.toLocaleString("en-IN")}+ a month — meets your ₹${minPay.toLocaleString("en-IN")} target`);
    else if (gross > 0) reasons.push(`Starting pay about ₹${gross.toLocaleString("en-IN")} — below your ₹${minPay.toLocaleString("en-IN")} target`);
    else reasons.push("Not a job by itself (admission / PSU route)");
    if (id === "ugc-net-cs") reasons.push("Fellowship (JRF) and Assistant Professor eligibility — not a permanent post by itself");
    const speed = Math.max(0, 15 - cal.monthsToJob);
    if (cal.monthsToJob <= 6) reasons.push(`Fast: about ${cal.monthsToJob} months from form to income`);
    const freq = cal.frequency === "twice" ? 10 : cal.frequency === "yearly" ? 8 : 3;
    if (cal.frequency === "twice") reasons.push("Held twice a year — two chances every year");
    if (cal.frequency === "irregular") reasons.push("Irregular notifications — apply whenever it comes");
    let score = fit + ease + pay + speed + freq;
    if (e.status === "check") { score -= 15; reasons.push("Check the degree condition before applying"); }
    if (e.lastYear !== undefined && e.lastYear - Number(today.slice(0, 4)) <= 1) { score += 5; reasons.push(`Age limit: last chance around ${e.lastYear} — don't miss it`); }
    out.push({ examId: id, score, tier: "optional", status: e.status, gross, monthsToJob: cal.monthsToJob, lastYear: e.lastYear, reasons });
  }
  out.sort((a, b) => b.score - a.score);
  out.forEach((r, i) => { r.tier = i < 2 ? "best" : i < 5 && r.gross >= minPay ? "good" : "optional"; });
  return out;
}

/** A ready plan from the ranking: the top exam as main + the next exams that share most of its syllabus (max 3). */
export function suggestedPlan(recs: Recommendation[]): { exam: ExamId; also: ExamId[] } | null {
  const top = recs.filter((r) => r.status === "eligible" && r.gross > 0);
  // the main exam (which sets the daily pattern) should lead to a permanent job
  const perm = top.findIndex((r) => PERMANENT.has(r.examId));
  if (perm > 0) top.unshift(...top.splice(perm, 1));
  const main = top[0]?.examId ?? recs[0]?.examId;
  if (!main) return null;
  const also = top.slice(1).filter((r) => r.tier !== "optional" && (syllabusShare(main, r.examId) >= 40 || r.monthsToJob <= 6)).slice(0, 3).map((r) => r.examId);
  return { exam: main, also };
}

export const ALL_EXAM_IDS = EXAMS.map((e) => e.id);
export const examShort = (id: ExamId) => EXAM[id].short;

export type Level = "easy" | "medium" | "hard";
export type LadderRow = Recommendation & {
  /** how hard the competition is */
  compete: Level;
  /** how much NEW study the syllabus needs for this student's degree */
  learn: Level;
  /** chance of selection once the full syllabus and the daily timetable are done */
  chance: "high" | "medium" | "low";
  /** 0–100, higher = easier overall (used to sort easy → hard) */
  easiness: number;
};

/**
 * Every eligible exam from easiest to hardest for this student: competition, new syllabus to learn (what the degree
 * does not already cover) and the resulting chance of selection after finishing the course.
 */
export function jobLadder(p: Profile, today: string, minPay = 35000): LadderRow[] {
  const cs = isCsDegree(p.degree);
  return recommend(p, today, minPay).map((r): LadderRow => {
    const e = EASE[r.examId];
    const share = csShare(r.examId);
    // share of marks the student must learn from scratch (aptitude/GS is new for everyone, but school-level)
    // aptitude / GS is school-level, so it counts as 60% "new"; technical subjects outside the degree count fully
    const newShare = Math.round(cs ? (100 - share) * 0.6 : share + (100 - share) * 0.6);
    const compete: Level = e >= 7 ? "easy" : e >= 5 ? "medium" : "hard";
    const learn: Level = newShare <= 40 ? "easy" : newShare <= 65 ? "medium" : "hard";
    const easiness = Math.round(e * 6 + (100 - newShare) * 0.4 - (r.status === "check" ? 15 : 0) - (r.gross === 0 ? 20 : 0));
    const chance: LadderRow["chance"] = easiness >= 50 ? "high" : easiness >= 35 ? "medium" : "low";
    return { ...r, compete, learn, chance, easiness };
  }).sort((a, b) => b.easiness - a.easiness);
}

export type Combo = { key: "single" | "pair" | "best" | "max"; exam: ExamId; also: ExamId[]; shared: number };

/**
 * Ready-made choices: one exam only, the best pair (most shared syllabus), the suggested plan and the
 * maximum-chances plan. `shared` = share of the extra exams' marks already covered by the main exam's syllabus.
 */
export function bestCombos(p: Profile, today: string): Combo[] {
  const ladder = jobLadder(p, today).filter((r) => r.status === "eligible");
  const jobs = ladder.filter((r) => PERMANENT.has(r.examId) && r.gross >= 35000);
  const main = jobs[0]?.examId ?? ladder[0]?.examId;
  if (!main) return [];
  const sharedOf = (also: ExamId[]) => (also.length ? Math.round(also.reduce((s, x) => s + syllabusShare(main, x), 0) / also.length) : 100);
  const others = ladder.filter((r) => r.examId !== main);
  const partner = [...others].sort((a, b) => syllabusShare(main, b.examId) + b.easiness - (syllabusShare(main, a.examId) + a.easiness))[0];
  const out: Combo[] = [{ key: "single", exam: main, also: [], shared: 100 }];
  if (partner) out.push({ key: "pair", exam: main, also: [partner.examId], shared: sharedOf([partner.examId]) });
  const sug = suggestedPlan(recommend(p, today));
  if (sug && sug.also.length > 1) out.push({ key: "best", exam: sug.exam, also: sug.also, shared: sharedOf(sug.also) });
  const max = others.filter((r) => (PERMANENT.has(r.examId) || r.examId === "ugc-net-cs") && (r.chance !== "low" || syllabusShare(main, r.examId) >= 60)).map((r) => r.examId);
  if (max.length > (sug?.also.length ?? 0)) out.push({ key: "max", exam: main, also: max, shared: sharedOf(max) });
  return out;
}
