"use client";
import { useApi } from "@/lib/client";
import { useT } from "./Prefs";
import { useAccount } from "./AccountMenu";
import type { AskOpts, AskSuggestion } from "./SelectionTools";
import { EXAM, type ExamId } from "@/content/govt/exams";

/** Starter questions for a general chat (no selected text, no lesson). */
const GOVT_STARTERS: AskSuggestion[] = [
  { icon: "📅", en: "What should I study today, and how?", hi: "आज क्या पढ़ूँ और कैसे?", prompt: "Make me a focused study plan for today for my exams: what to study, in which order, how long, and how to revise it tonight." },
  { icon: "🧠", en: "Explain a topic I find hard", hi: "जो topic कठिन लगता है उसे समझाओ", prompt: "I will tell you a topic I find hard. First ask me which topic, then explain it with a simple example, the exam-important points and notebook lines." },
  { icon: "📝", en: "Quiz me: 10 exam-style questions", hi: "मेरा quiz लो: 10 exam जैसे प्रश्न", prompt: "Give me a 10-question quiz mixing my exam subjects, exactly like my real exam papers (same question types, number of options and level), in the quiz block with the exam tag on each question." },
  { icon: "🎯", en: "How do I improve my score?", hi: "Score कैसे बढ़ाऊँ?", prompt: "Give me a practical strategy to improve my score in my exams: section order, time per question, negative marking, revision and mock analysis." },
  { icon: "📒", en: "Make short notes for a chapter", hi: "किसी chapter के short notes बनाओ", prompt: "Ask me which chapter, then make one-page short notes for it: key facts, formulas, tricks and 3 traps." },
  { icon: "⏱️", en: "Exam-day time management", hi: "Exam में time management", prompt: "How should I manage time in the exam hall for my exams? Give a minute-by-minute plan and rules for skipping questions." },
];
const GENERAL_STARTERS: AskSuggestion[] = [
  { icon: "🧠", en: "Explain a concept simply", hi: "कोई concept आसान भाषा में समझाओ", prompt: "I will tell you a concept. First ask which one, then explain it simply with one practical example." },
  { icon: "💻", en: "Help me with code", hi: "Code में मदद करो", prompt: "I need help with some code. Ask me to paste it, then explain the problem and the fix step by step." },
  { icon: "🎤", en: "Practise interview questions", hi: "Interview प्रश्नों का अभ्यास", prompt: "Ask me 5 common interview questions for my target job one by one, and give feedback on each answer." },
  { icon: "📅", en: "Plan my study for today", hi: "आज की पढ़ाई का plan बनाओ", prompt: "Make me a focused study plan for today: what to study, in which order and for how long." },
  { icon: "📝", en: "Quiz me on what I learned", hi: "जो सीखा उस पर quiz लो", prompt: "Quiz me with 5 short questions on a topic I choose (ask me first), then give the answers." },
];

/** Options for opening the AI box (or AI page) without selected text — exam teacher when the main course is Govt. */
export function useAiStarter(): AskOpts {
  const t = useT();
  const { prefs } = useAccount();
  const govtCourse = prefs.courses.includes("govt");
  const govt = useApi<{ settings: { exam: ExamId; also?: ExamId[] } | null }>(govtCourse ? "/api/govt" : null);
  const s = govt.data?.settings;
  const exams = s ? [...new Set([s.exam, ...(s.also ?? [])])].filter((e) => EXAM[e]).map((e) => EXAM[e].short) : [];
  if (prefs.main === "govt") {
    return {
      mode: "exam_doubt",
      title: t("AI teacher", "AI teacher"),
      subtitle: exams.length ? exams.join(" + ") : t("Government exam preparation", "सरकारी exam की तैयारी"),
      context: exams.length ? `I am preparing for: ${exams.join(" + ")}.` : "I am preparing for Indian government exams.",
      suggestions: GOVT_STARTERS,
    };
  }
  return { mode: "ask", title: t("AI teacher", "AI teacher"), subtitle: t("Ask anything about your studies", "पढ़ाई से जुड़ा कुछ भी पूछें"), suggestions: GENERAL_STARTERS };
}
