/**
 * Hindi → English study plan (basic → fluent). Pure functions — no DB, no React.
 *
 * The plan is an ordered list of SESSIONS (one per study day). Done sessions keep their tick date;
 * every unfinished session is laid out from today onwards, so a day that is not ticked simply moves
 * forward (same idea as the study calendar).
 *
 * Hours per level are typical guided-practice values; estimates, never promises.
 */
import { EN_COURSE, EN_LEVELS, enLessonsOf, type CourseLesson, type EnLevel } from "@/content/englishCourse";

export type PlanConfig = { start: string; minutes: number; daysPerWeek: 5 | 6 | 7 };
export const DEFAULT_PLAN: PlanConfig = { start: "", minutes: 60, daysPerWeek: 6 };
export const MINUTE_OPTIONS = [30, 45, 60, 90, 120, 180] as const;
export const LEVEL_HOURS: Record<EnLevel, number> = { L1: 60, L2: 90, L3: 135, L4: 175, L5: 225 };

export type Kind = "new" | "speak" | "quiz" | "review" | "revise" | "mock" | "milestone";
export type Block = { key: string; en: string; hi: string; minutes: number; href?: string };
type Focus = "listen" | "speak" | "write" | "read" | "vocab";
export type Session = { id: string; level: EnLevel; kind: Kind; lessonId?: string; focus?: Focus; title: { en: string; hi: string }; blocks: Block[] };

// ── dates (UTC, yyyy-mm-dd) ──
export const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const weekday = (d: string) => new Date(`${d}T00:00:00Z`).getUTCDay();
export function isStudyDay(d: string, daysPerWeek: PlanConfig["daysPerWeek"]) {
  const w = weekday(d);
  return daysPerWeek === 7 ? true : daysPerWeek === 6 ? w !== 0 : w !== 0 && w !== 6;
}
export function nextStudyDay(d: string, daysPerWeek: PlanConfig["daysPerWeek"]) {
  let x = d;
  while (!isStudyDay(x, daysPerWeek)) x = addDays(x, 1);
  return x;
}

// ── session content ──
type Part = [key: string, en: string, hi: string, share: number, href?: string];
const split = (minutes: number, parts: Part[]): Block[] => {
  const blocks = parts.map(([key, en, hi, share, href]) => ({ key, en, hi, minutes: Math.max(5, Math.round((minutes * share) / 5) * 5), href }));
  const diff = minutes - blocks.reduce((a, b) => a + b.minutes, 0);
  const big = blocks.reduce((m, b) => (b.minutes > m.minutes ? b : m), blocks[0]!);
  big.minutes = Math.max(5, big.minutes + diff);
  return blocks;
};
const lessonHref = (l: CourseLesson, step?: string) => `/english/course/${l.id}${step ? `#step-${step}` : ""}`;
/** The AI partner gets the lesson as context (curriculum topic generated from the lesson). */
export const aiHref = (l: CourseLesson) => `/instructor?mode=english&topic=en-${l.id}`;

