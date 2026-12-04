"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { QuizRunner } from "@/components/QuizRunner";
import { useApi } from "@/lib/client";
import { Badge, Button, Card, Field, PageHeader, Select, Tabs } from "@/components/ui";
import { ALL_TOPICS, MONTHS } from "@/content/curriculum";

type Attempt = { id: string; quizId: string; kind: string; percent: number; score: number; total: number; createdAt: string };

function Quiz() {
  const sp = useSearchParams();
  const initialTopics = sp.get("topics");
  const initialKind = (sp.get("kind") as "topic" | "weekly" | "monthly" | "english" | null) ?? (initialTopics ? "topic" : "weekly");
  const [kind, setKind] = useState<"topic" | "weekly" | "monthly" | "english" | "history">(initialKind);
  const [topic, setTopic] = useState(initialTopics ?? ALL_TOPICS[0]!.id);
  const [month, setMonth] = useState(Math.min(10, Math.max(1, Number(sp.get("month") ?? 1))));
  const [run, setRun] = useState(initialTopics ? 1 : 0);
  const { data: history } = useApi<Attempt[]>(kind === "history" ? "/api/quiz?kind=history" : null);

  const url = kind === "topic" ? `/api/quiz?kind=topic&topics=${topic}` : kind === "weekly" ? "/api/quiz?kind=weekly" : kind === "monthly" ? `/api/quiz?kind=monthly&month=${month}` : "/api/quiz?kind=english";
  return (
    <div>
      <PageHeader title="Quiz centre" subtitle="Questions are composed and graded on the server; correct answers appear only after you submit. Scores feed mastery levels and the revision queue." />
      <Tabs value={kind} onChange={(v) => { setKind(v); setRun(0); }} options={[{ value: "weekly", label: "Weekly quiz" }, { value: "topic", label: "Topic quiz" }, { value: "monthly", label: "Monthly assessment" }, { value: "english", label: "English" }, { value: "history", label: "History" }]} />
      {kind === "history" ? (
        <Card>
          <ul className="divide-y divide-border text-sm">
            {(history ?? []).map((a) => (
              <li key={a.id} className="flex items-center justify-between py-1.5">
                <span>{a.quizId} <span className="text-xs text-muted">· {new Date(a.createdAt).toLocaleString()}</span></span>
                <Badge tone={a.percent >= 70 ? "ok" : "bad"}>{a.score}/{a.total} · {a.percent}%</Badge>
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-end gap-3">
            {kind === "topic" && <div className="w-full max-w-md"><Field label="Topic"><Select value={topic} onChange={(e) => { setTopic(e.target.value); setRun(0); }}>{ALL_TOPICS.map((t) => <option key={t.id} value={t.id}>M{t.month} · {t.title}</option>)}</Select></Field></div>}
            {kind === "monthly" && <div className="w-64"><Field label="Month"><Select value={month} onChange={(e) => { setMonth(Number(e.target.value)); setRun(0); }}>{MONTHS.map((m) => <option key={m.n} value={m.n}>Month {m.n}: {m.title}</option>)}</Select></Field></div>}
            <Button onClick={() => setRun(run + 1)}>{run ? "New quiz" : "Start quiz"}</Button>
          </div>
          {run > 0 && <QuizRunner key={`${url}-${run}`} url={`${url}&r=${run}`} />}
        </>
      )}
    </div>
  );
}

export default function QuizPage() {
  return <Suspense><Quiz /></Suspense>;
}
