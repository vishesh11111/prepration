import "server-only";
import { logger } from "@/lib/logger";
import { aiChat, type ChatTurn } from "./provider";
import type { UiLang } from "./lang";
import { keepsBlocks, NL, REWRITE, sectionsToRewrite, splitTopSections } from "./langCheck";

export { devanagariShare, keepsBlocks, needsRewrite, REWRITE, sectionShare, sectionsToRewrite, splitTopSections } from "./langCheck";
export { isFullLesson } from "./lessonParts";
/**
 * Time budget for one request. The live site runs on Netlify, where a function is stopped after 60 s
 * (not configurable) — then the student gets an empty answer. Everything here finishes before that.
 */
export const BUDGET_MS = 50_000;
const left = (deadline: number) => deadline - Date.now();

/** Rewrites the sections that came out in the wrong language — only while there is time left. */
export async function fixLanguage(reply: string, lang: UiLang, deadline: number): Promise<string> {
  const sections = splitTopSections(reply);
  const todo = sectionsToRewrite(sections, lang);
  if (!todo.length) return reply;
  if (left(deadline) < 12_000) { logger.warn("language rewrite skipped (no time left)", { sections: todo.length }); return reply; }
  // each wrong-language section is rewritten on its own, in parallel: short calls, nothing gets cut off,
  // and a section whose rewrite fails, is late or loses a block simply stays as it was
  const fixed = await Promise.all(sections.map(async (sec, i) => {
    if (!todo.includes(i)) return sec;
    try {
      const raw = await aiChat(REWRITE[lang], [{ role: "user", content: sec }], { maxTokens: 4000, timeoutMs: left(deadline) - 1000 });
      const out = raw.replace(/^```(?:markdown|md)?\s*\n([\s\S]*?)\n```\s*$/i, "$1");
      return keepsBlocks(sec, out) ? out : sec;
    } catch (err) {
      logger.warn("language rewrite failed", { error: err instanceof Error ? err.message : String(err) });
      return sec;
    }
  }));
  return fixed.join(NL);
}

/** aiChat + language guarantee. `mode` english is a practice conversation (mixed on purpose) and is left as it is. */
export async function aiReply(system: string, messages: ChatTurn[], lang: UiLang, opts: { maxTokens?: number; mode?: string; deadline?: number } = {}): Promise<string> {
  const deadline = opts.deadline ?? Date.now() + BUDGET_MS;
  const reply = await aiChat(system, messages, { maxTokens: opts.maxTokens, timeoutMs: left(deadline) });
  if (opts.mode === "english") return reply;
  return fixLanguage(reply, lang, deadline);
}


/** The full lesson is written in three parts at the same time, so it is ready in about a third of the time. */
export const LESSON_PARTS = [
  "the main title line with its italic exam line, then sections ## 1. to ## 4.",
  "sections ## 5. to ## 8. only — no main title",
  "sections ## 9. Flashcards and ## 10. Quiz only — no main title",
] as const;

/** Section numbers each part may write (a part that writes more is cut back, so nothing appears twice). */
const PART_RANGE: [number, number][] = [[1, 4], [5, 8], [9, 10]];

/** Keeps only the part's own "## n." sections (the main title only in part 1). */
export function keepPart(text: string, part: number): string {
  const [lo, hi] = PART_RANGE[part]!;
  return splitTopSections(text).filter((sec) => {
    const m = /^##\s*(\d+)[.)]/.exec(sec.trimStart());
    if (m) { const n = Number(m[1]); return n >= lo && n <= hi; }
    if (/^##\s/.test(sec.trimStart())) return true; // an unnumbered section is kept rather than lost
    return part === 0; // text before the first "##" (main title) belongs to part 1
  }).join(NL);
}

export async function aiFullLesson(system: string, messages: ChatTurn[], lang: UiLang, deadline = Date.now() + BUDGET_MS): Promise<string> {
  const parts = await Promise.allSettled(LESSON_PARTS.map((part) =>
    aiChat(`${system}\n\nTHIS REQUEST: write ONLY ${part} Use exactly the headings and rules above for these sections. No other section, no introduction, no closing line.`, messages, { maxTokens: 5000, timeoutMs: left(deadline) - 9000 })));
  if (parts.every((p) => p.status === "rejected")) throw (parts[0] as PromiseRejectedResult).reason;
  const text = parts.map((p, i) => {
    if (p.status === "fulfilled") return keepPart(p.value, i).trim();
    logger.warn("lesson part failed", { part: i + 1, error: p.reason instanceof Error ? p.reason.message : String(p.reason) });
    return `> ⚠️ ${["Sections 1–4", "Sections 5–8", "Flashcards and quiz"][i]}: this part could not be written in time. Ask: "${["Explain this lesson simply and deeply with solved examples", "Give me the notebook notes, key terms, memory trick and common mistakes", "Give me flashcards and an exam-style quiz"][i]}".`;
  }).join(NL + NL);
  return fixLanguage(text, lang, deadline);
}
