import type { CourseLesson, LevelInfo } from "@/lib/course";
import { L1 } from "./l1";
import { L2 } from "./l2";
import { L3 } from "./l3";
import { L4 } from "./l4";
import { L5 } from "./l5";

export type { CourseLesson, LevelInfo, Row } from "@/lib/course";
export type EnLevel = "L1" | "L2" | "L3" | "L4" | "L5";

/** Hindi → English: basic to fluent. Hours are typical ranges for guided practice, not promises. */
export const EN_LEVELS: (LevelInfo & { level: EnLevel })[] = [
  { level: "L1", cefr: "A1", hours: "≈ 50–70 h", title: { hi: "Level 1 — नींव (Foundation)", en: "Level 1 — Foundation" }, about: { hi: "आवाज़ें, परिचय, am/is/are, गिनती-समय, a/an/the, दिनचर्या, सवाल, विनम्र अनुरोध।", en: "Sounds, introductions, am/is/are, numbers & time, articles, routine, questions, polite requests." } },
  { level: "L2", cefr: "A2", hours: "≈ 80–100 h", title: { hi: "Level 2 — रोज़मर्रा (Elementary)", en: "Level 2 — Elementary" }, about: { hi: "अभी/बीता/भविष्य काल, in/on/at, much/many, तुलना, फ़ोन कॉल, ईमेल और small talk।", en: "Present continuous, past, future, prepositions, much/many, comparisons, calls, emails, small talk." } },
  { level: "L3", cefr: "B1", hours: "≈ 120–150 h", title: { hi: "Level 3 — आत्मनिर्भर (Intermediate)", en: "Level 3 — Intermediate" }, about: { hi: "Present perfect, should/must/might, conditionals, passive, जोड़ने वाले शब्द, STAR, मीटिंग, साफ़ उच्चारण।", en: "Present perfect, modals, conditionals, passive, linkers, STAR & stand-ups, meetings, pronunciation." } },
  { level: "L4", cefr: "B2", hours: "≈ 150–200 h", title: { hi: "Level 4 — पेशेवर (Upper-intermediate)", en: "Level 4 — Upper-intermediate" }, about: { hi: "Reported speech, who/which, phrasal verbs, third conditional, इंटरव्यू, प्रेज़ेंटेशन, स्वाभाविक अंग्रेज़ी, तेज़ अंग्रेज़ी समझना।", en: "Reported speech, relative clauses, phrasal verbs, third conditional, interviews, presentations, natural English, fast speech." } },
  { level: "L5", cefr: "C1", hours: "≈ 200–250 h", title: { hi: "Level 5 — धाराप्रवाह (Advanced → Fluent)", en: "Level 5 — Advanced → Fluent" }, about: { hi: "अंग्रेज़ी में सोचना, मुहावरे, नरमी और बारीक़ी, कठिन बातचीत, small talk, पेशेवर लेखन, बिना तैयारी 2 मिनट बोलना।", en: "Thinking in English, idioms, hedging, difficult conversations, small talk, professional writing, impromptu speaking." } },
];

export const EN_COURSE: CourseLesson[] = [...L1, ...L2, ...L3, ...L4, ...L5];
export const EN_COURSE_MAP = new Map(EN_COURSE.map((l) => [l.id, l]));
export const enLessonsOf = (level: string) => EN_COURSE.filter((l) => l.level === level);
export const EN_LEVEL_MAP = new Map(EN_LEVELS.map((l) => [l.level, l]));
/** Progress rows in LessonProgress use this prefix (kept apart from curriculum topics). */
export const EN_PREFIX = "ec:";
