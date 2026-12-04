import { prisma } from "@/lib/db";
import { authed, HttpError } from "@/lib/api";
import { getLivePlan } from "@/lib/services/plan";
import { buildCalendar, generateSchedule, type PlanTask } from "@/lib/schedule/engine";
import { addDays, parseDate } from "@/lib/schedule/dates";
import { TOPIC_MAP } from "@/content/curriculum";
import { INTERVIEW_BANK } from "@/content/interviewBank";

export type CalendarTopic = {
  topicId: string; title: string; month: number; module: string; kind: string;
  minutes: number; stages: string[]; taskKeys: string[]; unitIds: string[];
  done: boolean; doneEarly: boolean;
  /** Set when this topic was planned on an earlier date but not ticked there. */
  movedFrom?: string;
};
export type PastTopic = {
  topicId: string; title: string; minutes: number;
  /** done = ticked that day · late = ticked on a later date · moved = not ticked, carried to `when` */
  status: "done" | "late" | "moved";
  when?: string;
};
export type CalendarDayOut = {
  date: string; status: "before" | "after" | "rest" | "off" | "past" | "today" | "future";
  dayNumber?: number; week?: number; month?: number; phase?: string; dayType?: string;
  topics: CalendarTopic[];
  revisions: { title: string; round: 1 | 2 | 0; topicIds: string[]; taskKey: string; done: boolean }[];
  assessments: string[];
  quizTopicIds: string[];
  topicTitles: Record<string, string>;
  questions: { q: string; category: string; topicId?: string }[];
  minutes: { mandatory: number; optional: number };
  /** Hours available on this date (minutes; 240–360) and whether it is a per-date override. */
  availability: number; availabilityOverride: boolean;
  english: { title: string; minutes: number; link: string; taskKey: string; done: boolean }[];
  optional: { title: string; minutes: number; link?: string; topicId?: string }[];
  /** Past study days: what was planned that day and what happened to each topic. */
  planned: PastTopic[];
  pastDone: { title: string; topicId: string | null; minutes: number }[];
};

const LOOKBACK_DAYS = 35;

/**
 * GET /api/calendar?ym=YYYY-MM – every date of the month with topics, revision rounds, quiz topics,
 * practice questions and completion state.
 *
 * Missed-work rule: a topic that is not ticked on its date is carried to the next study day
 * (and everything after it shifts). Past dates are reconstructed exactly as they were planned
 * (from the records made before that date) so the calendar can show "missed → moved to …",
 * and carried-over topics show "moved from …".
 */
