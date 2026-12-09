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
  hi: "Rewrite the student's text in \"हिंदी + English\": simple Hindi sentences in Devanagari script, with every technical/exam term, formula, abbreviation, product name and code kept in English letters (e.g. \"Cloze test में पहले पूरा passage पढ़ो\"). Keep the meaning, Markdown structure, headings, bullet points, tables and code blocks exactly; inside ```flashcards and ```quiz blocks keep the line format (\"front :: back\", \"Q:\", \"A)\"–\"D)\", \"Answer: X | reason\") and translate only the words. Never shorten or drop a section. Output only the rewritten text.",
  en: "Rewrite the student's text in clear, simple English. Keep the meaning, Markdown structure, headings, bullet points and code blocks exactly; inside ```flashcards and ```quiz blocks keep the line format. Never shorten or drop a section. Output only the rewritten text.",
};

/** The rewrite must keep every flashcards / quiz / code block and not be cut short — else the original answer is better. */
export function keepsBlocks(original: string, fixed: string): boolean {
  if (!fixed.trim()) return false;
  const fences = (t: string) => (t.match(/```/g) ?? []).length;
  const blocks = (t: string) => (t.match(/```(flashcards|quiz)/gi) ?? []).length;
  return fences(fixed) >= fences(original) && blocks(fixed) >= blocks(original) && fixed.length >= original.length * 0.6;
}

/** aiChat + language guarantee. `mode` english is a practice conversation (mixed on purpose) and are left as they are. */
export async function aiReply(system: string, messages: ChatTurn[], lang: UiLang, opts: { maxTokens?: number; mode?: string } = {}): Promise<string> {
  const reply = await aiChat(system, messages, { maxTokens: opts.maxTokens });
  if (opts.mode === "english" || !needsRewrite(reply, lang)) return reply;
  try {
    const fixed = await aiChat(REWRITE[lang], [{ role: "user", content: reply }], { maxTokens: Math.min(14000, (opts.maxTokens ?? 4000) + 2000) });
    return keepsBlocks(reply, fixed) ? fixed : reply;
  } catch (err) {
    logger.warn("language rewrite failed", { error: err instanceof Error ? err.message : String(err) });
    return reply;
  }
}
