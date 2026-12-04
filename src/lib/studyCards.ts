import { ALL_TOPICS, MONTHS, type TopicRef } from "@/content/curriculum";
import { INTERVIEW_BANK } from "@/content/interviewBank";
import { DRILLS } from "@/content/englishSpeaking";

/**
 * Flashcards for every topic, generated from the static lesson content (no AI):
 * each deep-dive section (how it works, syntax, when to use, benefits, common mistakes,
 * interview answer) becomes a card, plus key points, terms, real-world use and the
 * interview-bank questions linked to the topic. Extra decks: all interview questions and
 * the English speaking drills.
 *
 * Quiz questions are deliberately NOT turned into cards, so quizzes stay a fair test.
 */
export type CardKind = "concept" | "syntax" | "example" | "when" | "benefits" | "mistakes" | "interview" | "realworld" | "points" | "terms" | "question" | "speaking";
export type StudyCard = {
  id: string;
  deck: string;            // "month:1" | "interview" | "english"
  kind: CardKind;
  topicId?: string;
  topicTitle?: string;
  month?: number;
  module?: string;
  front: string;
  frontHi: string;
  /** Markdown answer (English, technical terms). */
  back: string;
  /** Hindi answer (pre-translated; code and technical terms in English), where available. */
  backHi?: string;
  /** Simple Hindi/Hinglish explanation, where available. */
  hi?: string;
  /** Shown in a yellow "Important" box. */
  important?: boolean;
};

export const KIND_LABEL: Record<CardKind, { en: string; hi: string }> = {
  concept: { en: "Concept", hi: "कॉन्सेप्ट" },
  syntax: { en: "Syntax", hi: "सिंटैक्स" },
  example: { en: "Example", hi: "उदाहरण" },
  when: { en: "When to use", hi: "कब इस्तेमाल करें" },
  benefits: { en: "Benefits", hi: "फ़ायदे" },
  mistakes: { en: "Common mistakes", hi: "आम गलतियाँ" },
  interview: { en: "Interview answer", hi: "इंटरव्यू जवाब" },
  realworld: { en: "Real-world use", hi: "असली इस्तेमाल" },
  points: { en: "Key points", hi: "मुख्य पॉइंट्स" },
  terms: { en: "Terminology", hi: "प्रोफेशनल शब्द" },
  question: { en: "Interview question", hi: "इंटरव्यू सवाल" },
  speaking: { en: "Speaking", hi: "बोलने का अभ्यास" },
};

