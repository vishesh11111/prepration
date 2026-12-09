/**
 * Fixes Markdown slips AI answers often make, so headings never show up as raw "###" text:
 * indented headings ("      ### Rule"), headings without a space ("###Rule"), a heading put in a list
 * item ("- ### Rule"). Code blocks are left exactly as they are.
 */
export function normalizeMd(text: string): string {
  let fence: string | null = null;
  return (text ?? "").replace(/\r\n?/g, "\n").split("\n").map((line) => {
    const f = /^\s*(`{3,}|~{3,})/.exec(line);
    if (f) { fence = fence ? (line.trim().startsWith(fence) ? null : fence) : f[1]!.slice(0, 3); return line; }
    if (fence) return line;
    const m = /^\s*(?:(?:[-*+]|\d+[.)])\s+)?(#{2,6})\s*(\S.*)$/.exec(line);
    return m && !/^#/.test(m[2]!) ? `${m[1]} ${m[2]}` : line;
  }).join("\n");
}

