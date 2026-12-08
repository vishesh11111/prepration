/**
 * Daily study planner + test composer for government CS/IT exam preparation.
 *
 * Pure and deterministic (same settings → same plan), so the dashboard, the calendar and the test page all agree
 * without storing the plan anywhere. Rules:
 *   • every study day: learn one new topic (highest weightage first, subjects interleaved) + practise it
 *   • exams with aptitude (IBPS, GATE GA): a daily quant + reasoning drill (fresh generated questions)
 *   • spaced revision: the topics learned 3 and 7 study days ago
 *   • every 3rd study day: a SEPARATE test for each subject studied in the last 3 days
 *   • every 7th study day: a weekly exam on everything learned that week (exam marking scheme, timed)
 *   • in the last 14 days before the exam date, the weekly exam becomes a full-length mock
 */
import { EXAM, examTopicsFor, examTopicsMerged as examTopics, hasAptitude, type ExamId, type WeightedTopic } from "@/content/govt/exams";
import { QUESTIONS_BY_TOPIC, type GovtQuestion } from "@/content/govt/questions";
import type { QKind } from "@/content/govt/packs/types";
import { SUBJECT, TOPIC, type SubjectId } from "@/content/govt/topics";
import { LESSON_STEPS } from "@/content/govt/lessons";
import { generate, isGenerated, rng, shuffle } from "./aptitude";
import { addDays, diffDays, parseDate } from "@/lib/schedule/dates";
import type { Profile } from "./eligibility";

export type GovtSettings = {
  /** main exam — decides the session structure and the full mocks */
  exam: ExamId;
  /** more exams prepared together (their syllabi are merged into one plan) */
  also?: ExamId[];
  /** first study day (YYYY-MM-DD) */
  start: string;
  /** optional exam date (YYYY-MM-DD) — enables countdown and final mocks */
  examDate?: string;
  /** weekday with no tasks (0 = Sunday … 6 = Saturday) or null for none */
  restDay: number | null;
  /** new topics per learning day: 1 (normal) or 2 (fast track when the exam is close) */
  pace?: 1 | 2;
  /** student profile (degree, date of birth, %, category) used for eligibility and advice */
  profile?: Profile;
  /** study hours per day for the daily timetable (default 5) */
  hours?: 4 | 5 | 6;
  /** time the study day starts, "HH:MM" (default 07:00) */
  startTime?: string;
  /** IBPS: Mains date (examDate is the Prelims date) */
  mainsDate?: string;
};

export type TaskKind = "learn" | "practice" | "apt" | "revision" | "sectional" | "weekly" | "mock" | "prelims" | "paper" | "paper1";
/** kinds: restrict bank questions to these formats (question-type practice tests). */
export type TestSpec = { topics: { topicId: string; n: number }[]; minutes: number; negative: number; kinds?: QKind[] };
export type GovtTask = {
  id: string; date: string; kind: TaskKind; title: string; hi: string;
  subject?: SubjectId; topicIds: string[]; minutes: number; test?: TestSpec;
};
export type CoursePhase = "learn" | "revise" | "mock";
export type GovtDay = { date: string; n: number; round: number; topicId: string | null; topicIds: string[]; weekly: boolean; sectional: boolean; tasks: GovtTask[]; phase: CoursePhase; phaseDay: number };

const APT_SUBJECTS: SubjectId[] = ["quant", "reasoning", "english", "paper1"];

/** One exam, or the settings (main exam + exams prepared together). */
export type ExamSel = ExamId | Pick<GovtSettings, "exam" | "also">;
/** All exams being prepared: the main one first. */
export const planExams = (x: ExamSel): ExamId[] => (typeof x === "string" ? [x] : [x.exam, ...(x.also ?? []).filter((e, i, a) => e !== x.exam && e in EXAM && a.indexOf(e) === i)]);
/** The combined, weighted syllabus of every exam being prepared. */
export const planTopics = (x: ExamSel): WeightedTopic[] => examTopicsFor(planExams(x));
const planHasAptitude = (x: ExamSel) => planExams(x).some(hasAptitude);

