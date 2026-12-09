/**
 * "Save to notebook": turns AI conversations (question + answer pairs) into one Markdown note
 * in Notes & bookmarks. Pure helpers, shared by the SaveToNotebook button and the tests.
 */
export type QA = { q: string; a: string };
export type ChatMsg = { role: string; content: string };

const TITLE_MAX = 200;
const BODY_MAX = 390_000; // a full AI lesson with flashcards + quiz is 20–50k characters; several fit in one notebook note

/** Pairs a chat history into question → answer items (consecutive user messages are merged). */
export function pairChat(history: ChatMsg[]): QA[] {
  const out: QA[] = [];
  for (const m of history) {
    const text = (m.content ?? "").trim();
    if (!text) continue;
    if (m.role === "user") {
      const last = out[out.length - 1];
      if (last && !last.a) last.q = `${last.q}\n\n${text}`;
      else out.push({ q: text, a: "" });
    } else if (m.role === "assistant") {
      const last = out[out.length - 1];
      if (last && !last.a) last.a = text;
      else if (last) last.a = `${last.a}\n\n${text}`;
      else out.push({ q: "", a: text });               // conversation started by the AI (e.g. lesson intro)
    }
  }
  return out.filter((x) => x.q || x.a);
}

/** First readable line of a question, without Markdown/quote/code noise, for the note title. */
export function questionHeadline(q: string, max = 80): string {
  const noCode = q.replace(/(```|~~~)[\s\S]*?(\1|$)/g, " ");
  const line = noCode.split("\n").map((l) => l.replace(/^\s*(>|#+|[-*](?=\s)|\d+[.)](?=\s))\s*/, "").replace(/\*\*|__|`/g, "").trim()).find((l) => l.length > 2) ?? "";
  const clean = line.replace(/\s+/g, " ");
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

/** Note title: "<section> — <first question>" (+ how many more questions). */
export function notebookTitle(section: string, items: QA[]): string {
  const first = items.find((x) => x.q.trim());
  const head = first ? questionHeadline(first.q) : "";
  const more = items.filter((x) => x.q.trim()).length - 1;
  const title = head ? `${section} — ${head}${more > 0 ? ` (+${more} more)` : ""}` : section;
  return title.length > TITLE_MAX ? `${title.slice(0, TITLE_MAX - 1)}…` : title;
}

/** Invisible markers around each question/answer, so the note viewer can always split them exactly
 *  (answers may contain "---", headings or "**Answer**" themselves). They are HTML comments, so any
 *  Markdown viewer hides them and the raw text stays readable. */
export const NB = { q: "<!-- nb:q -->", a: "<!-- nb:a -->", end: "<!-- nb:end -->" } as const;

/** Markdown body: section, date, link back, then every question with its full answer. */
export function notebookBody(section: string, items: QA[], opts: { url?: string; date?: Date } = {}): string {
  const date = (opts.date ?? new Date()).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  const parts = [`**Section:** ${section}  `, `**Saved:** ${date}${opts.url ? `  \n**Page:** ${opts.url}` : ""}`, ""];
  items.forEach((x, i) => {
    parts.push("---", "", NB.q);
    if (x.q.trim()) {
      parts.push(`### ${items.length > 1 ? `${i + 1}. ` : ""}${questionHeadline(x.q, 120) || "Question"}`, "", "**Question**", "", x.q.trim(), "");
    }
    parts.push(NB.a, "**Answer**", "", x.a.trim() || "_(no answer yet)_", "", NB.end, "");
  });
  const body = parts.join("\n");
  return body.length > BODY_MAX ? `${body.slice(0, BODY_MAX - 40)}\n\n_(cut: note too long)_` : body;
}

export type ParsedNotebook = { section?: string; saved?: string; page?: string; items: QA[] };

/** Reads a saved notebook note back into question/answer pairs (new marker format and the earlier format). Null = normal note. */
export function parseNotebook(body: string): ParsedNotebook | null {
  const text = (body ?? "").replace(/\r\n?/g, "\n");
  const meta = (label: string) => new RegExp(`^\\*\\*${label}:\\*\\*\\s*(.+?)\\s*$`, "m").exec(text)?.[1]?.trim();
  const head = { section: meta("Section"), saved: meta("Saved"), page: meta("Page") };
  const cleanQ = (s: string) => s.replace(/^\s*###[^\n]*\n/, "").replace(/^\s*\*\*Question\*\*\s*\n/, "").trim();
  const cleanA = (s: string) => s.replace(/^\s*\*\*Answer\*\*\s*\n/, "").replace(/^_\(no answer yet\)_$/, "").trim();

  if (text.includes(NB.q) && text.includes(NB.a)) {
    const items: QA[] = [];
    const re = /<!-- nb:q -->([\s\S]*?)<!-- nb:a -->([\s\S]*?)(?:<!-- nb:end -->|$)/g;
    for (const m of text.matchAll(re)) items.push({ q: cleanQ(m[1] ?? ""), a: cleanA(m[2] ?? "") });
    return items.length ? { ...head, items } : null;
  }
  // earlier format: "---" separated blocks with **Question** / **Answer** labels
  if (!head.section || !/^\*\*Answer\*\*\s*$/m.test(text)) return null;
  const items: QA[] = [];
  for (const block of text.split(/^---\s*$/m).slice(1)) {
    const ai = block.search(/^\*\*Answer\*\*\s*$/m);
    if (ai < 0) continue;
    items.push({ q: cleanQ(block.slice(0, ai)), a: cleanA(block.slice(ai)) });
  }
  return items.length ? { ...head, items } : null;
}
