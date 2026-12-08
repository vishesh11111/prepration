/**
 * Daily study timetable for a FIXED-LENGTH course (Day 1 … Day N), built on the deterministic plan.
 *
 * The day's hours (4, 5 or 6) are split exactly in half between two sessions shown on separate tabs:
 *   • Prelims session (IBPS) — revision, then English, Reasoning, Quant and Professional-Knowledge speed MCQs in equal shares
 *   • Mains session   (IBPS) — revision, then the day's chapter lesson by lesson, its quiz and tests
 * (UGC NET: Paper 1 / Paper 2; GATE: General Aptitude / CS core.)
 * The course has three parts: learning days → revision days → mock days (see courseInfo in plan.ts).
 */
import { EXAM, examTopicsMerged as examTopics, type ExamId } from "@/content/govt/exams";
import { EASY } from "@/content/govt/easy";
import { LESSON_LINKS } from "@/content/govt/links/lessons";
import { LESSON_STEPS } from "@/content/govt/lessons";
import { SUBJECT, TOPIC, type SubjectId } from "@/content/govt/topics";
import { addDays } from "@/lib/schedule/dates";
import { fmtMin, lessonEffort, videoMinutes } from "./effort";
import { REV, QUIZ, TESTS, MIN_PRACTICE, learnDays, sessionChunks, withVideos, SESSION_SUBJECTS, aptStageName, courseInfo, dailyPaper, hasPatternPaper, dateOfStudyDay, mockTask, paper1Paper, planDay, prelimsPaper, revisionChapters, studyDayNumber, type CourseInfo, type CoursePhase, type GovtDay, type GovtSettings, type GovtTask, planExams, planTopics } from "./plan";

export type Track = "prelims" | "mains";
export type TTPoint = { text: string; sub?: string[]; href?: string };
export type TTBlock = { key: string; n: number; icon: string; title: string; minutes: number; start: string; end: string; points: TTPoint[] };
export type TTBreak = { break: true; start: string; end: string; minutes: number };
export type Session = { track: Track; label: string; covers: string; minutes: number; start: string; end: string; blocks: TTBlock[]; rows: (TTBlock | TTBreak)[] };
export type DayTimetable = {
  date: string; n: number; course: CourseInfo; phase: CoursePhase; phaseDay: number; phaseTitle: string; phaseNote: string;
  hours: 4 | 5 | 6; prelims: Session; mains: Session; day: GovtDay;
};

/** Tab names for the exams being prepared together (main exam's names; the others are mentioned in "covers"). */
export function trackLabelsFor(s: Pick<GovtSettings, "exam" | "also">): Record<Track, { label: string; covers: string }> {
  const base = trackLabels(s.exam);
  const others = planExams(s).slice(1);
  if (!others.length) return base;
  const net = others.includes("ugc-net-cs") && s.exam !== "ugc-net-cs";
  return {
    prelims: { label: net ? `${base.prelims.label} + Paper 1` : base.prelims.label, covers: `${base.prelims.covers}${net ? " + UGC NET Paper 1" : ""} — also for ${others.map((e) => EXAM[e].short).join(", ")}` },
    mains: { label: base.mains.label, covers: `${base.mains.covers} — merged syllabus of ${planExams(s).map((e) => EXAM[e].short).join(" + ")}` },
  };
}

/** Tab names per exam. */
export function trackLabels(exam: ExamId): Record<Track, { label: string; covers: string }> {
  if (exam === "ugc-net-cs") return { prelims: { label: "Paper 1", covers: "Teaching, research, communication, reasoning, ICT, environment, higher education (50 Q, 100 marks)" }, mains: { label: "Paper 2", covers: "Computer Science & Applications (200 marks)" } };
  if (exam === "gate-cse") return { prelims: { label: "General Aptitude", covers: "Quant, reasoning, English (15 marks)" }, mains: { label: "CS core", covers: "Computer Science + Engineering Maths (85 marks)" } };
  if (exam === "ibps-so-it") return { prelims: { label: "Prelims", covers: "English · Reasoning · Quant · Professional Knowledge (qualifying)" }, mains: { label: "Mains", covers: "Professional Knowledge in depth (50 Q, 100 marks — decides merit)" } };
  if (exam === "ssc-cgl") return { prelims: { label: "Tier 1", covers: "Reasoning · General Awareness · Quant · English (100 Q, 200 marks, −0.50)" }, mains: { label: "Tier 2", covers: "Maths + Reasoning, English + GA, Computer (3 marks a question, −1)" } };
  if (exam === "rrb-ntpc") return { prelims: { label: "CBT 1", covers: "General Awareness 40 · Maths 30 · Reasoning 30 (−⅓)" }, mains: { label: "CBT 2", covers: "General Awareness 50 · Maths 35 · Reasoning 35 (−⅓)" } };
  if (exam === "ibps-clerk") return { prelims: { label: "Prelims", covers: "English 30 · Numerical 35 · Reasoning 35 (qualifying)" }, mains: { label: "Mains", covers: "Financial awareness 50 · English 40 · Reasoning & Computer 50 · Quant 50 (decides selection)" } };
  if (exam === "sbi-so-it") return { prelims: { label: "Aptitude", covers: "Reasoning · Quant · English (qualifying sections of the single online test)" }, mains: { label: "Professional Knowledge", covers: "IT subjects — counted for merit (50 Q, 75 marks)" } };
  if (exam === "isro-cs") return { prelims: { label: "Speed & revision", covers: "Fast MCQs on chapters already studied (single written test, −⅓)" }, mains: { label: "Core CS", covers: "Today's chapter in depth — the whole test is computer science" } };
  if (exam === "ibps-po" || exam === "lic-aao") return { prelims: { label: "Prelims", covers: "English · Quant · Reasoning (qualifying)" }, mains: { label: "Mains", covers: exam === "lic-aao" ? "Reasoning · GK · Data Analysis · Insurance awareness + descriptive" : "Reasoning & Computer · Banking awareness · English · Data Analysis + descriptive" } };
  return { prelims: { label: "Aptitude", covers: "Aptitude sections" }, mains: { label: "Core", covers: "Core syllabus" } };
}


