/**
 * "Ask a doubt" on a lesson — the same rich context from the lesson page and from every timetable step:
 * exams, chapter, lesson, the lesson's own text and how the chapter is asked in the student's exams.
 */
import { EXAM, examTopicsMerged, type ExamId } from "@/content/govt/exams";
import { BOOK } from "@/content/govt/book";
import { EASY } from "@/content/govt/easy";
import { LESSON_STEPS } from "@/content/govt/lessons";
import { SUBJECT, TOPIC } from "@/content/govt/topics";
import { topicMarks } from "@/lib/govt/marks";
import type { AskOpts, AskSuggestion } from "@/components/SelectionTools";

type T = (en: string, hi: string) => string;

/** The full teaching answer asked for when a lesson doubt opens. */
export const FULL_LESSON_PROMPT =
  "Teach me this lesson completely for my exam, in depth: a simple explanation, every idea of the lesson explained with its own example, at least 3 solved exam-style questions step by step, the most important points for the exam, complete notebook notes I can revise from alone after months (every rule with why, examples, wrong version and trap), key terms (English → Hindi), a memory trick, common mistakes, flashcards and a quiz.";

export function lessonSuggestions(t: T): AskSuggestion[] {
  void t;
  return [
    { icon: "📘", en: "Teach this lesson fully (recommended)", hi: "यह lesson पूरा पढ़ाओ (सुझाया गया)", prompt: FULL_LESSON_PROMPT },
    { icon: "🤔", en: "I still don't understand — even simpler", hi: "अभी भी समझ नहीं आया — और आसान", prompt: "I still don't understand. Explain this lesson even more simply, step by step, with a very easy everyday Indian example, then one small solved example." },
    { icon: "🃏", en: "8 exam-style flashcards", hi: "8 exam-style flashcards", prompt: "Make 8 flashcards for this lesson exactly as my exam asks it: quick-solve cards in the real question format, rule / fact recall and trap checks. Use the flashcards block." },
    { icon: "📝", en: "Quiz me like my real exam paper", hi: "मेरे असली exam paper जैसा quiz लो", prompt: "Give me a 6-question quiz on this lesson exactly like my real exam paper: the same question types, the same number of options, previous-year level, with the exam tag and target time on each question, in the quiz block, with the reason for each answer." },
    { icon: "📒", en: "Notebook notes I can revise from later", hi: "बाद में revise करने लायक notebook notes", prompt: "Give me complete notebook notes for this lesson that I can understand alone after 2–3 months: every rule with the rule in simple words, why it works, correct examples, the common wrong version, the exam trap, and a quick one-line revision list at the end." },
    { icon: "🔤", en: "Key terms: English ↔ Hindi meaning", hi: "मुख्य शब्द: English ↔ हिंदी अर्थ", prompt: "List the key English terms of this lesson with their simple Hindi meaning and a one-line example each, in a table." },
    { icon: "🎯", en: "What exactly comes in the exam?", hi: "Exam में क्या-क्या आता है?", prompt: "What exactly from this lesson comes in my exam? Typical question types, how many marks/questions, previous-year style examples and traps." },
    { icon: "⚠️", en: "Common mistakes and traps", hi: "आम ग़लतियाँ और traps", prompt: "What mistakes do students make in this lesson and what traps appear in exam questions? Show each with a wrong vs right example." },
  ];
}

/** Ask-AI options for lesson `lesson` (0-based) of a topic. */
export function lessonDoubtOpts(topicId: string, lesson: number, exams: ExamId[], t: T): AskOpts | null {
  const topic = TOPIC[topicId];
  const steps = LESSON_STEPS[topicId] ?? [];
  if (!topic || !steps[lesson]) return null;
  const easy = EASY[topicId]?.[lesson];
  const sec = BOOK[topicId]?.sections[lesson];
  const examName = exams.map((e) => EXAM[e].short).join(" + ") || "Indian government exams";
  const weight = exams
    .filter((e) => examTopicsMerged(e).some((x) => x.topicId === topicId))
    .map((e) => topicMarks(e, topicId).map((m) => `${EXAM[e].short}, ${m.stage.split(" (")[0]}: ${m.questions !== null ? `about ${m.questions} questions${m.perQ ? ` × ${m.perQ} marks` : ""}` : `about ${m.marks} marks`}`).join("; "))
    .filter(Boolean).join(" | ");
  const clip = (x: string | undefined, n: number) => (x ? (x.length > n ? `${x.slice(0, n)}…` : x) : "");
  const context = [
    `I am preparing for: ${examName}.`,
    `Chapter: ${topic.name} (subject: ${SUBJECT[topic.subject].name}).`,
    `Lesson ${lesson + 1} of ${steps.length}: ${steps[lesson]}.`,
    weight ? `How this chapter is asked: ${weight}.` : "",
    "Lesson text from my course:",
    easy ? `- In simple words: ${clip(easy.simple, 900)}` : "",
    sec ? `- Explanation: ${clip(sec.explain, 2600)}` : "",
    sec?.example ? `- Example: ${clip(sec.example, 500)}` : "",
    easy?.solved ? `- Solved example: ${clip(easy.solved.problem, 300)} → ${clip(easy.solved.answer, 200)}` : "",
    easy ? `- Remember: ${easy.remember}` : "",
  ].filter(Boolean).join(String.fromCharCode(10));
  return {
    mode: "exam_doubt",
    topicId,
    threadPrefix: `doubt5:${topicId}:${lesson}`,
    title: `${topic.name}`,
    subtitle: `${SUBJECT[topic.subject].name} · ${t("Lesson", "Lesson")} ${lesson + 1}/${steps.length}: ${steps[lesson]}`,
    context,
    autoSend: FULL_LESSON_PROMPT,
    suggestions: lessonSuggestions(t),
  };
}

/** "/govt/learn/<topic>?task=…#lesson-3" → { topicId, lesson: 2 } */
export function lessonFromHref(href?: string): { topicId: string; lesson: number } | null {
  const m = href ? /\/govt\/learn\/([\w-]+)[^#]*#lesson-(\d+)/.exec(href) : null;
  return m ? { topicId: m[1]!, lesson: Number(m[2]) - 1 } : null;
}