/** Core (non-aptitude) topics in study order: highest weight first, never the same subject twice in a row. */
export function topicOrder(x: ExamSel): WeightedTopic[] {
  const all = planTopics(x);
  let pool = all.filter((t) => !APT_SUBJECTS.includes(t.subject));
  // aptitude-led exams (Bank PO, LIC AAO) have few core chapters — then Quant, Reasoning and English become chapters too
  if (pool.length < 12) pool = all.filter((t) => t.subject !== "paper1");
  const order: WeightedTopic[] = [];
  let last: SubjectId | null = null;
  while (pool.length) {
    pool.sort((a, b) => b.weight - a.weight);
    const idx = pool.findIndex((t) => t.subject !== last);
    const next = pool.splice(idx >= 0 ? idx : 0, 1)[0]!;
    order.push(next);
    last = next.subject;
  }
  return order;
}

const isRest = (s: GovtSettings, date: string) => s.restDay !== null && parseDate(date).getUTCDay() === s.restDay;

/** Study-day number of a date (1-based), or 0 if before the start or a rest day. */
export function studyDayNumber(s: GovtSettings, date: string): number {
  if (date < s.start || isRest(s, date)) return 0;
  const days = diffDays(date, s.start) + 1;
  if (s.restDay === null) return days;
  let n = 0;
  for (let i = 0; i < days; i++) if (!isRest(s, addDays(s.start, i))) n++;
  return n;
}

/** Date of study day n. */
export function dateOfStudyDay(s: GovtSettings, n: number): string {
  let d = s.start, k = 0;
  for (let guard = 0; guard < 5000; guard++) {
    if (!isRest(s, d)) { k++; if (k === n) return d; }
    d = addDays(d, 1);
  }
  return d;
}

/** Topics learned on study day n — `pace` per learning day (weekly-exam days learn nothing new). */
function topicsOfDay(order: WeightedTopic[], n: number, pace: number): { topic: WeightedTopic; round: number }[] {
  if (n <= 0 || n % 7 === 0) return [];
  const slot = n - 1 - Math.floor(n / 7); // learning days before n
  return Array.from({ length: pace }, (_, k) => { const i = slot * pace + k; return { topic: order[i % order.length]!, round: Math.floor(i / order.length) + 1 }; });
}

/** Pick a test: questions per topic, aptitude ones generated, CS ones drawn from the bank (deterministic per seed). */
export function buildTest(spec: TestSpec, seed: string): GovtQuestion[] {
  const out: GovtQuestion[] = [];
  for (const { topicId, n } of spec.topics) {
    if (n <= 0) continue;
    if (isGenerated(topicId)) {
      // generated Quant questions are numericals; generated Reasoning questions are plain MCQs
      const kind: QKind = TOPIC[topicId]?.subject === "quant" ? "num" : "mcq";
      if (!spec.kinds || spec.kinds.includes(kind)) out.push(...generate(topicId, n, seed).map((q) => ({ ...q, kind })));
      continue;
    }
    const bank = (QUESTIONS_BY_TOPIC[topicId] ?? []).filter((q) => !spec.kinds || spec.kinds.includes(q.kind ?? "mcq"));
    out.push(...shuffle(rng(`${seed}|${topicId}`), bank).slice(0, n));
  }
  return out;
}

/** Spread n questions over topics proportionally to weight (at least 1 each while n lasts). */
export function proportional(topics: { topicId: string; weight: number }[], n: number) {
  const total = topics.reduce((s, t) => s + t.weight, 0) || 1;
  const alloc = topics.map((t) => ({ topicId: t.topicId, n: Math.max(1, Math.round((t.weight / total) * n)) }));
  let sum = alloc.reduce((s, a) => s + a.n, 0);
  for (let i = alloc.length - 1; sum > n && i >= 0; i--) while (alloc[i]!.n > 1 && sum > n) { alloc[i]!.n--; sum--; }
  return alloc.filter((a) => a.n > 0);
}

const aptTopicsFor = (x: ExamSel) => planTopics(x).filter((t) => t.subject === "quant" || t.subject === "reasoning");

/* ------------------------------------------------------------------ the course: a fixed number of days */

