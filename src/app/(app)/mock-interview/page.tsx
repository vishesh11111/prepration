"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { INTERVIEW_BANK } from "@/content/interviewBank";
import { EN_COURSE } from "@/content/englishCourse";
import { DESIGN_PROBLEMS } from "@/content/systemDesign";
import { api, useApi } from "@/lib/client";
import { Badge, Button, Card, Field, PageHeader, Select, Textarea } from "@/components/ui";
import { Dictation } from "@/components/Speech";
import { InlineMd } from "@/components/Markdown";

type Kind = "technical" | "hr" | "system_design" | "english";
type Q = { question: string; points: string[]; topicId?: string };
type Result = { id: string; kind: string; title: string; score: number; createdAt: string };

function pick(kind: Kind, n: number): Q[] {
  const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
  if (kind === "hr") return shuffle(INTERVIEW_BANK.filter((q) => q.category === "HR")).slice(0, n).map((q) => ({ question: q.q, points: q.points }));
  if (kind === "system_design") return shuffle(DESIGN_PROBLEMS).slice(0, 1).flatMap((p) => [
    { question: `Design ${p.title}. Start with requirements and scope.`, points: p.focus },
    { question: `Estimate the scale for ${p.title} (QPS, storage).`, points: [p.hints.estimation ?? "Show the arithmetic; state assumptions"] },
    { question: `Walk through the architecture and data flow for ${p.title}.`, points: p.keyConcepts },
    { question: `What fails first at 10× load, and how do you handle failures?`, points: [p.hints.failures ?? "Timeouts, retries, fallbacks, replication"] },
    { question: `Name two trade-offs you made and the alternatives.`, points: [p.hints.tradeoffs ?? "Consistency vs availability, cost vs latency"] },
  ]);
  if (kind === "english") return shuffle(EN_COURSE.filter((l) => ["L3", "L4", "L5"].includes(l.level)).flatMap((l) => l.speak)).slice(0, n).map(([, en, model]) => ({ question: en, points: [`Model answer: ${model}`, "Clear structure (point → reason → example)", "Correct tense and articles", "Calm pace, no long pauses"] }));
  return shuffle(INTERVIEW_BANK.filter((q) => q.category !== "HR")).slice(0, n).map((q) => ({ question: q.q, points: q.points, topicId: q.topicId }));
}

export default function MockInterviewPage() {
  const { data: results, mutate } = useApi<Result[]>("/api/resources/interviews");
  const [kind, setKind] = useState<Kind>("technical");
  const [qs, setQs] = useState<Q[] | null>(null);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [scores, setScores] = useState<number[]>([]);
  const [reveal, setReveal] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!qs || done) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [qs, done]);

  function start() {
    const list = pick(kind, 5);
    setQs(list); setI(0); setAnswers(list.map(() => "")); setScores(list.map(() => 3)); setReveal(false); setSeconds(0); setDone(false);
  }
  async function finish() {
    const score = Math.round((scores.reduce((a, b) => a + b, 0) / (scores.length * 5)) * 100);
    await api("/api/resources/interviews", { body: {
      kind, title: `${kind.replace("_", " ")} mock interview`, score,
      transcript: qs!.map((q, j) => ({ question: q.question, answer: answers[j] ?? "", score: scores[j]! * 20, feedback: "" })),
      summary: `Self-scored. Duration ${Math.round(seconds / 60)} min.`,
    } });
    for (const [j, q] of qs!.entries()) {
      if (q.topicId) await api("/api/resources/assessments", { body: { skillId: q.topicId, score: scores[j]! * 20, source: "interview", evidence: `Mock interview answer: ${q.question}` } }).catch(() => {});
    }
    setDone(true); mutate();
  }

  const q = qs?.[i];
  return (
    <div>
      <PageHeader title="Mock interview simulator" subtitle="Timed question sets with self-scoring against key points (works without AI). For a live interviewer that asks follow-ups, use the AI instructor modes." actions={<Link className="text-sm text-accent underline" href="/instructor?mode=mock_technical">Live AI interview →</Link>} />
      {!qs || done ? (
        <div className="space-y-4">
          <Card>
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-64"><Field label="Interview type"><Select value={kind} onChange={(e) => setKind(e.target.value as Kind)}><option value="technical">Technical (full-stack)</option><option value="hr">HR / behavioural</option><option value="system_design">System design</option><option value="english">English speaking (fluency)</option></Select></Field></div>
              <Button onClick={start}>Start interview (5 questions)</Button>
            </div>
            {done && <p className="mt-3 text-sm text-ok">Interview saved. Technical answers also count as interview evidence for mastery.</p>}
          </Card>
          <Card title="Past interviews">
            <ul className="divide-y divide-border text-sm">{(results ?? []).map((r) => <li key={r.id} className="flex justify-between py-1.5"><span>{r.title} <span className="text-xs text-muted">{new Date(r.createdAt).toLocaleDateString()}</span></span><Badge tone={r.score >= 70 ? "ok" : "warn"}>{r.score}/100</Badge></li>)}</ul>
          </Card>
        </div>
      ) : q && (
        <Card title={`Question ${i + 1} of ${qs.length}`} actions={<Badge>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</Badge>}>
          <p className="text-base font-medium">{q.question}</p>
          <Textarea className="mt-3 min-h-36" value={answers[i]} onChange={(e) => setAnswers(answers.map((a, j) => (j === i ? e.target.value : a)))} placeholder="Answer aloud and capture key phrases here…" />
          <div className="mt-2"><Dictation lang="en-IN" onText={(t) => setAnswers((prev) => prev.map((a, j) => (j === i ? (a ? a + " " : "") + t : a)))} /></div>
          <div className="mt-3">
            {!reveal ? <Button variant="secondary" size="sm" onClick={() => setReveal(true)}>Reveal key points & self-score</Button> : (
              <div className="rounded-md border border-border bg-panel-2 p-3">
                <ul className="list-disc pl-5 text-sm">{q.points.map((p) => <li key={p}><InlineMd text={p} /></li>)}</ul>
                <label className="mt-2 flex items-center gap-2 text-sm">Your score
                  <Select className="h-8 w-24" value={scores[i]} onChange={(e) => setScores(scores.map((s, j) => (j === i ? Number(e.target.value) : s)))}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}/5</option>)}</Select>
                </label>
              </div>
            )}
          </div>
          <div className="mt-4 flex gap-2">
            {i > 0 && <Button variant="secondary" onClick={() => { setI(i - 1); setReveal(true); }}>Back</Button>}
            {i < qs.length - 1 ? <Button onClick={() => { setI(i + 1); setReveal(false); }}>Next question</Button> : <Button onClick={finish}>Finish & save</Button>}
          </div>
        </Card>
      )}
    </div>
  );
}
