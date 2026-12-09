/**
 * "Student's exams" brief for the AI teacher: how the student's exams really look, so quizzes and
 * flashcards copy the real paper (sections, number of options, time per question, negative marking,
 * the question types used for the chapter) instead of generic school questions.
 */
import { EXAM, type ExamId } from "@/content/govt/exams";
import { TOPIC } from "@/content/govt/topics";
import { QKIND_LABEL } from "@/content/govt/packs/types";
import { topicMarks } from "./marks";
import { topicNotebook } from "./notebook";

/** Options per MCQ in the real paper: banking / insurance papers use 5 (A–E), the others 4 (A–D). */
export const OPTIONS: Record<ExamId, 4 | 5> = {
  "ibps-so-it": 5, "ibps-po": 5, "ibps-clerk": 5, "sbi-so-it": 5, "lic-aao": 5,
  "ssc-cgl": 4, "rrb-ntpc": 4, "ugc-net-cs": 4, "gate-cse": 4, "isro-cs": 4,
};

/** Typical question formats per subject in these exams (what the paper actually asks). */
const FORMATS: Record<string, string> = {
  english: "error spotting (sentence split into parts A–D/E with a 'No error' option), fill in the blanks / double fillers, sentence improvement / phrase replacement, para jumbles, cloze test, reading comprehension, synonyms–antonyms, idioms",
  reasoning: "puzzles and seating arrangement (sets of 5 questions), syllogism, inequality, blood relation, direction, coding–decoding, input–output, data sufficiency",
  quant: "simplification / approximation, number series (missing / wrong number), quadratic equations (compare x and y), data interpretation sets, arithmetic word problems with numeric options",
  gs: "one-line factual MCQs, statement-based (which of the statements is / are correct), match the following, chronology",
  ga: "one-line current affairs and banking awareness facts, statement-based questions",
  paper1: "teaching and research aptitude MCQs, assertion–reason, statement-based, match the following, data interpretation sets, logical reasoning",
  tech: "conceptual MCQs, one-line definitions / facts, code or query output, statement-based (which are correct), assertion–reason, match the following, small numericals (GATE also has NAT answers without options and MSQ with more than one correct option)",
};

const short = (s: string) => s.split(" (")[0]!.split(" — ")[0]!.trim();
const secName = (s: string) => (s.length > 80 ? `${s.slice(0, 80)}…` : s).trim();
const sameStage = (a: string, b: string) => short(a).toLowerCase().slice(0, 4) === short(b).toLowerCase().slice(0, 4);
const fmtNeg = (n: number) => `−${Math.round(n * 100) / 100}`;

/** Which paper sections ask a subject (by section name). */
const SECTION_OF: Record<string, RegExp> = {
  english: /english/i,
  quant: /quant|math|numerical|arithmetic/i,
  reasoning: /reason|intelligence/i,
  ga: /awareness|general studies|current/i,
  gs: /awareness|general studies|general knowledge/i,
  paper1: /paper\s*1|teaching|research/i,
  tech: /professional|knowledge|technical|computer|paper\s*2|it\b|core|cs\b/i,
};

/** One-line pattern for an exam (with a chapter: only the stages and sections that ask it). */
function examLine(id: ExamId, topicId?: string): string {
  const e = EXAM[id];
  const marks = topicId ? topicMarks(id, topicId) : [];
  const subject = topicId ? TOPIC[topicId]?.subject : undefined;
  const secRe = subject ? SECTION_OF[subject] ?? SECTION_OF.tech! : null;
  let stages = e.stages.filter((s) => s.sections.length);
  if (marks.length) { const f = stages.filter((s) => marks.some((m) => sameStage(m.stage, s.name))); if (f.length) stages = f; }
  const parts = stages.map((st) => {
    let sections = st.sections;
    if (secRe) { const f = sections.filter((x) => secRe.test(x.name)); if (f.length) sections = f; }
    const secs = sections.map((x) => {
      const per = x.minutes && x.questions ? ` ≈ ${Math.round((x.minutes * 60) / x.questions)} s/question` : "";
      return `${secName(x.name)}: ${x.questions} Q / ${x.marks} marks${x.minutes ? ` / ${x.minutes} min${per}` : ""}`;
    }).join("; ");
    const neg = st.negative ?? e.negative;
    return `${short(st.name)} (${st.minutes ? `${st.minutes} min` : "untimed"}${neg ? `, ${fmtNeg(neg)} of a question's marks per wrong answer` : ", no negative marking"}) — ${secs}`;
  });
  const asked = marks.length ? ` This chapter: ${marks.map((m) => `${short(m.stage)} ≈ ${m.questions ?? m.marks} ${m.questions !== null ? "questions" : "marks"}`).join(", ")}.` : "";
  return `- ${e.short} — MCQs with ${OPTIONS[id]} options (${OPTIONS[id] === 5 ? "A–E" : "A–D"}). ${parts.join(" | ")}.${asked}`;
}

/** The brief added to the AI teacher's system prompt for a government-exam student. */
export function examBrief(exams: ExamId[], topicId?: string): string {
  const list = exams.filter((e) => EXAM[e]);
  if (!list.length) return "";
  const topic = topicId ? TOPIC[topicId] : undefined;
  const lines = [
    `The student prepares for: ${list.map((e) => EXAM[e].short).join(" + ")} (main target first).`,
    ...list.map((e) => examLine(e, topic ? topicId : undefined)),
  ];
  if (topic) {
    lines.push(`Chapter: ${topic.name}.`);
    const fmt = FORMATS[topic.subject] ?? FORMATS.tech;
    if (fmt) lines.push(`How this subject is asked in these papers: ${fmt}.`);
    const sample = topicNotebook(topic.id)?.selfTest.slice(0, 3) ?? [];
    if (sample.length) {
      lines.push("Exam-style questions from the student's course for this chapter (copy this style and level, do not repeat them):");
      for (const q of sample) lines.push(`  • [${QKIND_LABEL[q.kind ?? "mcq"]}] ${q.q.replace(/\s+/g, " ").slice(0, 220)} — options: ${q.options.join(" / ")} — answer: ${q.options[q.answer]}`);
    }
  }
  return lines.join("\n");
}
