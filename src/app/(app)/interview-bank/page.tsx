"use client";
import Link from "next/link";
import { useState } from "react";
import { INTERVIEW_BANK, INTERVIEW_CATEGORIES } from "@/content/interviewBank";
import { getTopic } from "@/content/curriculum";
import { Badge, Button, Card, Input, PageHeader, Select, Textarea } from "@/components/ui";
import { api } from "@/lib/client";
import { Dictation } from "@/components/Speech";
import { InlineMd } from "@/components/Markdown";

export default function InterviewBankPage() {
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [saved, setSaved] = useState<string | null>(null);
  const list = INTERVIEW_BANK.filter((x) => (cat === "all" || x.category === cat) && (!q || x.q.toLowerCase().includes(q.toLowerCase())));

  return (
    <div>
      <PageHeader title="Technical interview bank" subtitle={`${INTERVIEW_BANK.length} questions across ${INTERVIEW_CATEGORIES.length} areas. Answer aloud or in writing first, then reveal the key points.`} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Select className="w-48" value={cat} onChange={(e) => setCat(e.target.value)}><option value="all">All categories</option>{INTERVIEW_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select>
        <Input className="max-w-sm" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="space-y-2">
        {list.map((x) => (
          <Card key={x.id}>
            <button className="flex w-full flex-wrap items-center gap-2 text-left" onClick={() => { setOpen(open === x.id ? null : x.id); setAnswer(""); setSaved(null); }}>
              <Badge tone="accent">{x.category}</Badge><Badge>{x.level}</Badge>
              <span className="text-sm font-medium"><InlineMd text={x.q} /></span>
            </button>
            {open === x.id && (
              <div className="mt-3 space-y-2">
                <Textarea value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Your answer (STAR for behavioural questions)…" />
                <div className="flex flex-wrap gap-2">
                  <Dictation lang="en-US" onText={(t) => setAnswer((v) => (v ? v + " " : "") + t)} />
                  <Button size="sm" variant="secondary" disabled={answer.trim().length < 10} onClick={async () => {
                    await api("/api/resources/speaking", { body: { language: "en", kind: "interview", prompt: x.q, response: answer } });
                    setSaved("Saved to English trainer history.");
                  }}>Save answer</Button>
                  {x.topicId && <Link className="text-sm text-accent underline" href={`/lessons/${x.topicId}`}>Lesson: {getTopic(x.topicId)?.title}</Link>}
                </div>
                {saved && <p className="text-xs text-ok">{saved}</p>}
                <details className="rounded-md border border-border bg-panel-2 p-2 text-sm">
                  <summary className="cursor-pointer font-medium">Reveal key points</summary>
                  <ul className="mt-1 list-disc pl-5">{x.points.map((p) => <li key={p}><InlineMd text={p} /></li>)}</ul>
                </details>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
