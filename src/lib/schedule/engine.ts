/**
 * Scheduling engine.
 *
 * Pure and deterministic: given settings, availability, recorded progress and assessment
 * signals it produces the full day-by-day plan. Nothing here touches the database.
 *
 * Rules (see README "Scheduling rules"):
 *  - Every study day has exactly 240 mandatory study minutes; breaks are separate.
 *  - Optional extension = availability − 240 (0–120 min), never required.
 *  - Months 1–6: 150 technical / 45 revision & assessment / 30 English / 15 review.
 *  - Months 7–10 (adaptive 4-hour version): 150 English fluency (90 course lesson + 60 skills),
 *    90 technical maintenance & interview (60 technical + 20 English speaking drill + 10 review).
 *  - Topic durations are weights scaled to each month's real capacity.
 *  - Unfinished work re-flows forward from "today"; earlier-month leftovers come first
 *    (they are prerequisites). Daily load never grows; overflow extends the programme.
 */
import { ALL_TOPICS, type TopicRef } from "@/content/curriculum";
import { PROJECT_MAP } from "@/content/projects";
import { MONTHS } from "@/content/curriculum";
import { ENGLISH_ACTIVITIES, CAREER_MICRO_TASKS, ENGLISH_SKILLS, fill } from "@/content/activities";
import { EXERCISES } from "@/content/exercises";
import { drillForDay } from "@/content/englishSpeaking";
import { addDays, addMonths, diffDays, fmtHHMM, parseHHMM, weekday } from "./dates";

export const MANDATORY_MINUTES = 240;
export const MAX_OPTIONAL_MINUTES = 120;
export const PROGRAMME_MONTHS = 10;
export const MAX_EXTENSION_DAYS = 120;

export type Category =
  | "technical" | "project" | "revision" | "assessment" | "english" | "career" | "review"
  | "language" | "language_practice" | "interview" | "optional";

export type Stage = "learn" | "fasttrack" | "practice" | "assignment" | "milestone";
export type Track = "tech" | "language";
export type DayType = "regular" | "weekly_assessment" | "monthly_assessment";

export type ScheduleSettings = {
  programStart: string;
  startTime: string;
  dailyMinutes: number;
  /** 0 = Sunday … 6 = Saturday; -1 = no rest day (study 7 days a week). */
  restDay: number;
  breakMinutes: number;
};

export type Unit = {
  id: string;
  topicId: string;
  month: number;
  track: Track;
  stage: Stage;
  title: string;
  weight: number;
  baseline: number;
  objective: string;
  completion: string;
  deliverable?: string;
};

export type PlanTask = {
  kind: "task";
  key: string;
  title: string;
  category: Category;
  mandatory: boolean;
  minutes: number;
  start: string;
  end: string;
  objective: string;
  completion: string;
  deliverable?: string;
  topicId?: string;
  unitId?: string;
  stage?: Stage;
  link?: string;
  /** All topics a revision/assessment task covers. */
  topicIds?: string[];
};

export type PlanBreak = { kind: "break"; key: string; title: string; minutes: number; start: string; end: string };
export type PlanItem = PlanTask | PlanBreak;

export type DayPlan = {
  date: string;
  dayNumber: number;
  month: number;
  monthTitle: string;
  week: number;
  weekInMonth: number;
  phase: "technical" | "language";
  phaseLabel: string;
  dayType: DayType;
  isExtension: boolean;
  availability: number;
  objective: string;
  topics: string[];
  items: PlanItem[];
  totals: { mandatory: number; optional: number; breaks: number; study: number; spanMinutes: number; remaining: number };
  deliverable: string;
  revisionRecommendation: string;
};

export type CalendarDay = {
  date: string;
  month: number;
  week: number;
  isStudy: boolean;
  isRest: boolean;
  isOff: boolean;
  minutes: number;
  dayType: DayType;
  isFirstOfMonth: boolean;
  /** 1-based index of this study day within its programme week (0 for non-study days). */
  weekStudyIndex: number;
  /** Last study day of its programme week. */
  isLastOfWeek: boolean;
  isExtension: boolean;
};

export type ScheduleInput = {
  settings: ScheduleSettings;
  /** Plan from this date (normally today). Days before it are history. */
  from: string;
  availability?: Record<string, number>;
  /** Completed minutes per unit id (from task logs before `from`). */
  progress?: Record<string, number>;
  /** Diagnostic-based time factors per topic (0.4–1). */
  topicFactors?: Record<string, number>;
  /** Weak topics, most urgent first. */
  weakTopics?: string[];
  /** Topics whose learning stage was completed, with dates (for spaced revision). */
  learned?: { topicId: string; date: string }[];
  /** Topics already worked on (any task), with dates – feeds the weekly revision rounds. */
  covered?: { topicId: string; date: string }[];
  /** Stop after this date (used to reconstruct what a past day looked like, cheaply). */
  until?: string;
};

// ---------------------------------------------------------------- calendar

export function programmeEnd(settings: ScheduleSettings): string {
  return addMonths(settings.programStart, PROGRAMME_MONTHS);
}

export function monthOfDate(settings: ScheduleSettings, date: string): number {
  if (date < settings.programStart) return 0;
  for (let m = 1; m <= PROGRAMME_MONTHS; m++) {
    if (date < addMonths(settings.programStart, m)) return m;
  }
  return PROGRAMME_MONTHS + 1;
}

/**
 * Programme week number. Weeks end on the day before the rest day (rest day Sunday → Mon–Sat
 * study week), so the end-of-week revision always falls on the last study day before rest.
 * Week 1 may be shorter when the programme starts mid-week.
 */
export function weekNumber(settings: ScheduleSettings, date: string): number {
  const weekStartDay = settings.restDay < 0 ? 1 : (settings.restDay + 1) % 7; // no rest day → Mon–Sun weeks
  const anchor = addDays(settings.programStart, -((weekday(settings.programStart) - weekStartDay + 7) % 7));
  return Math.floor(diffDays(date, anchor) / 7) + 1;
}

