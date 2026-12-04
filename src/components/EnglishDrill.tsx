"use client";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { DRILLS, DRILL_MAP, DAILY_METHOD, SPEAKING_NOTES } from "@/content/englishSpeaking";
import { api, useApi } from "@/lib/client";
import { Badge, Button, Card, Select, Textarea } from "./ui";
import { Dictation, speak } from "./Speech";
import { Markdown } from "./Markdown";

/** Text to speak: drop teaching hints like "(not: I am having)". */
const spoken = (t: string) => t.replace(/\s*\(not:[^)]*\)/g, "");

const LEVEL_TONE = { Foundation: "info", "Technical explaining": "accent", Interview: "warn", Workplace: "ok" } as const;

/** One 20-minute speaking drill: warm-up → shadowing → speaking task → self-check → save. Works without AI. */
export function DrillPlayer({ initialId }: { initialId: number }) {
  const [id, setId] = useState(DRILL_MAP.has(initialId) ? initialId : 1);
  const drill = DRILL_MAP.get(id)!;
  const [text, setText] = useState("");
  const [checks, setChecks] = useState<boolean[]>([]);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [repeated, setRepeated] = useState<Record<number, number>>({});
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const start = () => { const t = Date.now(); setStartedAt(t); setNow(t); };
  useEffect(() => { setText(""); setChecks(drill.checklist.map(() => false)); setStartedAt(null); setRepeated({}); setSaved(false); }, [drill]);
  useEffect(() => {
    if (!startedAt) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [startedAt]);
  const seconds = startedAt ? Math.max(0, Math.round((now - startedAt) / 1000)) : 0;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const score = checks.length ? Math.round((checks.filter(Boolean).length / checks.length) * 100) : 0;

  async function save() {
    setSaveError(null);
    try {
      await api("/api/resources/speaking", { body: { language: "en", kind: "drill", prompt: `Drill ${drill.id}: ${drill.title} — ${drill.task}`.slice(0, 2000), response: text, durationSec: seconds, selfScore: score } });
      setSaved(true);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <Select className="w-full max-w-md" value={id} onChange={(e) => setId(Number(e.target.value))} aria-label="Choose drill">
            {DRILLS.map((d) => <option key={d.id} value={d.id}>Drill {d.id}/48 · {d.level} · {d.title}</option>)}
          </Select>
          <Button size="sm" variant="secondary" disabled={id <= 1} onClick={() => setId(id - 1)}>← Previous</Button>
          <Button size="sm" variant="secondary" disabled={id >= 48} onClick={() => setId(id + 1)}>Next →</Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold">Drill {drill.id}: {drill.title}</h2>
          <Badge tone={LEVEL_TONE[drill.level]}>{drill.level}</Badge>
        </div>
        <p className="mt-1 text-sm text-muted">Goal: {drill.goal} · about 20 minutes</p>
        <details className="mt-2 text-sm"><summary className="cursor-pointer text-accent">How to do the drill</summary><ul className="mt-1 list-disc pl-5 text-muted">{DAILY_METHOD.map((m) => <li key={m}>{m}</li>)}</ul></details>
      </Card>

      <Card title="1 · Warm-up: pronunciation (3 min)">
        <p className="text-sm">{drill.warmup}</p>
        <Button size="sm" variant="secondary" className="mt-2" onClick={() => speak(drill.warmup.split(":").slice(1).join(":") || drill.warmup, "en-GB", 0.8)}>🔊 Listen slowly</Button>
      </Card>

      <Card title="2 · Shadowing: listen, then repeat immediately — 3 times each (5 min)">
        <ol className="space-y-2">
          {drill.patterns.map((p, i) => (
            <li key={i} className="flex flex-wrap items-center gap-2 rounded-md border border-border p-2 text-sm">
              <span className="min-w-0 flex-1">{i + 1}. {p}</span>
              <Button size="sm" variant="ghost" onClick={() => speak(spoken(p), "en-GB", 0.9)} aria-label={`Listen to sentence ${i + 1}`}>🔊</Button>
              <Button size="sm" variant={(repeated[i] ?? 0) >= 3 ? "primary" : "secondary"} onClick={() => setRepeated({ ...repeated, [i]: Math.min(3, (repeated[i] ?? 0) + 1) })}>
                Repeated {(repeated[i] ?? 0)}/3
              </Button>
            </li>
          ))}
        </ol>
        <Button size="sm" variant="secondary" className="mt-2" onClick={() => speak(drill.patterns.map(spoken).join(" ... "), "en-GB", 0.9)}>🔊 Listen to all</Button>
      </Card>

      <Card title="3 · Speaking task: think 30 s, then speak 1–2 minutes without stopping (7 min)" actions={<Badge tone={seconds >= 60 ? "ok" : "neutral"}>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</Badge>}>
        <p className="text-sm font-medium">{drill.task}</p>
        <Textarea className="mt-2 min-h-32" value={text} onChange={(e) => { if (!startedAt) start(); setText(e.target.value); }} placeholder="Press 🎙 Speak — your words appear here as a transcript. (Or type key phrases if speech recognition isn't available.)" />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Dictation lang="en-US" onText={(t) => { if (!startedAt) start(); setText((v) => (v ? v + " " : "") + t); }} />
          <Button size="sm" variant="ghost" onClick={() => { start(); setText(""); }}>Restart timer</Button>
          <span className="text-xs text-muted">{words} words · ~{seconds ? Math.round((words / Math.max(seconds, 1)) * 60) : 0} words/min (natural speech ≈ 110–150)</span>
        </div>
      </Card>

      <Card title="4 · Self-check, then speak the task once more (5 min)">
        <ul className="space-y-1">
          {drill.checklist.map((c, i) => (
            <li key={c}><label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={!!checks[i]} onChange={(e) => setChecks(checks.map((x, j) => (j === i ? e.target.checked : x)))} />{c}</label></li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button onClick={save} disabled={words < 5 || saved}>{saved ? "Saved ✓" : `Save drill (${score}/100)`}</Button>
          {saveError && <span className="text-xs text-bad">{saveError}</span>}
          <span className="text-xs text-muted">Saved drills appear in the History tab, so you can compare your progress week by week.</span>
        </div>
      </Card>
    </div>
  );
}

type Note = { id: string; title: string };

export function SpeakingNotes() {
  const { data: notes, mutate } = useApi<Note[]>("/api/resources/notes");
  const existing = notes?.find((n) => n.title === "English speaking notes");
  const [msg, setMsg] = useState("");
  async function saveToNotes() {
    if (existing) await api(`/api/resources/notes/${existing.id}`, { method: "PATCH", body: { body: SPEAKING_NOTES, pinned: true } });
    else await api("/api/resources/notes", { body: { title: "English speaking notes", body: SPEAKING_NOTES, tags: ["english", "speaking"], pinned: true } });
    setMsg(existing ? "Updated in your Notes (pinned)." : "Saved to your Notes (pinned).");
    mutate();
  }
  return (
    <Card title="English speaking notes — pronunciation, common mistakes, phrase banks, answer frameworks" actions={
      <div className="flex items-center gap-2">
        {msg && <span className="text-xs text-ok">{msg}</span>}
        <Button size="sm" onClick={saveToNotes}>{existing ? "Update in my Notes" : "Save to my Notes"}</Button>
      </div>
    }>
      <div className={clsx("prose-lite")}><Markdown text={SPEAKING_NOTES} /></div>
    </Card>
  );
}
