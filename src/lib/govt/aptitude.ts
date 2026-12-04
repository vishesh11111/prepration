/**
 * Seeded generators for bank-exam / GATE-GA aptitude questions (quant + reasoning).
 * Same seed → same questions (so a test can be re-opened), different seed every day → unlimited practice.
 * Every answer is computed, never typed by hand.
 */
import type { GovtQuestion } from "@/content/govt/questions";

export function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type R = () => number;
const int = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, a: readonly T[]) => a[Math.floor(r() * a.length)]!;
export function shuffle<T>(r: R, a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j]!, b[i]!]; }
  return b;
}
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100));

/** Build an MCQ from a numeric answer with plausible, distinct distractors. */
function numeric(r: R, topicId: string, q: string, ans: number, explain: string, unit = "", spread?: number[]): Omit<GovtQuestion, "id"> {
  const d = spread ?? [Math.max(1, Math.round(Math.abs(ans) * 0.1)), Math.max(2, Math.round(Math.abs(ans) * 0.2)), Math.max(1, Math.round(Math.abs(ans) * 0.15))];
  const set = new Set<string>([fmt(ans)]);
  const cands = [ans + d[0]!, ans - d[1]!, ans + d[1]!, ans - d[0]!, ans + d[2]!, ans - d[2]!, ans + 2 * d[0]!];
  for (const c of shuffle(r, cands)) { if (set.size >= 4) break; if (c > 0 || ans <= 0) set.add(fmt(c)); }
  let k = 3;
  while (set.size < 4) set.add(fmt(ans + k++));
  const options = shuffle(r, [...set]).map((o) => `${o}${unit}`);
  return { topicId, q, options, answer: options.indexOf(`${fmt(ans)}${unit}`), explain };
}
function choice(r: R, topicId: string, q: string, correct: string, wrong: string[], explain: string): Omit<GovtQuestion, "id"> {
  const distinct = [...new Set(wrong.filter((w) => w !== correct))];
  for (const f of ["None of these", "Cannot be determined", "Data inadequate"]) if (distinct.length < 3 && f !== correct && !distinct.includes(f)) distinct.push(f);
  const options = shuffle(r, [correct, ...distinct.slice(0, 3)]);
  return { topicId, q, options, answer: options.indexOf(correct), explain };
}

const NAMES = ["Amit", "Riya", "Karan", "Neha", "Vikas", "Pooja", "Rahul", "Sneha", "Arjun", "Meena"];

