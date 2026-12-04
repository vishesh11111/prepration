/**
 * Static (non-AI) code review heuristics for JavaScript/TypeScript submissions.
 * Always available, so code review works without an AI key.
 */
export type Finding = { severity: "error" | "warning" | "info"; message: string; line?: number };
export type StaticReview = { score: number; summary: string; findings: Finding[] };

const RULES: { re: RegExp; severity: Finding["severity"]; message: string; penalty: number }[] = [
  { re: /\bvar\s+/, severity: "warning", message: "Uses `var`. Prefer `const`/`let` for block scoping.", penalty: 5 },
  { re: /[^=!]==[^=]/, severity: "warning", message: "Loose equality `==`. Prefer `===` to avoid coercion bugs.", penalty: 5 },
  { re: /!=[^=]/, severity: "warning", message: "Loose inequality `!=`. Prefer `!==`.", penalty: 3 },
  { re: /console\.log\(/, severity: "info", message: "Leftover `console.log`. Remove debug output before submitting.", penalty: 2 },
  { re: /\beval\s*\(|new Function\s*\(/, severity: "error", message: "Uses eval/new Function — security and performance risk.", penalty: 15 },
  { re: /\bany\b/, severity: "info", message: "TypeScript `any` weakens type safety — consider `unknown` with narrowing.", penalty: 2 },
  { re: /\.innerHTML\s*=/, severity: "error", message: "Assigning innerHTML can introduce XSS. Use textContent or sanitise.", penalty: 10 },
  { re: /catch\s*\(\s*\w*\s*\)\s*\{\s*\}/, severity: "warning", message: "Empty catch block swallows errors.", penalty: 6 },
  { re: /\bdebugger\b/, severity: "warning", message: "Leftover `debugger` statement.", penalty: 4 },
];

export function staticReview(code: string, testsPassed: number, testsTotal: number): StaticReview {
  const findings: Finding[] = [];
  let score = 100;
  const lines = code.split("\n");
  for (const rule of RULES) {
    const idx = lines.findIndex((l) => !l.trim().startsWith("//") && rule.re.test(l));
    if (idx >= 0) {
      findings.push({ severity: rule.severity, message: rule.message, line: idx + 1 });
      score -= rule.penalty;
    }
  }
  const longLines = lines.filter((l) => l.length > 120).length;
  if (longLines) { findings.push({ severity: "info", message: `${longLines} line(s) longer than 120 characters — reduce for readability.` }); score -= 2; }
  const nesting = Math.max(0, ...lines.map((l) => (l.match(/^\s*/)?.[0].length ?? 0) / 2));
  if (nesting >= 6) { findings.push({ severity: "warning", message: "Deep nesting detected — consider early returns or helper functions." }); score -= 5; }
  const singleLetter = new Set([...code.matchAll(/\b(?:const|let)\s+([a-z])\b/g)].map((m) => m[1]).filter((n) => !["i", "j", "k", "n", "a", "b", "x"].includes(n!)));
  if (singleLetter.size) { findings.push({ severity: "info", message: `Unclear single-letter names: ${[...singleLetter].join(", ")}.` }); score -= 2; }
  if (/async\s/.test(code) && !/try\s*\{|\.catch\(/.test(code)) {
    findings.push({ severity: "info", message: "Async code without error handling — decide where errors are caught." });
    score -= 2;
  }
  if (lines.filter((l) => l.trim()).length > 0 && !/\/\/|\/\*/.test(code) && lines.length > 25) {
    findings.push({ severity: "info", message: "No comments in a longer solution — explain non-obvious decisions." });
    score -= 1;
  }
  if (testsTotal > 0) {
    const ratio = testsPassed / testsTotal;
    if (ratio < 1) {
      findings.unshift({ severity: "error", message: `${testsTotal - testsPassed} of ${testsTotal} tests failing. Correctness comes first.` });
      score -= Math.round((1 - ratio) * 50);
    }
  }
  score = Math.max(0, Math.min(100, score));
  const summary =
    testsTotal > 0 && testsPassed < testsTotal ? "Fix failing tests first, then address style findings."
    : findings.length === 0 ? "Clean solution — no automatic findings. Explain your complexity and edge cases in the explanation field."
    : `Passing solution with ${findings.length} improvement point(s).`;
  return { score, summary, findings };
}