/** Calendar for the 10 programme months (+ optional extension days). */
export function buildCalendar(settings: ScheduleSettings, availability: Record<string, number> = {}, extensionDays = 0): CalendarDay[] {
  const end = programmeEnd(settings);
  const days: CalendarDay[] = [];
  const total = diffDays(end, settings.programStart) + extensionDays;
  for (let i = 0; i < total; i++) {
    const date = addDays(settings.programStart, i);
    const isExtension = date >= end;
    const month = isExtension ? PROGRAMME_MONTHS + 1 : monthOfDate(settings, date);
    const isRestWeekday = settings.restDay >= 0 && weekday(date) === settings.restDay;
    const override = availability[date];
    const minutes = override ?? (isRestWeekday ? 0 : settings.dailyMinutes);
    const isStudy = minutes >= MANDATORY_MINUTES;
    days.push({
      date, month, week: weekNumber(settings, date), isStudy,
      isRest: isRestWeekday && override === undefined,
      isOff: !isStudy && !(isRestWeekday && override === undefined),
      minutes: isStudy ? Math.min(minutes, MANDATORY_MINUTES + MAX_OPTIONAL_MINUTES) : 0,
      dayType: "regular", isFirstOfMonth: false, isExtension, weekStudyIndex: 0, isLastOfWeek: false,
    });
  }
  const perWeek = new Map<number, number>();
  for (const d of days) if (d.isStudy) { const k = (perWeek.get(d.week) ?? 0) + 1; perWeek.set(d.week, k); d.weekStudyIndex = k; }
  // Day types: last study day of each programme week = weekly assessment,
  // last study day of each month = monthly assessment (wins).
  const lastOfWeek = new Map<number, number>();
  const lastOfMonth = new Map<number, number>();
  const firstOfMonth = new Map<number, number>();
  days.forEach((d, i) => {
    if (!d.isStudy) return;
    lastOfWeek.set(d.week, i);
    if (!d.isExtension) {
      lastOfMonth.set(d.month, i);
      if (!firstOfMonth.has(d.month)) firstOfMonth.set(d.month, i);
    }
  });
  for (const i of lastOfWeek.values()) { days[i]!.dayType = "weekly_assessment"; days[i]!.isLastOfWeek = true; }
  for (const i of lastOfMonth.values()) days[i]!.dayType = "monthly_assessment";
  for (const i of firstOfMonth.values()) {
    days[i]!.isFirstOfMonth = true;
    if (days[i]!.dayType === "weekly_assessment") days[i]!.dayType = "regular"; // never test on day 1
  }
  return days;
}

// ---------------------------------------------------------------- capacity

const phaseOf = (month: number): "technical" | "language" => (month <= 6 ? "technical" : "language");

/** Minutes of queue-driven learning a day offers, per track. */
export function dayCapacity(month: number, dayType: DayType): { tech: number; language: number } {
  if (phaseOf(month) === "technical") {
    return { tech: dayType === "regular" ? 150 : dayType === "weekly_assessment" ? 90 : 0, language: 0 };
  }
  return {
    language: dayType === "monthly_assessment" ? 0 : 90,
    tech: dayType === "regular" ? 60 : 0,
  };
}

// ---------------------------------------------------------------- units

const round5 = (n: number) => Math.max(10, Math.round(n / 5) * 5);

function stageSplit(t: TopicRef, factor: number, compact = false): { stage: Stage; share: number; title: string; objective: string; completion: string; deliverable?: string }[] {
  const ex = (t.exerciseIds ?? []).length;
  if (t.kind === "project") {
    const key = t.id.replace(/^proj-/, "");
    const proj = PROJECT_MAP.get(key);
    if (proj) {
      const sum = proj.milestones.reduce((a, m) => a + m.weight, 0);
      return proj.milestones.map((m) => ({
        stage: "milestone" as Stage,
        share: m.weight / sum,
        title: `Project: ${proj.title} — ${m.title}`,
        objective: `Deliver milestone "${m.title}" of ${proj.title}.`,
        completion: m.criteria,
        deliverable: `${m.title} (mark the milestone in Projects with evidence)`,
      }));
    }
  }
  const fast = factor < 1;
  const learnTitle = fast ? `Fast-track review: ${t.title}` : `Learn: ${t.title}`;
  if (compact && t.kind !== "design") {
    return [{
      stage: fast ? "fasttrack" : "learn", share: 1,
      title: fast ? `Fast-track: ${t.title} (review, practice, assignment)` : `Lesson: ${t.title} — learn, practise & assignment`,
      objective: `Understand and apply ${t.title}: ${t.points[0] ?? ""}`,
      completion: `Read the lesson, run/practise the examples${ex ? " and pass the attached exercises" : ""}, pass the topic quiz ≥ 70%, and complete: ${t.assignment}`,
      deliverable: t.assignment,
    }];
  }
  if (t.kind === "design" && t.id.startsWith("sd-ex-")) {
    return [
      { stage: "learn", share: 0.3, title: `${t.title} — requirements & estimation`, objective: `Gather requirements and estimate scale for ${t.title}.`, completion: "Requirements and estimation sections completed in System Design Academy." },
      { stage: "practice", share: 0.35, title: `${t.title} — API, data model & data flow`, objective: "Design APIs, database and data flow.", completion: "API, database and data-flow sections completed." },
      { stage: "assignment", share: 0.35, title: `${t.title} — architecture, failures, scaling & trade-offs`, objective: "Finish the diagram, failure handling, security, scaling and trade-offs; rehearse the presentation.", completion: "All 11 sections done, diagram saved, 10-minute English presentation rehearsed.", deliverable: "Complete design write-up + Mermaid diagram" },
    ];
  }
  const lang = t.kind === "language";
  const learnShare = lang ? 0.45 : 0.4;
  const practiceShare = lang ? 0.3 : 0.25;
  return [
    {
      stage: fast ? "fasttrack" : "learn", share: learnShare, title: learnTitle,
      objective: fast ? `Confirm existing knowledge of ${t.title} and fill gaps (diagnostic showed prior skill).` : `Understand ${t.title}: ${t.points[0] ?? ""}`,
      completion: lang
        ? "Course lesson: read the Hindi explanation, deep points and common mistakes; repeat every word and sentence aloud."
        : "Read the lesson, explain it in your own words in Notes, pass the topic quiz ≥ 70%.",
    },
    {
      stage: "practice", share: practiceShare,
      title: lang ? `Speak: ${t.title}` : ex ? `Practise: ${t.title} — coding exercises (${ex})` : `Practise: ${t.title} — examples`,
      objective: `Apply ${t.title} in practical examples.`,
      completion: lang
        ? "Speaking practice with the microphone (≥ 80 %), shadow the conversation, pass the lesson quiz ≥ 70%."
        : ex ? `Pass the tests of the attached exercises in the Playground and submit them.` : "Run and modify the example in the Playground; write 2 variations of your own.",
    },
    {
      stage: "assignment", share: 1 - learnShare - practiceShare, title: `Assignment: ${t.title}`,
      objective: `Produce evidence of skill in ${t.title}.`,
      completion: t.assignment,
      deliverable: t.assignment,
    },
  ];
}