export const GET = authed(async ({ userId, req }) => {
  const ym = new URL(req.url).searchParams.get("ym");
  const plan = await getLivePlan(userId);
  const month = ym && /^\d{4}-\d{2}$/.test(ym) ? ym : plan.today.slice(0, 7);
  const first = `${month}-01`;
  const d0 = parseDate(first);
  const daysInMonth = new Date(Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + 1, 0)).getUTCDate();
  if (Number.isNaN(daysInMonth)) throw new HttpError(400, "Invalid month");
  const last = addDays(first, daysInMonth - 1);

  const [logs, availability] = await Promise.all([
    prisma.taskLog.findMany({ where: { userId }, orderBy: { date: "asc" } }),
    prisma.availability.findMany({ where: { userId } }),
  ]);
  const doneUnitsAnyDate = new Set(logs.filter((l) => l.unitId).map((l) => l.unitId!));
  const logsByDate = new Map<string, typeof logs>();
  for (const l of logs) (logsByDate.get(l.date) ?? logsByDate.set(l.date, []).get(l.date)!).push(l);
  /** earliest date each unit was logged */
  const firstLogOfUnit = new Map<string, string>();
  for (const l of logs) if (l.unitId && !firstLogOfUnit.has(l.unitId)) firstLogOfUnit.set(l.unitId, l.date);
  const todayKeys = new Set(Object.keys(plan.doneTaskKeys));

  const cal = buildCalendar(plan.settings, Object.fromEntries(availability.map((a) => [a.date, a.minutes])), 180);
  const calByDate = new Map(cal.map((c) => [c.date, c]));
  const overrides = new Map(availability.map((a) => [a.date, a.minutes]));
  const planByDate = new Map(plan.days.map((d) => [d.date, d]));
  const lastPlanned = plan.days.at(-1)?.date ?? plan.programmeEnd;

  // ---------- reconstruct past study days ("what was planned on date D")
  const plannedCache = new Map<string, { topicId: string; unitIds: string[]; minutes: number }[]>();
  function plannedOn(date: string) {
    const hit = plannedCache.get(date);
    if (hit) return hit;
    const progress: Record<string, number> = {};
    for (const l of logs) if (l.unitId && l.date < date) progress[l.unitId] = (progress[l.unitId] ?? 0) + l.scheduledMinutes;
    const res = generateSchedule({ settings: plan.settings, from: date, until: date, progress, topicFactors: plan.topicFactors, availability: plan.availability });
    const day = res.days.find((d) => d.date === date);
    const byTopic = new Map<string, { topicId: string; unitIds: string[]; minutes: number }>();
    for (const t of day?.items ?? []) {
      if (t.kind !== "task" || !t.mandatory || !t.unitId || !t.topicId) continue;
      const cur = byTopic.get(t.topicId) ?? { topicId: t.topicId, unitIds: [], minutes: 0 };
      if (!cur.unitIds.includes(t.unitId)) cur.unitIds.push(t.unitId);
      cur.minutes += t.minutes;
      byTopic.set(t.topicId, cur);
    }
    const out = [...byTopic.values()];
    plannedCache.set(date, out);
    return out;
  }
  const loggedOn = (date: string, unitId: string) => (logsByDate.get(date) ?? []).some((l) => l.unitId === unitId);

  /** unit → earliest past date on which it was planned but NOT ticked (within the look-back window) */
  const missedFirst = new Map<string, string>();
  const lookbackStart = [addDays(plan.today, -LOOKBACK_DAYS), plan.settings.programStart].sort().at(-1)!;
  for (let d = lookbackStart; d < plan.today; d = addDays(d, 1)) {
    if (!calByDate.get(d)?.isStudy) continue;
    for (const t of plannedOn(d)) for (const u of t.unitIds) if (!loggedOn(d, u) && !missedFirst.has(u)) missedFirst.set(u, d);
  }
  /** first upcoming date (from today) that contains any of the units */
  const nextDateWithUnits = (unitIds: string[]) => plan.days.find((d) => d.items.some((i) => i.kind === "task" && i.unitId && unitIds.includes(i.unitId)))?.date;

  const out: CalendarDayOut[] = [];
  for (let i = 0; i < daysInMonth; i++) {
    const date = addDays(first, i);
    const base: CalendarDayOut = { date, status: "future", topics: [], revisions: [], assessments: [], quizTopicIds: [], topicTitles: {}, questions: [], minutes: { mandatory: 0, optional: 0 }, planned: [], pastDone: [], availability: 0, availabilityOverride: false, english: [], optional: [] };
    const c = calByDate.get(date);
    base.availability = overrides.get(date) ?? (c?.isRest ? 0 : plan.settings.dailyMinutes);
    base.availabilityOverride = overrides.has(date);
    if (date < plan.settings.programStart) { out.push({ ...base, status: "before" }); continue; }

    if (date < plan.today) {
      const done = logsByDate.get(date) ?? [];
      const isStudy = !!c?.isStudy;
      const planned: PastTopic[] = isStudy ? plannedOn(date).map((t) => {
        const title = TOPIC_MAP.get(t.topicId)?.title ?? t.topicId;
        if (t.unitIds.every((u) => loggedOn(date, u))) return { topicId: t.topicId, title, minutes: t.minutes, status: "done" as const };
        const lateDates = t.unitIds.map((u) => firstLogOfUnit.get(u)).filter((x): x is string => !!x && x > date);
        const allDoneLater = t.unitIds.every((u) => loggedOn(date, u) || (firstLogOfUnit.get(u) ?? "") > date);
        if (allDoneLater && lateDates.length) return { topicId: t.topicId, title, minutes: t.minutes, status: "late" as const, when: lateDates.sort().at(-1) };
        return { topicId: t.topicId, title, minutes: t.minutes, status: "moved" as const, when: nextDateWithUnits(t.unitIds) };
      }) : [];
      out.push({
        ...base, status: isStudy ? "past" : c?.isRest ? "rest" : "off", week: c?.week, month: c?.month,
        planned, pastDone: done.map((l) => ({ title: l.title, topicId: l.topicId, minutes: l.actualMinutes })),
      });
      continue;
    }

    const day = planByDate.get(date);
    if (!day) {
      out.push({ ...base, status: date > lastPlanned ? "after" : c?.isRest ? "rest" : "off", week: c?.week, month: c?.month });
      continue;
    }
    const isToday = date === plan.today;
    const tasks = day.items.filter((x): x is PlanTask => x.kind === "task");
    const byTopic = new Map<string, CalendarTopic>();
    for (const t of tasks) {
      if (!t.mandatory || !t.unitId || !t.topicId) continue;
      const ref = TOPIC_MAP.get(t.topicId);
      const cur = byTopic.get(t.topicId) ?? {
        topicId: t.topicId, title: ref?.title ?? t.topicId, month: ref?.month ?? 0, module: ref?.moduleTitle ?? "", kind: ref?.kind ?? "concept",
        minutes: 0, stages: [], taskKeys: [], unitIds: [], done: false, doneEarly: false,
      };
      cur.minutes += t.minutes;
      if (t.stage && !cur.stages.includes(t.stage)) cur.stages.push(t.stage);
      cur.taskKeys.push(t.key);
      if (!cur.unitIds.includes(t.unitId)) cur.unitIds.push(t.unitId);
      byTopic.set(t.topicId, cur);
    }
    for (const tp of byTopic.values()) {
      if (isToday) tp.done = tp.taskKeys.every((k) => todayKeys.has(k)) || tp.unitIds.every((u) => todayKeys.has(`early:${u}`));
      else tp.done = tp.doneEarly = tp.unitIds.every((u) => doneUnitsAnyDate.has(u));
      const from = tp.unitIds.map((u) => missedFirst.get(u)).filter((x): x is string => !!x).sort()[0];
      if (from) tp.movedFrom = from;
    }
    const revisions = tasks.filter((t) => t.topicIds?.length).map((t) => ({
      title: t.title, round: (/round 1/.test(t.title) ? 1 : /round 2/.test(t.title) ? 2 : 0) as 0 | 1 | 2,
      topicIds: t.topicIds!, taskKey: t.key, done: isToday && todayKeys.has(t.key),
    }));
    // carried-over topics first, so the oldest work is done first
    const topics = [...byTopic.values()].sort((a, b) => (a.movedFrom ? 0 : 1) - (b.movedFrom ? 0 : 1));
    const quizTopicIds = [...new Set([...topics.map((t) => t.topicId), ...revisions.flatMap((r) => r.topicIds)])];
    const questions = INTERVIEW_BANK.filter((q) => q.topicId && quizTopicIds.includes(q.topicId)).slice(0, 6).map((q) => ({ q: q.q, category: q.category, topicId: q.topicId }));
    for (const t of topics.slice(0, 4)) {
      if (questions.length >= 8) break;
      questions.push({ q: t.kind === "language" ? `Say three sentences of your own about "${t.title}" aloud — without looking.` : `Explain "${t.title}" in one minute and give a real example from your projects.`, category: t.kind === "language" ? "English speaking" : "Explain aloud", topicId: t.topicId });
    }
    out.push({
      ...base, status: isToday ? "today" : "future", dayNumber: day.dayNumber, week: day.week, month: day.month, phase: day.phase, dayType: day.dayType,
      topics, revisions,
      assessments: tasks.filter((t) => t.category === "assessment" && !t.topicIds?.length).map((t) => t.title),
      quizTopicIds, questions,
      topicTitles: Object.fromEntries(quizTopicIds.map((id) => [id, TOPIC_MAP.get(id)?.title ?? id])),
      minutes: { mandatory: day.totals.mandatory, optional: day.totals.optional },
      english: tasks.filter((t) => t.mandatory && /English speaking/.test(t.title)).map((t) => ({ title: t.title, minutes: t.minutes, link: t.link ?? "/english", taskKey: t.key, done: isToday && todayKeys.has(t.key) })),
      optional: tasks.filter((t) => !t.mandatory).map((t) => ({ title: t.title, minutes: t.minutes, link: t.link, topicId: t.topicId })),
    });
  }

  const monthTopics = new Set([...out.flatMap((d) => d.topics.map((t) => t.topicId)), ...out.flatMap((d) => d.planned.map((t) => t.topicId))]);
  const doneTopics = new Set([...out.flatMap((d) => d.topics.filter((t) => t.done).map((t) => t.topicId)), ...out.flatMap((d) => d.planned.filter((t) => t.status !== "moved").map((t) => t.topicId))]);
  return {
    month, today: plan.today, restDay: plan.settings.restDay, defaultMinutes: plan.settings.dailyMinutes,
    programStart: plan.settings.programStart, programmeEnd: plan.programmeEnd, lastPlanned,
    behind: plan.behind, firstDate: first, lastDate: last,
    summary: {
      studyDays: out.filter((d) => ["today", "future", "past"].includes(d.status)).length,
      topicsPlanned: monthTopics.size, topicsDone: doneTopics.size,
      revisionRounds: out.reduce((a, d) => a + d.revisions.filter((r) => r.round > 0).length, 0),
      missedTopics: new Set(out.flatMap((d) => d.planned.filter((t) => t.status === "moved").map((t) => t.topicId))).size,
      carriedIntoToday: out.find((d) => d.status === "today")?.topics.filter((t) => t.movedFrom).length ?? 0,
    },
    days: out,
  };
});