function lessonSession(l: CourseLesson, kind: "new" | "speak" | "quiz" | "review", n: number, minutes: number, prev?: CourseLesson, focus?: Focus): Session {
  const t = l.title;
  const level = l.level as EnLevel;
  const warm: Part = prev
    ? ["warm", `Warm-up: say the sentences of “${prev.title.en}” aloud`, `वॉर्म-अप: “${prev.title.hi}” के वाक्य ज़ोर से बोलें`, 0.15, lessonHref(prev, "phrases")]
    : ["warm", "Warm-up: listen to the English sounds and repeat", "वॉर्म-अप: अंग्रेज़ी आवाज़ें सुनकर दोहराएँ", 0.15, lessonHref(l, "words")];
  if (kind === "new") return { id: `${l.id}#new`, level, kind, lessonId: l.id, title: { en: `New lesson: ${t.en}`, hi: `नया पाठ: ${t.hi}` }, blocks: split(minutes, [
    warm,
    ["learn", "Understand the explanation, deep points and the yellow rule", "समझ, गहरी बातें और पीला नियम पढ़ें-सुनें", 0.35, lessonHref(l, "learn")],
    ["words", "Words: listen 🔊 / 🐢 and repeat each 3×", "शब्द: 🔊 / 🐢 सुनें, हर शब्द 3 बार दोहराएँ", 0.25, lessonHref(l, "words")],
    ["mistakes", "Common mistakes: say the correct version aloud", "आम ग़लतियाँ: सही वाक्य ज़ोर से बोलें", 0.25, lessonHref(l, "mistakes")],
  ]) };
  if (kind === "speak") return { id: `${l.id}#speak`, level, kind, lessonId: l.id, title: { en: `Speak: ${t.en}`, hi: `बोलना: ${t.hi}` }, blocks: split(minutes, [
    ["phrases", "Sentences: listen and shadow (speak along)", "वाक्य: सुनें और साथ-साथ बोलें (shadowing)", 0.25, lessonHref(l, "phrases")],
    ["dialogue", "Conversation: listen, then read both roles aloud", "बातचीत: सुनें, फिर दोनों रोल ज़ोर से पढ़ें", 0.2, lessonHref(l, l.dialogue?.length ? "dialogue" : "phrases")],
    ["speak", "Speaking practice with the microphone (aim ≥ 80 %)", "माइक से बोलने का अभ्यास (80% से ऊपर का लक्ष्य)", 0.4, lessonHref(l, "speak")],
    ["record", "Record yourself for 1 minute using today's patterns", "आज के ढाँचों से 1 मिनट अपनी रिकॉर्डिंग करें", 0.15, "/english?kind=explanation"],
  ]) };
  if (kind === "quiz") return { id: `${l.id}#quiz`, level, kind, lessonId: l.id, title: { en: `Check & talk: ${t.en}`, hi: `जाँच और बातचीत: ${t.hi}` }, blocks: split(minutes, [
    ["quiz", "Quiz (pass ≥ 70 %; retry with a new quiz)", "क्विज़ (70% पास; नया क्विज़ दोबारा दें)", 0.3, lessonHref(l, "quiz")],
    ["write", "Write 5 sentences of your own with today's rule", "आज के नियम से अपने 5 वाक्य लिखें", 0.3, "/notes"],
    ["ai", "Conversation with the AI partner about this lesson", "इस पाठ पर AI पार्टनर से अंग्रेज़ी में बातचीत", 0.4, aiHref(l)],
  ]) };
  const F: Record<Focus, Part> = {
    listen: ["listen", "Listening: a short English video/podcast at your level — 1× without subtitles, 1× with English subtitles, 1× without", "सुनना: अपने स्तर का छोटा अंग्रेज़ी वीडियो/पॉडकास्ट — 1 बार बिना subtitle, 1 बार अंग्रेज़ी subtitle के साथ, फिर बिना", 0.5],
    speak: ["speakf", "Speaking: the English Trainer drill of the day + answer the lesson tasks without looking", "बोलना: English Trainer का आज का drill + पाठ के सवाल बिना देखे बोलें", 0.5, "/english"],
    write: ["writef", "Writing: 8–10 sentences on the lesson topic; ask the AI to correct them and explain the mistakes", "लिखना: पाठ के विषय पर 8–10 वाक्य; AI से सुधरवाएँ और ग़लतियाँ समझें", 0.5, aiHref(l)],
    read: ["readf", "Reading aloud: a tech blog post or article for 10 minutes; note 5 new phrases", "ज़ोर से पढ़ना: 10 मिनट कोई टेक ब्लॉग/लेख; 5 नए वाक्यांश नोट करें", 0.5, "/notes"],
    vocab: ["vocabf", "Vocabulary: flashcards + all words and mistakes of the last 3 lessons", "शब्दावली: फ़्लैशकार्ड + पिछले 3 पाठों के शब्द और ग़लतियाँ", 0.5, "/flashcards"],
  };
  const fname: Record<Focus, [string, string]> = { listen: ["listening", "सुनना"], speak: ["speaking", "बोलना"], write: ["writing", "लिखना"], read: ["reading", "पढ़ना"], vocab: ["vocabulary", "शब्दावली"] };
  const f = focus ?? "listen";
  return { id: `${l.id}#r${n}`, level, kind: "review", lessonId: l.id, focus: f, title: { en: `Practice (${fname[f][0]}): ${t.en}`, hi: `अभ्यास (${fname[f][1]}): ${t.hi}` }, blocks: split(minutes, [
    ["recap", "Recap: replay this lesson's sentences and say them aloud", "दोहराना: इस पाठ के वाक्य फिर सुनें और बोलें", 0.2, lessonHref(l, "phrases")],
    F[f],
    ["mini", "Mini-quiz + 3 common mistakes from memory", "छोटा क्विज़ + 3 आम ग़लतियाँ याद से", 0.3, lessonHref(l, "quiz")],
  ]) };
}