const unitCache = new Map<string, Unit[]>();
const originalCache = new Map<string, GenerateResult>();
const cacheKey = (settings: ScheduleSettings, topicFactors: Record<string, number>) =>
  JSON.stringify([settings, Object.entries(topicFactors).sort(([a], [b]) => a.localeCompare(b))]);
function remember<T>(cache: Map<string, T>, key: string, make: () => T): T {
  const hit = cache.get(key);
  if (hit) return hit;
  const v = make();
  if (cache.size > 50) cache.delete(cache.keys().next().value!);
  cache.set(key, v);
  return v;
}

/** Builds all learning units with baseline minutes scaled to each month's default capacity (memoised). */
export function buildUnits(settings: ScheduleSettings, topicFactors: Record<string, number> = {}): Unit[] {
  return remember(unitCache, cacheKey(settings, topicFactors), () => buildUnitsUncached(settings, topicFactors));
}

function buildUnitsUncached(settings: ScheduleSettings, topicFactors: Record<string, number>): Unit[] {
  const calendar = buildCalendar(settings);
  const capacity = new Map<number, number>();
  for (const d of calendar) {
    if (!d.isStudy) continue;
    const c = dayCapacity(d.month, d.dayType);
    capacity.set(d.month, (capacity.get(d.month) ?? 0) + (phaseOf(d.month) === "technical" ? c.tech : c.language));
  }
  const units: Unit[] = [];
  for (const m of MONTHS) {
    const topics = ALL_TOPICS.filter((t) => t.month === m.n);
    const raw: Omit<Unit, "baseline">[] = [];
    const factorOf = (t: TopicRef) => Math.min(1, Math.max(0.4, topicFactors[t.id] ?? 1));
    const monthWeight = topics.reduce((a, t) => a + t.weight * factorOf(t), 0);
    const monthCap = capacity.get(m.n) ?? 0;
    for (const t of topics) {
      const factor = factorOf(t);
      const estMinutes = monthWeight ? (monthCap * t.weight * factor) / monthWeight : 0;
      for (const s of stageSplit(t, factor, estMinutes < 90)) {
        raw.push({
          id: `${t.id}#${s.stage}${s.stage === "milestone" ? `-${raw.filter((r) => r.topicId === t.id).length}` : ""}`,
          topicId: t.id, month: m.n, track: t.kind === "language" ? "language" : "tech", stage: s.stage,
          title: s.title, weight: t.weight * factor * s.share, objective: s.objective, completion: s.completion, deliverable: s.deliverable,
        });
      }
    }
    const totalWeight = raw.reduce((a, u) => a + u.weight, 0);
    const cap = capacity.get(m.n) ?? 0;
    // Round to 5-minute steps without ever exceeding the month's capacity (overshoot would
    // spill into an extension day even when nothing was missed).
    const sized = raw.map((u) => ({ ...u, baseline: totalWeight ? round5((cap * u.weight) / totalWeight) : 10 }));
    let over = sized.reduce((a, u) => a + u.baseline, 0) - cap;
    while (over > 0) {
      const biggest = sized.reduce((m, u) => (u.baseline > m.baseline ? u : m), sized[0]!);
      if (biggest.baseline <= 10) break;
      biggest.baseline -= 5;
      over -= 5;
    }
    units.push(...sized);
  }
  return units;
}

// ---------------------------------------------------------------- generation

type QueueItem = { unit: Unit; remaining: number };

type Draft = Omit<PlanTask, "kind" | "start" | "end" | "key"> & { slot: string };

const SPACING = [1, 3, 7, 14, 30];

function takeFromQueue(queue: QueueItem[], minutes: number, base: Omit<Draft, "title" | "minutes" | "objective" | "completion">, learnedOut: (topicId: string) => void): Draft[] {
  const drafts: Draft[] = [];
  let left = minutes;
  while (left > 0 && queue.length > 0) {
    const head = queue[0]!;
    const take = Math.min(head.remaining, left, 90);
    const part = head.remaining > take || head.unit.baseline > head.remaining;
    drafts.push({
      ...base,
      title: part && head.unit.baseline > 90 ? `${head.unit.title} (${head.unit.baseline - head.remaining + take}/${head.unit.baseline} min)` : head.unit.title,
      minutes: take,
      objective: head.unit.objective,
      completion: head.unit.completion,
      deliverable: head.unit.deliverable,
      topicId: head.unit.topicId,
      unitId: head.unit.id,
      stage: head.unit.stage,
      category: head.unit.stage === "milestone" ? "project" : base.category,
      link: head.unit.stage === "milestone" ? "/projects" : `/lessons/${head.unit.topicId}`,
    });
    head.remaining -= take;
    left -= take;
    if (head.remaining <= 0) {
      queue.shift();
      if (head.unit.stage === "learn" || head.unit.stage === "fasttrack") learnedOut(head.unit.topicId);
    }
  }
  return drafts; // tasks are capped at 90 min focused blocks
}

function topicTitle(id: string | undefined): string {
  return ALL_TOPICS.find((t) => t.id === id)?.title ?? "today's topic";
}

export type GenerateResult = { days: DayPlan[]; remainingTech: number; remainingLanguage: number; extensionDays: number };