export const MOCK_DAYS = 6;
export const CHAPTERS_PER_REVISION_DAY = 3;

/**
 * The complete course has an end:
 *   1. Learning days — every chapter once (`pace` per day; every 7th day a weekly exam instead)
 *   2. Revision days — 3 chapters revised per day + a daily timed paper
 *   3. Mock days     — full-length mocks every day
 */
/** Subjects taught lesson by lesson in the first daily session (not as chapter days). */
export const SESSION_SUBJECTS: SubjectId[] = ["english", "reasoning", "quant", "paper1"];

/** Lessons of one session subject in teaching order (every lesson of every plan topic of that subject). */
export const sessionQueue = (x: ExamSel, subject: SubjectId) =>
  planTopics(x).filter((t) => t.subject === subject).flatMap((t) => (LESSON_STEPS[t.topicId] ?? []).map((_, li) => ({ topicId: t.topicId, li })));

/** The longest session queue — the learning phase lasts at least this many learning days so every lesson is taught. */
export const longestSessionQueue = (x: ExamSel) => Math.max(0, ...SESSION_SUBJECTS.map((sub) => sessionQueue(x, sub).length));

export function courseInfo(s: GovtSettings) {
  const topics = topicOrder(s).length;
  const slots = Math.max(Math.ceil(topics / (s.pace ?? 1)), longestSessionQueue(s));
  let learnDays = slots;
  while (learnDays - Math.floor(learnDays / 7) < slots) learnDays++;
  const revisionDays = Math.ceil(topics / CHAPTERS_PER_REVISION_DAY);
  const total = learnDays + revisionDays + MOCK_DAYS;
  return { topics, learnDays, revisionDays, mockDays: MOCK_DAYS, total, start: dateOfStudyDay(s, 1), ends: dateOfStudyDay(s, total) };
}
export type CourseInfo = ReturnType<typeof courseInfo>;

export function coursePhase(s: GovtSettings, n: number): { phase: CoursePhase; k: number } | null {
  const c = courseInfo(s);
  if (n < 1 || n > c.total) return null;
  if (n <= c.learnDays) return { phase: "learn", k: n };
  if (n <= c.learnDays + c.revisionDays) return { phase: "revise", k: n - c.learnDays };
  return { phase: "mock", k: n - c.learnDays - c.revisionDays };
}

/** Chapters revised on revision day k (1-based). */
export const revisionChapters = (s: GovtSettings, k: number) => topicOrder(s).slice((k - 1) * CHAPTERS_PER_REVISION_DAY, k * CHAPTERS_PER_REVISION_DAY).map((t) => t.topicId);

function aptTask(s: GovtSettings, date: string, n: number): GovtTask | null {
  if (!planHasAptitude(s)) return null;
  const apt = aptTopicsFor(s);
  const a = apt[n % apt.length]!, b = apt[(n + 2) % apt.length]!;
  return { id: `${date}|apt|`, date, kind: "apt", title: `Aptitude drill: ${TOPIC[a.topicId]!.name.split(":")[0]} + ${TOPIC[b.topicId]!.name.split(":")[0]}`, hi: "रोज़ का अभियोग्यता अभ्यास (क्वांट + रीज़निंग)",
    topicIds: [a.topicId, b.topicId], minutes: 25, test: { topics: [{ topicId: a.topicId, n: 5 }, { topicId: b.topicId, n: 5 }], minutes: 12, negative: 0 } };
}

