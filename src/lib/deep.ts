import "server-only";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { englishDeepMarkdown, englishTopicHi, lessonOfTopic } from "./englishDeep";

/**
 * Static deep-dive lessons (no AI needed). Authored as Markdown in src/content/deep/*.md,
 * one section per topic, separated by `<!-- topic: <id> -->` markers.
 * Hindi versions live in src/content/deep-hi/*.md (pre-translated by scripts/translate-hi.ts;
 * code, technical terms and section headings stay in English).
 */
const DIRS = { en: path.join(process.cwd(), "src", "content", "deep"), hi: path.join(process.cwd(), "src", "content", "deep-hi") };
const cache: Partial<Record<"en" | "hi", Map<string, string>>> = {};

export function parseDeepFile(text: string): Map<string, string> {
  const out = new Map<string, string>();
  const parts = text.split(/<!--\s*topic:\s*([\w-]+)\s*-->/);
  for (let i = 1; i < parts.length; i += 2) out.set(parts[i]!, parts[i + 1]!.trim());
  return out;
}

export function loadDeepLessons(lang: "en" | "hi" = "en"): Map<string, string> {
  const hit = cache[lang];
  if (hit && process.env.NODE_ENV === "production") return hit;
  const all = new Map<string, string>();
  const dir = DIRS[lang];
  if (existsSync(dir)) {
    for (const f of readdirSync(dir).filter((n) => n.endsWith(".md")).sort()) {
      for (const [k, v] of parseDeepFile(readFileSync(path.join(dir, f), "utf8"))) all.set(k, v);
    }
  }
  cache[lang] = all;
  return all;
}

export function getDeepLesson(topicId: string, lang: "en" | "hi" = "en"): string | null {
  // English-fluency topics are generated from the Hindi → English course (single source of truth)
  const course = lessonOfTopic(topicId);
  if (course) return englishDeepMarkdown(course, lang);
  return loadDeepLessons(lang).get(topicId) ?? null;
}

type InterviewHi = { q: string; points: string[] };
let iqCache: Record<string, InterviewHi> | null = null;
/** Hindi interview-bank question + answer points (null if not translated). */
export function getInterviewHi(id: string): InterviewHi | null {
  if (!iqCache || process.env.NODE_ENV !== "production") {
    const f = path.join(process.cwd(), "src", "content", "hi", "interview.json");
    iqCache = existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as Record<string, InterviewHi>) : {};
  }
  return iqCache[id] ?? null;
}

type TopicHi = { points: string[]; realWorld: string; assignment: string };
let topicHiCache: Record<string, TopicHi> | null = null;
/** Hindi key points / real-world use / assignment for a topic (null if not translated yet). */
export function getTopicHi(topicId: string): TopicHi | null {
  const course = lessonOfTopic(topicId);
  if (course) return englishTopicHi(course);
  if (!topicHiCache || process.env.NODE_ENV !== "production") {
    const f = path.join(process.cwd(), "src", "content", "hi", "topics.json");
    topicHiCache = existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as Record<string, TopicHi>) : {};
  }
  return topicHiCache[topicId] ?? null;
}