export function generateSchedule(input: ScheduleInput): GenerateResult {
  const { settings } = input;
  const progress = input.progress ?? {};
  const units = buildUnits(settings, input.topicFactors ?? {});
  const remainingOf = (u: Unit) => Math.max(0, u.baseline - (progress[u.id] ?? 0));

  const learned = new Map<string, string>();
  for (const l of input.learned ?? []) if (!learned.has(l.topicId) || learned.get(l.topicId)! > l.date) learned.set(l.topicId, l.date);

  const from = input.from < settings.programStart ? settings.programStart : input.from;
  const fromMonth = monthOfDate(settings, from);

  const techQ: QueueItem[] = [];
  const langQ: QueueItem[] = [];
  const pushMonth = (m: number) => {
    for (const u of units.filter((x) => x.month === m)) {
      const r = remainingOf(u);
      if (r > 0) (u.track === "language" ? langQ : techQ).push({ unit: u, remaining: r });
    }
  };
  for (let m = 1; m <= Math.min(fromMonth, PROGRAMME_MONTHS); m++) pushMonth(m);

  const weak = (input.weakTopics ?? []).filter((t) => ALL_TOPICS.some((x) => x.id === t));
  const weekCovered = new Map<number, Set<string>>();
  const weekOf = (date: string) => weekNumber(settings, date);
  for (const c of input.covered ?? []) {
    if (c.date >= from) continue;
    const w = weekOf(c.date);
    if (!weekCovered.has(w)) weekCovered.set(w, new Set());
    weekCovered.get(w)!.add(c.topicId);
  }
  const days: DayPlan[] = [];
  let extension = 0;
  let calendar = buildCalendar(settings, input.availability ?? {});
  const studyIndex = new Map<string, number>();
  let n = 0;
  for (const d of calendar) if (d.isStudy) studyIndex.set(d.date, ++n);

  let lastMonthPushed = Math.min(fromMonth, PROGRAMME_MONTHS);
  let i = calendar.findIndex((d) => d.date >= from);
  if (i < 0) i = calendar.length;

  for (;; i++) {
    if (i >= calendar.length) {
      if ((techQ.length === 0 && langQ.length === 0) || extension >= MAX_EXTENSION_DAYS) break;
      extension += 14;
      calendar = buildCalendar(settings, input.availability ?? {}, extension);
      n = 0;
      for (const d of calendar) if (d.isStudy) studyIndex.set(d.date, ++n);
    }
    const cd = calendar[i]!;
    if (input.until && cd.date > input.until) break;
    if (cd.isExtension && techQ.length === 0 && langQ.length === 0) break;
    if (!cd.isExtension && cd.month > lastMonthPushed) {
      for (let m = lastMonthPushed + 1; m <= cd.month; m++) pushMonth(m);
      lastMonthPushed = cd.month;
    }
    if (!cd.isStudy) continue;
    if (!weekCovered.has(cd.week)) weekCovered.set(cd.week, new Set());
    const weekSet = weekCovered.get(cd.week)!;
    const plan = buildDay(cd, studyIndex.get(cd.date) ?? 0, settings, techQ, langQ, learned, weak, weekSet);
    for (const t of plan.topics) weekSet.add(t);
    days.push(plan);
  }

  const remainingTech = techQ.reduce((a, q) => a + q.remaining, 0);
  const remainingLanguage = langQ.reduce((a, q) => a + q.remaining, 0);
  return { days, remainingTech, remainingLanguage, extensionDays: Math.max(0, days.filter((d) => d.isExtension).length) };
}

