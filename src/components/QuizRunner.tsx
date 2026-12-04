"use client";
import { useState } from "react";
import clsx from "clsx";
import { api, useApi } from "@/lib/client";
import { Badge, Button, Card, ErrorText, Loading } from "./ui";

type Q = { id: string; q: string; options: string[]; topicId: string };
type QuizResp = { quizId: string; kind: string; title: string; questions: Q[] };
type Result = { score: number; total: number; percent: number; results: { id: string; correct: boolean; chosen: number; answer: number; explain: string }[] };

/** Server-composed quiz; answers are only revealed after submission (graded server-side). */
export function QuizRunner({ url, onDone, compact }: { url: string; onDone?: (r: Result) => void; compact?: boolean }) {
  const { data, error, mutate } = useApi<QuizResp>(url);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<unknown>();
  if (error) return <ErrorText error={error} />;
  if (!data) return <Loading />;
  if (!data.questions.length) return <p className="text-sm text-muted">No questions available for this selection.</p>;

  async function submit() {
    setBusy(true);
    setErr(undefined);
    try {
      const r = await api<Result>("/api/quiz", { body: { quizId: data!.quizId, kind: data!.kind, answers } });
      setResult(r);
      onDone?.(r);
    } catch (e) {
      setErr(e);
    } finally {
      setBusy(false);
    }
  }
  const byId = new Map(result?.results.map((r) => [r.id, r]));

  return (
    <Card title={compact ? undefined : data.title} actions={result ? <Badge tone={result.percent >= 70 ? "ok" : "bad"}>{result.score}/{result.total} · {result.percent}%</Badge> : undefined}>
      <ol className="space-y-4">
        {data.questions.map((q, i) => {
          const r = byId.get(q.id);
          return (
            <li key={q.id}>
              <div className="text-sm font-medium">{i + 1}. {q.q}</div>
              <div className="mt-1 grid gap-1">
                {q.options.map((o, oi) => (
                  <label key={oi} className={clsx("flex cursor-pointer items-start gap-2 rounded-md border px-2 py-1.5 text-sm",
                    r ? (oi === r.answer ? "border-ok/50 bg-ok/10" : oi === r.chosen ? "border-bad/50 bg-bad/10" : "border-border") : answers[q.id] === oi ? "border-accent bg-accent/5" : "border-border hover:bg-panel-2")}>
                    <input type="radio" name={q.id} className="mt-0.5" disabled={!!result} checked={answers[q.id] === oi} onChange={() => setAnswers({ ...answers, [q.id]: oi })} />
                    <span>{o}</span>
                  </label>
                ))}
              </div>
              {r && <p className={clsx("mt-1 text-xs", r.correct ? "text-ok" : "text-bad")}>{r.correct ? "Correct." : "Incorrect."} {r.explain}</p>}
            </li>
          );
        })}
      </ol>
      <ErrorText error={err} />
      <div className="mt-4 flex gap-2">
        {!result ? (
          <Button onClick={submit} disabled={busy || Object.keys(answers).length === 0}>{busy ? "Grading…" : `Submit (${Object.keys(answers).length}/${data.questions.length} answered)`}</Button>
        ) : (
          <Button variant="secondary" onClick={() => { setResult(null); setAnswers({}); mutate(); }}>New attempt</Button>
        )}
      </div>
      {result && <p className="mt-2 text-xs text-muted">{result.percent >= 70 ? "Passed (≥ 70%). Mastery requires practical evidence too." : "Below 70% — the topic is marked 'Needs revision' and scheduled for revision."}</p>}
    </Card>
  );
}
