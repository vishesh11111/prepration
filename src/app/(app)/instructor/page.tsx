"use client";
import { BilingualMarkdown } from "@/components/Bilingual";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Chat } from "@/components/Chat";
import { Markdown } from "@/components/Markdown";
import { useApi } from "@/lib/client";
import { PageHeader, Select, Field, Button } from "@/components/ui";
import { ALL_TOPICS, getTopic } from "@/content/curriculum";
import { usePrefs } from "@/components/Prefs";

const MODES = [
  ["lesson", "Live lesson"], ["quiz", "Quiz generator"], ["code_review", "Code review"], ["mock_technical", "Technical mock interview"],
  ["mock_hr", "HR mock interview"], ["system_design", "System design interview"],
  ["english", "English conversation"], ["progress", "Progress report"],
] as const;

const STARTERS: Record<string, (t?: string) => string> = {
  lesson: (t) => `Teach me "${t}" using your 7-step method.`,
  quiz: (t) => `Quiz me on "${t}". One question at a time.`,
  code_review: () => "I will paste code for review. Ask me for the code and the task.",
  mock_technical: (t) => `Start a technical interview for a Full-Stack Developer role in Germany. Focus on ${t}.`,
  mock_hr: () => "Start an HR interview for a software engineering role at a German company.",
  system_design: (t) => `Interview me on: ${t}. Start with requirements.`,
  english: (t) => t?.startsWith("English ") ? `Let's practise English. Today's lesson: ${t.replace(/^English L\d: /, "")}. Start a short conversation that uses this lesson, then correct my mistakes.` : "Let's practise professional English. Ask me about my last project.",
  progress: () => "Give me my progress report and next week's plan.",
};

function Instructor() {
  const sp = useSearchParams();
  const { prefs } = usePrefs();
  const [mode, setMode] = useState<string>(sp.get("mode") ?? "lesson");
  const [topic, setTopic] = useState<string>(sp.get("topic") ?? ALL_TOPICS[0]!.id);
  const [session, setSession] = useState(() => Date.now().toString(36));
  const t = getTopic(topic);
  const { data: ai } = useApi<{ enabled: boolean }>("/api/ai/status");
  const threadId = `${mode}-${topic}-${session}`;
  return (
    <div>
      <PageHeader
        title="AI instructor"
        subtitle="Remembers your profile, mastery levels, quiz results and weak topics from the database. It never gives the full answer immediately, and it only responds when you write — it cannot message or monitor you in the background."
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-[220px_1fr_auto]">
        <Field label="Mode"><Select value={mode} onChange={(e) => setMode(e.target.value)}>{MODES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
        <Field label="Topic"><Select value={topic} onChange={(e) => setTopic(e.target.value)}>{ALL_TOPICS.map((x) => <option key={x.id} value={x.id}>M{x.month} · {x.title}</option>)}</Select></Field>
        <div className="flex items-end"><Button variant="secondary" onClick={() => setSession(Date.now().toString(36))}>New session</Button></div>
      </div>
      {ai && !ai.enabled ? <OfflineStudy topicId={topic} /> : (
        <Chat key={threadId} threadId={threadId} mode={mode} topicId={topic} section={`${MODES.find(([v]) => v === mode)?.[1] ?? "AI instructor"} · ${t?.title ?? topic}`} starter={STARTERS[mode]?.(t?.title)} speechLang={mode === "english" ? "en-IN" : prefs.lang === "hi" ? "hi-IN" : "en-IN"} />
      )}
    </div>
  );
}

/** Without an AI provider the instructor becomes a full static study mode - learning never stops. */
function OfflineStudy({ topicId }: { topicId: string }) {
  const { data } = useApi<{ title: string; markdown: string; markdownHi: string }>(`/api/deep?topic=${topicId}`);
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-info/40 bg-info/5 p-3 text-sm">
        <strong>Offline study mode</strong> — no AI provider is configured, so here is the complete written lesson for this topic:
        how it works, syntax, worked code examples, when to use it, benefits, common mistakes and a model interview answer.
        Then practise with the <Link className="text-accent underline" href={`/lessons/${topicId}`}>lesson steps</Link>,
        the <Link className="text-accent underline" href={`/quiz?topics=${topicId}`}>topic quiz</Link> and
        the <Link className="text-accent underline" href="/mock-interview">mock interview</Link>.
      </div>
      <div className="rounded-lg border border-border bg-panel p-4">
        <h2 className="mb-2 text-lg font-semibold">{data?.title ?? "…"}</h2>
        {data ? <BilingualMarkdown en={data.markdown} hi={data.markdownHi} /> : <p className="text-sm text-muted">Loading…</p>}
      </div>
    </div>
  );
}

export default function InstructorPage() {
  return <Suspense><Instructor /></Suspense>;
}