function buildDay(
  cd: CalendarDay, dayNumber: number, settings: ScheduleSettings,
  techQ: QueueItem[], langQ: QueueItem[], learned: Map<string, string>, weak: string[], weekSet: Set<string> = new Set(),
): DayPlan {
  const month = cd.isExtension ? 10 : cd.month;
  const monthDef = MONTHS.find((m) => m.n === month)!;
  const phase = cd.isExtension ? "language" : phaseOf(cd.month);
  const drafts: Draft[] = [];
  const learnedToday: string[] = [];
  const onLearned = (t: string) => learnedToday.push(t);
  const firstTopic = () => techQ[0]?.unit.topicId ?? langQ[0]?.unit.topicId;
  const currentTopicTitle = (track: Track) => topicTitle((track === "tech" ? techQ[0] : langQ[0])?.unit.topicId ?? monthDef.modules[0]?.topics[0]?.id);
  const projectOfMonth = monthDef.modules.flatMap((m) => m.topics).find((t) => t.kind === "project");

  // ---------- revision helpers
  const dueTopics = [...learned.entries()]
    .filter(([, d]) => SPACING.includes(diffDays(cd.date, d)))
    .sort((a, b) => (a[1] < b[1] ? 1 : -1))
    .map(([t]) => t)
    .slice(0, 2);
  const recentLearned = [...learned.entries()].sort((a, b) => (a[1] < b[1] ? 1 : -1)).map(([t]) => t);
  const weakPick = weak.length ? weak[dayNumber % weak.length] : undefined;
  /** All topics of this programme week: earlier days + today's learning tasks so far. */
  const weekTopics = (kind?: "language" | "tech") => {
    const today = drafts.filter((d) => d.unitId && d.topicId).map((d) => d.topicId!);
    return [...new Set([...weekSet, ...today])].filter((id) => {
      const k = ALL_TOPICS.find((x) => x.id === id)?.kind;
      return !kind || (kind === "language" ? k === "language" : k !== "language");
    });
  };
  const isRound1Day = cd.weekStudyIndex === 3 && cd.dayType === "regular" && !cd.isFirstOfMonth;
  const listTitles = (ids: string[]) => ids.map(topicTitle).join(", ");
  const { drill, cycle } = drillForDay(dayNumber);
  const speakingDrill = (slot: string, minutes: number): Draft => ({
    slot, title: `English speaking drill ${drill.id}/48: ${drill.title}`, category: "english", mandatory: true, minutes,
    objective: `${drill.goal}${cycle > 1 ? ` (round ${cycle}: speak longer and more fluently than last time)` : ""}`,
    completion: "Warm-up sounds, shadow the 5 pattern sentences 3×, speak 1–2 min on the task with the microphone, tick the self-check, repeat once.",
    link: `/english?drill=${drill.id}`,
  });

  if (phase === "technical") {
    const cap = dayCapacity(cd.month, cd.dayType).tech;
    const todayTopic = currentTopicTitle("tech");
    if (cd.dayType === "monthly_assessment") {
      drafts.push(
        { slot: "tech", title: `Monthly comprehensive assessment — Month ${month}: ${monthDef.title}`, category: "assessment", mandatory: true, minutes: 60, objective: "Measure mastery of this month's topics.", completion: "Complete the monthly assessment in Monthly Assessments; score saved.", link: `/assessments` },
        { slot: "tech", title: projectOfMonth ? `Project review: ${projectOfMonth.title}` : `Practical review: Month ${month} exercises`, category: "project", mandatory: true, minutes: 45, objective: "Review practical work against acceptance criteria.", completion: "Milestones checked with evidence; open issues listed.", link: "/projects" },
        { slot: "tech", title: `Interview simulation — Month ${month} topics (English)`, category: "interview", mandatory: true, minutes: 45, objective: "Answer interview questions under time pressure.", completion: "Mock interview completed and result saved.", link: "/mock-interview" },
      );
    } else {
      drafts.push(...takeFromQueue(techQ, cap, { slot: "tech", category: "technical", mandatory: true }, onLearned));
      const used = drafts.reduce((a, d) => a + d.minutes, 0);
      if (used < cap) {
        const ex = EXERCISES[(dayNumber * 7) % EXERCISES.length]!;
        drafts.push({ slot: "tech", title: `Practice & consolidation: ${ex.title} + project polish`, category: "technical", mandatory: true, minutes: cap - used, objective: "Use spare capacity to deepen skills (you are ahead of plan).", completion: "Exercise passes all tests; one improvement committed to the month's project.", link: `/assignments?exercise=${ex.id}` });
      }
      if (cd.dayType === "weekly_assessment") {
        drafts.push({ slot: "tech", title: "Weekly coding assignment & code review", category: "assessment", mandatory: true, minutes: 60, objective: "Solve a timed problem and review your week's code.", completion: "One exercise submitted with explanation; code review findings addressed.", link: "/assignments" });
      }
    }
    // revision & assessment (45)
    if (cd.isFirstOfMonth) {
      drafts.push({ slot: "rev", title: `Diagnostic assessment — Month ${month}: ${monthDef.title}`, category: "assessment", mandatory: true, minutes: 45, objective: "Measure what you already know so known topics are fast-tracked.", completion: "Diagnostic completed; the schedule shortens topics you already master.", link: `/skill-gap?month=${month}` });
    } else if (cd.dayType === "weekly_assessment") {
      const wk = weekTopics("tech");
      drafts.push(wk.length
        ? { slot: "rev", title: `Revision round 2 of 2 — all ${wk.length} topics of this week + weekly quiz`, category: "revision", mandatory: true, minutes: 45, objective: `Revise every topic of the week once more: ${listTitles(wk)}.`, completion: "Re-read each topic's key points and deep-dive summary, then pass the combined weekly quiz ≥ 70%; note mistakes.", topicIds: wk, link: `/quiz?topics=${wk.join(",")}` }
        : { slot: "rev", title: "Weekly technical quiz (this week's topics)", category: "assessment", mandatory: true, minutes: 45, objective: "Check retention of the week's topics.", completion: "Weekly quiz ≥ 70%; wrong answers reviewed and noted.", link: "/quiz?kind=weekly" });
    } else if (isRound1Day && weekTopics("tech").length) {
      const wk = weekTopics("tech");
      drafts.push({ slot: "rev", title: `Revision round 1 of 2 — all ${wk.length} topics of this week so far`, category: "revision", mandatory: true, minutes: 45, objective: `Revise every topic covered this week: ${listTitles(wk)}.`, completion: "For each topic: explain it aloud in 1 minute, re-check its key points, then pass the combined quiz ≥ 70%.", topicIds: wk, link: `/quiz?topics=${wk.join(",")}` });
    } else if (cd.dayType === "monthly_assessment" && weekTopics("tech").length) {
      const wk = weekTopics("tech");
      drafts.push({ slot: "rev", title: `Revision round 2 of 2 — all ${wk.length} topics of this week (before the monthly test)`, category: "revision", mandatory: true, minutes: 45, objective: `Revise every topic of the week: ${listTitles(wk)}.`, completion: "Re-read each topic's key points, then pass the combined quiz ≥ 70% and note weak topics for the monthly revision plan.", topicIds: wk, link: `/quiz?topics=${wk.join(",")}` });
    } else if (cd.dayType === "monthly_assessment") {
      drafts.push({ slot: "rev", title: "Revision plan: weakest topics of the month", category: "revision", mandatory: true, minutes: 45, objective: "Turn the assessment results into a revision plan.", completion: "Top 3 weak topics revised; revision notes saved.", link: "/revision" });
    } else {
      const due = dueTopics.length ? dueTopics : recentLearned.slice(0, 1);
      drafts.push(due.length
        ? { slot: "rev", title: `Spaced revision quiz: ${due.map(topicTitle).join(", ")}`, category: "revision", mandatory: true, minutes: 20, objective: "Strengthen memory at spaced intervals.", completion: "Topic quiz ≥ 80%, or re-read and retry.", topicId: due[0], link: `/quiz?topics=${due.join(",")}` }
        : { slot: "rev", title: `Self-check quiz: ${currentTopicTitle("tech")}`, category: "revision", mandatory: true, minutes: 20, objective: "Check understanding of today's lesson.", completion: "Quiz attempted; mistakes noted.", topicId: firstTopic(), link: `/quiz?topics=${firstTopic() ?? ""}` });
      drafts.push(weakPick
        ? { slot: "rev", title: `Weak-topic revision: ${topicTitle(weakPick)}`, category: "revision", mandatory: true, minutes: 25, objective: "Close a gap detected by your assessments.", completion: "Re-study the lesson, redo the quiz ≥ 70%, write the corrected explanation.", topicId: weakPick, link: `/lessons/${weakPick}` }
        : { slot: "rev", title: `Interview questions: ${topicTitle(recentLearned[0] ?? firstTopic())}`, category: "revision", mandatory: true, minutes: 25, objective: "Practise answering interview questions concisely.", completion: "Answer 3 bank questions aloud; compare with key points.", topicId: recentLearned[0] ?? firstTopic(), link: "/interview-bank" });
    }
    // English (30) with progressive career micro-tasks
    const careerEvery = cd.month <= 3 ? 6 : 3;
    const careerTasks = CAREER_MICRO_TASKS.filter((c) => c.month <= cd.month);
    if (cd.dayType === "weekly_assessment") {
      drafts.push({ slot: "eng", title: "English speaking assessment: record a 3-minute talk using this week's drills (rubric)", category: "english", mandatory: true, minutes: 30, objective: "Measure your spoken English progress every week.", completion: "Recording/transcript saved with rubric self-score; compare with last week and note 2 improvements.", link: "/english?kind=explanation" });
    } else if (dayNumber % careerEvery === 0 && careerTasks.length) {
      const c = careerTasks[Math.floor(dayNumber / careerEvery) % careerTasks.length]!;
      drafts.push(speakingDrill("eng", 20));
      drafts.push({ slot: "eng", title: `${c.title} (10-min step)`, category: "career", mandatory: true, minutes: 10, objective: "Progress job readiness in small steps.", completion: c.completion, link: "/career" });
    } else {
      const a = ENGLISH_ACTIVITIES[dayNumber % ENGLISH_ACTIVITIES.length]!;
      drafts.push(speakingDrill("eng", 20));
      drafts.push({ slot: "eng", title: `English practice (10 min): ${fill(a.title, todayTopic)}`, category: "english", mandatory: true, minutes: 10, objective: "Use today's technical topic in English.", completion: a.completion, link: `/english?kind=${a.kind}` });
    }
    drafts.push({ slot: "rvw", title: "Progress review, notes & next-day preparation", category: "review", mandatory: true, minutes: 15, objective: "Record actual time, consolidate notes, preview tomorrow.", completion: "Tasks ticked with actual minutes; 3 key notes written; tomorrow's first topic previewed." , link: "/progress" });
  } else {
    // ---------- English-fluency phase (adaptive 4-hour version)
    const cap = dayCapacity(Math.min(cd.month, 10), cd.dayType);
    const enTopic = currentTopicTitle("language");
    if (cd.dayType === "monthly_assessment") {
      drafts.push(
        { slot: "de", title: `Monthly English test — Month ${month}: listening summary + professional email + 150-word opinion text`, category: "assessment", mandatory: true, minutes: 90, objective: "Measure English progress under test conditions.", completion: "Test completed; the AI corrected the writing; scores logged in Monthly Assessments.", link: "/assessments" },
        { slot: "dep", title: "English speaking test (recorded): 2-minute impromptu talk + 2 interview answers", category: "assessment", mandatory: true, minutes: 60, objective: "Measure spoken English fluency.", completion: "Recording/transcript saved with self-score; compared with last month.", link: "/english?kind=interview" },
        { slot: "tm", title: "Technical mock interview (English)", category: "interview", mandatory: true, minutes: 60, objective: "Keep technical interview readiness.", completion: "Mock interview completed and scored.", link: "/mock-interview" },
        { slot: "int", title: "Monthly progress report & revision plan", category: "review", mandatory: true, minutes: 30, objective: "Review the month and adjust next month's plan.", completion: "Progress report read; weak areas added to revision.", link: "/progress" },
      );
      const wk = weekTopics();
      if (wk.length) {
        // the speaking test slot becomes the week's round-2 revision + speaking test
        const i = drafts.findIndex((d) => d.slot === "dep");
        drafts[i] = { ...drafts[i]!, title: `Revision round 2 of 2 — all ${wk.length} topics of this week + speaking test`, objective: `Revise: ${listTitles(wk)}; then record the speaking test.`, topicIds: wk, link: `/quiz?topics=${wk.join(",")}` };
      }
    } else {
      // English course lesson (90): queue-driven
      drafts.push(...takeFromQueue(langQ, cap.language, { slot: "de", category: "language", mandatory: true }, onLearned));
      const usedEn = drafts.reduce((a, d) => a + d.minutes, 0);
      if (usedEn < cap.language) {
        drafts.push({ slot: "de", title: "English consolidation: redo the speaking tasks and common mistakes of recent lessons + free talk with the AI", category: "language", mandatory: true, minutes: cap.language - usedEn, objective: "Deepen English beyond the lesson plan.", completion: "Speaking tasks done without looking; 10-minute AI conversation; new mistakes noted.", link: "/english/course" });
      }
      // English skills (60)
      if (cd.dayType === "weekly_assessment") {
        const wk = weekTopics("language");
        drafts.push({ slot: "dep", title: wk.length ? `Revision round 2 of 2 — all ${wk.length} English topics of this week + weekly assessment` : "Weekly English assessment (quiz + writing + speaking)", category: "assessment", mandatory: true, minutes: 60, objective: wk.length ? `Revise every English topic of the week: ${listTitles(wk)}; then test all skills.` : "Check the week's English progress across skills.", completion: "English quiz ≥ 70%; one writing and one speaking sample saved.", topicIds: wk.length ? wk : undefined, link: wk.length ? `/quiz?topics=${wk.join(",")}` : "/english" });
      } else if (isRound1Day && weekTopics("language").length) {
        const wk = weekTopics("language");
        drafts.push(
          { slot: "dep", title: "Flashcards: spaced repetition review (English vocabulary & phrases)", category: "language_practice", mandatory: true, minutes: 15, objective: "Retain vocabulary and phrases.", completion: "All due cards reviewed.", link: "/flashcards" },
          { slot: "dep", title: `Revision round 1 of 2 — all ${wk.length} English topics of this week so far`, category: "revision", mandatory: true, minutes: 45, objective: `Revise: ${listTitles(wk)}.`, completion: "Re-read the rules and common mistakes, say 3 sentences per topic aloud, pass the combined quiz ≥ 70%.", topicIds: wk, link: `/quiz?topics=${wk.join(",")}` },
        );
      } else {
        const sk = ENGLISH_SKILLS[dayNumber % ENGLISH_SKILLS.length]!;
        drafts.push(
          { slot: "dep", title: "Flashcards: spaced repetition review (English vocabulary & phrases)", category: "language_practice", mandatory: true, minutes: 15, objective: "Retain vocabulary and phrases.", completion: "All due cards reviewed.", link: "/flashcards" },
          { slot: "dep", title: `${sk.skill}: ${fill(sk.task, enTopic)}`, category: "language_practice", mandatory: true, minutes: 45, objective: `Practise ${sk.skill.toLowerCase()} skills.`, completion: "Exercise completed and saved; mistakes reviewed.", link: sk.link },
        );
      }
      // Technical maintenance (60): carry-over technical units first
      if (cd.dayType === "weekly_assessment") {
        drafts.push(
          { slot: "tm", title: "Weekly technical quiz (mixed revision)", category: "assessment", mandatory: true, minutes: 30, objective: "Keep technical knowledge fresh.", completion: "Quiz ≥ 70%; mistakes added to revision.", link: "/quiz?kind=weekly" },
          { slot: "tm", title: "Code review of this week's coding problems", category: "assessment", mandatory: true, minutes: 30, objective: "Improve code quality.", completion: "Review findings addressed.", link: "/code-review" },
        );
      } else {
        const tm = takeFromQueue(techQ, cap.tech, { slot: "tm", category: "technical", mandatory: true }, onLearned);
        drafts.push(...tm);
        let left = cap.tech - tm.reduce((a, d) => a + d.minutes, 0);
        if (left > 0) {
          const ex = EXERCISES[(dayNumber * 5) % EXERCISES.length]!;
          const take = Math.min(30, left);
          drafts.push({ slot: "tm", title: `Coding problem: ${ex.title}`, category: "technical", mandatory: true, minutes: take, objective: "Maintain problem-solving speed.", completion: "All tests pass; complexity stated; explanation written.", link: `/assignments?exercise=${ex.id}` });
          left -= take;
        }
        if (left > 0) {
          const careerList = monthDef.career ?? [];
          const items = cd.month >= 9 && careerList.length && dayNumber % 2 === 0
            ? careerList.map((c) => `Career – ${c}`)
            : monthDef.techMaintenance ?? ["Technical revision"];
          const item = items[Math.floor(dayNumber / 2) % items.length]!;
          const rev = weakPick ?? recentLearned.find((t) => (ALL_TOPICS.find((x) => x.id === t)?.month ?? 99) <= 6);
          drafts.push({ slot: "tm", title: `Technical maintenance: ${item}${rev ? ` — focus: ${topicTitle(rev)}` : ""}`, category: "revision", mandatory: true, minutes: left, objective: "Keep technical skills interview-ready.", completion: "Revision notes or code committed; one interview question answered aloud.", topicId: rev, link: rev ? `/lessons/${rev}` : "/revision" });
        }
      }
      // English speaking drill (20) every study day – speaking is a focus area
      drafts.push(speakingDrill("int", 20));
      drafts.push({ slot: "rvw", title: "Progress review & next-day preparation", category: "review", mandatory: true, minutes: 10, objective: "Record actual time and preview tomorrow.", completion: "Tasks ticked with actual minutes; tomorrow previewed.", link: "/progress" });
    }
  }

  // ---------- optional extension
  const optionalBudget = Math.max(0, Math.min(MAX_OPTIONAL_MINUTES, cd.minutes - MANDATORY_MINUTES));
  const optional: Draft[] = [];
  if (optionalBudget > 0) {
    const nextUnit = (phase === "technical" ? techQ[0] : langQ[0] ?? techQ[0])?.unit;
    const exA = EXERCISES[(dayNumber * 3 + 1) % EXERCISES.length]!;
    const cands: Omit<Draft, "minutes">[] = [];
    if (phase === "language") {
      cands.push(
        { slot: "opt", title: "Full-plan extra: English listening — a 15-minute tech talk without subtitles, then summarise it aloud", category: "optional", mandatory: false, objective: "Extra English listening and speaking (5-hour plan).", completion: "Talk watched; 1-minute spoken summary recorded.", link: "/english" },
        { slot: "opt", title: `Full-plan extra: English speaking – repeat drill ${drill.id} + interview answers aloud`, category: "optional", mandatory: false, objective: "Extra English speaking and interview practice (5-hour plan).", completion: "Drill task spoken twice more; 2 interview answers recorded.", link: `/english?drill=${drill.id}` },
      );
    }
    if (phase === "technical") {
      cands.push({ slot: "opt", title: `Extra English speaking (30 min): repeat drill ${drill.id} + shadow a 5-min tech talk`, category: "optional", mandatory: false, objective: "Build speaking fluency faster with extra daily practice.", completion: "Drill task spoken twice more (aim: fewer pauses), 5 minutes of shadowing an English tech video.", link: `/english?drill=${drill.id}` });
    }
    if (nextUnit) cands.push({ slot: "opt", title: `Get ahead: ${nextUnit.title}`, category: "optional", mandatory: false, objective: "Optional: start tomorrow's work early. Completing it shortens future days' queue.", completion: nextUnit.completion, topicId: nextUnit.topicId, unitId: nextUnit.id, stage: nextUnit.stage, link: `/lessons/${nextUnit.topicId}` });
    cands.push({ slot: "opt", title: `Extra coding problem: ${exA.title}`, category: "optional", mandatory: false, objective: "Additional problem-solving practice.", completion: "All tests pass.", link: `/assignments?exercise=${exA.id}` });
    cands.push(
      { slot: "opt", title: cd.month >= 4 ? "Advanced system design: practise one design section" : "Advanced revision: interview questions on this week's topics", category: "optional", mandatory: false, objective: "Deepen interview readiness.", completion: "Section/answers written.", link: cd.month >= 4 ? "/system-design" : "/interview-bank" },
      { slot: "opt", title: "English mock interview (HR or technical)", category: "optional", mandatory: false, objective: "Extra speaking practice.", completion: "Mock interview completed.", link: "/mock-interview" },
      { slot: "opt", title: projectOfMonth ? `Extra project implementation: ${projectOfMonth.title}` : "Extra project implementation: Capstone 2 improvements", category: "optional", mandatory: false, objective: "Build more portfolio evidence.", completion: "Commit pushed with a meaningful change.", link: "/projects" },
    );
    let left = optionalBudget;
    for (const c of cands) {
      if (left <= 0) break;
      const take = Math.min(30, left);
      optional.push({ ...c, minutes: take });
      left -= take;
    }
  }

  // Guarantee: the last study day of every week contains revision round 2 of ALL week topics.
  // (Rare clash: last day of week = first day of a month → a compact round 2 replaces the English/interview slot.)
  if (cd.isLastOfWeek && !drafts.some((d) => /Revision round 2 of 2/.test(d.title))) {
    const wk = weekTopics();
    const slot = phase === "technical" ? "eng" : "tm";
    const candidates = drafts.map((d, k) => [d, k] as const).filter(([d]) => d.slot === slot && !/English speaking drill/.test(d.title));
    const i = candidates.length ? candidates[candidates.length - 1]![1] : -1;
    if (wk.length && i >= 0) {
      drafts[i] = { slot, title: `Revision round 2 of 2 — all ${wk.length} topics of this week (compact)`, category: "revision", mandatory: true, minutes: drafts[i]!.minutes, objective: `Revise every topic of the week: ${listTitles(wk)}.`, completion: "Re-read each topic's key points and take the combined quiz.", topicIds: wk, link: `/quiz?topics=${wk.join(",")}` };
    }
  }

  // learned bookkeeping (affects spaced revision of following days)
  for (const t of learnedToday) if (!learned.has(t)) learned.set(t, cd.date);

  // ---------- timing with breaks
  const items: PlanItem[] = [];
  let cursor = parseHHMM(settings.startTime);
  let sinceBreak = 0;
  let breaks = 0;
  const slotCount: Record<string, number> = {};
  const pushTask = (d: Draft) => {
    const idx = (slotCount[d.slot] = (slotCount[d.slot] ?? 0) + 1);
    const { slot, ...rest } = d;
    items.push({ ...rest, kind: "task", key: `${cd.date}:${slot}:${idx}`, start: fmtHHMM(cursor), end: fmtHHMM(cursor + d.minutes) });
    cursor += d.minutes;
    sinceBreak += d.minutes;
  };
  const pushBreak = () => {
    const m = settings.breakMinutes;
    if (m <= 0) return;
    items.push({ kind: "break", key: `${cd.date}:break:${breaks + 1}`, title: "Break (not counted as study time)", minutes: m, start: fmtHHMM(cursor), end: fmtHHMM(cursor + m) });
    cursor += m;
    breaks++;
    sinceBreak = 0;
  };
  for (const d of drafts) {
    if (sinceBreak >= 45 && sinceBreak + d.minutes > 120) pushBreak();
    pushTask(d);
  }
  if (optional.length && sinceBreak >= 60) pushBreak();
  for (const d of optional) {
    if (sinceBreak >= 45 && sinceBreak + d.minutes > 120) pushBreak();
    pushTask(d);
  }

  const tasks = items.filter((x): x is PlanTask => x.kind === "task");
  const mandatory = tasks.filter((t) => t.mandatory).reduce((a, t) => a + t.minutes, 0);
  const optionalTotal = tasks.filter((t) => !t.mandatory).reduce((a, t) => a + t.minutes, 0);
  const breakTotal = items.filter((x) => x.kind === "break").reduce((a, b) => a + b.minutes, 0);
  const topics = [...new Set(tasks.filter((t) => t.mandatory && t.topicId && t.unitId).map((t) => t.topicId!))];
  const learnTasks = tasks.filter((t) => t.mandatory && t.unitId);
  const objective =
    cd.dayType === "monthly_assessment" ? `Month ${month} assessment day: measure mastery, review projects and simulate an interview.`
    : cd.isFirstOfMonth && phase === "technical" ? `Start Month ${month} (${monthDef.title}) with a diagnostic, then: ${topics.map(topicTitle).join(", ") || "consolidation"}.`
    : topics.length ? topics.map(topicTitle).join(" · ")
    : "Consolidation and practice.";
  const deliverable = learnTasks.find((t) => t.deliverable)?.deliverable ?? (cd.dayType !== "regular" ? "Assessment results saved" : "Completed tasks with notes");
  const nextDue = [...learned.entries()].filter(([, dt]) => SPACING.includes(diffDays(addDays(cd.date, 1), dt))).map(([t]) => topicTitle(t));
  const weekInMonth = cd.isExtension ? 0 : Math.floor(diffDays(cd.date, addMonths(settings.programStart, cd.month - 1)) / 7) + 1;

  return {
    date: cd.date, dayNumber, month: cd.isExtension ? PROGRAMME_MONTHS + 1 : cd.month,
    monthTitle: cd.isExtension ? "Extension — additional learning based on progress" : monthDef.title,
    week: cd.week, weekInMonth, phase,
    phaseLabel: phase === "technical" ? "Technical-first phase (Months 1–6)" : cd.isExtension ? "Extension phase" : "English-fluency phase (Months 7–10)",
    dayType: cd.dayType, isExtension: cd.isExtension, availability: cd.minutes,
    objective, topics, items,
    totals: {
      mandatory, optional: optionalTotal, breaks: breakTotal, study: mandatory + optionalTotal,
      spanMinutes: cursor - parseHHMM(settings.startTime), remaining: cd.minutes - mandatory - optionalTotal,
    },
    deliverable,
    revisionRecommendation: nextDue.length ? `Tomorrow's spaced revision: ${nextDue.join(", ")}` : weakPick ? `Keep revising weak topic: ${topicTitle(weakPick)}` : "Re-read today's notes before tomorrow's session.",
  };
}

