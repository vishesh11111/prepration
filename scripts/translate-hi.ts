/**
 * Pre-translates the static lesson content into Hindi with Google Translate, ONCE, at authoring
 * time. The app then serves the saved Hindi files offline — no translation service at runtime.
 *
 *   npx tsx scripts/translate-hi.ts            (incremental: only new/changed text is sent)
 *
 * What is NEVER sent / never translated:
 *  - code blocks, inline `code`, URLs, HTML comments
 *  - personal names (masked locally and restored)
 *  - German words in *italics* (German lessons), short **bold** key terms, short "quoted" sounds
 *  - a glossary of technical terms (function, closure, API, …) — kept in English like Indian
 *    developers say them, so the Hindi stays natural ("call stack एक LIFO structure है …")
 *  - the standard section headings (kept in English so the app can find the sections)
 *
 * If Google drops or breaks a placeholder in a line, that line stays in English (never garbled).
 * Results are cached in scripts/translate-cache.json, so a re-run is cheap and resumable.
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { ALL_TOPICS } from "../src/content/curriculum";
import { INTERVIEW_BANK } from "../src/content/interviewBank";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "src/content/deep");
const OUT = path.join(ROOT, "src/content/deep-hi");
const TOPICS_OUT = path.join(ROOT, "src/content/hi/topics.json");
const CACHE_FILE = path.join(ROOT, "scripts/translate-cache.json");
const ENDPOINT = "https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=hi";

export const STANDARD_HEADINGS = ["How it works", "Syntax", "Examples", "When to use", "When to use this knowledge", "Benefits", "Common mistakes", "Interview answer"];
const NAMES = ["Vishesh Kushwaha", "Vishesh", "Kushwaha", "Satna"];

/** Technical terms kept in English (longest first; single words also match -s/-es/-ed/-ing). */
const GLOSSARY = [
  "execution context", "call stack", "stack frame", "event loop", "lexical environment", "lexical scope", "garbage collection", "garbage collector",
  "temporal dead zone", "prototype chain", "arrow function", "higher-order function", "pure function", "side effect", "single-threaded", "thread pool",
  "time complexity", "space complexity", "binary search", "hash map", "hash table", "linked list", "dynamic programming", "two pointers", "sliding window",
  "big o", "server component", "client component", "server action", "virtual dom", "source of truth", "race condition", "dependency array",
  "access token", "refresh token", "status code", "query string", "request body", "foreign key", "primary key", "load balancer", "message queue",
  "rate limit", "rate limiting", "connection pool", "read replica", "unit test", "integration test", "pull request", "code review", "stack trace",
  "error handling", "type safety", "type inference", "generic type", "union type", "design pattern", "system design", "single point of failure",
  "function", "closure", "variable", "callback", "promise", "async", "await", "stack", "heap", "queue", "array", "object", "string", "number", "boolean",
  "null", "undefined", "scope", "hoisting", "prototype", "class", "method", "property", "parameter", "argument", "return", "loop", "recursion", "iteration",
  "frame", "mapped", "mapping", "asynchronous", "synchronous", "nested", "swallowing errors", "swallow errors", "root cause", "root-cause", "user-controlled", "stack overflow", "base case", "edge case", "trade-off", "trade-offs", "best practice", "runtime", "compiler", "interpreter", "module", "import", "export", "component", "props", "state", "hook", "render", "re-render",
  "context", "reducer", "store", "router", "route", "middleware", "endpoint", "api", "rest", "graphql", "http", "https", "json", "jwt", "cookie", "session",
  "token", "request", "response", "header", "payload", "server", "client", "browser", "database", "query", "index", "schema", "table", "row", "column",
  "transaction", "migration", "cache", "caching", "replica", "shard", "sharding", "partition", "latency", "throughput", "scalability", "deployment",
  "container", "docker", "kubernetes", "pipeline", "build", "commit", "branch", "merge", "repository", "bug", "debug", "debugging", "log", "logging",
  "monitoring", "framework", "library", "package", "dependency", "interface", "type", "generic", "enum", "tuple", "map", "set", "key", "value", "event",
  "listener", "handler", "thread", "process", "memory", "leak", "performance", "optimization", "algorithm", "data structure", "pointer", "node", "tree",
  "graph", "sort", "sorting", "search", "hash", "binary", "frontend", "backend", "full-stack", "production", "staging", "test", "testing", "mock",
  "validation", "authentication", "authorization", "encryption", "input", "output", "syntax", "keyword", "operator", "expression", "statement",
  "immutable", "mutable", "reference", "instance", "constructor", "inheritance", "polymorphism", "encapsulation", "abstraction", "lifo", "fifo",
  "sql", "nosql", "orm", "crud", "cdn", "dns", "url", "uri", "ui", "ux", "dom", "css", "html", "javascript", "typescript", "react", "next.js", "node.js",
  "express", "postgresql", "mongodb", "redis", "aws", "ci/cd", "git", "github", "npm", "webpack", "vite", "lint", "linter", "refactor", "refactoring",
].sort((a, b) => b.length - a.length);
const GLOSSARY_RE = new RegExp(`(?<![\\w-])(${GLOSSARY.map((g) => g.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")).join("|")})(?:s|es|ed|ing)?(?![\\w-])`, "gi");