export function planDay(s: GovtSettings, date: string): GovtDay | null {
  const n = studyDayNumber(s, date);
  if (!n) return null;
  const cp = coursePhase(s, n);
  if (!cp) return null; // the course is over
  if (cp.phase !== "learn") {
    const tasks: GovtTask[] = [];
    if (cp.phase === "revise") {
      const ch = revisionChapters(s, cp.k);
      if (ch.length) tasks.push({ id: `${date}|revision|`, date, kind: "revision", title: `Revise: ${ch.map((x) => TOPIC[x]!.name).join(" · ")}`, hi: "दोहराव: " + ch.map((x) => TOPIC[x]!.name).join(" · "),
        topicIds: ch, minutes: 60, test: { topics: ch.map((x) => ({ topicId: x, n: 4 })), minutes: 10, negative: EXAM[s.exam].negative } });
      tasks.push(dailyPaper(s, date));
    } else {
      if (hasPatternPaper(s.exam)) tasks.push(prelimsPaper(s, date, `${date}|prelims|full`));
      tasks.push(mockTask(s, date, `${date}|mock|`));
    }
    const apt = aptTask(s, date, n);
    if (apt && cp.phase === "revise") tasks.push(apt);
    return { date, n, round: 2, topicId: null, topicIds: [], weekly: cp.phase === "mock", sectional: false, tasks, phase: cp.phase, phaseDay: cp.k };
  }
  const exam = EXAM[s.exam];
  const order = topicOrder(s);
  const pace = s.pace ?? 1;
  const todays = topicsOfDay(order, n, pace);
  const today = todays[0] ?? null;
  const weekly = n % 7 === 0;
  const sectional = n % 3 === 0 && !weekly;
  const tasks: GovtTask[] = [];
  const id = (kind: string, key = "") => `${date}|${kind}|${key}`;

  for (const td of todays) {
    const t = TOPIC[td.topic.topicId]!;
    const r2 = td.round > 1 ? " (revision round)" : "";
    tasks.push({ id: id("learn", t.id), date, kind: "learn", title: `Learn: ${t.name}${r2}`, hi: `पढ़ें: ${t.name}`, subject: t.subject, topicIds: [t.id], minutes: 45 });
    tasks.push({ id: id("practice", t.id), date, kind: "practice", title: `Practice quiz: ${t.name}`, hi: `अभ्यास क्विज़: ${t.name}`, subject: t.subject, topicIds: [t.id], minutes: 15,
      test: { topics: [{ topicId: t.id, n: 8 }], minutes: 10, negative: 0 } });
  }
  const apt = aptTask(s, date, n);
  if (apt) tasks.push(apt);
  const rev = [3, 7].flatMap((k) => topicsOfDay(order, n - k, pace).map((x) => x.topic.topicId));
  if (rev.length) tasks.push({ id: id("revision"), date, kind: "revision", title: `Spaced revision: ${rev.map((x) => TOPIC[x]!.name).join(" · ")}`, hi: "दोहराव (3 और 7 दिन पहले के टॉपिक)",
    topicIds: rev, minutes: 15, test: { topics: rev.map((x) => ({ topicId: x, n: 3 })), minutes: 6, negative: 0 } });

  // every 3rd study day: one test per subject studied in the last 3 days (all topics of that subject learned so far)
  if (sectional) {
    const learned = new Map<SubjectId, Set<string>>();
    const recentSubjects = new Set<SubjectId>();
    for (let k = 1; k <= n; k++) {
      for (const td of topicsOfDay(order, k, pace)) {
      (learned.get(td.topic.subject) ?? learned.set(td.topic.subject, new Set()).get(td.topic.subject)!).add(td.topic.topicId);
      if (k > n - 3) recentSubjects.add(td.topic.subject);
      }
    }
    for (const subj of recentSubjects) {
      const topics = [...learned.get(subj)!];
      tasks.push({ id: id("sectional", subj), date, kind: "sectional", title: `Subject test: ${SUBJECT[subj].name}`, hi: `विषय टेस्ट: ${SUBJECT[subj].hi}`, subject: subj, topicIds: topics, minutes: 20,
        test: { topics: proportional(topics.map((t) => ({ topicId: t, weight: 1 })), 12), minutes: 15, negative: exam.negative } });
    }
    if (planHasAptitude(s)) for (const subj of ["quant", "reasoning"] as SubjectId[]) {
      const topics = aptTopicsFor(s).filter((t) => t.subject === subj);
      tasks.push({ id: id("sectional", subj), date, kind: "sectional", title: `Subject test: ${SUBJECT[subj].name}`, hi: `विषय टेस्ट: ${SUBJECT[subj].hi}`, subject: subj, topicIds: topics.map((t) => t.topicId), minutes: 20,
        test: { topics: proportional(topics, 15), minutes: 15, negative: exam.negative } });
    }
  }
  // every 7th study day: weekly exam (or full mock close to the exam date)
  if (weekly) {
    const daysLeft = s.examDate ? diffDays(s.examDate, date) : Infinity;
    if (daysLeft >= 0 && daysLeft <= 14) {
      tasks.push(mockTask(s, date, id("mock")));
    } else {
      const week = [1, 2, 3, 4, 5, 6].flatMap((k) => topicsOfDay(order, n - k, pace).map((x) => x.topic));
      const topics = week.map((w) => ({ topicId: w.topicId, n: pace === 2 ? 2 : 4 }));
      if (planHasAptitude(s)) for (const a of aptTopicsFor(s)) topics.push({ topicId: a.topicId, n: 2 });
      const q = topics.reduce((sum, t) => sum + t.n, 0);
      tasks.push({ id: id("weekly"), date, kind: "weekly", title: `Weekly exam — week ${n / 7}`, hi: `साप्ताहिक परीक्षा — सप्ताह ${n / 7}`, topicIds: topics.map((t) => t.topicId), minutes: q + 10,
        test: { topics, minutes: q, negative: exam.negative } });
    }
  }
  return { date, n, round: today?.round ?? 0, topicId: today?.topic.topicId ?? null, topicIds: todays.map((x) => x.topic.topicId), weekly, sectional, tasks, phase: "learn", phaseDay: n };
}

