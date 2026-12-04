"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, useApi } from "@/lib/client";
import { MONTHS } from "@/content/curriculum";
import { Badge, Button, Card, ErrorText, Field, Loading, PageHeader, Select } from "@/components/ui";

type Diag = { month: number; questions: { id: string; q: string; options: string[]; topicId: string }[]; topics: { id: string; title: string }[]; previous: { skillId: string; score: number; createdAt: string }[] };
type DiagResult = { percent: number; topics: { topicId: string; score: number; factor: number }[]; note: string };

function SkillGap() {
  const sp = useSearchParams();
  const [month, setMonth] = useState(Math.min(10, Math.max(1, Number(sp.get("month") ?? 1))));
  const { data, error, mutate } = useApi<Diag>(`/api/diagnostic?month=${month}`);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [result, setResult] = useState<DiagResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<unknown>();
  if (error) return <ErrorText error={error} />;

  const latest = new Map<string, number>();
  for (const p of data?.previous ?? []) if (!latest.has(p.skillId)) latest.set(p.skillId, p.score);
  const titleOf = (id: string) => data?.topics.find((t) => t.id === id)?.title ?? id;

  async function submit() {
    setBusy(true); setErr(undefined);
    try { setResult(await api<DiagResult>("/api/diagnostic", { body: { month, answers, selfRatings: ratings } })); mutate(); }
    catch (e) { setErr(e); } finally { setBusy(false); }
  }

  return (
    <div>
      <PageHeader title="Skill gap analysis & diagnostic" subtitle="Before each month, the diagnostic measures what you already know (one question per topic + your self-rating). Topics scoring ≥ 85 are fast-tracked to 40% of normal time, ≥ 70 to 70%, so you are not forced through beginner lessons on things you already know." />
      <div className="mb-4 w-80"><Field label="Month"><Select value={month} onChange={(e) => { setMonth(Number(e.target.value)); setAnswers({}); setRatings({}); setResult(null); }}>{MONTHS.map((m) => <option key={m.n} value={m.n}>Month {m.n}: {m.title}</option>)}</Select></Field></div>
      {!data ? <Loading /> : (
        <div className="space-y-4">
          {latest.size > 0 && (
            <Card title="Latest diagnostic results">
              <div className="grid gap-1 sm:grid-cols-2">
                {[...latest.entries()].map(([id, score]) => (
                  <div key={id} className="flex items-center justify-between text-sm"><Link href={`/lessons/${id}`} className="hover:underline">{titleOf(id)}</Link>
                    <Badge tone={score >= 85 ? "ok" : score >= 70 ? "info" : "warn"}>{score} · {score >= 85 ? "fast-track" : score >= 70 ? "reduced" : "full lesson"}</Badge></div>
                ))}
              </div>
            </Card>
          )}
          <Card title={`Diagnostic — Month ${month} (${data.questions.length} topics)`}>
            <ol className="space-y-4">
              {data.questions.map((q, i) => (
                <li key={q.id} className="text-sm">
                  <div className="text-xs text-muted">{titleOf(q.topicId)}</div>
                  <div className="font-medium">{i + 1}. {q.q}</div>
                  <div className="mt-1 grid gap-1">{q.options.map((o, oi) => (
                    <label key={oi} className="flex items-start gap-2"><input type="radio" name={q.id} checked={answers[q.id] === oi} onChange={() => setAnswers({ ...answers, [q.id]: oi })} />{o}</label>
                  ))}</div>
                  <label className="mt-1 flex items-center gap-2 text-xs text-muted">Self-rating
                    <select className="rounded border border-border bg-panel px-1" value={ratings[q.topicId] ?? 0} onChange={(e) => setRatings({ ...ratings, [q.topicId]: Number(e.target.value) })}>
                      {["0 – never used", "1 – heard of it", "2 – basic", "3 – used at work", "4 – confident", "5 – could teach it"].map((l, n) => <option key={n} value={n}>{l}</option>)}
                    </select>
                  </label>
                </li>
              ))}
            </ol>
            <ErrorText error={err} />
            <Button className="mt-4" onClick={submit} disabled={busy || Object.keys(answers).length === 0}>{busy ? "Scoring…" : "Submit diagnostic"}</Button>
          </Card>
          {result && (
            <Card title={`Result: ${result.percent}% correct`}>
              <p className="mb-2 text-sm text-muted">{result.note}</p>
              <ul className="grid gap-1 text-sm sm:grid-cols-2">{result.topics.map((t) => <li key={t.topicId} className="flex justify-between"><span>{titleOf(t.topicId)}</span><Badge tone={t.factor < 1 ? "ok" : "neutral"}>{t.score} → {Math.round(t.factor * 100)}% time</Badge></li>)}</ul>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export default function SkillGapPage() {
  return <Suspense><SkillGap /></Suspense>;
}