const MOCKS: [key: string, en: string, hi: string, href: string][] = [
  ["speaking", "Speaking test: 2-minute talk on a random topic (PREP), recorded and self-scored", "बोलने की परीक्षा: किसी विषय पर 2 मिनट (PREP), रिकॉर्ड करके ख़ुद अंक दें", "/english?kind=explanation"],
  ["listening", "Listening test: a 5-minute talk — write a summary and 5 key points", "सुनने की परीक्षा: 5 मिनट की टॉक — सारांश और 5 मुख्य बातें लिखें", "/english"],
  ["writing", "Writing test: a professional email + a 150-word opinion text, corrected by the AI", "लिखने की परीक्षा: एक पेशेवर ईमेल + 150 शब्द का राय वाला लेख, AI से सुधार", "/instructor?mode=english"],
  ["interview", "Interview simulation in English with the AI (HR + technical questions)", "AI के साथ अंग्रेज़ी में इंटरव्यू अभ्यास (HR + तकनीकी सवाल)", "/mock-interview"],
];

function levelEndSessions(level: EnLevel, days: number, minutes: number): Session[] {
  const list = enLessonsOf(level);
  const out: Session[] = [];
  const reviseDays = Math.max(1, days - MOCKS.length - 1);
  const per = Math.ceil(list.length / reviseDays);
  for (let i = 0; i < reviseDays; i++) {
    const start = (i * per) % list.length;
    const group = list.slice(start, start + per);
    const names = group.map((g) => `${EN_COURSE.indexOf(g) + 1}`).join(", ");
    out.push({ id: `${level}#revise${i + 1}`, level, kind: "revise", title: { en: `${level} revision: lessons ${names}`, hi: `${level} दोहराई: पाठ ${names}` }, blocks: split(minutes, [
      ["rules", "Re-read the yellow rules and mistakes; redo the quizzes", "पीले नियम और ग़लतियाँ फिर पढ़ें; क्विज़ दोबारा दें", 0.4, group[0] ? lessonHref(group[0], "learn") : undefined],
      ["speak", "Speaking tasks of these lessons — without looking", "इन पाठों के बोलने वाले काम — बिना देखे", 0.35, group[0] ? lessonHref(group[0], "speak") : undefined],
      ["ai", "Free conversation with the AI using these lessons' patterns", "इन पाठों के ढाँचों से AI से खुली बातचीत", 0.25, group[0] ? aiHref(group[0]) : undefined],
    ]) });
  }
  MOCKS.forEach(([key, en, hi, href], i) => out.push({ id: `${level}#mock${i + 1}`, level, kind: "mock", title: { en, hi }, blocks: split(minutes, [
    [`mock-${key}`, en, hi, 0.7, href],
    ["fix", "Note your mistakes and revise the weakest lesson", "अपनी ग़लतियाँ नोट करें और सबसे कमज़ोर पाठ दोहराएँ", 0.3, "/notes"],
  ]) }));
  const lv = EN_LEVELS.find((x) => x.level === level)!;
  out.push({ id: `${level}#milestone`, level, kind: "milestone", title: { en: `${lv.title.en} complete (≈ ${lv.cefr}) — self-assessment`, hi: `${lv.title.hi} पूरा (≈ ${lv.cefr}) — ख़ुद का मूल्यांकन` }, blocks: split(minutes, [
    ["compare", "Record 2 minutes about your work and compare with your first recording", "अपने काम पर 2 मिनट रिकॉर्ड करें और पहली रिकॉर्डिंग से तुलना करें", 0.4, "/english?kind=introduction"],
    ["check", level === "L5" ? "Optional: take a free online level test or plan an official exam (IELTS / TOEFL / Cambridge / PTE) if an employer asks for one" : "Optional: a free online level test to confirm your progress", level === "L5" ? "वैकल्पिक: मुफ़्त ऑनलाइन लेवल टेस्ट, या कंपनी माँगे तो आधिकारिक परीक्षा (IELTS / TOEFL / Cambridge / PTE) की योजना" : "वैकल्पिक: प्रगति जाँचने के लिए मुफ़्त ऑनलाइन लेवल टेस्ट", 0.6],
  ]) });
  return out;
}

