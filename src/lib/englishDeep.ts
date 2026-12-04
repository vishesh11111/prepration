/**
 * The Hindi → English course is the single source of truth for the language months (7–10).
 * This file turns course lessons into curriculum topics, deep-dive Markdown (English + Hindi,
 * same standard headings and identical example blocks) and Hindi topic texts — no duplicated files.
 */
import { EN_COURSE, EN_COURSE_MAP } from "@/content/englishCourse";
import { buildQuiz, type CourseLesson } from "@/lib/course";
import { T, type Topic } from "@/content/types";

export const EN_TOPIC_PREFIX = "en-";
export const englishTopicId = (lessonId: string) => `${EN_TOPIC_PREFIX}${lessonId}`;
export const lessonOfTopic = (topicId: string): CourseLesson | undefined =>
  topicId.startsWith(EN_TOPIC_PREFIX) ? EN_COURSE_MAP.get(topicId.slice(EN_TOPIC_PREFIX.length)) : undefined;

const QUIZ_ASK = { "hi-t": "Which is the English for", "t-hi": "What does this mean:", fix: "Which sentence is correct?" } as const;

/** Curriculum topic for one course lesson (used by the 10-month plan, quizzes, AI context). */
export function englishTopic(l: CourseLesson): Topic {
  const i = EN_COURSE.indexOf(l);
  const prev = EN_COURSE[i - 1];
  return T({
    id: englishTopicId(l.id),
    title: `English ${l.level}: ${l.title.en}`,
    kind: "language",
    weight: l.level === "L1" ? 2 : 3,
    hi: l.explain.hi,
    terms: l.words.slice(0, 8).map((w) => w[0]),
    points: [...l.points.map((p) => p.en), l.rule.en],
    example: { lang: "text", code: l.phrases.map((p) => p[0]).join("\n") },
    realWorld: l.goal.en,
    assignment: `Complete the course lesson (understand → words → sentences → mistakes → speaking ≥ 80 % → quiz ≥ 70 %), then talk 10 minutes with the AI partner using today's patterns.`,
    quiz: buildQuiz(l, 6, `${l.id}-curriculum`).map((q) => [
      q.kind === "fix" ? QUIZ_ASK.fix : `${QUIZ_ASK[q.kind]} “${q.prompt}”?`,
      q.options,
      q.answer,
      q.kind === "fix" ? (l.mistakes.find((m) => m[1] === q.options[q.answer])?.[3] ?? "This is the correct form.") : `Correct: ${q.options[q.answer]}`,
    ]),
    deps: prev ? [englishTopicId(prev.id)] : undefined,
  });
}

const table = (t?: string[][]) => (t?.length ? [`| ${t[0]!.join(" | ")} |`, `|${t[0]!.map(() => "---").join("|")}|`, ...t.slice(1).map((r) => `| ${r.join(" | ")} |`)].join("\n") : "");

/** Deep-dive Markdown for a course lesson. Headings stay in English in both languages; example blocks are identical. */
export function englishDeepMarkdown(l: CourseLesson, lang: "en" | "hi"): string {
  const hi = lang === "hi";
  const examples = ["~~~text", ...l.phrases.map((p) => p[0]), "~~~"].join("\n");
  const dialogue = l.dialogue?.length ? ["~~~text", ...l.dialogue.map(([who, text]) => `${who}: ${text}`), "~~~"].join("\n") : "";
  return [
    "### How it works",
    hi ? l.explain.hi : l.explain.en,
    "",
    `**${hi ? "याद रखने वाला नियम" : "Rule to remember"}:** ${hi ? l.rule.hi : l.rule.en}`,
    "",
    table(l.rule.table),
    "",
    `**${hi ? "गहरी बातें" : "Deep points"}**`,
    ...l.points.map((p) => `- ${hi ? p.hi : p.en}`),
    "",
    "### Examples",
    examples,
    "",
    ...l.phrases.map((p) => `- **${p[0]}** — ${hi ? p[1] : p[3] || p[1]}`),
    ...(dialogue ? ["", hi ? "**बातचीत:**" : "**Conversation:**", dialogue] : []),
    "",
    "### When to use",
    hi ? l.goal.hi : l.goal.en,
    "",
    ...l.words.map((w) => `- **${w[0]}** — ${hi ? w[1] : w[3] || w[1]}${w[2] ? ` (${w[2]})` : ""}`),
    "",
    "### Common mistakes",
    ...l.mistakes.map(([wrong, right, whyHi, whyEn]) => `- ✖ *${wrong}* → ✔ **${right}** — ${hi ? whyHi : whyEn}`),
    "",
    "### Interview answer",
    hi ? "इन वाक्यों को बिना देखे ज़ोर से बोलिए:" : "Say these aloud without looking:",
    ...l.speak.map(([pHi, pEn, answer]) => `- ${hi ? pHi : pEn} → *${answer}*`),
  ].join("\n");
}

/** Hindi key points / real-world / assignment (same number of points as the topic). */
export function englishTopicHi(l: CourseLesson): { points: string[]; realWorld: string; assignment: string } {
  return {
    points: [...l.points.map((p) => p.hi), l.rule.hi],
    realWorld: l.goal.hi,
    assignment: "कोर्स का पाठ पूरा कीजिए (समझ → शब्द → वाक्य → ग़लतियाँ → बोलना 80% → क्विज़ 70%), फिर आज के ढाँचों से AI पार्टनर के साथ 10 मिनट बात कीजिए।",
  };
}
