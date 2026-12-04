"use client";
import { useEffect, useState } from "react";
import { PROJECTS } from "@/content/projects";
import { api, useApi } from "@/lib/client";
import { Badge, Button, Card, ErrorText, Field, Input, PageHeader, ProgressBar, Textarea } from "@/components/ui";

type Proj = { key: string; status: string; milestones: Record<string, { done: boolean; evidence: string }>; repoUrl: string; demoUrl: string; notes: string; permission: string };

function ProjectCard({ def, saved, onSaved }: { def: (typeof PROJECTS)[number]; saved?: Proj; onSaved: () => void }) {
  const [ms, setMs] = useState<Proj["milestones"]>({});
  const [repoUrl, setRepo] = useState("");
  const [demoUrl, setDemo] = useState("");
  const [notes, setNotes] = useState("");
  const [permission, setPermission] = useState("");
  const [err, setErr] = useState<unknown>();
  const [ok, setOk] = useState(false);
  useEffect(() => {
    setMs(saved?.milestones ?? {}); setRepo(saved?.repoUrl ?? ""); setDemo(saved?.demoUrl ?? ""); setNotes(saved?.notes ?? ""); setPermission(saved?.permission ?? "");
  }, [saved]);
  const total = def.milestones.reduce((a, m) => a + m.weight, 0);
  const done = def.milestones.filter((m) => ms[m.id]?.done).reduce((a, m) => a + m.weight, 0);
  const pct = Math.round((done / total) * 100);

  async function save() {
    setErr(undefined); setOk(false);
    try {
      await api("/api/projects", { method: "PUT", body: { key: def.key, milestones: ms, repoUrl, demoUrl, notes, permission, status: pct === 100 ? "completed" : pct > 0 ? "in_progress" : "not_started" } });
      setOk(true); onSaved();
    } catch (e) { setErr(e); }
  }

  return (
    <Card title={`${def.title} (Month ${def.month})`} actions={<Badge tone={pct === 100 ? "ok" : pct ? "info" : "neutral"}>{pct}%</Badge>}>
      <p className="text-sm text-muted">{def.description}</p>
      <div className="mt-1 flex flex-wrap gap-1">{def.stack.map((s) => <Badge key={s}>{s}</Badge>)}</div>
      {def.note && <p className="mt-2 rounded-md border border-warn/40 bg-warn/10 p-2 text-sm">{def.note}</p>}
      <div className="mt-3"><ProgressBar value={pct} tone={pct === 100 ? "ok" : "accent"} /></div>
      {def.key === "capstone-1" && (
        <div className="mt-3"><Field label="Permission & confidentiality record (required)" hint="Who granted permission, when, and what may be shown — or 'No permission: building an original public demo'."><Textarea value={permission} onChange={(e) => setPermission(e.target.value)} /></Field></div>
      )}
      <ul className="mt-3 space-y-2">
        {def.milestones.map((m) => (
          <li key={m.id} className="rounded-md border border-border p-2">
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1" checked={!!ms[m.id]?.done} onChange={(e) => setMs({ ...ms, [m.id]: { done: e.target.checked, evidence: ms[m.id]?.evidence ?? "" } })} />
              <span><span className="font-medium">{m.title}</span><span className="block text-xs text-muted">Acceptance: {m.criteria}</span></span>
            </label>
            <Input className="mt-1 h-8 text-xs" placeholder="Evidence: commit/PR link, screenshot location, test report…" value={ms[m.id]?.evidence ?? ""} onChange={(e) => setMs({ ...ms, [m.id]: { done: !!ms[m.id]?.done, evidence: e.target.value } })} />
          </li>
        ))}
      </ul>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Field label="Repository URL"><Input value={repoUrl} onChange={(e) => setRepo(e.target.value)} placeholder="https://github.com/…" /></Field>
        <Field label="Demo URL"><Input value={demoUrl} onChange={(e) => setDemo(e.target.value)} /></Field>
      </div>
      <div className="mt-2"><Field label="Notes"><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} /></Field></div>
      <ErrorText error={err} />
      <div className="mt-3 flex items-center gap-2"><Button onClick={save}>Save project</Button>{ok && <span className="text-xs text-ok">Saved</span>}</div>
    </Card>
  );
}

export default function ProjectsPage() {
  const { data, mutate } = useApi<Proj[]>("/api/projects");
  return (
    <div>
      <PageHeader title="Capstone project workspace" subtitle="Track every project milestone with evidence. A milestone cannot be marked done without evidence, so your portfolio claims stay verifiable." />
      <div className="space-y-4">
        {PROJECTS.map((p) => <ProjectCard key={p.key} def={p} saved={data?.find((d) => d.key === p.key)} onSaved={() => mutate()} />)}
      </div>
    </div>
  );
}