/** Full-length mock: all topics of the exam in proportion to their weightage. */
export function mockTask(s: GovtSettings, date: string, taskId = `${date}|mock|`): GovtTask {
  const exam = EXAM[s.exam];
  const all = examTopics(s.exam);
  const size = 50; // IBPS: Mains Professional Knowledge paper (50 Q); others: a 50-question mixed mock
  const core = all.filter((t) => !APT_SUBJECTS.includes(t.subject));
  const apt = all.filter((t) => APT_SUBJECTS.includes(t.subject));
  const topics = s.exam === "ibps-so-it" ? proportional(core, size) : proportional([...core, ...apt], size);
  return { id: taskId, date, kind: "mock", title: `Full-length mock — ${exam.short}`, hi: `पूरा मॉक टेस्ट — ${exam.short}`, topicIds: topics.map((t) => t.topicId),
    minutes: size + 15, test: { topics, minutes: s.exam === "ibps-so-it" ? 45 : size, negative: exam.negative } };
}

/** n questions spread over the topics: 1 each from a set that rotates every day (whole syllabus covered over a few days). */
function rotating(topics: WeightedTopic[], n: number, date: string) {
  if (topics.length <= n) return proportional(topics, n);
  const sorted = [...topics].sort((a, b) => b.weight - a.weight);
  const off = (Math.abs(diffDays(date, "2026-01-01")) * n) % sorted.length;
  return Array.from({ length: n }, (_, i) => ({ topicId: sorted[(off + i) % sorted.length]!.topicId, n: 1 }));
}

const APTLIKE: SubjectId[] = ["quant", "reasoning", "english", "gs", "ga"];

/**
 * The aptitude-type stage of an exam (Prelims / Tier 1 / CBT 1 / SBI aptitude section): the weightage stage with the
 * largest share of aptitude + general-awareness questions. Null when the exam has none (GATE, ISRO) or uses marks.
 */
export function aptStage(examId: ExamId) {
  const e = EXAM[examId];
  if (e.unit !== "questions" || examId === "ugc-net-cs") return null;
  let best: (typeof e.weights)[number] | null = null, bestShare = 0;
  for (const w of e.weights) {
    const entries = Object.entries(w.topics);
    const tot = entries.reduce((a, [, n]) => a + n, 0) || 1;
    const share = entries.filter(([id]) => TOPIC[id] && APTLIKE.includes(TOPIC[id]!.subject)).reduce((a, [, n]) => a + n, 0) / tot;
    if (share > bestShare + 0.001) { best = w; bestShare = share; }
  }
  return best && bestShare >= 0.5 ? best : null;
}
/** Short name of that stage, e.g. "Prelims", "Tier 1", "CBT 1", "Aptitude". */
export const aptStageName = (examId: ExamId) => aptStage(examId)?.stage.split(" — ")[0]?.split(" (")[0] ?? "Prelims";

