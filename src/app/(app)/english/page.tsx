"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ENGLISH_ACTIVITIES } from "@/content/activities";
import { INTRO_EN_BEGINNER, INTRO_EN_HINDI } from "@/content/profile";
import { api, useApi } from "@/lib/client";
import { Badge, Button, Card, Field, PageHeader, Select, Tabs, Textarea } from "@/components/ui";
import { Dictation, SpeakButton } from "@/components/Speech";
import { Chat } from "@/components/Chat";
import { DrillPlayer, SpeakingNotes } from "@/components/EnglishDrill";

type Profile = { introEn: string };
type Sample = { id: string; language: string; kind: string; prompt: string; response: string; selfScore: number; durationSec: number; createdAt: string };

const RUBRIC = ["Clear structure (intro → points → summary)", "Precise technical terms", "Concrete example / metric", "Grammar & fluency", "Concise (≤ 2–3 min)"];

function English() {
  const sp = useSearchParams();
  const drillParam = Number(sp.get("drill") ?? 0);
  const [tab, setTab] = useState<"drill" | "notes" | "intro" | "practice" | "conversation" | "history">(drillParam ? "drill" : sp.get("kind") === "introduction" ? "intro" : sp.get("kind") ? "practice" : "drill");
  const { data: profile } = useApi<Profile>("/api/profile");
  const { data: history, mutate } = useApi<Sample[]>("/api/resources/speaking");
  const [kind, setKind] = useState(sp.get("kind") ?? "explanation");
  const [prompt, setPrompt] = useState(ENGLISH_ACTIVITIES.find((a) => a.kind === kind)?.title.replace("{topic}", "a topic you studied today") ?? "");
  const [text, setText] = useState("");
  const [checks, setChecks] = useState<boolean[]>(RUBRIC.map(() => false));
  const [start, setStart] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const [introVersion, setIntroVersion] = useState<"professional" | "beginner">("professional");

  async function save(kindOverride?: string, promptOverride?: string) {
    await api("/api/resources/speaking", { body: { language: "en", kind: kindOverride ?? kind, prompt: promptOverride ?? prompt, response: text, selfScore: checks.filter(Boolean).length * 20, durationSec: start ? Math.round((Date.now() - start) / 1000) : 0 } });
    setSaved(true); mutate();
  }

  return (
    <div>
      <PageHeader title="English communication trainer" subtitle="Runs through all 10 months: technical explanations, STAR stories, your professional introduction and interview answers. Score yourself with the rubric; AI feedback is available when configured." />
      <Tabs value={tab} onChange={(v) => { setTab(v); setText(""); setSaved(false); setChecks(RUBRIC.map(() => false)); }} options={[{ value: "drill", label: "Daily speaking drill" }, { value: "notes", label: "Speaking notes" }, { value: "intro", label: "Professional introduction" }, { value: "practice", label: "Speaking & writing practice" }, { value: "conversation", label: "Conversation (AI)" }, { value: "history", label: "History" }]} />
      {tab === "drill" && <DrillPlayer initialId={drillParam || 1} />}
      {tab === "notes" && <SpeakingNotes />}
      {tab === "intro" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={introVersion === "professional" ? "primary" : "secondary"} onClick={() => setIntroVersion("professional")}>Professional version</Button>
            <Button size="sm" variant={introVersion === "beginner" ? "primary" : "secondary"} onClick={() => setIntroVersion("beginner")}>Short version (30 s)</Button>
            <SpeakButton text={introVersion === "professional" ? profile?.introEn ?? "" : INTRO_EN_BEGINNER} lang="en-GB" rate={0.95} label="Listen" />
          </div>
          <div className="grid gap-4 @3xl:grid-cols-2">
            <Card title="English (editable in Profile)"><p className="whitespace-pre-wrap text-sm leading-relaxed">{introVersion === "professional" ? profile?.introEn : INTRO_EN_BEGINNER}</p></Card>
            <Card title="Hindi translation (हिंदी अनुवाद)"><p className="whitespace-pre-wrap text-sm leading-relaxed">{INTRO_EN_HINDI}</p></Card>
          </div>
          <PracticeBox text={text} setText={(t) => { if (!start) setStart(Date.now()); setText(t); }} checks={checks} setChecks={setChecks} onSave={() => save("introduction", `English introduction (${introVersion})`)} saved={saved} />
        </div>
      )}
      {tab === "practice" && (
        <div className="space-y-4">
          <Card>
            <Field label="Activity">
              <Select value={kind} onChange={(e) => { setKind(e.target.value); setPrompt(ENGLISH_ACTIVITIES.find((a) => a.kind === e.target.value)?.title.replace("{topic}", "a topic you studied today") ?? ""); }}>
                {ENGLISH_ACTIVITIES.map((a) => <option key={a.kind} value={a.kind}>{a.title.replace("{topic}", "…")}</option>)}
              </Select>
            </Field>
            <div className="mt-2"><Field label="Prompt"><Textarea className="min-h-16" value={prompt} onChange={(e) => setPrompt(e.target.value)} /></Field></div>
            <p className="mt-1 text-xs text-muted">Completion: {ENGLISH_ACTIVITIES.find((a) => a.kind === kind)?.completion}</p>
          </Card>
          <PracticeBox text={text} setText={(t) => { if (!start) setStart(Date.now()); setText(t); }} checks={checks} setChecks={setChecks} onSave={() => save()} saved={saved} />
        </div>
      )}
      {tab === "conversation" && <Chat threadId="english-coach" mode="english" starter="Let's practise professional English. Ask me about my last project." speechLang="en-US" />}
      {tab === "history" && (
        <Card>
          <ul className="divide-y divide-border">
            {(history ?? []).map((h) => (
              <li key={h.id} className="py-2 text-sm">
                <div className="flex flex-wrap items-center gap-2"><Badge tone={h.language === "de" ? "ok" : "accent"}>{h.language.toUpperCase()}</Badge><Badge>{h.kind}</Badge><span className="text-xs text-muted">{new Date(h.createdAt).toLocaleString()}</span><Badge tone="info">self-score {h.selfScore}</Badge>{h.durationSec > 0 && <span className="text-xs text-muted">{Math.round(h.durationSec / 60)} min</span>}</div>
                <div className="mt-1 font-medium">{h.prompt}</div>
                <p className="line-clamp-3 whitespace-pre-wrap text-muted">{h.response}</p>
                <button className="text-xs text-bad underline" onClick={async () => { await api(`/api/resources/speaking/${h.id}`, { method: "DELETE" }); mutate(); }}>Delete</button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function PracticeBox({ text, setText, checks, setChecks, onSave, saved }: { text: string; setText: (t: string | ((v: string) => string)) => void; checks: boolean[]; setChecks: (c: boolean[]) => void; onSave: () => void; saved: boolean }) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <Card title="Your answer">
      <Textarea className="min-h-36" value={text} onChange={(e) => setText(e.target.value)} placeholder="Speak with the mic button (transcribed) or type…" />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Dictation lang="en-US" onText={(t) => setText((v) => (v ? v + " " : "") + t)} />
        <span className="text-xs text-muted">{words} words (~{Math.max(1, Math.round(words / 130))} min spoken)</span>
      </div>
      <div className="mt-3 grid gap-1 sm:grid-cols-2">
        {RUBRIC.map((r, i) => <label key={r} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={checks[i]} onChange={(e) => setChecks(checks.map((c, j) => (j === i ? e.target.checked : c)))} />{r}</label>)}
      </div>
      <div className="mt-3 flex items-center gap-2"><Button onClick={onSave} disabled={words < 5}>Save ({checks.filter(Boolean).length * 20}/100)</Button>{saved && <span className="text-xs text-ok">Saved</span>}</div>
    </Card>
  );
}

export default function EnglishPage() {
  return <Suspense><English /></Suspense>;
}
