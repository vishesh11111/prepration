/**
 * Exam guide + study notebook: the syllabus arranged the way each exam is structured, and for every topic
 * the points to learn first, exactly what to copy into a paper notebook, the traps, and a quick self-test.
 * Built from the existing content (revision notes, lessons' "Remember" lines, solved examples, question bank).
 */
import { EXAM, examTopics, type ExamId } from "@/content/govt/exams";
import { EASY } from "@/content/govt/easy";
import { LESSON_STEPS } from "@/content/govt/lessons";
import { QUESTIONS_BY_TOPIC, type GovtQuestion } from "@/content/govt/questions";
import { SUBJECT, TOPIC, type SubjectId } from "@/content/govt/topics";
import { NET_UNITS } from "./series";

export type TopicWeight = { stage: string; weight: number; priority: "high" | "medium" | "low" };
export type SyllabusTopic = { topicId: string; name: string; subject: SubjectId; weights: TopicWeight[]; total: number; priority: "high" | "medium" | "low" };
export type SyllabusGroup = { key: string; title: string; note?: string; topics: SyllabusTopic[]; total: number };
export type SyllabusSection = { key: string; title: string; hi: string; desc: string; groups: SyllabusGroup[] };

const RANK = { high: 3, medium: 2, low: 1 } as const;
const shortStage = (s: string) => s.replace(/\s*\(.*\)$/, "");

/** All topics of an exam with their weight in every stage they appear in. */
function weightedTopics(exam: ExamId): SyllabusTopic[] {
  const m = new Map<string, SyllabusTopic>();
  for (const r of examTopics(exam)) {
    const t = TOPIC[r.topicId];
    if (!t) continue;
    const cur = m.get(r.topicId) ?? { topicId: r.topicId, name: t.name, subject: t.subject, weights: [], total: 0, priority: "low" as const };
    cur.weights.push({ stage: shortStage(r.stage), weight: r.weight, priority: r.priority });
    cur.total += r.weight;
    if (RANK[r.priority] > RANK[cur.priority]) cur.priority = r.priority;
    m.set(r.topicId, cur);
  }
  return [...m.values()];
}

const sortTopics = (a: SyllabusTopic, b: SyllabusTopic) => RANK[b.priority] - RANK[a.priority] || b.total - a.total;
const group = (key: string, title: string, topics: SyllabusTopic[], note?: string): SyllabusGroup => ({ key, title, note, topics: [...topics].sort(sortTopics), total: topics.reduce((a, t) => a + t.total, 0) });
const bySubject = (topics: SyllabusTopic[]) => {
  const subjects = [...new Set(topics.map((t) => t.subject))];
  return subjects.map((s) => group(s, SUBJECT[s].name, topics.filter((t) => t.subject === s))).sort((a, b) => b.total - a.total);
};

/** The syllabus arranged the way the exam is structured. */
export function syllabusSections(exam: ExamId): SyllabusSection[] {
  const all = weightedTopics(exam);
  const apt: SubjectId[] = ["quant", "reasoning", "english"];
  if (exam === "ibps-so-it") {
    const pk = all.filter((t) => !apt.includes(t.subject));
    return [
      { key: "pk", title: "Professional Knowledge", hi: "प्रोफ़ेशनल नॉलेज", desc: "Asked in BOTH stages: Prelims 25 Q (50 marks) and Mains 50 Q (100 marks — decides your merit).", groups: bySubject(pk) },
      { key: "apt", title: "English, Reasoning & Quant", hi: "अंग्रेज़ी, रीज़निंग, क्वांट", desc: "Prelims 25 Q each (20 min each) and Mains (qualifying). Every section has its own cut-off.", groups: bySubject(all.filter((t) => apt.includes(t.subject) && t.topicId !== "eng-descriptive")) },
      { key: "desc", title: "Descriptive English (Mains)", hi: "वर्णनात्मक अंग्रेज़ी", desc: "Essay + comprehension, typed, 25 marks, 30 minutes — qualifying.", groups: bySubject(all.filter((t) => t.topicId === "eng-descriptive")) },
    ];
  }
  if (exam === "ugc-net-cs") {
    const p1 = all.filter((t) => t.subject === "paper1");
    const p2 = all.filter((t) => t.subject !== "paper1");
    return [
      { key: "p1", title: "Paper 1 (General)", hi: "पेपर 1", desc: "50 Q, 100 marks — teaching, research, communication, reasoning, ICT, environment, higher education.", groups: [group("paper1", "Paper 1 units", p1)] },
      {
        key: "p2", title: "Paper 2 (Computer Science)", hi: "पेपर 2", desc: "100 Q, 200 marks — the 10 units of the NTA syllabus (code 87), about 10 questions each.",
        groups: NET_UNITS.map((u) => group(`u${u.unit}`, `Unit ${u.unit}: ${u.name}`, p2.filter((t) => u.topics.includes(t.topicId)))).filter((g) => g.topics.length),
      },
    ];
  }
  return [{ key: "all", title: EXAM[exam].short, hi: EXAM[exam].short, desc: EXAM[exam].stages.map((s) => s.name).join(" · "), groups: bySubject(all) }];
}