/** Builds every session of the plan for the given daily minutes. */
export function buildSessions(minutes: number): Session[] {
  const out: Session[] = [];
  const focusCycle: Focus[] = ["listen", "speak", "vocab", "write", "read"];
  for (const lv of EN_LEVELS) {
    const list = enLessonsOf(lv.level);
    const days = Math.max(list.length * 2 + 6, Math.ceil((LEVEL_HOURS[lv.level] * 60) / minutes));
    const endDays = Math.max(6, Math.round(days * 0.1));
    const lessonDays = days - endDays;
    const base = Math.floor(lessonDays / list.length);
    const extra = lessonDays - base * list.length;
    list.forEach((l, i) => {
      const k = base + (extra > 0 && i >= list.length - extra ? 1 : 0);
      const prev = EN_COURSE[EN_COURSE.indexOf(l) - 1];
      out.push(lessonSession(l, "new", 0, minutes, prev));
      out.push(lessonSession(l, "speak", 0, minutes));
      if (k >= 3) out.push(lessonSession(l, "quiz", 0, minutes));
      for (let r = 1; r <= k - 3; r++) out.push(lessonSession(l, "review", r, minutes, undefined, focusCycle[(r - 1) % focusCycle.length]));
    });
    out.push(...levelEndSessions(lv.level, endDays, minutes));
  }
  return out;
}

// ── schedule ──

export type DoneMap = Record<string, string>;
export type PlannedSession = Session & { date: string | null; done: boolean; auto: boolean; isToday: boolean };
export type Schedule = {
  sessions: PlannedSession[];
  today: PlannedSession | null;
  doneToday: boolean;
  /** Planned days (before today) that were not ticked — the plan moved forward by this many. */
  behind: number;
  doneCount: number;
  finish: Partial<Record<EnLevel, string>>;
  totalHours: number;
};

/** Lays the plan on the calendar. Lessons completed in the lesson player count their lesson days as done. */
export function schedule(cfg: PlanConfig, done: DoneMap, today: string, completedLessons: Set<string> = new Set()): Schedule {
  const all = buildSessions(cfg.minutes);
  const start = cfg.start || today;
  const isAuto = (s: Session) => !!s.lessonId && (s.kind === "new" || s.kind === "speak" || s.kind === "quiz") && completedLessons.has(s.lessonId);
  const doneToday = Object.values(done).includes(today);
  const from = start > today ? start : doneToday ? addDays(today, 1) : today;
  let cursor = nextStudyDay(from, cfg.daysPerWeek);
  const sessions: PlannedSession[] = all.map((s) => {
    const ticked = done[s.id];
    const auto = !ticked && isAuto(s);
    if (ticked || auto) return { ...s, date: ticked ?? null, done: true, auto, isToday: false };
    const date = cursor;
    cursor = nextStudyDay(addDays(cursor, 1), cfg.daysPerWeek);
    return { ...s, date, done: false, auto: false, isToday: date === today };
  });
  let expected = 0;
  for (let d = start; d < today; d = addDays(d, 1)) if (isStudyDay(d, cfg.daysPerWeek)) expected++;
  const doneCount = sessions.filter((s) => s.done).length;
  const finish: Partial<Record<EnLevel, string>> = {};
  for (const s of sessions) if (s.date && (!finish[s.level] || finish[s.level]! < s.date)) finish[s.level] = s.date;
  return { sessions, today: sessions.find((s) => s.isToday) ?? null, doneToday, behind: Math.max(0, expected - doneCount), doneCount, finish, totalHours: Math.round((all.length * cfg.minutes) / 60) };
}
