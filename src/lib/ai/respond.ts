import "server-only";
import { logger } from "@/lib/logger";
import { aiChat, type ChatTurn } from "./provider";
import type { UiLang } from "./lang";

/**
 * Guarantees the answer language. Models sometimes copy the student's script (e.g. a Roman
 * Hinglish question → a Roman Hinglish answer) even when told to answer in Devanagari Hindi.
 * After each reply we check the script; only if it is wrong, one short extra call rewrites the
 * same answer into the selected language (code blocks and Markdown kept as they are).
 */
const strip = (t: string) => t.replace(/(```|~~~)[\s\S]*?(\1|$)/g, " ").replace(/`[^`]*`/g, " ").replace(/https?:\/\/\S+/g, " ");

/**
 * Share of Devanagari WORDS among words (code removed); null when there is too little text.
 * Words, not letters: Hindi answers keep English technical terms, which are long in Latin letters.
 */
export function devanagariShare(text: string): number | null {
  const words = strip(text).split(/\s+/).filter((w) => /[\p{L}]/u.test(w));
  const dev = words.filter((w) => /[ऀ-ॿ]/.test(w)).length;
  const lat = words.filter((w) => !/[ऀ-ॿ]/.test(w) && /[A-Za-z]/.test(w)).length;
  return dev + lat < 8 ? null : dev / (dev + lat);
}

/** Hindi selected but < 30 % Hindi words → rewrite; English selected but > 30 % Hindi words → rewrite. */
export function needsRewrite(text: string, lang: UiLang): boolean {
  const share = devanagariShare(text);
  if (share === null) return false;
  return lang === "hi" ? share < 0.3 : share > 0.3;
}

const REWRITE: Record<UiLang, string> = {
  hi: "Rewrite the student's text in \"हिंदी + English\": simple Hindi sentences in Devanagari script, with every technical/exam term, formula, abbreviation, product name and code kept in English letters (e.g. \"Cloze test में पहले पूरा passage पढ़ो\"). Keep the meaning, Markdown structure, headings, bullet points, tables and code blocks exactly; inside ```flashcards and ```quiz blocks keep the line format (\"front :: back\", \"Q:\", \"A)\"–\"D)\", \"Answer: X | reason\") and translate only the words. In English-language (grammar / vocabulary) lessons keep the English example sentences in English and explain them in Hindi. Rule labels become e.g. **नियम (Rule):**, **क्यों / कैसे सोचें:**, **✓ सही Example:**, **✗ ग़लत:**, **Exam trap:**. Never shorten or drop a section. Output only the rewritten text.",
  en: "Rewrite the student's text in clear, simple English. Keep the meaning, Markdown structure, headings, bullet points and code blocks exactly; inside ```flashcards and ```quiz blocks keep the line format. Never shorten or drop a section. Output only the rewritten text.",
};

/** The rewrite must keep every flashcards / quiz / code block and not be cut short — else the original answer is better. */
export function keepsBlocks(original: string, fixed: string): boolean {
  if (!fixed.trim()) return false;
  const fences = (t: string) => (t.match(/```/g) ?? []).length;
  const blocks = (t: string) => (t.match(/```(flashcards|quiz)/gi) ?? []).length;
  return fences(fixed) >= fences(original) && blocks(fixed) >= blocks(original) && fixed.length >= original.length * 0.6;
}


const NL = "\n";

/** Splits an answer before each "## " heading (headings inside code blocks are ignored). */
export function splitTopSections(text: string): string[] {
  const out: string[] = [];
  let cur: string[] = [];
  let inFence = false;
  for (const line of text.split(NL)) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (!inFence && /^##\s/.test(line) && cur.some((l) => l.trim())) { out.push(cur.join(NL)); cur = []; }
    cur.push(line);
  }
  if (cur.length) out.push(cur.join(NL));
  return out;
}

/** Hindi share of one section; flashcards / quiz blocks count as text (the student reads them), code does not. */
export function sectionShare(section: string): number | null {
  return devanagariShare(section.replace(/```(flashcards|quiz)[^\n]*\n([\s\S]*?)(```|$)/gi, "$2"));
}

/**
 * Which sections must be rewritten. With Hindi selected: every section that is (almost) all English —
 * a long answer can be Hindi on average while one section (e.g. the notebook notes) came out in English.
 */
export function sectionsToRewrite(sections: string[], lang: UiLang): number[] {
  const out: number[] = [];
  sections.forEach((sec, i) => {
    const share = sectionShare(sec);
    if (share === null) return;
    if (lang === "hi" ? share < 0.25 : share > 0.3) out.push(i);
  });
  return out;
}

/** aiChat + language guarantee. `mode` english is a practice conversation (mixed on purpose) and is left as it is. */
export async function aiReply(system: string, messages: ChatTurn[], lang: UiLang, opts: { maxTokens?: number; mode?: string } = {}): Promise<string> {
  const reply = await aiChat(system, messages, { maxTokens: opts.maxTokens });
  if (opts.mode === "english") return reply;
  const sections = splitTopSections(reply);
  const todo = sectionsToRewrite(sections, lang);
  if (!todo.length) return reply;
  // each wrong-language section is rewritten on its own, in parallel: short calls, nothing gets cut off,
  // and a section whose rewrite loses a block simply stays as it was
  const fixed = await Promise.all(sections.map(async (sec, i) => {
    if (!todo.includes(i)) return sec;
    try {
      const raw = await aiChat(REWRITE[lang], [{ role: "user", content: sec }], { maxTokens: 5000 });
      const out = raw.replace(/^```(?:markdown|md)?\s*\n([\s\S]*?)\n```\s*$/i, "$1");
      return keepsBlocks(sec, out) ? out : sec;
    } catch (err) {
      logger.warn("language rewrite failed", { error: err instanceof Error ? err.message : String(err) });
      return sec;
    }
  }));
  return fixed.join(NL);
}