/**
 * Exam-pattern practice paper for the first session (daily in sprints, weekly test, mock days).
 * IBPS SO: 10 Q each of English, Reasoning, Quant and Professional Knowledge (25 each in the full mock).
 * Other exams: questions spread like their Prelims / Tier 1 / CBT 1 stage, with that stage's negative marking.
 */
export function prelimsPaper(s: GovtSettings, date: string, taskId = `${date}|prelims|`): GovtTask {
  const full = taskId.endsWith("|full");
  const e = EXAM[s.exam];
  const st = s.exam === "ibps-so-it" ? null : aptStage(s.exam);
  if (st) {
    const all = Object.entries(st.topics).filter(([id]) => TOPIC[id]).map(([topicId, weight]) => ({ topicId, weight }));
    const stageQ = Object.values(st.topics).reduce((a, b) => a + b, 0);
    const want = full ? Math.min(100, stageQ) : 40;
    const topics = full ? proportional(all, want) : rotating(all.map((t) => ({ ...t, subject: TOPIC[t.topicId]!.subject, stage: st.stage, priority: "medium" as const })), want, date);
    const q = topics.reduce((n, t) => n + t.n, 0);
    const stage0 = e.stages[0];
    const perQmin = stage0 ? stage0.minutes / Math.max(1, stage0.sections.reduce((a, x) => a + x.questions, 0)) : 0.7;
    const minutes = Math.max(10, Math.round(q * (perQmin || 0.7)));
    const nm = aptStageName(s.exam);
    return { id: taskId, date, kind: "prelims", title: full ? `Full ${e.short} ${nm} mock (${q} Q, ${minutes} min)` : `${nm} practice paper (${q} Q, timed)`, hi: full ? `पूरा ${nm} मॉक (${q} प्रश्न)` : `${nm} अभ्यास पेपर (${q} प्रश्न)`,
      topicIds: topics.map((t) => t.topicId), minutes: minutes + 5, test: { topics, minutes, negative: st.negative ?? e.negative } };
  }
  const per = full ? 25 : 10;
  const all = examTopics(s.exam);
  const pick = (subj: SubjectId[]) => all.filter((t) => subj.includes(t.subject));
  const core = all.filter((t) => !APT_SUBJECTS.includes(t.subject));
  const topics = [pick(["english"]), pick(["reasoning"]), pick(["quant"]), core].filter((g) => g.length).flatMap((g) => rotating(g, per, date));
  const q = topics.reduce((n, t) => n + t.n, 0);
  return { id: taskId, date, kind: "prelims", title: full ? `Full Prelims mock (${q} Q, ${Math.round(q * 0.8)} min)` : `Prelims practice paper (${q} Q, timed)`, hi: full ? `पूरा प्रीलिम्स मॉक (${q} प्रश्न)` : `प्रीलिम्स अभ्यास पेपर (${q} प्रश्न)`, topicIds: topics.map((t) => t.topicId),
    minutes: Math.round(q * 0.8) + 5, test: { topics, minutes: Math.round(q * 0.8), negative: e.negative } };
}

/** Does the main exam have an exam-pattern first-session paper (IBPS SO Prelims or another exam's aptitude stage)? */
export const hasPatternPaper = (examId: ExamId) => examId === "ibps-so-it" || !!aptStage(examId);

/** Daily timed paper on the core (Professional Knowledge / CS) syllabus — used in the Mains phase and the final sprint. */
export function dailyPaper(s: GovtSettings, date: string, taskId = `${date}|paper|`): GovtTask {
  const core = planTopics(s).filter((t) => !APT_SUBJECTS.includes(t.subject));
  const topics = rotating(core, 25, date);
  const label = s.exam === "ibps-so-it" ? "Mains Professional Knowledge paper" : "Core-syllabus paper";
  return { id: taskId, date, kind: "paper", title: `${label} (25 Q, 25 min)`, hi: "मुख्य विषय पेपर (25 प्रश्न)", topicIds: topics.map((t) => t.topicId),
    minutes: 30, test: { topics, minutes: 25, negative: EXAM[s.exam].negative } };
}

