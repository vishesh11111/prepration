import "server-only";
import { prisma } from "@/lib/db";
import { ALL_TOPICS, TOPIC_MAP } from "@/content/curriculum";
import { EXERCISE_MAP } from "@/content/exercises";
import {
  generateSchedule, behindMinutes, buildUnits, monthOfDate, programmeEnd,
  type ScheduleSettings, type DayPlan,
} from "@/lib/schedule/engine";
import { todayIn, zonedMidnightUtc } from "@/lib/schedule/dates";
import { evaluateMastery, factorFromDiagnostic, type MasteryResult, type TopicEvidence } from "@/lib/mastery";

export async function getSettings(userId: string) {
  const s = await prisma.settings.findUnique({ where: { userId } });
  if (!s) throw new Error("Settings missing");
  return s;
}

export function toScheduleSettings(s: { programStart: string; startTime: string; dailyMinutes: number; restDay: number; breakMinutes: number }): ScheduleSettings {
  return { programStart: s.programStart, startTime: s.startTime, dailyMinutes: s.dailyMinutes, restDay: s.restDay, breakMinutes: s.breakMinutes };
}

/** Collects all evidence per topic. `before` excludes records from that date onward (plan stability). */
export async function collectEvidence(userId: string, before?: Date) {
  const dateFilter = before ? { lt: before } : undefined;
  const [lessons, quizzes, assessments, submissions, logs] = await Promise.all([
    prisma.lessonProgress.findMany({ where: { userId } }),
    prisma.quizAttempt.findMany({ where: { userId, createdAt: dateFilter }, orderBy: { createdAt: "asc" } }),
    prisma.skillAssessment.findMany({ where: { userId, createdAt: dateFilter }, orderBy: { createdAt: "asc" } }),
    prisma.submission.findMany({ where: { userId, createdAt: dateFilter }, include: { reviews: true } }),
    prisma.taskLog.findMany({ where: { userId }, select: { topicId: true, unitId: true, date: true, scheduledMinutes: true, actualMinutes: true } }),
  ]);
  const ev = new Map<string, TopicEvidence>();
  const get = (id: string) => {
    let e = ev.get(id);
    if (!e) {
      const t = TOPIC_MAP.get(id);
      e = { quizPercents: [], practicalPassed: false, practicalFailed: false, hasExercises: !!t?.exerciseIds?.length };
      ev.set(id, e);
    }
    return e;
  };
  for (const l of lessons) if (TOPIC_MAP.has(l.topicId)) get(l.topicId).lessonStatus = l.status as TopicEvidence["lessonStatus"];
  for (const q of quizzes) {
    if (q.kind === "diagnostic") continue;
    // Per-topic percentages are stored in answers.perTopic
    const per = (q.answers as { perTopic?: Record<string, { correct: number; total: number }> })?.perTopic ?? {};
    for (const [tid, r] of Object.entries(per)) if (r.total > 0) get(tid).quizPercents.push(Math.round((r.correct / r.total) * 100));
  }
  for (const a of assessments) {
    const e = get(a.skillId);
    if (a.source === "diagnostic") e.diagnostic = a.score;
    if (a.source === "interview") e.interviewBest = Math.max(e.interviewBest ?? 0, a.score);
  }
  for (const s of submissions) {
    const tid = s.topicId ?? EXERCISE_MAP.get(s.exerciseId)?.topicId;
    if (!tid) continue;
    const e = get(tid);
    if (s.testsTotal > 0 && s.testsPassed === s.testsTotal) e.practicalPassed = true;
    else if (s.testsTotal > 0) e.practicalFailed = true;
    for (const r of s.reviews) e.reviewBest = Math.max(e.reviewBest ?? 0, r.score);
  }
  for (const l of logs) {
    if (l.topicId && l.unitId && (/#assignment$/.test(l.unitId) || /#milestone/.test(l.unitId))) get(l.topicId).practicalPassed = true;
  }
  return { ev, logs };
}

export async function masteryMap(userId: string): Promise<Map<string, MasteryResult>> {
  const { ev } = await collectEvidence(userId);
  const out = new Map<string, MasteryResult>();
  for (const t of ALL_TOPICS) out.set(t.id, evaluateMastery(ev.get(t.id) ?? { quizPercents: [], practicalPassed: false, practicalFailed: false, hasExercises: !!t.exerciseIds?.length }));
  return out;
}

export type LivePlan = {
  today: string;
  settings: ScheduleSettings;
  timezone: string;
  days: DayPlan[];
  behind: number;
  remainingTech: number;
  remainingLanguage: number;
  progressPercent: number;
  programmeEnd: string;
  currentMonth: number;
  doneTaskKeys: Record<string, { actualMinutes: number; notes: string }>;
  topicFactors: Record<string, number>;
  availability: Record<string, number>;
};

/**
 * Live plan from today. Inputs exclude today's records so that today's plan stays
 * stable while tasks are being ticked off.
 */
export async function getLivePlan(userId: string, opts: { original?: boolean } = {}): Promise<LivePlan> {
  const s = await getSettings(userId);
  const settings = toScheduleSettings(s);
  const today = todayIn(s.timezone);
  const startOfToday = zonedMidnightUtc(today, s.timezone);
  const { ev, logs } = await collectEvidence(userId, startOfToday);

  const progress: Record<string, number> = {};
  const learned: { topicId: string; date: string }[] = [];
  const covered: { topicId: string; date: string }[] = [];
  for (const l of logs) {
    if (!l.unitId || l.date >= today) continue;
    progress[l.unitId] = (progress[l.unitId] ?? 0) + l.scheduledMinutes;
    if (l.topicId && /#(learn|fasttrack)$/.test(l.unitId)) learned.push({ topicId: l.topicId, date: l.date });
    if (l.topicId) covered.push({ topicId: l.topicId, date: l.date });
  }

  const topicFactors: Record<string, number> = {};
  const weak: { id: string; score: number }[] = [];
  for (const [tid, e] of ev) {
    if (e.diagnostic !== undefined) topicFactors[tid] = factorFromDiagnostic(e.diagnostic);
    const m = evaluateMastery(e);
    if (m.level === "needs_revision") weak.push({ id: tid, score: m.score });
  }
  weak.sort((a, b) => a.score - b.score);

  const availability = Object.fromEntries((await prisma.availability.findMany({ where: { userId } })).map((a) => [a.date, a.minutes]));

  const res = opts.original
    ? generateSchedule({ settings, from: settings.programStart, topicFactors })
    : generateSchedule({ settings, from: today, progress, topicFactors, weakTopics: weak.map((w) => w.id), learned, covered, availability });

  const units = buildUnits(settings, topicFactors);
  const total = units.reduce((a, u) => a + u.baseline, 0);
  const allProgress: Record<string, number> = {};
  for (const l of logs) if (l.unitId) allProgress[l.unitId] = (allProgress[l.unitId] ?? 0) + l.scheduledMinutes;
  const done = units.reduce((a, u) => a + Math.min(u.baseline, allProgress[u.id] ?? 0), 0);

  const todaysLogs = await prisma.taskLog.findMany({ where: { userId, date: today } });
  return {
    today, settings, timezone: s.timezone, days: res.days,
    behind: opts.original ? 0 : behindMinutes(settings, today, progress, topicFactors),
    remainingTech: res.remainingTech, remainingLanguage: res.remainingLanguage,
    progressPercent: total ? Math.round((done / total) * 1000) / 10 : 0,
    programmeEnd: programmeEnd(settings),
    currentMonth: Math.max(1, Math.min(11, monthOfDate(settings, today))),
    doneTaskKeys: Object.fromEntries(todaysLogs.map((l) => [l.taskKey, { actualMinutes: l.actualMinutes, notes: l.notes }])),
    topicFactors, availability,
  };
}