type Cache = Record<string, string>;
const cache: Cache = existsSync(CACHE_FILE) ? JSON.parse(readFileSync(CACHE_FILE, "utf8")) : {};
const saveCache = () => writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 0));

/** Replaces protected parts with [[n]] placeholders. */
export function protect(text: string): { masked: string; parts: string[] } {
  const parts: string[] = [];
  const keep = (s: string) => { parts.push(s); return `[[${parts.length}]]`; };
  let t = text;
  t = t.replace(/<!--[\s\S]*?-->/g, keep);
  t = t.replace(/`+[^`]+`+/g, keep);
  t = t.replace(/https?:\/\/\S+/g, keep);
  for (const n of NAMES) t = t.replace(new RegExp(`\\b${n}\\b`, "g"), keep);
  // **bold**: keep short letters/sounds (German "**ä**"), non-English words and real technical terms;
  // otherwise drop the bold markers so Google can build a proper Hindi sentence around the word
  t = t.replace(/\*\*([^*]+)\*\*/g, (m, inner: string) => {
    const s = inner.trim();
    const isTerm = new RegExp(`^(?:${GLOSSARY_RE.source})$`, "i").test(s);
    return s.length <= 2 || /[^\x00-\x7F]/.test(s) || isTerm || /[A-Z].*[A-Z]|[._/#]/.test(s) ? keep(m) : inner;
  });
  t = t.replace(/(?<![*\w])\*([^*\s][^*]*?)\*(?![*\w])/g, keep);                       // *German words*
  t = t.replace(/\b[A-Z][a-z]+[A-Z][\w]*\b|\b[A-Z]{2,}[a-z]?\b/g, keep);               // CloudWatch, JavaScript, LIFO, APIs
  t = t.replace(/(?<=(?:[a-z0-9,;:]\s|[(/]))[A-Z][\w.+#-]*/g, keep);                    // product names mid-sentence (Sentry, Redis)
  t = t.replace(/"([^"]{1,30})"/g, (m, inner: string) => (inner.split(/\s+/).length <= 3 ? keep(m) : m));
  t = t.replace(/\b[A-Z][a-zA-Z]*(?:Error|Exception)\b/g, keep);
  t = t.replace(/\b\w+\(\)/g, keep);                                                   // fn() calls
  t = t.replace(GLOSSARY_RE, keep);
  return { masked: t, parts };
}

export function restore(translated: string, parts: string[]): string | null {
  let out = translated;
  for (let i = parts.length; i >= 1; i--) {
    const re = new RegExp(`\\[\\s*\\[\\s*${i}\\s*\\]\\s*\\]`);
    if (!re.test(out)) return null;                                                 // placeholder lost → caller keeps English
    out = out.replace(re, () => parts[i - 1]!);
  }
  return /\[\[\d+\]\]/.test(out) ? null : out;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function translateBatch(segments: string[]): Promise<string[]> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const body = new URLSearchParams();
    for (const s of segments) body.append("q", s);
    const res = await fetch(ENDPOINT, { method: "POST", body, headers: { "User-Agent": "Mozilla/5.0", "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" } });
    if (res.ok) {
      const data = (await res.json()) as unknown;
      const arr = Array.isArray(data) ? data.map((x) => (Array.isArray(x) ? String(x[0]) : String(x))) : [];
      if (arr.length === segments.length) return arr;
      throw new Error(`Unexpected response shape (${arr.length} vs ${segments.length})`);
    }
    const wait = 2000 * 2 ** attempt;
    console.warn(`  HTTP ${res.status}, retrying in ${wait / 1000}s`);
    await sleep(wait);
  }
  throw new Error("Google Translate keeps refusing requests — re-run later (progress is cached).");
}

let lostPlaceholders = 0;
/** Translates many plain-text segments (already split into lines/cells), using the cache. */
async function translateAll(texts: string[]): Promise<Map<string, string>> {
  const todo = [...new Set(texts.filter((t) => t.trim() && !(t in cache)))];
  const prepared = todo.map((t) => ({ src: t, ...protect(t) }));
  // segments that are only placeholders/punctuation need no translation
  for (const p of prepared.filter((p) => !/[a-zA-Z]{2,}/.test(p.masked.replace(/\[\[\d+\]\]/g, "")))) cache[p.src] = p.src;
  const send = prepared.filter((p) => !(p.src in cache));
  let batch: typeof send = [];
  let chars = 0;
  const flush = async () => {
    if (!batch.length) return;
    const out = await translateBatch(batch.map((b) => b.masked));
    batch.forEach((b, i) => {
      const r = restore(out[i]!, b.parts);
      if (r === null) lostPlaceholders++;
      cache[b.src] = r ?? b.src;
    });
    saveCache();
    process.stdout.write(".");
    batch = []; chars = 0;
    await sleep(250);
  };
  for (const p of send) {
    if (batch.length >= 40 || chars + p.masked.length > 4000) await flush();
    batch.push(p); chars += p.masked.length;
  }
  await flush();
  return new Map(texts.map((t) => [t, cache[t] ?? t]));
}

const FENCE = /^\s*(```|~~~)/;
const TABLE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

