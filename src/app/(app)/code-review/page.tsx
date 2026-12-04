"use client";
import Link from "next/link";
import { useState } from "react";
import { api, useApi } from "@/lib/client";
import { EXERCISE_MAP } from "@/content/exercises";
import { Badge, Button, Card, Empty, ErrorText, Loading, PageHeader } from "@/components/ui";
import { Markdown } from "@/components/Markdown";
import { SaveToNotebook } from "@/components/SaveToNotebook";
import { CodeBlock } from "@/components/CodeBlock";

type Review = { id: string; reviewer: string; score: number; summary: string; findings: { severity: string; message: string; line?: number }[]; createdAt: string };
type Submission = { id: string; exerciseId: string; code: string; explanation: string; testsPassed: number; testsTotal: number; createdAt: string; reviews: Review[] };

export default function CodeReviewPage() {
  const { data, error, mutate } = useApi<Submission[]>("/api/submissions");
  const { data: ai } = useApi<{ enabled: boolean }>("/api/ai/status");
  const [sel, setSel] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<unknown>();
  if (error) return <ErrorText error={error} />;
  if (!data) return <Loading />;
  const s = data.find((x) => x.id === sel) ?? data[0];

  return (
    <div>
      <PageHeader title="Code review" subtitle="Every submission gets an automated static review. Add a self review, or request an AI review when an AI provider is configured." />
      {!data.length ? <Empty>No submissions yet. Solve an exercise in <Link className="text-accent underline" href="/assignments">Coding assignments</Link>.</Empty> : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @3xl:grid-cols-[280px_minmax(0,1fr)]">
          <Card className="max-h-[75vh] overflow-y-auto">
            <ul className="space-y-1">
              {data.map((x) => (
                <li key={x.id}>
                  <button onClick={() => setSel(x.id)} className={`w-full rounded px-2 py-1.5 text-left text-sm ${s?.id === x.id ? "bg-accent/10" : "hover:bg-panel-2"}`}>
                    <div className="truncate font-medium">{EXERCISE_MAP.get(x.exerciseId)?.title ?? x.exerciseId}</div>
                    <div className="text-xs text-muted">{new Date(x.createdAt).toLocaleString()} · tests {x.testsPassed}/{x.testsTotal}</div>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          {s && (
            <div className="space-y-4">
              <Card title={EXERCISE_MAP.get(s.exerciseId)?.title} actions={
                <Button size="sm" disabled={!ai?.enabled || busy} title={ai?.enabled ? "" : "Configure an AI provider to enable"} onClick={async () => {
                  setBusy(true); setErr(undefined);
                  try { await api(`/api/submissions/${s.id}/review`, { method: "POST" }); mutate(); } catch (e) { setErr(e); } finally { setBusy(false); }
                }}>{busy ? "Reviewing…" : "Request AI review"}</Button>
              }>
                <div className="max-h-[28rem] overflow-auto"><CodeBlock code={s.code} lang="javascript" /></div>
                {s.explanation && <p className="mt-2 text-sm"><span className="font-medium">Your explanation:</span> {s.explanation}</p>}
                <ErrorText error={err} />
              </Card>
              {s.reviews.map((r) => (
                <Card key={r.id} title={`${r.reviewer === "static" ? "Automated review" : r.reviewer === "ai" ? "AI review" : "Self review"} — ${r.score}/100`}>
                  {r.reviewer === "ai" ? <Markdown text={r.summary} /> : <p className="text-sm text-muted">{r.summary}</p>}
                  {r.reviewer === "ai" && (
                    <SaveToNotebook className="mt-2" section={`Code review · ${EXERCISE_MAP.get(s.exerciseId)?.title ?? s.exerciseId}`} saveKey={`review:${r.id}`} tags={["code-review"]}
                      items={[{ q: `Review my solution${s.explanation ? `

**My explanation:** ${s.explanation}` : ""}

\`\`\`
${s.code}
\`\`\``, a: r.summary }]} label="Save review to notebook" />
                  )}
                  {r.findings.length > 0 && <ul className="mt-2 space-y-1 text-sm">{r.findings.map((f, i) => <li key={i}><Badge tone={f.severity === "error" ? "bad" : f.severity === "warning" ? "warn" : "neutral"}>{f.severity}</Badge> {f.message}{f.line ? ` (line ${f.line})` : ""}</li>)}</ul>}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