/** UGC NET Paper 1 practice paper: 25 Q (40 min) normally, the full 50 Q / 60 min with id suffix "|full". No negative marking. */
export function paper1Paper(s: GovtSettings, date: string, taskId = `${date}|paper1|`): GovtTask {
  const full = taskId.endsWith("|full");
  const p1 = examTopics(s.exam).filter((t) => t.subject === "paper1");
  const topics = proportional(p1.length ? p1 : examTopics("ugc-net-cs").filter((t) => t.subject === "paper1"), full ? 50 : 25);
  const q = topics.reduce((n, t) => n + t.n, 0);
  return { id: taskId, date, kind: "paper1", title: full ? `Full Paper 1 mock (${q} Q, 60 min)` : `Paper 1 practice paper (${q} Q, timed)`, hi: `पेपर 1 अभ्यास (${q} प्रश्न)`,
    topicIds: topics.map((t) => t.topicId), minutes: full ? 65 : 45, test: { topics, minutes: full ? 60 : 30, negative: 0 } };
}

/** Find a task by id (date is encoded in the id). */
export function findTask(s: GovtSettings, taskId: string): GovtTask | null {
  const [date, kind] = taskId.split("|");
  if (!date) return null;
  if (kind === "mock") return mockTask(s, date, taskId);
  if (kind === "prelims") return prelimsPaper(s, date, taskId);
  if (kind === "paper") return dailyPaper(s, date, taskId);
  if (kind === "paper1") return paper1Paper(s, date, taskId);
  return planDay(s, date)?.tasks.find((t) => t.id === taskId) ?? null;
}

export function planRange(s: GovtSettings, from: string, to: string): GovtDay[] {
  const out: GovtDay[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) { const p = planDay(s, d); if (p) out.push(p); }
  return out;
}

/** How long one full round of the syllabus takes (study days and calendar date). */
export function roundInfo(s: GovtSettings) {
  const len = topicOrder(s).length;
  const slots = Math.ceil(len / (s.pace ?? 1));
  let studyDays = slots; // learning days + one weekly-exam day after every 6 learning days
  while (studyDays - Math.floor(studyDays / 7) < slots) studyDays++;
  return { topics: len, studyDays, ends: dateOfStudyDay(s, studyDays) };
}

/* ------------------------------------------------------------------ scoring */

export type Attempt = { quizId: string; kind: string; score: number; total: number; percent: number; createdAt: string; answers: { perTopic?: Record<string, { correct: number; total: number }>; marks?: number; max?: number } };

/** Exam-style marks: +1 per correct, −negative per wrong, 0 for skipped. */
export function scoreTest(questions: GovtQuestion[], chosen: Record<string, number>, negative: number) {
  let correct = 0, wrong = 0;
  const perTopic: Record<string, { correct: number; total: number }> = {};
  for (const q of questions) {
    const pt = (perTopic[q.topicId] ??= { correct: 0, total: 0 });
    pt.total++;
    const c = chosen[q.id];
    if (c === undefined) continue;
    if (c === q.answer) { correct++; pt.correct++; } else wrong++;
  }
  const marks = Math.round((correct - wrong * negative) * 100) / 100;
  return { correct, wrong, skipped: questions.length - correct - wrong, marks, max: questions.length, percent: questions.length ? Math.round((correct / questions.length) * 100) : 0, perTopic };
}

/** Per-topic accuracy across attempts; weak = below 60% with at least 3 questions answered. */
export function topicStats(attempts: Attempt[]) {
  const m = new Map<string, { correct: number; total: number }>();
  for (const a of attempts) for (const [t, v] of Object.entries(a.answers?.perTopic ?? {})) {
    const s = m.get(t) ?? { correct: 0, total: 0 };
    s.correct += v.correct; s.total += v.total;
    m.set(t, s);
  }
  return [...m.entries()].map(([topicId, v]) => ({ topicId, ...v, percent: Math.round((v.correct / v.total) * 100), weak: v.total >= 3 && v.correct / v.total < 0.6 }));
}