type Piece = { kind: "raw"; text: string } | { kind: "tr"; prefix: string; text: string; suffix: string } | { kind: "row"; cells: string[] };

/** Splits a Markdown document into translatable pieces, keeping structure and code untouched. */
export function splitMarkdown(md: string): Piece[] {
  const pieces: Piece[] = [];
  let inFence = false;
  for (const line of md.replace(/\r\n?/g, "\n").split("\n")) {
    if (FENCE.test(line)) { inFence = !inFence; pieces.push({ kind: "raw", text: line }); continue; }
    if (inFence || !line.trim() || /^\s*<!--/.test(line) || TABLE_SEP.test(line)) { pieces.push({ kind: "raw", text: line }); continue; }
    const h = /^(\s{0,3}#{1,6}\s+)(.*)$/.exec(line);
    if (h && STANDARD_HEADINGS.includes(h[2]!.trim())) { pieces.push({ kind: "raw", text: line }); continue; }
    if (/^\s*\|.*\|\s*$/.test(line)) { pieces.push({ kind: "row", cells: line.trim().slice(1, -1).split("|") }); continue; }
    const m = /^(\s*(?:#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+)*)(.*?)(\s*)$/.exec(line)!;
    // a fully bold line ("**1. Reading a stack trace**"): translate the inside, keep the bold + numbering
    const bold = /^\*\*(\d+\.\s+)?([^*]+)\*\*(.*)$/.exec(m[2]!);
    if (bold && bold[2]!.trim().split(/\s+/).length > 2) {
      pieces.push({ kind: "tr", prefix: `${m[1]!}**${bold[1] ?? ""}`, text: bold[2]!, suffix: `**${bold[3] ?? ""}${m[3]!}` });
      continue;
    }
    pieces.push({ kind: "tr", prefix: m[1]!, text: m[2]!, suffix: m[3]! });
  }
  return pieces;
}

export function joinMarkdown(pieces: Piece[], tr: (s: string) => string): string {
  return pieces.map((p) => {
    if (p.kind === "raw") return p.text;
    if (p.kind === "row") return `|${p.cells.map((c) => { const t = c.trim(); return t ? ` ${tr(t)} ` : c; }).join("|")}|`;
    return `${p.prefix}${p.text ? tr(p.text) : ""}${p.suffix}`;
  }).join("\n");
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  mkdirSync(path.dirname(TOPICS_OUT), { recursive: true });
  const files = readdirSync(SRC).filter((f) => f.endsWith(".md")).sort();
  for (const f of files) {
    const md = readFileSync(path.join(SRC, f), "utf8");
    const pieces = splitMarkdown(md);
    const texts = pieces.flatMap((p) => (p.kind === "tr" ? [p.text] : p.kind === "row" ? p.cells.map((c) => c.trim()) : [])).filter(Boolean);
    process.stdout.write(`${f} (${texts.length} lines) `);
    const map = await translateAll(texts);
    writeFileSync(path.join(OUT, f), joinMarkdown(pieces, (s) => map.get(s) ?? s));
    console.log(" saved");
  }
  // topic key points, real-world use and assignment
  const topicTexts = ALL_TOPICS.flatMap((t) => [...t.points, t.realWorld, t.assignment]);
  process.stdout.write(`topics (${topicTexts.length} texts) `);
  const map = await translateAll(topicTexts);
  const topics: Record<string, { points: string[]; realWorld: string; assignment: string }> = {};
  for (const t of ALL_TOPICS) topics[t.id] = { points: t.points.map((p) => map.get(p) ?? p), realWorld: map.get(t.realWorld) ?? t.realWorld, assignment: map.get(t.assignment) ?? t.assignment };
  writeFileSync(TOPICS_OUT, JSON.stringify(topics, null, 1));
  console.log(" saved");
  // interview-bank questions and answer points
  const iqTexts = INTERVIEW_BANK.flatMap((q) => [q.q, ...q.points]);
  process.stdout.write(`interview bank (${iqTexts.length} texts) `);
  const iqMap = await translateAll(iqTexts);
  const iq: Record<string, { q: string; points: string[] }> = {};
  for (const q of INTERVIEW_BANK) iq[q.id] = { q: iqMap.get(q.q) ?? q.q, points: q.points.map((p) => iqMap.get(p) ?? p) };
  writeFileSync(path.join(path.dirname(TOPICS_OUT), "interview.json"), JSON.stringify(iq, null, 1));
  console.log(" saved");
  console.log(`Done. Lines kept in English because a placeholder was lost: ${lostPlaceholders}`);
}

if (process.argv[1] && /translate-hi/.test(process.argv[1])) {
  main().catch((e) => { saveCache(); console.error("\n" + (e instanceof Error ? e.message : String(e))); process.exit(1); });
}
