/**
 * Helpers that turn browser speech-recognition results into clean, non-repeating text.
 *
 * Why this is needed:
 * - In continuous mode `event.results` contains EVERY phrase since recording started, not only
 *   the new one. Appending all of it on each event repeats earlier phrases again and again.
 * - Chrome on Android often sends cumulative finals ("I work", "I work at", "I work at home")
 *   or the same final twice.
 */

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();

/** Merges final phrases, dropping cumulative copies and exact repeats. */
export function collapseFinals(finals: string[]): string {
  const out: string[] = [];
  for (const raw of finals) {
    const cur = raw.trim();
    if (!cur) continue;
    const prev = out[out.length - 1];
    if (prev !== undefined) {
      const p = norm(prev), c = norm(cur);
      if (c === p || p.endsWith(c)) continue;                 // duplicate / already contained
      if (c.startsWith(p)) { out[out.length - 1] = cur; continue; } // cumulative: keep the longer one
    }
    out.push(cur);
  }
  return out.join(" ").replace(/\s+/g, " ").trim();
}

/**
 * Returns only the part of `full` that has not been emitted yet in this recognition session.
 * If the recognizer revised earlier words, only words beyond what was already emitted are returned.
 */
export function deltaText(emitted: string, full: string): string {
  if (!full) return "";
  if (!emitted) return full;
  if (full.startsWith(emitted)) return full.slice(emitted.length).trim();
  const e = emitted.split(/\s+/), f = full.split(/\s+/);
  return f.length > e.length ? f.slice(e.length).join(" ") : "";
}

/** Joins existing text and a new phrase with a single space. */
export function appendPhrase(existing: string, phrase: string): string {
  const p = phrase.trim();
  if (!p) return existing;
  return existing.trim() ? `${existing.replace(/\s+$/, "")} ${p}` : p;
}
