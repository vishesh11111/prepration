/**
 * LaTeX formulas (as the AI teacher writes them) turned into words for Listen / read-aloud:
 *   \frac{250 - 200}{200} \times 100  →  "250 minus 200, divided by 200, times 100"
 * Shared by the browser renderer (spoken label of a formula) and the speech cleaner.
 */

/** Reads one {...} group starting at `i` (which must be "{"); returns its content and the index after it. */
function group(s: string, i: number): [string, number] {
  if (s[i] !== "{") { const m = /^\s*(\\[a-zA-Z]+|.)/.exec(s.slice(i)); return m ? [m[1]!, i + m[0].length] : ["", i]; }
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "{") depth++;
    else if (s[j] === "}" && --depth === 0) return [s.slice(i + 1, j), j + 1];
  }
  return [s.slice(i + 1), s.length];
}

/** Replaces \cmd{a}{b} (n groups) using `fn`, innermost first. */
function replaceCmd(s: string, cmd: string, n: number, fn: (...g: string[]) => string): string {
  for (let guard = 0; guard < 50; guard++) {
    const at = s.lastIndexOf(`\\${cmd}`);
    if (at < 0) return s;
    let i = at + cmd.length + 1;
    const groups: string[] = [];
    for (let k = 0; k < n; k++) { while (s[i] === " ") i++; const [g, next] = group(s, i); groups.push(g); i = next; }
    s = s.slice(0, at) + fn(...groups) + s.slice(i);
  }
  return s;
}

export function texToSpeech(tex: string): string {
  let s = tex.replace(/\\left|\\right|\\displaystyle|\\,|\\;|\\:|\\!|\\quad|\\qquad/g, " ");
  for (const c of ["text", "mathrm", "textbf", "mathbf", "textit", "operatorname", "mbox"]) s = replaceCmd(s, c, 1, (a) => ` ${a} `);
  s = replaceCmd(s, "sqrt", 1, (a) => ` square root of ${a} `);
  s = replaceCmd(s, "frac", 2, (a, b) => ` ${a}, divided by ${b}, `);
  s = replaceCmd(s, "dfrac", 2, (a, b) => ` ${a}, divided by ${b}, `);
  s = s
    .replace(/\^\s*\{?\s*2\s*\}?/g, " squared ")
    .replace(/\^\s*\{?\s*3\s*\}?/g, " cubed ")
    .replace(/\^\s*\{([^}]*)\}/g, " to the power $1 ")
    .replace(/\^\s*(\w)/g, " to the power $1 ")
    .replace(/_\s*\{([^}]*)\}/g, " $1 ")
    .replace(/_\s*(\w)/g, " $1 ")
    .replace(/\\times|\\cdot|×/g, " times ")
    .replace(/\\div|÷/g, " divided by ")
    .replace(/\\pm/g, " plus or minus ")
    .replace(/\\leq?|≤/g, " less than or equal to ")
    .replace(/\\geq?|≥/g, " greater than or equal to ")
    .replace(/\\neq|≠/g, " not equal to ")
    .replace(/\\approx|≈/g, " approximately ")
    .replace(/\\%|%/g, " percent ")
    .replace(/\\pi/g, " pi ")
    .replace(/\\(?:Rightarrow|rightarrow|to|implies)/g, " gives ")
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/(\d)\s*-\s*(\d)/g, "$1 minus $2")
    .replace(/\s-\s/g, " minus ")
    .replace(/\+/g, " plus ")
    .replace(/=/g, " equals ")
    .replace(/</g, " less than ").replace(/>/g, " greater than ")
    .replace(/[{}\\]/g, " ")
    .replace(/\s*,\s*(,\s*)+/g, ", ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.])/g, "$1")
    .trim()
    .replace(/,$/, "");
  return s;
}

/** Every \[…\], $$…$$, \(…\) and $…$ formula in a text replaced by its spoken words. */
export function speakMathIn(text: string): string {
  return text
    .replace(/\\\[([\s\S]*?)\\\]/g, (_m, t: string) => ` ${texToSpeech(t)}. `)
    .replace(/\$\$([\s\S]*?)\$\$/g, (_m, t: string) => ` ${texToSpeech(t)}. `)
    .replace(/\\\(([\s\S]*?)\\\)/g, (_m, t: string) => ` ${texToSpeech(t)} `)
    .replace(/\$([^$\n]*[\\^_{][^$\n]*)\$/g, (_m, t: string) => ` ${texToSpeech(t)} `)
    .replace(/[ \t]{2,}/g, " ");
}