/* ------------------------------------------------------------------ quant: arithmetic */
const arith: ((r: R) => Omit<GovtQuestion, "id">)[] = [
  (r) => {
    const p = pick(r, [5, 10, 12, 15, 20, 25, 30, 40]), n = int(r, 4, 40) * 20;
    return numeric(r, "quant-arith", `What is ${p}% of ${n}?`, (p * n) / 100, `${p}/100 × ${n} = ${fmt((p * n) / 100)}.`);
  },
  (r) => {
    const cp = int(r, 8, 60) * 50, pr = pick(r, [10, 12, 15, 20, 25, 30]);
    const sp = (cp * (100 + pr)) / 100;
    return numeric(r, "quant-arith", `An article bought for ₹${cp} is sold at a profit of ${pr}%. Selling price?`, sp, `SP = CP × (100 + ${pr})/100 = ${cp} × ${100 + pr}/100 = ₹${fmt(sp)}.`, "", [Math.round(cp * 0.05), Math.round(cp * 0.1), Math.round(cp * 0.02) + 10]);
  },
  (r) => {
    const P = int(r, 5, 40) * 1000, R = pick(r, [4, 5, 6, 8, 10, 12]), T = int(r, 2, 6);
    const si = (P * R * T) / 100;
    return numeric(r, "quant-arith", `Simple interest on ₹${P} at ${R}% per annum for ${T} years?`, si, `SI = P×R×T/100 = ${P}×${R}×${T}/100 = ₹${fmt(si)}.`);
  },
  (r) => {
    const P = int(r, 2, 20) * 1000, R = pick(r, [5, 10, 20]);
    const d = (P * R * R) / 10000;
    return numeric(r, "quant-arith", `The difference between compound and simple interest on ₹${P} for 2 years at ${R}% per annum is:`, d, `Difference for 2 years = P(R/100)² = ${P} × (${R}/100)² = ₹${fmt(d)}.`);
  },
  (r) => {
    const a = int(r, 2, 7), b = int(r, 2, 9), k = int(r, 5, 40);
    const total = (a + b) * k;
    return numeric(r, "quant-arith", `₹${total} is divided between ${NAMES[0]} and ${NAMES[1]} in the ratio ${a} : ${b}. ${NAMES[1]}'s share?`, b * k, `${NAMES[1]} gets ${b}/(${a}+${b}) × ${total} = ₹${b * k}.`);
  },
  (r) => {
    const n = int(r, 4, 7), base = int(r, 20, 60);
    const vals = Array.from({ length: n }, () => base + int(r, -12, 12));
    const sum = vals.reduce((s, v) => s + v, 0);
    const extra = int(r, 30, 90);
    const avg = (sum + extra) / (n + 1);
    if (!Number.isInteger(avg)) vals[0]! += (n + 1) - ((sum + extra) % (n + 1));
    const s2 = vals.reduce((s, v) => s + v, 0) + extra;
    return numeric(r, "quant-arith", `Find the average of ${[...vals, extra].join(", ")}.`, s2 / (n + 1), `Sum = ${s2}, count = ${n + 1}, average = ${fmt(s2 / (n + 1))}.`);
  },
  (r) => {
    const a = pick(r, [10, 20, 25, 30]), b = pick(r, [10, 20, 25]);
    const net = a - b - (a * b) / 100;
    return numeric(r, "quant-arith", `A price is increased by ${a}% and then decreased by ${b}%. Net change (%)?`, net, `Net = a − b − ab/100 = ${a} − ${b} − ${(a * b) / 100} = ${fmt(net)}% (negative = decrease).`, "%", [2, 4, 5]);
  },
];
/* ------------------------------------------------------------------ quant: time, speed, work */
const tsd: ((r: R) => Omit<GovtQuestion, "id">)[] = [
  (r) => {
    const pairs = [[10, 15], [12, 24], [20, 30], [6, 12], [15, 30], [18, 36], [24, 40], [30, 60]] as const;
    const [a, b] = pick(r, pairs);
    return numeric(r, "quant-tsd", `${NAMES[2]} can finish a job in ${a} days and ${NAMES[3]} in ${b} days. Working together, they finish it in how many days?`, (a * b) / (a + b), `Together = ab/(a+b) = ${a}×${b}/${a + b} = ${fmt((a * b) / (a + b))} days.`, "", [1, 2, 3]);
  },
  (r) => {
    const kmh = pick(r, [36, 54, 72, 90, 108]), len = int(r, 10, 40) * 10;
    const t = len / ((kmh * 5) / 18);
    return numeric(r, "quant-tsd", `A ${len} m long train runs at ${kmh} km/h. Time to cross a pole (seconds)?`, t, `${kmh} km/h = ${(kmh * 5) / 18} m/s; time = ${len}/${(kmh * 5) / 18} = ${fmt(t)} s.`, "", [2, 4, 5]);
  },
  (r) => {
    const x = pick(r, [30, 40, 60]), y = pick(r, [20, 60, 90]);
    return numeric(r, "quant-tsd", `A car goes from A to B at ${x} km/h and returns at ${y} km/h. Average speed for the round trip (km/h)?`, (2 * x * y) / (x + y), `Equal distances → 2xy/(x+y) = 2×${x}×${y}/${x + y} = ${fmt((2 * x * y) / (x + y))}.`, "", [3, 5, 8]);
  },
  (r) => {
    const b = int(r, 8, 20), s = int(r, 2, 6);
    return numeric(r, "quant-tsd", `A boat goes ${b + s} km/h downstream and ${b - s} km/h upstream. Speed of the stream (km/h)?`, s, `Stream = (down − up)/2 = (${b + s} − ${b - s})/2 = ${s}.`, "", [1, 2, 3]);
  },
  (r) => {
    const a = pick(r, [10, 12, 15, 20]), b = pick(r, [20, 30, 60]);
    if (b <= a) return tsd[0]!(r);
    const t = (a * b) / (b - a);
    return numeric(r, "quant-tsd", `Pipe A fills a tank in ${a} hours and pipe B empties it in ${b} hours. With both open, the tank fills in how many hours?`, t, `Net rate = 1/${a} − 1/${b} = ${b - a}/${a * b}; time = ${a * b}/${b - a} = ${fmt(t)} h.`, "", [2, 5, 3]);
  },
  (r) => {
    const v = pick(r, [18, 36, 54, 72, 90]);
    return numeric(r, "quant-tsd", `${v} km/h equals how many metres per second?`, (v * 5) / 18, `× 5/18: ${v} × 5/18 = ${(v * 5) / 18} m/s.`, "", [2, 5, 3]);
  },
];
/* ------------------------------------------------------------------ quant: series, simplification, quadratics */
const di: ((r: R) => Omit<GovtQuestion, "id">)[] = [
  (r) => {
    const a = int(r, 2, 20), d = int(r, 2, 9), dd = int(r, 1, 4);
    const s = [a]; let diff = d;
    for (let i = 0; i < 5; i++) { s.push(s[i]! + diff); diff += dd; }
    return numeric(r, "quant-di", `Find the next number: ${s.slice(0, 5).join(", ")}, ?`, s[5]!, `Differences increase by ${dd}: next difference = ${s[5]! - s[4]!}, so ${s[4]} + ${s[5]! - s[4]!} = ${s[5]}.`, "", [1, dd + 1, 2]);
  },
  (r) => {
    const a = int(r, 1, 6), m = pick(r, [2, 3]), c = int(r, 1, 3);
    const s = [a];
    for (let i = 0; i < 5; i++) s.push(s[i]! * m + c);
    return numeric(r, "quant-di", `Find the next number: ${s.slice(0, 5).join(", ")}, ?`, s[5]!, `Pattern ×${m} + ${c}: ${s[4]} × ${m} + ${c} = ${s[5]}.`, "", [c + 1, m, 2 * c + 3]);
  },
  (r) => {
    const n = int(r, 3, 12);
    const s = Array.from({ length: 6 }, (_, i) => (n + i) * (n + i) + 1);
    return numeric(r, "quant-di", `Find the next number: ${s.slice(0, 5).join(", ")}, ?`, s[5]!, `Squares + 1: ${n + 5}² + 1 = ${s[5]}.`, "", [2, 5, 11]);
  },
  (r) => {
    const a = int(r, 12, 48), b = int(r, 3, 9), c = int(r, 20, 90), d = pick(r, [2, 4, 5]);
    const ans = a * b + c / d;
    if (!Number.isInteger(c / d)) return di[0]!(r);
    return numeric(r, "quant-di", `Simplify: ${a} × ${b} + ${c} ÷ ${d}`, ans, `BODMAS: ${a}×${b} = ${a * b}, ${c}÷${d} = ${c / d}, sum = ${ans}.`, "", [d, 10, c / d]);
  },
  (r) => {
    // I. x² − (p+q)x + pq = 0 ; II. y² − (s+t)y + st = 0
    const p = int(r, 1, 9), q = int(r, 1, 9), s = int(r, 1, 9), t = int(r, 1, 9);
    const xs = [p, q], ys = [s, t];
    const allG = xs.every((x) => ys.every((y) => x > y)), allL = xs.every((x) => ys.every((y) => x < y));
    const allGE = xs.every((x) => ys.every((y) => x >= y)), allLE = xs.every((x) => ys.every((y) => x <= y));
    const correct = allG ? "x > y" : allL ? "x < y" : allGE ? "x ≥ y" : allLE ? "x ≤ y" : "Relationship cannot be established";
    const opts = ["x > y", "x < y", "x ≥ y", "x ≤ y", "Relationship cannot be established"].filter((o) => o !== correct);
    const eq = (a: number, b: number, v: string) => `${v}² − ${a + b}${v} + ${a * b} = 0`;
    return choice(r, "quant-di", `I. ${eq(p, q, "x")}   II. ${eq(s, t, "y")}. Find the relation between x and y.`, correct, shuffle(r, opts),
      `x = ${p}, ${q}; y = ${s}, ${t}. Comparing every pair gives: ${correct}.`);
  },
  (r) => {
    const years = ["2021", "2022", "2023", "2024"];
    const vals = years.map(() => int(r, 20, 90) * 10);
    const i = int(r, 1, 3);
    const ch = ((vals[i]! - vals[i - 1]!) / vals[i - 1]!) * 100;
    const ans = Math.round(ch * 10) / 10;
    return numeric(r, "quant-di", `Loans disbursed (₹ crore): ${years.map((y, k) => `${y}: ${vals[k]}`).join(", ")}. Percentage change from ${years[i - 1]} to ${years[i]} (to 1 decimal)?`, ans,
      `(${vals[i]} − ${vals[i - 1]}) / ${vals[i - 1]} × 100 = ${ans}%.`, "%", [Math.max(1, Math.abs(Math.round(ans / 4))), 5, 3]);
  },
];
/* ------------------------------------------------------------------ reasoning: verbal */
const AL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const shift = (w: string, k: number) => [...w].map((c) => AL[(AL.indexOf(c) + k + 26) % 26]).join("");
const WORDS = ["BANK", "LOAN", "DATA", "CODE", "BYTE", "NODE", "LINK", "FILE", "PORT", "CHIP", "MAIL", "USER"];
const verbal: ((r: R) => Omit<GovtQuestion, "id">)[] = [
  (r) => {
    const k = pick(r, [1, 2, 3, -1, -2]);
    const [w1, w2] = shuffle(r, WORDS);
    const correct = shift(w2!, k);
    return choice(r, "reason-verbal", `If ${w1} is coded as ${shift(w1!, k)}, how is ${w2} coded?`, correct, [shift(w2!, k + 1), shift(w2!, -k), shift([...w2!].reverse().join(""), k)],
      `Each letter is shifted ${k > 0 ? "+" : ""}${k}: ${w2} → ${correct}.`);
  },
  (r) => {
    const n = int(r, 3, 12), d = int(r, 3, 9);
    const correct = AL[n + d - 1]!;
    return choice(r, "reason-verbal", `Which letter is ${d} places to the right of the ${n}th letter of the English alphabet (from the left)?`, correct, [AL[n + d - 2]!, AL[n + d]!, AL[(26 - n - d + 26) % 26]!].filter((x) => x !== correct).concat(["Z"]),
      `${n} + ${d} = ${n + d}th letter = ${correct}.`);
  },
  (r) => {
    const a = int(r, 3, 12), b = int(r, 3, 12);
    const dist = Math.sqrt(a * a + b * b);
    if (!Number.isInteger(dist)) {
      const [x, y, z] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]] as const);
      return numeric(r, "reason-verbal", `${NAMES[4]} walks ${x} km north, turns right and walks ${y} km. How far is he from the starting point (km)?`, z, `Right from north = east. Distance = √(${x}² + ${y}²) = ${z} km.`, "", [1, 2, 3]);
    }
    return numeric(r, "reason-verbal", `${NAMES[4]} walks ${a} km north, turns right and walks ${b} km. How far is he from the start (km)?`, dist, `√(${a}² + ${b}²) = ${dist} km.`, "", [1, 2, 3]);
  },
  (r) => {
    const [x, y] = shuffle(r, ["Pooja", "Riya", "Neha", "Meena"]);
    const tpl = pick(r, [
      { q: `Pointing to a man, ${x} says, "He is the son of my mother's only son." How is the man related to ${x}?`, a: "Nephew", w: ["Brother", "Son", "Cousin"], e: "Her mother's only son is her brother; his son is her nephew." },
      { q: `${x} says, "${y}'s mother is the only daughter of my mother." How is ${x} related to ${y}?`, a: "Mother", w: ["Aunt", "Sister", "Grandmother"], e: `The only daughter of ${x}'s mother is ${x} herself, so ${x} is ${y}'s mother.` },
      { q: `A is the brother of B. C is the father of A. D is the mother of C. How is B related to D?`, a: "Grandchild", w: ["Daughter", "Son", "Niece"], e: "B is a child of C, and D is C's mother — so B is D's grandchild (gender of B unknown)." },
      { q: `P is the husband of Q. R is the only son of Q. S is R's sister. How is S related to P?`, a: "Daughter", w: ["Sister", "Niece", "Wife"], e: "R and S are children of Q (and P); S is P's daughter." },
    ]);
    return choice(r, "reason-verbal", tpl.q, tpl.a, tpl.w, tpl.e);
  },
];
/* ------------------------------------------------------------------ reasoning: ordering, inequality, syllogism */
const puzzle: ((r: R) => Omit<GovtQuestion, "id">)[] = [
  (r) => {
    const people = shuffle(r, ["P", "Q", "R", "S", "T"]);
    const clues = [`${people[1]} is taller than ${people[2]}`, `${people[0]} is taller than ${people[1]}`, `${people[3]} is shorter than ${people[2]}`, `${people[4]} is shorter than ${people[3]}`];
    const askTall = r() < 0.5;
    const correct = askTall ? people[0]! : people[4]!;
    return choice(r, "reason-puzzle", `Among five persons: ${shuffle(r, clues).join("; ")}. Who is the ${askTall ? "tallest" : "shortest"}?`, correct, people.filter((p) => p !== correct),
      `Order (tallest → shortest): ${people.join(" > ")}.`);
  },
  (r) => {
    const [A, B, C, D] = shuffle(r, ["J", "K", "L", "M", "N"]);
    const s1 = pick(r, [">", "≥"]), s2 = pick(r, [">", "≥", "="]), s3 = pick(r, ["<", ">"]);
    const statement = `${A} ${s1} ${B} ${s2} ${C} ${s3} ${D}`;
    const strict = s1 === ">" || s2 === ">";
    const c1 = `${A} ${strict ? ">" : "≥"} ${C}`;
    const c2 = `${A} > ${D}`;
    const c2true = s3 === "<" ? false : true;
    const correct = c2true ? "Both I and II follow" : "Only I follows";
    return choice(r, "reason-puzzle", `Statement: ${statement}. Conclusions: I. ${c1}  II. ${c2}`, correct, ["Only II follows", "Neither I nor II follows", c2true ? "Only I follows" : "Both I and II follow"],
      `${A} ${s1} ${B} ${s2} ${C} gives ${c1}. ${s3 === "<" ? `${C} < ${D} breaks the chain, so ${A} vs ${D} cannot be determined.` : `${C} > ${D} continues the chain, so ${A} > ${D}.`}`);
  },
  (r) => pick(r, [
    () => choice(r, "reason-puzzle", "Statements: All banks are offices. All offices are buildings. Conclusions: I. All banks are buildings. II. Some buildings are banks.", "Both I and II follow", ["Only I follows", "Only II follows", "Neither follows"], "Banks ⊂ offices ⊂ buildings, so all banks are buildings, and therefore some buildings are banks."),
    () => choice(r, "reason-puzzle", "Statements: Some laptops are phones. No phone is a tablet. Conclusions: I. Some laptops are not tablets. II. No laptop is a tablet.", "Only I follows", ["Only II follows", "Both follow", "Neither follows"], "The laptops that are phones cannot be tablets → I follows. Other laptops may be tablets → II does not follow."),
    () => choice(r, "reason-puzzle", "Statements: All servers are computers. Some computers are routers. Conclusions: I. Some servers are routers. II. Some routers are computers.", "Only II follows", ["Only I follows", "Both follow", "Neither follows"], "'Some computers are routers' converts to 'some routers are computers'. Servers and routers may not overlap."),
    () => choice(r, "reason-puzzle", "Statements: No file is a folder. All folders are drives. Conclusions: I. Some drives are not files. II. No drive is a file.", "Only I follows", ["Only II follows", "Both follow", "Neither follows"], "Folders are drives and are not files → some drives are not files. Other drives could be files."),
  ])(),
];

export const GENERATORS: Record<string, ((r: R) => Omit<GovtQuestion, "id">)[]> = {
  "quant-arith": arith, "quant-tsd": tsd, "quant-di": di, "reason-verbal": verbal, "reason-puzzle": puzzle,
};
export const isGenerated = (topicId: string) => topicId in GENERATORS;

/** n generated questions for a topic, deterministic for a seed. */
export function generate(topicId: string, n: number, seed: string): GovtQuestion[] {
  const gens = GENERATORS[topicId];
  if (!gens) return [];
  const r = rng(`${seed}|${topicId}`);
  const out: GovtQuestion[] = [];
  const seen = new Set<string>();
  for (let i = 0; out.length < n && i < n * 6; i++) {
    const q = gens[i % gens.length]!(r);
    if (seen.has(q.q) || q.answer < 0) continue;
    seen.add(q.q);
    out.push({ ...q, id: `${topicId}~${seed}~${out.length}` });
  }
  return out;
}
