"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { DESIGN_PROBLEMS, DESIGN_SECTIONS } from "@/content/systemDesign";
import { ALL_TOPICS } from "@/content/curriculum";
import { api, useApi } from "@/lib/client";
import { Badge, Button, Card, ErrorText, PageHeader, Tabs, Textarea } from "@/components/ui";
import { MermaidView } from "@/components/MermaidView";
import { Markdown } from "@/components/Markdown";
import { SaveToNotebook } from "@/components/SaveToNotebook";
import { InlineMd } from "@/components/Markdown";

type Attempt = { problemId: string; sections: Record<string, string>; selfScore: Record<string, number>; aiReview: string };

export default function SystemDesignPage() {
  const [tab, setTab] = useState<"practice" | "foundations">("practice");
  const { data: attempts, mutate } = useApi<Attempt[]>("/api/design");
  const { data: ai } = useApi<{ enabled: boolean }>("/api/ai/status");
  const [pid, setPid] = useState(DESIGN_PROBLEMS[0]!.id);
  const problem = DESIGN_PROBLEMS.find((p) => p.id === pid)!;
  const attempt = attempts?.find((a) => a.problemId === pid);
  const [sections, setSections] = useState<Record<string, string>>({});
  const [scores, setScores] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [err, setErr] = useState<unknown>();

  useEffect(() => {
    setSections({ architecture: problem.starterDiagram, ...(attempt?.sections ?? {}) });
    setScores(attempt?.selfScore ?? {});
  }, [pid, attempt, problem.starterDiagram]);

  const filled = DESIGN_SECTIONS.filter((s) => (sections[s.id] ?? "").trim().length > 20).length;
  async function save(extra: { requestAiReview?: boolean } = {}) {
    setSaving(extra.requestAiReview ? "ai" : "save");
    setErr(undefined);
    try { await api("/api/design", { method: "PUT", body: { problemId: pid, sections, selfScore: scores, ...extra } }); mutate(); }
    catch (e) { setErr(e); } finally { setSaving(null); }
  }
  const foundations = ALL_TOPICS.filter((t) => t.month === 5 && !t.id.startsWith("sd-ex-"));

  return (
    <div>
      <PageHeader title="System design academy" subtitle="Month 5 is a major mandatory module. Learn the foundations, then complete all 11 sections for each of the 10 design problems and present them in English." />
      <Tabs value={tab} onChange={setTab} options={[{ value: "practice", label: "Design problems (10)" }, { value: "foundations", label: "Foundations & concepts" }]} />
      {tab === "foundations" ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {foundations.map((t) => (
            <Link key={t.id} href={`/lessons/${t.id}`} className="rounded-lg border border-border bg-panel p-3 hover:bg-panel-2">
              <div className="text-xs text-muted">{t.moduleTitle}</div>
              <div className="text-sm font-medium">{t.title}</div>
              <div className="mt-1 line-clamp-2 text-xs text-muted">{t.points[0]}</div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @3xl:grid-cols-[230px_minmax(0,1fr)]">
          <Card>
            <ul className="space-y-1">
              {DESIGN_PROBLEMS.map((p, i) => {
                const a = attempts?.find((x) => x.problemId === p.id);
                const n = a ? DESIGN_SECTIONS.filter((s) => (a.sections[s.id] ?? "").trim().length > 20).length : 0;
                return (
                  <li key={p.id}>
                    <button onClick={() => setPid(p.id)} className={clsx("flex w-full justify-between rounded px-2 py-1.5 text-left text-sm", pid === p.id ? "bg-accent/10 text-accent" : "hover:bg-panel-2")}>
                      <span>{i + 1}. {p.title}</span><span className="text-xs text-muted">{n}/11</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
          <div className="space-y-4">
            <Card title={problem.title} actions={<><Badge tone={filled === 11 ? "ok" : "info"}>{filled}/11 sections</Badge><Link className="text-xs text-accent underline" href={`/instructor?topic=sd-ex-${problem.id}`}>Reference solution</Link><Link className="text-xs text-accent underline" href={`/lessons/sd-ex-${problem.id}`}>Lesson & quiz</Link><Link className="text-xs text-accent underline" href={`/instructor?mode=system_design&topic=sd-ex-${problem.id}`}>Mock interview</Link></>}>
              <p className="text-sm"><InlineMd text={problem.hi} /></p>
              <div className="mt-2 flex flex-wrap gap-1">{problem.keyConcepts.map((k) => <Badge key={k} tone="accent">{k}</Badge>)}</div>
              <ul className="mt-2 list-disc pl-5 text-sm text-muted">{problem.focus.map((f) => <li key={f}>{f}</li>)}</ul>
            </Card>
            {DESIGN_SECTIONS.map((s) => (
              <Card key={s.id} title={s.title} actions={
                <label className="flex items-center gap-1 text-xs text-muted">Self-score
                  <select className="rounded border border-border bg-panel px-1 text-xs" value={scores[s.id] ?? 0} onChange={(e) => setScores({ ...scores, [s.id]: Number(e.target.value) })}>
                    {[0, 1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}/5</option>)}
                  </select>
                </label>
              }>
                <p className="mb-2 text-xs text-muted">{s.prompt}</p>
                {problem.hints[s.id] && <details className="mb-2 text-xs"><summary className="cursor-pointer text-accent">Hint</summary><p className="mt-1 text-muted">{problem.hints[s.id]}</p></details>}
                <Textarea className={clsx("min-h-28", s.id === "architecture" && "font-mono text-xs")} value={sections[s.id] ?? ""} onChange={(e) => setSections({ ...sections, [s.id]: e.target.value })} />
                {s.id === "architecture" && <div className="mt-2"><MermaidView source={sections.architecture ?? ""} /></div>}
              </Card>
            ))}
            <ErrorText error={err} />
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => save()} disabled={!!saving}>{saving === "save" ? "Saving…" : "Save design"}</Button>
              <Button variant="secondary" onClick={() => save({ requestAiReview: true })} disabled={!!saving || !ai?.enabled} title={ai?.enabled ? "" : "Needs an AI provider"}>{saving === "ai" ? "Reviewing…" : "Save & request AI review"}</Button>
            </div>
            {attempt?.aiReview && (
              <Card title="AI review" actions={
                <SaveToNotebook size="xs" section={`System design review · ${problem.title}`} saveKey={`design:${pid}`} tags={["system-design"]} label="Save to notebook"
                  items={[{ q: `Review my design for "${problem.title}"\n\n${DESIGN_SECTIONS.map((x) => `**${x.title}:** ${(attempt.sections[x.id] ?? "").trim() || "(empty)"}`).join("\n\n")}`, a: attempt.aiReview }]} />
              }><Markdown text={attempt.aiReview} /></Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