/** Extracts one "### Heading" section (first matching title) from a deep-dive Markdown text. */
export function deepSection(md: string | null | undefined, ...titles: string[]): string | null {
  if (!md) return null;
  const text = md.replace(/\r\n?/g, "\n");
  for (const title of titles) {
    const re = new RegExp(`^###\\s+${title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "im");
    const m = re.exec(text);
    if (!m) continue;
    const rest = text.slice(m.index + m[0].length);
    const end = rest.search(/^###\s/m);
    const body = (end < 0 ? rest : rest.slice(0, end)).trim();
    if (body) return body;
  }
  return null;
}

const list = (items: string[]) => items.map((p) => `- ${p}`).join("\n");

export type TopicHi = { points: string[]; realWorld: string; assignment: string };

type IqHi = (id: string) => { q: string; points: string[] } | null;
let iqHi: IqHi = () => null;

export function topicCards(t: TopicRef, deep: string | null, deepHi: string | null = null, topicHi: TopicHi | null = null): StudyCard[] {
  const base = { deck: `month:${t.month}`, topicId: t.id, topicTitle: t.title, month: t.month, module: t.moduleTitle };
  const cards: StudyCard[] = [];
  const add = (kind: CardKind, front: string, frontHi: string, back: string | null | undefined, extra: Partial<StudyCard> = {}) => {
    if (back && back.trim()) {
      const backHi = extra.backHi?.trim() || undefined;
      cards.push({ ...base, id: `t:${t.id}:${kind}`, kind, front, frontHi, back: back.trim(), ...extra, backHi });
    }
  };
  const hiPoints = topicHi ? list(topicHi.points) : undefined;
  const title = t.title;
  add("concept", `What is ${title}, and how does it work?`, `${title} क्या है और यह कैसे काम करता है?`,
    deepSection(deep, "How it works") ?? list(t.points), { hi: t.hi, backHi: deepSection(deepHi, "How it works") ?? hiPoints });
  add("points", `Key points to remember: ${title}`, `${title} — याद रखने वाले मुख्य पॉइंट्स`, list(t.points), { important: true, hi: t.hi, backHi: hiPoints });
  add("syntax", `Write the basic syntax / pattern for ${title}.`, `${title} का बेसिक सिंटैक्स / पैटर्न लिखिए।`, deepSection(deep, "Syntax"), { backHi: deepSection(deepHi, "Syntax") ?? undefined });
  if (!deepSection(deep, "Syntax") && t.example) {
    add("example", `Show a practical example of ${title}.`, `${title} का एक practical उदाहरण दिखाइए।`, `~~~${t.example.lang}\n${t.example.code}\n~~~`);
  }
  const hiSec = (...titles: string[]) => deepSection(deepHi, ...titles) ?? undefined;
  add("when", `When should you use ${title}?`, `${title} कब इस्तेमाल करना चाहिए?`, deepSection(deep, "When to use", "When to use this knowledge"), { backHi: hiSec("When to use", "When to use this knowledge") });
  add("benefits", `What are the benefits of ${title}?`, `${title} के क्या फ़ायदे हैं?`, deepSection(deep, "Benefits"), { backHi: hiSec("Benefits") });
  add("mistakes", `What are the common mistakes with ${title}?`, `${title} में आम गलतियाँ क्या हैं?`, deepSection(deep, "Common mistakes"), { important: true, backHi: hiSec("Common mistakes") });
  add("interview", `Interview: explain ${title} in about 30 seconds.`, `इंटरव्यू: ${title} को लगभग 30 सेकंड में समझाइए।`, deepSection(deep, "Interview answer"), { backHi: hiSec("Interview answer") });
  add("realworld", `Where is ${title} used in real projects?`, `${title} असली प्रोजेक्ट्स में कहाँ इस्तेमाल होता है?`, t.realWorld, { backHi: topicHi?.realWorld });
  if (t.terms.length >= 2) add("terms", `Which professional terms belong to ${title}?`, `${title} से जुड़े प्रोफेशनल शब्द कौन से हैं?`, list(t.terms));
  for (const q of INTERVIEW_BANK.filter((x) => x.topicId === t.id)) {
    const h = iqHi(q.id);
    cards.push({ ...base, id: `t:${t.id}:iq:${q.id}`, kind: "question", front: q.q, frontHi: `इंटरव्यू सवाल: ${h?.q ?? q.q}`, back: `Your answer should cover:\n${list(q.points)}`,
      backHi: h ? `आपके जवाब में ये बातें होनी चाहिए:\n${list(h.points)}` : undefined });
  }
  return cards;
}

export function interviewCards(): StudyCard[] {
  return INTERVIEW_BANK.map((q) => {
    const h = iqHi(q.id);
    return {
      id: `iq:${q.id}`, deck: "interview", kind: "question" as const, topicId: q.topicId, module: q.category,
      front: q.q, frontHi: `इंटरव्यू सवाल (${q.category}): ${h?.q ?? q.q}`,
      back: `Your answer should cover:\n${list(q.points)}\n\nLevel: ${q.level}`,
      backHi: h ? `आपके जवाब में ये बातें होनी चाहिए:\n${list(h.points)}\n\nLevel: ${q.level}` : undefined,
    };
  });
}

export function speakingCards(): StudyCard[] {
  return DRILLS.map((d) => ({
    id: `en:${d.id}`, deck: "english", kind: "speaking" as const, module: d.level,
    front: `Speak for 60–90 seconds: ${d.task}`, frontHi: `60–90 सेकंड बोलिए (English में): ${d.task}`,
    back: `**Useful sentences (say them aloud):**\n${list(d.patterns)}\n\n**Pronunciation:** ${d.warmup}`,
  }));
}

/** Builds every card. `deepFor` returns the deep-dive Markdown of a topic (server side). */
export function buildAllCards(
  deepFor: (topicId: string, lang?: "en" | "hi") => string | null,
  topicHiFor: (topicId: string) => TopicHi | null = () => null,
  interviewHiFor: IqHi = () => null,
): StudyCard[] {
  iqHi = interviewHiFor;
  return [...ALL_TOPICS.flatMap((t) => topicCards(t, deepFor(t.id), deepFor(t.id, "hi"), topicHiFor(t.id))), ...interviewCards(), ...speakingCards()];
}

export const DECKS: { id: string; title: string; titleHi: string }[] = [
  ...MONTHS.map((m) => ({ id: `month:${m.n}`, title: `Month ${m.n}: ${m.title}`, titleHi: `महीना ${m.n}: ${m.title}` })),
  { id: "interview", title: "Interview questions (all)", titleHi: "इंटरव्यू सवाल (सभी)" },
  { id: "english", title: "English speaking prompts", titleHi: "English बोलने का अभ्यास" },
];