const clock = (start: string, add: number) => {
  const [h, m] = start.split(":").map(Number) as [number, number];
  const t = (((h * 60 + m + add) % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};
const cut = (x: string, n: number) => (x.length > n ? x.slice(0, n - 1).trimEnd() + "…" : x);
const name = (id: string) => TOPIC[id]?.name ?? id;
const learnHref = (topicId: string, lesson?: number, taskId?: string) => `/govt/learn/${topicId}${taskId ? `?task=${encodeURIComponent(taskId)}` : ""}${lesson !== undefined ? `#lesson-${lesson + 1}` : ""}`;
const testHref = (t: GovtTask) => `/govt/test?id=${encodeURIComponent(t.id)}`;
const topicTest = (topicId: string) => `/govt/test?topic=${topicId}`;
const qCount = (t?: GovtTask) => t?.test?.topics.reduce((a, x) => a + x.n, 0) ?? 0;

type Draft = Omit<TTBlock, "n" | "start" | "end">;

/** All lessons of a subject group in order — the Prelims session walks through them one per day, then repeats as practice rounds. */
const lessonQueue = (topicIds: string[]) => topicIds.flatMap((t) => (LESSON_STEPS[t] ?? []).map((_, i) => ({ topicId: t, li: i })));

/** Optional-video advice for a lesson: short videos are part of the lesson time, full lectures are optional. */
function videoNote(topicId: string, li: number, wv: boolean): string[] {
  const v = LESSON_LINKS[topicId]?.[li]?.hi ?? LESSON_LINKS[topicId]?.[li]?.en;
  if (!v) return [];
  const e = lessonEffort(topicId, li, wv);
  if (e.video) return [`Watch the lesson video: ${v.channel} (${v.length}) at 1.25× ≈ ${e.video} min — included in this time`];
  if (e.longVideo) return [`Optional: ${v.channel} full lecture (${v.length}) — not in today's time; watch only the part on this step at 1.5×, or on your rest day`];
  return [`Fast track: video skipped — ${v.channel} (${v.length}) only if a step is unclear`];
}

/**
 * What to do in part k of a lesson that is split over several days. The lesson runs in this order:
 * read & understand → its video (at 1.25×) → solve the example on paper → notebook line. Each part takes the next slice.
 */
function partPlan(topicId: string, li: number, wv: boolean, part: number, parts: number): string[] {
  const e = lessonEffort(topicId, li, wv);
  const v = LESSON_LINKS[topicId]?.[li]?.hi ?? LESSON_LINKS[topicId]?.[li]?.en;
  const acts: { kind: "read" | "video" | "solve" | "notes"; m: number }[] = [
    { kind: "read", m: e.understand }, ...(e.video ? [{ kind: "video" as const, m: e.video }] : []), { kind: "solve", m: e.solve }, { kind: "notes", m: e.notes },
  ];
  const total = acts.reduce((x, y) => x + y.m, 0);
  const slice = total / parts;
  const from = (part - 1) * slice, to = part * slice;
  const out: string[] = [];
  let t = 0;
  for (const a of acts) {
    const s0 = Math.max(from, t), s1 = Math.min(to, t + a.m);
    if (s1 - s0 >= 1) {
      if (a.kind === "read") out.push(s0 <= t ? "Read 'In simple words' and the full explanation (twice)" : "Finish reading the explanation and the example");
      if (a.kind === "video" && v) {
        const vm0 = Math.floor((s0 - t) * 1.25), vm1 = Math.min(Math.round(videoMinutes(v.length)), Math.ceil((s1 - t) * 1.25));
        out.push(`Watch the video ${v.channel} (${v.length}) from ${vm0} to ${vm1} min at 1.25×`);
      }
      if (a.kind === "solve") out.push("Solve the solved example on paper before looking at the steps");
      if (a.kind === "notes") out.push("Write the lesson's notebook line");
    }
    t += a.m;
  }
  return out;
}

function sectionBlock(kind: "quant" | "reason" | "eng" | "p1", s: GovtSettings, n: number, minutes: number, phase: CoursePhase, extra: GovtTask[] = []): Draft | null {
  const subj: SubjectId = kind === "quant" ? "quant" : kind === "reason" ? "reasoning" : kind === "eng" ? "english" : "paper1";
  const q = sessionChunks(s, subj);
  if (!q.length) return null;
  const it = q[(n - 1) % q.length]!;
  const round = Math.floor((n - 1) / q.length) + 1;
  const step = LESSON_STEPS[it.topicId]![it.li]!;
  const e = EASY[it.topicId]?.[it.li];
  const learning = phase === "learn" && round === 1;
  const wv = withVideos(s);
  // learning: the lesson part takes its real time, the rest of the block is timed practice; later rounds are mostly practice
  const lessonMin = learning ? Math.min(it.minutes, Math.max(0, minutes - MIN_PRACTICE)) : Math.min(10, Math.round(minutes * 0.35));
  const practiceMin = Math.max(MIN_PRACTICE, minutes - lessonMin);
  const drill = Math.max(6, Math.round(practiceMin / 0.8)); // exam speed: about 48 seconds a question
  const label = kind === "quant" ? "Quantitative Aptitude" : kind === "reason" ? "Reasoning" : kind === "p1" ? "Paper 1" : "English";
  const pt = it.parts > 1 ? ` (part ${it.part} of ${it.parts})` : "";
  const pts: TTPoint[] = [];
  if (kind === "eng" && it.part === 1) pts.push({ text: "Read one newspaper editorial (The Hindu / Indian Express) — 8 min", sub: ["Write its main idea in one line", "5 new words → meaning + your own sentence"] });
  pts.push({
    text: `${learning ? "Learn the method" : "Revise the method"}: ${step}${pt} — ${fmtMin(lessonMin)}`,
    href: learnHref(it.topicId, it.li),
    sub: [
      ...(learning && it.parts > 1
        ? [...partPlan(it.topicId, it.li, wv, it.part, it.parts), it.part < it.parts ? "The rest of this lesson continues on the next learning day" : "Lesson finished ✓"]
        : learning ? ["Read 'In simple words' and the full explanation (twice)", ...videoNote(it.topicId, it.li, wv), ...(e?.solved ? [`Solve on paper first: ${cut(e.solved.problem, 110)}`] : []), "Write the lesson's notebook line"]
        : [e ? `Remember: ${cut(e.remember, 130)}` : "Read the lesson"]),
      ...(learning && it.parts > 1 && it.part === 1 ? videoNote(it.topicId, it.li, wv).filter((x) => x.startsWith("Optional")) : []),
    ],
  });
  pts.push(kind === "p1"
    ? { text: `Practice — about ${Math.max(6, Math.round(drill * 0.66))} questions on ${name(it.topicId)} (${practiceMin} min)`, href: topicTest(it.topicId), sub: ["Paper 1 pace: 50 questions in about 60 minutes", "No negative marking in NET — answer every question"] }
    : { text: `Timed practice — about ${drill} questions in ${practiceMin} min`, href: topicTest(it.topicId), sub: ["Exam speed = about 48 seconds a question — skip and come back", "Target 70%+ correct"] });
  for (const t of extra) pts.push({ text: `${t.title} — ${qCount(t)} Q, ${t.test?.minutes} min`, href: testHref(t), sub: ["Timed, with negative marking"] });
  pts.push({ text: "Mistake notebook: question type → correct method → the trick you missed" });
  const icon = kind === "quant" ? "🧮" : kind === "reason" ? "🧩" : kind === "p1" ? "🎓" : "📰";
  return { key: kind, icon, title: `${label}: ${learning ? "" : "practice — "}${name(it.topicId)} — lesson ${lessonMin} + practice ${practiceMin} min`, minutes, points: pts };
}

function schedule(drafts: Draft[], start: string, breakAfter: number): { blocks: TTBlock[]; rows: (TTBlock | TTBreak)[]; end: string } {
  const blocks: TTBlock[] = [];
  const rows: (TTBlock | TTBreak)[] = [];
  let t = 0;
  drafts.forEach((d, i) => {
    const b: TTBlock = { ...d, n: i + 1, start: clock(start, t), end: clock(start, t + d.minutes) };
    blocks.push(b); rows.push(b); t += d.minutes;
    if (i === breakAfter && i < drafts.length - 1) { rows.push({ break: true, start: clock(start, t), end: clock(start, t + 10), minutes: 10 }); t += 10; }
  });
  return { blocks, rows, end: clock(start, t) };
}

/**
 * Make the session exactly `total` minutes. Blocks written with 0 minutes (analysis) take the remaining time;
 * otherwise the difference goes to the largest block.
 */
function fit(drafts: Draft[], total: number) {
  const sum = drafts.reduce((a, d) => a + d.minutes, 0);
  const flex = drafts.find((d) => d.minutes === 0) ?? [...drafts].sort((a, b) => b.minutes - a.minutes)[0];
  if (flex) flex.minutes += total - sum;
  return drafts;
}

export const PHASE_INFO: Record<CoursePhase, { title: string; note: (k: number, c: CourseInfo) => string }> = {
  learn: { title: "Learning days", note: (k, c) => `Learning day ${k} of ${c.learnDays}: every chapter once. Session 1 teaches the aptitude / general lessons one by one and builds speed; session 2 teaches the day's chapter in depth. Every 7th day is a weekly test day.` },
  revise: { title: "Revision days", note: (k, c) => `Revision day ${k} of ${c.revisionDays}: 3 chapters revised a day, plus a timed paper.` },
  mock: { title: "Mock days", note: (k, c) => `Mock day ${k} of ${c.mockDays}: a full exam-pattern mock in each session every day, then analysis.` },
};

export function buildTimetable(s: GovtSettings, date: string, opts: { weak?: string[] } = {}): DayTimetable | null {
  const day = planDay(s, date);
  if (!day) return null;
  const course = courseInfo(s);
  const hours = s.hours ?? 5;
  const half = hours * 30;
  const r = REV[hours];
  const n = day.n;
  const exam = EXAM[s.exam];
  const all = planTopics(s);
  const bySubj = (subj: SubjectId) => all.filter((t) => t.subject === subj).map((t) => t.topicId);
  const quant = bySubj("quant"), reason = bySubj("reasoning"), eng = bySubj("english"), p1 = bySubj("paper1");
  const find = (k: GovtTask["kind"]) => day.tasks.filter((t) => t.kind === k);
  const sectional = find("sectional");
  const aptSectional = sectional.filter((t) => t.subject === "quant" || t.subject === "reasoning");
  const coreSectional = sectional.filter((t) => !aptSectional.includes(t));
  const dayAt = (k: number) => (k >= 1 ? planDay(s, dateOfStudyDay(s, k)) : null);
  const prev = dayAt(n - 1);
  const learnedBefore = [...new Set(Array.from({ length: Math.min(n - 1, 45) }, (_, i) => dayAt(n - 1 - i)?.topicIds ?? []).flat())];
  const labels = trackLabelsFor(s);

  /* ---------------- Prelims session ---------------- */
  const P: Draft[] = [];
  if (day.phase === "mock") {
    const paper = hasPatternPaper(s.exam) ? prelimsPaper(s, date, `${date}|prelims|full`) : p1.length ? paper1Paper(s, date, `${date}|paper1|full`) : null;
    const neg = paper?.test?.negative ?? 0;
    P.push({ key: "rev", icon: "🔁", title: "Warm-up: formula & mistake notebook", minutes: r, points: [{ text: "Read your formula notebook once (Quant shortcuts, Reasoning rules, grammar rules)" }, { text: "Re-solve 3 questions from your mistake notebook" }] });
    if (paper) {
      P.push({ key: "mock", icon: "🎯", title: paper.title, minutes: paper.test!.minutes + 5, points: [{ text: "Take it in one sitting, exactly like the exam", href: testHref(paper), sub: s.exam === "ibps-so-it" ? ["Order: English → Reasoning → Quant → Professional Knowledge, about 20 min each", "−0.25 for a wrong answer: skip pure guesses"] : neg ? ["One sitting, section by section, in the real exam order", `${neg === 0.25 ? "−¼" : "−⅓"} of the marks for a wrong answer: skip pure guesses`] : ["One sitting, about 70 seconds a question", "No negative marking — answer every question"] }] });
      P.push({ key: "analysis", icon: "🔍", title: "Analyse the mock section by section", minutes: 0, points: [{ text: "For each section: score, time used, questions left", sub: ["Weakest section gets extra practice tomorrow"] }, { text: "Write every wrong answer's correct method in the mistake notebook" }] });
    } else {
      const k = [quant, reason, eng].filter((x) => x.length).length || 1;
      for (const [kind, ids] of [["quant", quant], ["reason", reason], ["eng", eng]] as const) { if (!ids.length) continue; const b = sectionBlock(kind, s, n, Math.floor((half - r) / k), "mock"); if (b) P.push(b); }
      if (P.length === 1) P.push({ key: "analysis", icon: "🔍", title: "Revise your weakest topics", minutes: 0, points: [{ text: "Re-take the quizzes you scored lowest on" }] });
    }
  } else if (day.phase === "learn" && day.weekly) {
    const p1Main = s.exam === "ugc-net-cs" || (!hasPatternPaper(s.exam) && p1.length > 0);
    // single-stage exams without an aptitude stage (GATE, ISRO): the weekly session-1 test is a core-syllabus paper
    const paper = p1Main ? paper1Paper(s, date) : hasPatternPaper(s.exam) ? prelimsPaper(s, date) : dailyPaper(s, date);
    P.push({ key: "rev", icon: "🔁", title: "Warm-up revision", minutes: r, points: [{ text: p1Main ? "Read this week's Paper 1 notes (facts, years, names)" : "Read this week's formula-notebook pages for Quant, Reasoning and English" }] });
    P.push({ key: "weekly", icon: "🏆", title: `Weekly ${labels.prelims.label} test`, minutes: paper.test!.minutes + 5, points: [{ text: paper.title, href: testHref(paper), sub: p1Main ? ["Questions from every Paper 1 unit", "No negative marking"] : [s.exam === "ibps-so-it" ? "10 questions from each section" : hasPatternPaper(s.exam) ? `Questions spread like the real ${aptStageName(s.exam)}` : "Questions from every chapter studied so far", paper.test?.negative ? "Timed, with negative marking" : "Timed, no negative marking"] }] });
    P.push({ key: "analysis", icon: "🔍", title: "Analysis + weakest-section practice", minutes: 0, points: [{ text: "Which section scored lowest? Practise 15 more questions of it", href: opts.weak?.[0] ? topicTest(opts.weak[0]) : undefined }, { text: "Update the mistake notebook" }] });
  } else {
    P.push({
      key: "rev", icon: "🔁", title: "Revision", minutes: r,
      points: n === 1
        ? [{ text: p1.length ? "Make a Paper 1 notebook: one page per unit for facts, years and names" : "Make a formula notebook: one page each for Quant, Reasoning and English" }, { text: `Write the ${labels.prelims.label} pattern on page 1`, sub: exam.stages[0]?.sections.map((x) => `${x.name}: ${x.questions} Q${x.minutes ? `, ${x.minutes} min` : ""}`) }]
        : [{ text: "Read yesterday's methods from your formula notebook", sub: ["Close the notebook and write the formulas from memory", "Re-solve 2 questions you got wrong yesterday"] }],
    });
    const k = [quant, reason, eng, p1].filter((x) => x.length).length + 1; // + core-subject speed MCQs
    const m = Math.floor((half - r) / k);
    for (const [kind, ids] of [["eng", eng], ["reason", reason], ["quant", quant], ["p1", p1]] as const) {
      if (!ids.length) continue;
      const b = sectionBlock(kind, s, day.phase === "learn" ? n - Math.floor(n / 7) : n, m, day.phase, aptSectional.filter((t) => (kind === "quant" && t.subject === "quant") || (kind === "reason" && t.subject === "reasoning")));
      if (b) P.push(b);
    }
    const pkTopics = day.phase === "revise" ? revisionChapters(s, day.phaseDay) : [prev?.topicIds[0], learnedBefore[(n * 3) % Math.max(1, learnedBefore.length)]].filter((x, i, a): x is string => !!x && a.indexOf(x) === i);
    const pkList = pkTopics.length ? pkTopics : day.topicIds;
    P.push({
      key: "pk", icon: "⚡", title: s.exam === "ibps-so-it" ? "Professional Knowledge — Prelims speed" : `${labels.mains.label} chapters — speed MCQs`, minutes: m,
      points: [
        ...pkList.map((t) => ({ text: `${name(t)} — about 10 MCQs in 8 min`, href: topicTest(t), sub: [pkTopics.length ? "A chapter you already studied — answer fast" : "Today's chapter: do this after session 2"] })),
        { text: s.exam === "ibps-so-it" ? "In Prelims each PK question is worth 2 marks — accuracy first, then speed" : "Accuracy first, then speed", sub: ["Mark every guessed answer and re-read that lesson tonight"] },
      ],
    });
  }
  const prelimsDrafts = fit(P, half);

  /* ---------------- Mains session ---------------- */
  const M: Draft[] = [];
  const quiz = QUIZ[hours];
  if (day.phase === "mock") {
    const mock = mockTask(s, date, `${date}|mock|`);
    M.push({ key: "rev", icon: "🔁", title: "Warm-up: read 5 chapter summaries", minutes: r, points: [{ text: "Pick the 5 chapters with your lowest quiz scores and read their summaries" }] });
    M.push({ key: "mock", icon: "🎯", title: mock.title, minutes: (mock.test?.minutes ?? 45) + 5, points: [{ text: `${qCount(mock)} questions in ${mock.test?.minutes} min, exam marking`, href: testHref(mock), sub: ["Phone away, one sitting"] }] });
    M.push({ key: "analysis", icon: "🔍", title: "Analysis + weak chapters", minutes: 0, points: [{ text: "Check every wrong / skipped question", sub: ["Open its lesson, re-read 'Remember', write the correct method"] }, ...(opts.weak?.length ? [{ text: `Weak chapter: ${name(opts.weak[0]!)} — re-read and re-test`, href: learnHref(opts.weak[0]!) }] : [])] });
  } else if (day.phase === "revise") {
    const ch = revisionChapters(s, day.phaseDay);
    const paper = dailyPaper(s, date);
    M.push({ key: "rev", icon: "🔁", title: "Recall before you read", minutes: r, points: [{ text: `Without the book, write what you remember about: ${ch.map(name).join(" · ")}` }] });
    const each = Math.floor((half - r - 30) / Math.max(1, ch.length));
    for (const t of ch) {
      M.push({
        key: `rv-${t}`, icon: "📚", title: `Revise: ${name(t)}`, minutes: each,
        points: [
          { text: "Read the 'Remember' line of every lesson", href: learnHref(t), sub: (EASY[t] ?? []).slice(0, 7).map((e, i) => `L${i + 1}: ${cut(e.remember, 100)}`) },
          { text: "Re-solve 2 solved examples without looking at the steps" },
          { text: "Chapter quiz", href: topicTest(t), sub: ["Below 70%? Re-read that chapter's 'In simple words' boxes"] },
        ],
      });
    }
    M.push({ key: "paper", icon: "📄", title: paper.title, minutes: 30, points: [{ text: "Attempt in one sitting", href: testHref(paper) }, { text: "Write wrong answers in the mistake notebook" }] });
  } else if (day.weekly) {
    const wk = [...find("weekly"), ...find("mock")][0]!;
    const weekTopics = [...new Set([1, 2, 3, 4, 5, 6].flatMap((k) => dayAt(n - k)?.topicIds ?? []))];
    M.push({ key: "rev", icon: "🔁", title: "Warm-up revision", minutes: r, points: [{ text: "Read this week's chapter summaries" }] });
    M.push({ key: "weekly", icon: wk.kind === "mock" ? "🎯" : "🏆", title: wk.title, minutes: (wk.test?.minutes ?? 30) + 5, points: [{ text: `${qCount(wk)} questions, ${wk.test?.minutes} min, exam marking`, href: testHref(wk), sub: ["One sitting, no notes"] }] });
    M.push({ key: "analysis", icon: "🔍", title: "Analysis + revise the week", minutes: 0, points: [{ text: "Every wrong answer → its lesson → correct method in the notebook" }, ...weekTopics.map((t) => ({ text: `Re-solve one solved example: ${name(t)}`, href: learnHref(t) }))] });
  } else {
    const rev = find("revision")[0];
    M.push({
      key: "rev", icon: "🔁", title: "Spaced revision", minutes: r,
      points: [
        ...(prev?.topicIds.length ? [{ text: `Recall yesterday: ${prev.topicIds.map(name).join(" · ")}`, href: learnHref(prev.topicIds[0]!), sub: ["Write the main points from memory, then check the 'Remember' lines"] }] : [{ text: "Make a notes notebook: one section per subject + a 'Mistakes' section" }]),
        ...(rev ? [{ text: `Quick quiz on older chapters: ${rev.topicIds.map(name).join(" · ")}`, href: testHref(rev), sub: [`${qCount(rev)} questions — chapters from 3 and 7 days ago`] }] : []),
      ],
    });
    const tests = coreSectional.length ? TESTS[hours] : 0;
    const learn = find("learn");
    const wv = withVideos(s);
    const total = half - r - quiz - tests;
    const usedAll = learn.reduce((a, lt) => a + (lt.lessons ?? []).reduce((x, i) => x + lessonEffort(lt.topicIds[0]!, i, wv).total, 0), 0);
    learn.forEach((lt, li) => {
      const tid = lt.topicIds[0]!;
      const steps = LESSON_STEPS[tid] ?? [];
      const lessons = lt.lessons ?? steps.map((_, i) => i);
      const used = lessons.reduce((a, i) => a + lessonEffort(tid, i, wv).total, 0);
      const isLast = li === learn.length - 1;
      const spare = isLast ? total - usedAll : 0;
      const avail = used + Math.max(0, spare);
      const pt = (lt.parts ?? 1) > 1 ? ` (part ${lt.part} of ${lt.parts})` : "";
      M.push({
        key: `pk-${tid}`, icon: "📘", title: `${(lt.part ?? 1) > 1 ? "Continue chapter" : "New chapter"} — ${SUBJECT[TOPIC[tid]!.subject].name}: ${name(tid)}${pt}`, minutes: Math.max(5, avail),
        points: [
          ...((lt.part ?? 1) === 1 ? [{ text: "Open the chapter: why it matters + where it is used (2 min)", href: learnHref(tid, undefined, lt.id) }] : [{ text: `Continue the chapter from lesson ${lessons[0]! + 1} — first recall yesterday's lessons in 2 lines`, href: learnHref(tid, lessons[0], lt.id) }]),
          ...lessons.map((i) => {
            const e = EASY[tid]?.[i];
            const ef = lessonEffort(tid, i, wv);
            return {
              text: `Lesson ${i + 1}: ${steps[i]} — ${fmtMin(ef.total)}`, href: learnHref(tid, i, lt.id),
              sub: [
                `Read 'In simple words' and the full explanation twice (${ef.understand} min)`,
                e?.solved ? `Solve on paper before looking (${ef.solve} min): ${cut(e.solved.problem, 100)}` : `Work through the example on paper (${ef.solve} min)`,
                ...videoNote(tid, i, wv),
                e ? `Write in notebook (${ef.notes} min): ${cut(e.remember, 110)}` : `Write the key point in your notebook (${ef.notes} min)`,
              ],
            };
          }),
          ...(spare >= 5 ? [{ text: `Spare ${spare} min: re-read the lesson you found hardest, or watch part of an optional lecture` }] : []),
          ...((lt.parts ?? 1) > 1 && lt.part !== lt.parts ? [{ text: `The rest of this chapter (part ${(lt.part ?? 1) + 1} of ${lt.parts}) is on the next learning day — the chapter quiz comes after the last part` }] : []),
        ],
      });
    });
    const practice = find("practice");
    M.push(practice.length
      ? { key: "quiz", icon: "✍️", title: "Chapter quiz", minutes: quiz, points: [...practice.map((p) => ({ text: `${p.title} — ${qCount(p)} questions, ${p.test?.minutes} min`, href: testHref(p) })), { text: "Every wrong answer: re-read that lesson and write the reason in the notebook" }] }
      : { key: "quiz", icon: "✍️", title: "Recall check", minutes: quiz, points: [{ text: "Close the book: write today's lessons from memory — main idea, formula/rule, one example" }, { text: "Open the lessons and correct what you missed in a different colour" }] });
    if (tests) M.push({ key: "tests", icon: "📝", title: "Subject tests (every 3rd day)", minutes: tests, points: [...coreSectional.map((t) => ({ text: `${t.title} — ${qCount(t)} Q, ${t.test?.minutes} min`, href: testHref(t) })), ...(coreSectional.reduce((a, t) => a + (t.test?.minutes ?? 0), 0) > tests ? [{ text: "Not enough time for all of them? Finish the rest in tomorrow's revision block" }] : [])] });
  }
  const mainsDrafts = fit(M, half);

  const start = s.startTime ?? "07:00";
  const ps = schedule(prelimsDrafts, start, Math.floor((prelimsDrafts.length - 1) / 2));
  const [eh, em] = ps.end.split(":").map(Number) as [number, number];
  const [sh, sm] = start.split(":").map(Number) as [number, number];
  const mainsStart = clock(start, ((eh * 60 + em - (sh * 60 + sm)) + 1440) % 1440 + 30); // 30-min break between the sessions
  const ms = schedule(mainsDrafts, mainsStart, Math.floor((mainsDrafts.length - 1) / 2));
  const info = PHASE_INFO[day.phase];
  return {
    date, n, course, phase: day.phase, phaseDay: day.phaseDay, phaseTitle: info.title, phaseNote: info.note(day.phaseDay, course), hours, day,
    prelims: { track: "prelims", ...labels.prelims, minutes: half, start, end: ps.end, blocks: ps.blocks, rows: ps.rows },
    mains: { track: "mains", ...labels.mains, minutes: half, start: mainsStart, end: ms.end, blocks: ms.blocks, rows: ms.rows },
  };
}

/** Every day of the course (1 … N) with its date and headline. */
export function courseDays(s: GovtSettings) {
  const c = courseInfo(s);
  return Array.from({ length: c.total }, (_, i) => {
    const n = i + 1;
    const date = dateOfStudyDay(s, n);
    const d = planDay(s, date)!;
    const headline = d.phase === "learn" ? (d.weekly ? "Weekly test" : d.topicIds.map(name).join(" · ")) : d.phase === "revise" ? "Revise: " + revisionChapters(s, d.phaseDay).map(name).join(" · ") : "Full mocks";
    return { n, date, phase: d.phase, weekly: d.weekly, headline };
  });
}

/** Course day to open for a calendar date: that day, else the next study day; total + 1 means "course finished". */
export function courseDayFor(s: GovtSettings, date: string): number {
  const c = courseInfo(s);
  if (date < c.start) return 1;
  if (date > c.ends) return c.total + 1;
  let d = date;
  for (let i = 0; i < 8; i++) { const n = studyDayNumber(s, d); if (n) return n; d = addDays(d, 1); }
  return 1;
}

export const blockTickId = (date: string, track: Track, key: string) => `tt:${date}:${track === "prelims" ? "p" : "m"}:${key}`;

type DaySteps = { date: string; prelims: string[]; mains: string[]; all: string[] };
const stepCache = new Map<string, DaySteps>();

/** Tick ids of every step of course day n, per session (cached — they depend only on the plan settings). */
export function daySteps(s: GovtSettings, n: number): DaySteps {
  const key = `${planExams(s).join("+")}|${s.start}|${s.restDay}|${s.pace ?? 1}|${s.hours ?? 5}|${s.startTime ?? ""}|${s.examDate ?? ""}|${s.mainsDate ?? ""}|${n}`;
  const hit = stepCache.get(key);
  if (hit) return hit;
  const r = computeDaySteps(s, n);
  if (stepCache.size > 2000) stepCache.clear();
  stepCache.set(key, r);
  return r;
}

function computeDaySteps(s: GovtSettings, n: number): DaySteps {
  const date = dateOfStudyDay(s, n);
  const tt = buildTimetable(s, date);
  if (!tt) return { date, prelims: [], mains: [], all: [] };
  const ids = (ss: Session) => ss.blocks.map((b) => blockTickId(tt.date, ss.track, b.key));
  const prelims = ids(tt.prelims), mains = ids(tt.mains);
  return { date, prelims, mains, all: [...prelims, ...mains] };
}

const restDayOf = (s: GovtSettings, d: string) => s.restDay !== null && s.restDay !== undefined && new Date(d + "T00:00:00Z").getUTCDay() === s.restDay;

/** The k-th study day counted from `from` (k = 0 → `from` itself, or the next study day if `from` is a rest day). */
export function studyDateFrom(s: GovtSettings, from: string, k: number): string {
  let d = from, seen = -1;
  for (let guard = 0; guard < 5000; guard++) {
    if (!restDayOf(s, d)) { seen++; if (seen === k) return d; }
    d = addDays(d, 1);
  }
  return d;
}

export type CourseProgress = {
  /** The open course day: the first day whose steps are not all ticked (total + 1 = course finished). */
  n: number;
  total: number;
  finished: boolean;
  /** Where the calendar says you should be, for comparison only. */
  scheduledDay: number;
  /** >0 = days behind the original schedule, <0 = days ahead. */
  behind: number;
  /** When the course ends if you complete one day per study day from today. */
  projectedEnd: string;
};

/**
 * The course moves forward only when you finish a day: day n stays open until every step of
 * both sessions (Prelims + Mains) is ticked, however many calendar days that takes.
 */
export function courseProgress(s: GovtSettings, done: Set<string>, today: string): CourseProgress {
  const c = courseInfo(s);
  let n = 1;
  while (n <= c.total) {
    const steps = daySteps(s, n).all;
    if (steps.length && !steps.every((id) => done.has(id))) break;
    n++;
  }
  const finished = n > c.total;
  const scheduledDay = Math.min(courseDayFor(s, today), c.total + 1);
  const from = today > c.start ? today : c.start;
  const projectedEnd = finished ? today : studyDateFrom(s, from, c.total - n);
  return { n, total: c.total, finished, scheduledDay, behind: finished ? 0 : scheduledDay - n, projectedEnd };
}

/** Course day of the k-th learning day (weekly test days — every 7th — teach nothing new). */
const learningDay = (k: number) => k + Math.floor((k - 1) / 6);

export type Coverage = { topicId: string; subject: SubjectId; where: "chapter" | "session"; from: number; to: number; lessons: number };

/**
 * Where every topic of the chosen exams is taught: as a chapter day (session 2) or lesson by lesson in session 1
 * (English, Reasoning, Quant, UGC NET Paper 1). Days are course days; all fall inside the learning phase.
 */
export function syllabusCoverage(s: GovtSettings): Coverage[] {
  const out: Coverage[] = [];
  const seen = new Map<string, Coverage>();
  learnDays(s).forEach((day, i) => {
    const d = learningDay(i + 1);
    for (const u of day.units) {
      const c = seen.get(u.topic.topicId);
      if (c) { c.to = d; continue; }
      const x: Coverage = { topicId: u.topic.topicId, subject: u.topic.subject, where: "chapter", from: d, to: d, lessons: LESSON_STEPS[u.topic.topicId]?.length ?? 0 };
      seen.set(x.topicId, x); out.push(x);
    }
  });
  for (const sub of SESSION_SUBJECTS) {
    sessionChunks(s, sub).forEach((it, k) => {
      const d = learningDay(k + 1);
      const c = seen.get(it.topicId);
      if (c) { if (c.where === "session") c.to = d; return; }
      const x: Coverage = { topicId: it.topicId, subject: sub, where: "session", from: d, to: d, lessons: LESSON_STEPS[it.topicId]?.length ?? 0 };
      seen.set(x.topicId, x); out.push(x);
    });
  }
  return out;
}

/** Exams written in two separate stages on different dates (Prelims → Mains, Tier 1 → Tier 2, CBT 1 → CBT 2). */
export const isTwoStage = (exam: ExamId) => exam !== "ugc-net-cs" && EXAM[exam].stages.filter((x) => x.sections.length).length > 1;
/** Name of the first written stage ("Prelims", "Tier 1", "CBT 1") or "exam" for single-stage exams. */
export const firstStageName = (exam: ExamId) => (isTwoStage(exam) ? trackLabels(exam).prelims.label : "exam");
