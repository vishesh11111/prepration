/**
 * Spoken summaries ("aaj ka topic") so a learner can listen to the day's plan instead of reading it.
 * Hindi text is written in Devanagari (read by a hi-IN voice); technical names stay in English.
 */
import type { DayPlan } from "./schedule/engine";

type Lang = "en" | "hi";

const joinList = (items: string[], lang: Lang) => {
  if (items.length <= 1) return items.join("");
  const and = lang === "hi" ? " और " : " and ";
  return `${items.slice(0, -1).join(", ")}${and}${items.at(-1)}`;
};
const hours = (min: number, lang: Lang) => {
  const h = Math.floor(min / 60), m = min % 60;
  if (lang === "hi") return `${h ? `${h} घंटे` : ""}${h && m ? " " : ""}${m ? `${m} मिनट` : ""}`;
  return `${h ? `${h} hour${h > 1 ? "s" : ""}` : ""}${h && m ? " " : ""}${m ? `${m} minutes` : ""}`;
};

/** Minimal shape of a calendar day used for speech (keeps this file free of route imports). */
export type SpeechDay = {
  date: string;
  status: string;
  topics: { title: string; done: boolean; movedFrom?: string; minutes: number }[];
  revisions: { round: number; title: string; topicIds: string[] }[];
  english: { title: string; minutes: number }[];
  assessments: string[];
  planned: { title: string; status: "done" | "late" | "moved"; when?: string }[];
  minutes: { mandatory: number; optional: number };
};

const dateWords = (d: string, lang: Lang) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

export function calendarDaySpeech(day: SpeechDay, lang: Lang, today: string): string {
  const when = day.date === today ? (lang === "hi" ? "आज" : "Today") : dateWords(day.date, lang);
  const out: string[] = [];
  if (day.status === "rest" || day.status === "off") {
    return lang === "hi" ? `${when} पढ़ाई की छुट्टी है।` : `${when} is a day off.`;
  }
  if (day.status === "past") {
    const done = day.planned.filter((t) => t.status !== "moved").map((t) => t.title);
    const moved = day.planned.filter((t) => t.status === "moved");
    if (lang === "hi") {
      out.push(`${when} के लिए ${day.planned.length} टॉपिक तय थे।`);
      if (done.length) out.push(`पूरे हुए: ${joinList(done, lang)}।`);
      for (const m of moved) out.push(`${m.title} पर टिक नहीं लगा, इसलिए यह ${m.when ? dateWords(m.when, lang) : "अगले दिन"} पर चला गया।`);
    } else {
      out.push(`On ${when}, ${day.planned.length} topics were planned.`);
      if (done.length) out.push(`Completed: ${joinList(done, lang)}.`);
      for (const m of moved) out.push(`${m.title} was not ticked, so it moved to ${m.when ? dateWords(m.when, lang) : "the next day"}.`);
    }
    return out.join(" ");
  }
  const movedIn = day.topics.filter((t) => t.movedFrom);
  const topicNames = day.topics.map((t) => t.title);
  if (lang === "hi") {
    out.push(`${when} आपको ${hours(day.minutes.mandatory, lang)} पढ़ाई करनी है।`);
    if (topicNames.length) out.push(`${topicNames.length} टॉपिक पढ़ने हैं: ${joinList(topicNames, lang)}।`);
    if (movedIn.length) out.push(`ध्यान दें: ${joinList(movedIn.map((t) => t.title), lang)} पिछले दिन पूरा नहीं हुआ था, इसलिए आज पहले यही करें।`);
    for (const r of day.revisions) out.push(r.round ? `रिवीज़न राउंड ${r.round}: इस हफ़्ते के सभी ${r.topicIds.length} टॉपिक दोहराने हैं।` : `${r.title}।`);
    for (const e of day.english) out.push(`इंग्लिश बोलने का अभ्यास, ${e.minutes} मिनट: ${e.title.replace(/^English speaking drill \d+\/\d+:\s*/, "")}।`);
    for (const a of day.assessments) out.push(`टेस्ट: ${a}।`);
    out.push("हर टॉपिक पढ़ने के बाद उस पर टिक लगाइए। जो टिक नहीं होगा, वो अगले दिन पर चला जाएगा।");
  } else {
    out.push(`${when} you have ${hours(day.minutes.mandatory, lang)} of core study.`);
    if (topicNames.length) out.push(`${topicNames.length} topic${topicNames.length > 1 ? "s" : ""} to learn: ${joinList(topicNames, lang)}.`);
    if (movedIn.length) out.push(`Note: ${joinList(movedIn.map((t) => t.title), lang)} moved here from an earlier day, so do ${movedIn.length > 1 ? "them" : "it"} first.`);
    for (const r of day.revisions) out.push(r.round ? `Revision round ${r.round}: revise all ${r.topicIds.length} topics of this week.` : `${r.title}.`);
    for (const e of day.english) out.push(`English speaking practice, ${e.minutes} minutes: ${e.title.replace(/^English speaking drill \d+\/\d+:\s*/, "")}.`);
    for (const a of day.assessments) out.push(`Assessment: ${a}.`);
    out.push("Tick each topic after you learn it. Anything not ticked moves to the next day.");
  }
  return out.join(" ");
}

/** Speech for the Today/Dashboard plan (timetable with start times). */
export function planDaySpeech(day: DayPlan, done: Record<string, unknown>, lang: Lang): string {
  const tasks = day.items.filter((i): i is Extract<DayPlan["items"][number], { kind: "task" }> => i.kind === "task" && i.mandatory);
  const open = tasks.filter((i) => !done[i.key]);
  const out: string[] = [];
  if (lang === "hi") {
    out.push(`आज का प्लान, दिन नंबर ${day.dayNumber}। लक्ष्य: ${day.objective}।`);
    out.push(`कुल ${tasks.length} काम हैं, ${tasks.length - open.length} पूरे हो चुके हैं।`);
    for (const i of open) out.push(`${i.start} बजे: ${i.title}, ${i.minutes} मिनट।`);
    if (!open.length) out.push("बहुत बढ़िया! आज के सभी ज़रूरी काम पूरे हो गए।");
  } else {
    out.push(`Today's plan, day ${day.dayNumber}. Goal: ${day.objective}.`);
    out.push(`${tasks.length} tasks in total, ${tasks.length - open.length} already done.`);
    for (const i of open) out.push(`At ${i.start}: ${i.title}, ${i.minutes} minutes.`);
    if (!open.length) out.push("Great work! All of today's core tasks are done.");
  }
  return out.join(" ");
}