// ---------------------------------------------------------------- validation & analytics

export function validateDay(d: DayPlan): string[] {
  const errs: string[] = [];
  if (d.totals.mandatory !== MANDATORY_MINUTES) errs.push(`${d.date}: mandatory ${d.totals.mandatory} ≠ ${MANDATORY_MINUTES}`);
  if (d.totals.optional > MAX_OPTIONAL_MINUTES) errs.push(`${d.date}: optional ${d.totals.optional} > ${MAX_OPTIONAL_MINUTES}`);
  if (d.totals.study > d.availability) errs.push(`${d.date}: study ${d.totals.study} exceeds availability ${d.availability}`);
  if (d.totals.remaining < 0) errs.push(`${d.date}: negative remaining`);
  const tasks = d.items;
  for (let k = 1; k < tasks.length; k++) {
    if (tasks[k]!.start !== tasks[k - 1]!.end) errs.push(`${d.date}: gap/overlap at ${tasks[k]!.key}`);
  }
  for (const t of d.items) if (t.minutes <= 0) errs.push(`${d.date}: non-positive duration ${t.key}`);
  const firstOptional = d.items.findIndex((t) => t.kind === "task" && !t.mandatory);
  if (firstOptional >= 0 && d.items.slice(firstOptional).some((t) => t.kind === "task" && t.mandatory)) errs.push(`${d.date}: mandatory after optional`);
  return errs;
}

