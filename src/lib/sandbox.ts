"use client";
/**
 * Browser sandbox for student code: runs inside a dedicated Web Worker (no DOM, no cookies,
 * no access to the app) with a hard timeout. Student code NEVER runs on the server.
 */
export type TestResult = { name: string; passed: boolean; expected: unknown; actual?: unknown; error?: string };
export type RunResult = { logs: string[]; results: TestResult[]; error?: string; timedOut?: boolean; ms: number };

const WORKER_SRC = `
self.fetch = undefined; self.XMLHttpRequest = undefined; self.WebSocket = undefined; self.importScripts = undefined;
const __sleep = (ms) => new Promise(r => setTimeout(r, ms));
function __cmp(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
  if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) { const c = __cmp(a[i], b[i]); if (c) return c; }
    return a.length - b.length;
  }
  const x = JSON.stringify(a), y = JSON.stringify(b); return x < y ? -1 : x > y ? 1 : 0;
}
const __sorted = (arr) => [...arr].sort(__cmp);
function __tree(arr) {
  if (!arr.length || arr[0] === null) return null;
  const root = { val: arr[0], left: null, right: null }; const q = [root]; let i = 1;
  while (q.length && i < arr.length) {
    const n = q.shift();
    if (i < arr.length && arr[i] !== null) { n.left = { val: arr[i], left: null, right: null }; q.push(n.left); } i++;
    if (i < arr.length && arr[i] !== null) { n.right = { val: arr[i], left: null, right: null }; q.push(n.right); } i++;
  }
  return root;
}
function __eq(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every(k => __eq(a[k], b[String(k)]));
}
function __fmt(v) { try { return typeof v === 'string' ? v : JSON.stringify(v, (k, x) => x === undefined ? '__undefined__' : (typeof x === 'number' && isNaN(x)) ? 'NaN' : x); } catch { return String(v); } }
self.onmessage = async (e) => {
  const { code, tests } = e.data;
  const logs = [];
  const con = { log: (...a) => logs.push(a.map(__fmt).join(' ')), error: (...a) => logs.push('[error] ' + a.map(__fmt).join(' ')), warn: (...a) => logs.push('[warn] ' + a.map(__fmt).join(' ')), info: (...a) => logs.push(a.map(__fmt).join(' ')), trace: (...a) => logs.push('[trace] ' + a.map(__fmt).join(' ')) };
  const helpers = { __sleep, __sorted, __tree, console: con };
  const names = Object.keys(helpers);
  const run = (body) => new Function(...names, '"use strict";\\n' + body)(...names.map(n => helpers[n]));
  if (!tests || !tests.length) {
    try { const r = run(code + '\\n;return undefined;'); if (r && typeof r.then === 'function') await r; self.postMessage({ logs, results: [] }); }
    catch (err) { self.postMessage({ logs, results: [], error: String(err && err.stack || err) }); }
    return;
  }
  const results = [];
  for (const t of tests) {
    try {
      const actual = await run(code + '\\n;return (async () => (' + t.expr + '))();');
      results.push({ name: t.name, passed: __eq(actual, t.expected), expected: t.expected, actual: JSON.parse(JSON.stringify(actual === undefined ? null : actual)) });
    } catch (err) {
      results.push({ name: t.name, passed: false, expected: t.expected, error: String(err && err.message || err) });
    }
  }
  self.postMessage({ logs, results });
};`;

export function runInSandbox(code: string, tests: { name: string; expr: string; expected: unknown }[] = [], timeoutMs = 5000): Promise<RunResult> {
  return new Promise((resolve) => {
    const started = performance.now();
    const blob = new Blob([WORKER_SRC], { type: "text/javascript" });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    const done = (r: Omit<RunResult, "ms">) => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ ...r, ms: Math.round(performance.now() - started) });
    };
    const timer = setTimeout(() => done({ logs: [], results: tests.map((t) => ({ name: t.name, passed: false, expected: t.expected, error: "Timed out" })), timedOut: true, error: `Execution stopped after ${timeoutMs / 1000}s (possible infinite loop).` }), timeoutMs);
    worker.onmessage = (e) => { clearTimeout(timer); done(e.data); };
    worker.onerror = (e) => { clearTimeout(timer); done({ logs: [], results: [], error: e.message }); };
    worker.postMessage({ code, tests });
  });
}

/** Strips TypeScript-only syntax well enough for simple exercises (type annotations are not supported by the sandbox). */
export const SANDBOX_NOTE = "Code runs in an isolated browser Web Worker with a 5-second limit. Network access is disabled.";
