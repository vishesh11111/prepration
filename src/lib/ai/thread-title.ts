/**
 * Saved Ask-AI messages contain the context the AI needed (lesson text, selected text, language instruction).
 * These helpers turn them back into what the student actually typed and a short title for the history list.
 */

/** The student's own question inside a saved user message. */
export function shownQuestion(content: string): string {
  const m = /(?:My doubt|My question): ([\s\S]*?)(?:\n\n(?:Answer in|LANGUAGE)[\s\S]*)?$/.exec(content);
  if (m) return m[1]!.trim();
  // follow-up messages: the question + a final language paragraph
  return content.replace(/\n\n(?:Answer in|Reply in)[^\n]*$/s, "").trim();
}

/** A short title for a conversation from its first user message. */
export function threadTitle(firstUserMessage: string): string {
  const ch = /^Chapter: (.+?) \(subject/m.exec(firstUserMessage)?.[1];
  const ls = /^Lesson (\d+) of \d+: (.+?)\.?$/m.exec(firstUserMessage);
  if (ch && ls) return `${ch} — Lesson ${ls[1]}: ${ls[2]}`;
  if (ch) return ch;
  const sel = /"""\n([\s\S]*?)\n"""/.exec(firstUserMessage)?.[1];
  if (sel) return `“${sel.replace(/\s+/g, " ").trim().slice(0, 80)}${sel.length > 80 ? "…" : ""}”`;
  return shownQuestion(firstUserMessage).replace(/\s+/g, " ").slice(0, 80);
}