/** Minutes of planned learning that the original plan expected to be done before `date` but are not. */
export function behindMinutes(settings: ScheduleSettings, date: string, progress: Record<string, number>, topicFactors: Record<string, number> = {}): number {
  if (date <= settings.programStart) return 0;
  const original = remember(originalCache, cacheKey(settings, topicFactors), () => generateSchedule({ settings, from: settings.programStart, topicFactors }));
  const planned: Record<string, number> = {};
  for (const d of original.days) {
    if (d.date >= date) break;
    for (const it of d.items) if (it.kind === "task" && it.mandatory && it.unitId) planned[it.unitId] = (planned[it.unitId] ?? 0) + it.minutes;
  }
  let behind = 0;
  for (const [u, m] of Object.entries(planned)) behind += Math.max(0, m - (progress[u] ?? 0));
  return behind;
}

export function weeklyTotals(days: DayPlan[]): { week: number; from: string; to: string; studyDays: number; mandatory: number; optional: number }[] {
  const map = new Map<number, { week: number; from: string; to: string; studyDays: number; mandatory: number; optional: number }>();
  for (const d of days) {
    const w = map.get(d.week) ?? { week: d.week, from: d.date, to: d.date, studyDays: 0, mandatory: 0, optional: 0 };
    w.to = d.date;
    w.studyDays++;
    w.mandatory += d.totals.mandatory;
    w.optional += d.totals.optional;
    map.set(d.week, w);
  }
  return [...map.values()];
}