export type NotebookLesson = { n: number; title: string; remember?: string; example?: { problem: string; answer: string } };
export type TopicNotebook = { topicId: string; name: string; important: string[]; lessons: NotebookLesson[]; formulas: string[]; traps: string[]; selfTest: GovtQuestion[] };

/** Everything to learn first and to write down for one topic. */
export function topicNotebook(topicId: string): TopicNotebook | null {
  const t = TOPIC[topicId];
  if (!t) return null;
  const steps = LESSON_STEPS[topicId] ?? [];
  const easy = EASY[topicId] ?? [];
  const lessons: NotebookLesson[] = steps.map((title, i) => {
    const e = easy[i];
    return { n: i + 1, title, remember: e?.remember, example: e?.solved ? { problem: e.solved.problem, answer: e.solved.answer } : undefined };
  });
  const traps = [...new Set(easy.flatMap((e) => e.traps ?? []))];
  // self-test: prefer varied formats
  const bank = QUESTIONS_BY_TOPIC[topicId] ?? [];
  const picked: GovtQuestion[] = [];
  for (const kind of ["num", "stmt", "ar", "match", "output", "order", "mcq"]) {
    const q = bank.find((x) => (x.kind ?? "mcq") === kind && !picked.includes(x));
    if (q && picked.length < 3) picked.push(q);
  }
  for (const q of bank) if (picked.length < 3 && !picked.includes(q)) picked.push(q);
  return { topicId, name: t.name, important: t.notes, lessons, formulas: t.formulas ?? [], traps, selfTest: picked };
}

/** The notebook as Markdown (saved to "Notes & bookmarks"). */
export function notebookMarkdown(nb: TopicNotebook, weights: TopicWeight[] = []): string {
  const lines: string[] = [`# ${nb.name}`, ""];
  if (weights.length) lines.push(`**Weight:** ${weights.map((w) => `${w.stage}: ≈ ${w.weight}`).join(" · ")}`, "");
  lines.push("## ⭐ Most important — learn first", ...nb.important.map((x, i) => `${i + 1}. ${x}`), "");
  lines.push("## 📒 Notebook — one line per lesson");
  for (const l of nb.lessons) {
    lines.push(`### ${l.n}. ${l.title}`);
    if (l.remember) lines.push(`- ${l.remember}`);
    if (l.example) lines.push(`- Example: ${l.example.problem.split("\n")[0]} → **${l.example.answer}**`);
  }
  if (nb.formulas.length) lines.push("", "## 🧮 Formulas", ...nb.formulas.map((f) => `- ${f}`));
  if (nb.traps.length) lines.push("", "## ⚠️ Exam traps", ...nb.traps.map((x) => `- ${x}`));
  return lines.join("\n");
}

export const notebookTickId = (topicId: string) => `notebook:topic:${topicId}`;
