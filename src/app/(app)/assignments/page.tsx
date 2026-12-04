"use client";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { EXERCISES, EXERCISE_MAP } from "@/content/exercises";
import { getTopic } from "@/content/curriculum";
import { CodeEditor } from "@/components/CodeEditor";
import { Badge, Button, Card, ErrorText, Field, Input, PageHeader, Textarea } from "@/components/ui";
import { runInSandbox, SANDBOX_NOTE, type RunResult } from "@/lib/sandbox";
import { api, useApi } from "@/lib/client";

type Submission = { id: string; exerciseId: string; testsPassed: number; testsTotal: number; createdAt: string; reviews: { reviewer: string; score: number; summary: string; findings: { severity: string; message: string; line?: number }[] }[] };

function Assignments() {
  const sp = useSearchParams();
  const router = useRouter();
  const selected = sp.get("exercise") ?? EXERCISES[0]!.id;
  const ex = EXERCISE_MAP.get(selected) ?? EXERCISES[0]!;
  const { data: subs, mutate } = useApi<Submission[]>("/api/submissions");
  const [code, setCode] = useState(ex.starter);
  const [run, setRun] = useState<RunResult | null>(null);
  const [hints, setHints] = useState(0);
  const [explanation, setExplanation] = useState("");
  const [selfScore, setSelfScore] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<unknown>();
  const [last, setLast] = useState<Submission | null>(null);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(`draft:${ex.id}`); } catch {}
    setCode(saved ?? ex.starter);
    setRun(null); setHints(0); setLast(null); setExplanation("");
  }, [ex.id, ex.starter]);
  useEffect(() => { try { localStorage.setItem(`draft:${ex.id}`, code); } catch {} }, [code, ex.id]);

  const status = useMemo(() => {
    const m = new Map<string, "passed" | "attempted">();
    for (const s of subs ?? []) if (s.testsPassed === s.testsTotal) m.set(s.exerciseId, "passed"); else if (!m.has(s.exerciseId)) m.set(s.exerciseId, "attempted");
    return m;
  }, [subs]);
  const passedCount = [...status.values()].filter((v) => v === "passed").length;

  async function runTests() {
    setBusy(true);
    setRun(await runInSandbox(code, ex.tests));
    setBusy(false);
  }
  async function submit() {
    setBusy(true);
    setErr(undefined);
    try {
      const r = run ?? (await runInSandbox(code, ex.tests));
      setRun(r);
      const passed = r.results.filter((x) => x.passed).length;
      const s = await api<Submission>("/api/submissions", { body: { exerciseId: ex.id, code, testsPassed: passed, testsTotal: ex.tests.length, explanation, selfReview: selfScore ? { score: Number(selfScore), notes: "Self assessment" } : undefined } });
      setLast(s);
      mutate();
    } catch (e) { setErr(e); } finally { setBusy(false); }
  }

  const list = EXERCISES.filter((e) => !filter || e.title.toLowerCase().includes(filter.toLowerCase()) || (getTopic(e.topicId)?.title ?? "").toLowerCase().includes(filter.toLowerCase()));

  return (
    <div>
      <PageHeader title="Coding assignments" subtitle={`${EXERCISES.length} exercises with automated tests · ${passedCount} passed. ${SANDBOX_NOTE}`} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @3xl:grid-cols-[260px_minmax(0,1fr)]">
        <Card className="max-h-[80vh] overflow-y-auto">
          <Input placeholder="Filter…" value={filter} onChange={(e) => setFilter(e.target.value)} className="mb-2" />
          <ul className="space-y-0.5">
            {list.map((e) => (
              <li key={e.id}>
                <button onClick={() => router.replace(`/assignments?exercise=${e.id}`)} className={clsx("flex w-full items-center justify-between gap-2 rounded px-2 py-1 text-left text-sm", e.id === ex.id ? "bg-accent/10 text-accent" : "hover:bg-panel-2")}>
                  <span className="truncate">{e.title}</span>
                  <span className="text-xs">{status.get(e.id) === "passed" ? "✓" : status.get(e.id) === "attempted" ? "•" : ""}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
        <div className="space-y-4">
          <Card title={ex.title} actions={<><Badge tone={ex.difficulty === "easy" ? "ok" : ex.difficulty === "medium" ? "warn" : "bad"}>{ex.difficulty}</Badge><Link className="text-xs text-accent underline" href={`/lessons/${ex.topicId}`}>Lesson: {getTopic(ex.topicId)?.title}</Link></>}>
            <p className="text-sm">{ex.prompt}</p>
            <p className="mt-1 text-xs text-muted">Target complexity: {ex.complexity}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {hints < ex.hints.length && <Button size="sm" variant="secondary" onClick={() => setHints(hints + 1)}>Show hint {hints + 1}/{ex.hints.length}</Button>}
              <Button size="sm" variant="ghost" onClick={() => { if (confirm("Reset to starter code?")) setCode(ex.starter); }}>Reset code</Button>
            </div>
            {hints > 0 && <ul className="mt-2 list-disc pl-5 text-sm text-muted">{ex.hints.slice(0, hints).map((h) => <li key={h}>{h}</li>)}</ul>}
          </Card>
          <CodeEditor value={code} onChange={setCode} height={320} />
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={runTests} disabled={busy}>▶ Run tests</Button>
            <Button onClick={submit} disabled={busy}>Submit for review</Button>
          </div>
          {run && (
            <Card title={`Tests: ${run.results.filter((r) => r.passed).length}/${run.results.length} passed`}>
              {run.error && <p className="mb-2 whitespace-pre-wrap font-mono text-xs text-bad">{run.error}</p>}
              <ul className="space-y-1 font-mono text-xs">
                {run.results.map((r) => (
                  <li key={r.name} className={r.passed ? "text-ok" : "text-bad"}>
                    {r.passed ? "✓" : "✗"} {r.name}{!r.passed && <span className="text-muted"> — expected {JSON.stringify(r.expected)}, got {r.error ? `error: ${r.error}` : JSON.stringify(r.actual)}</span>}
                  </li>
                ))}
              </ul>
              {run.logs.length > 0 && <pre className="mt-2 max-h-40 overflow-auto rounded bg-panel-2 p-2 text-xs">{run.logs.join("\n")}</pre>}
            </Card>
          )}
          <Card title="Explain your solution (required for interview practice)">
            <Textarea value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder="Approach, time/space complexity, edge cases. Write it in English as you would say it in an interview." />
            <div className="mt-2 max-w-48"><Field label="Self-review score (0–100, optional)"><Input inputMode="numeric" value={selfScore} onChange={(e) => setSelfScore(e.target.value.replace(/\D/g, "").slice(0, 3))} /></Field></div>
          </Card>
          <ErrorText error={err} />
          {last && (
            <Card title="Review" actions={<Link className="text-sm text-accent underline" href="/code-review">Open in Code review →</Link>}>
              {last.reviews.map((r, i) => (
                <div key={i} className="mb-2">
                  <div className="text-sm font-medium">{r.reviewer === "static" ? "Automated review" : r.reviewer === "self" ? "Self review" : "AI review"}: {r.score}/100</div>
                  <p className="text-sm text-muted">{r.summary}</p>
                  <ul className="mt-1 list-disc pl-5 text-sm">{r.findings.map((f, j) => <li key={j}><Badge tone={f.severity === "error" ? "bad" : f.severity === "warning" ? "warn" : "neutral"}>{f.severity}</Badge> {f.message}{f.line ? ` (line ${f.line})` : ""}</li>)}</ul>
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AssignmentsPage() {
  return <Suspense><Assignments /></Suspense>;
}
