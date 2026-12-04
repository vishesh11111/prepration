"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, useApi } from "@/lib/client";
import { Badge, Button, Card, ErrorText, Field, Input, Loading, PageHeader, Tabs, Textarea } from "@/components/ui";
import type { ProfileData } from "@/content/profile";

type P = ProfileData & { email: string; phone: string; linkedin: string; github: string; rawResume: string };
type Parsed = { email?: string; phone?: string; linkedin?: string; github?: string; skills: string[]; experienceLines: string[]; educationLines: string[]; certificationLines: string[]; achievementLines: string[] };

function ListEditor<T extends Record<string, unknown>>({ items, onChange, fields, blank }: { items: T[]; onChange: (v: T[]) => void; fields: { key: keyof T; label: string; multiline?: boolean }[]; blank: T }) {
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <div key={i} className="rounded-md border border-border p-3">
          <div className="grid gap-2 sm:grid-cols-2">
            {fields.map((f) => {
              const v = it[f.key];
              const str = Array.isArray(v) ? (v as string[]).join("\n") : String(v ?? "");
              const set = (val: string) => onChange(items.map((x, j) => (j === i ? { ...x, [f.key]: Array.isArray(v) ? val.split("\n").filter((s) => s.trim()) : val } : x)));
              return (
                <div key={String(f.key)} className={f.multiline ? "sm:col-span-2" : ""}>
                  <Field label={f.label + (Array.isArray(v) ? " (one per line)" : "")}>{f.multiline ? <Textarea value={str} onChange={(e) => set(e.target.value)} /> : <Input value={str} onChange={(e) => set(e.target.value)} />}</Field>
                </div>
              );
            })}
          </div>
          <Button size="sm" variant="ghost" className="mt-2 text-bad" onClick={() => onChange(items.filter((_, j) => j !== i))}>Remove</Button>
        </div>
      ))}
      <Button size="sm" variant="secondary" onClick={() => onChange([...items, { ...blank }])}>+ Add</Button>
    </div>
  );
}

function Profile() {
  const sp = useSearchParams();
  const { data, error, mutate } = useApi<P>("/api/profile");
  const [p, setP] = useState<P | null>(null);
  const [tab, setTab] = useState<"basics" | "experience" | "skills" | "projects" | "evidence" | "intros" | "import">("basics");
  const [err, setErr] = useState<unknown>();
  const [ok, setOk] = useState(false);
  const [raw, setRaw] = useState("");
  const [parsed, setParsed] = useState<Parsed | null>(null);
  useEffect(() => { if (data) { setP(data); setRaw(data.rawResume ?? ""); } }, [data]);
  if (error) return <ErrorText error={error} />;
  if (!p) return <Loading />;
  const set = <K extends keyof P>(k: K, v: P[K]) => { setP({ ...p, [k]: v }); setOk(false); };

  async function save() {
    setErr(undefined);
    try {
      const { fullName, location, goal, headline, email, phone, linkedin, github, education, experience, skills, projects, achievements, certifications, languages, introEn } = p!;
      await api("/api/profile", { method: "PUT", body: { fullName, location, goal, headline, email, phone, linkedin, github, education, experience, skills, projects, achievements, certifications, languages, introEn } });
      setOk(true); mutate();
    } catch (e) { setErr(e); }
  }

  return (
    <div>
      <PageHeader title="Profile & resume" subtitle="Pre-filled from your real resume. Edit anything, and add evidence (links, how a metric was measured). The app never invents experience, achievements, certifications or language levels." actions={<Button onClick={save}>Save profile</Button>} />
      {sp.get("welcome") && <Card className="mb-4 border-accent/40"><p className="text-sm">Welcome! Review your profile, then open <a className="text-accent underline" href="/skill-gap?month=1">the Month 1 diagnostic</a> and <a className="text-accent underline" href="/today">today&apos;s plan</a>.</p></Card>}
      <ErrorText error={err} />{ok && <p className="mb-2 text-sm text-ok">Saved.</p>}
      <Tabs value={tab} onChange={setTab} options={[{ value: "basics", label: "Basics" }, { value: "experience", label: "Experience & education" }, { value: "skills", label: "Skills" }, { value: "projects", label: "Projects" }, { value: "evidence", label: "Achievements, certificates, languages" }, { value: "intros", label: "Introductions" }, { value: "import", label: "Import resume text" }]} />
      {tab === "basics" && (
        <Card>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["fullName", "headline", "location", "email", "phone", "linkedin", "github"] as const).map((k) => <Field key={k} label={k}><Input value={p[k]} onChange={(e) => set(k, e.target.value)} /></Field>)}
            <div className="sm:col-span-2"><Field label="Goal"><Textarea value={p.goal} onChange={(e) => set("goal", e.target.value)} /></Field></div>
          </div>
        </Card>
      )}
      {tab === "experience" && (
        <div className="space-y-4">
          <Card title="Experience"><ListEditor items={p.experience} onChange={(v) => set("experience", v)} blank={{ title: "", company: "", from: "", to: "", bullets: [] }} fields={[{ key: "title", label: "Title" }, { key: "company", label: "Company" }, { key: "from", label: "From (YYYY-MM)" }, { key: "to", label: "To (YYYY-MM)" }, { key: "bullets", label: "Responsibilities / results", multiline: true }]} /></Card>
          <Card title="Education"><ListEditor items={p.education} onChange={(v) => set("education", v)} blank={{ degree: "", institution: "", from: "", to: "", grade: "" }} fields={[{ key: "degree", label: "Degree" }, { key: "institution", label: "Institution" }, { key: "from", label: "From" }, { key: "to", label: "To" }, { key: "grade", label: "Grade" }]} /></Card>
        </div>
      )}
      {tab === "skills" && <Card><ListEditor items={p.skills} onChange={(v) => set("skills", v)} blank={{ category: "", items: [] }} fields={[{ key: "category", label: "Category" }, { key: "items", label: "Skills", multiline: true }]} /></Card>}
      {tab === "projects" && <Card><ListEditor items={p.projects} onChange={(v) => set("projects", v)} blank={{ name: "", description: "", tech: [], evidence: "" }} fields={[{ key: "name", label: "Name" }, { key: "description", label: "Description" }, { key: "tech", label: "Tech", multiline: true }, { key: "evidence", label: "Your contribution & evidence", multiline: true }]} /></Card>}
      {tab === "evidence" && (
        <div className="space-y-4">
          <Card title="Achievements"><ListEditor items={p.achievements} onChange={(v) => set("achievements", v)} blank={{ text: "", evidence: "" }} fields={[{ key: "text", label: "Achievement" }, { key: "evidence", label: "Evidence (how measured, links)", multiline: true }]} /></Card>
          <Card title="Certifications"><ListEditor items={p.certifications} onChange={(v) => set("certifications", v)} blank={{ name: "", issuer: "", evidence: "" }} fields={[{ key: "name", label: "Name" }, { key: "issuer", label: "Issuer" }, { key: "evidence", label: "Certificate link / ID" }]} /></Card>
          <Card title="Languages"><ListEditor items={p.languages} onChange={(v) => set("languages", v)} blank={{ name: "", level: "", evidence: "" }} fields={[{ key: "name", label: "Language" }, { key: "level", label: "Level (only what you can prove)" }, { key: "evidence", label: "Evidence (certificate, test)" }]} /></Card>
        </div>
      )}
      {tab === "intros" && (
        <div className="grid gap-4 @3xl:grid-cols-2">
          <Card title="English introduction"><Textarea className="min-h-96" value={p.introEn} onChange={(e) => set("introEn", e.target.value)} /></Card>
        </div>
      )}
      {tab === "import" && (
        <Card title="Import resume text">
          <p className="mb-2 text-sm text-muted">Paste your resume text (e.g. copied from your PDF). The parser only extracts what is literally present; review the suggestions and apply them selectively. Nothing is overwritten automatically.</p>
          <Textarea className="min-h-60 font-mono text-xs" value={raw} onChange={(e) => setRaw(e.target.value)} />
          <Button className="mt-2" onClick={async () => { setErr(undefined); try { setParsed(await api<Parsed>("/api/profile/import", { body: { text: raw } })); } catch (e) { setErr(e); } }} disabled={raw.trim().length < 20}>Parse</Button>
          {parsed && (
            <div className="mt-4 space-y-2 text-sm">
              {(["email", "phone", "linkedin", "github"] as const).map((k) => parsed[k] && (
                <div key={k} className="flex flex-wrap items-center gap-2">{k}: <code>{parsed[k]}</code><Button size="sm" variant="secondary" onClick={() => set(k, parsed[k]!)}>Use</Button></div>
              ))}
              <div>Skills found: {parsed.skills.map((s) => <Badge key={s} className="mr-1">{s}</Badge>)}
                <Button size="sm" variant="secondary" className="ml-2" onClick={() => {
                  const existing = new Set(p.skills.flatMap((s) => s.items.map((x) => x.toLowerCase())));
                  const add = parsed.skills.filter((s) => !existing.has(s.toLowerCase()));
                  if (add.length) set("skills", [...p.skills, { category: "Imported", items: add }]);
                }}>Add missing skills</Button></div>
              {parsed.achievementLines.length > 0 && <div><div className="font-medium">Lines with metrics (candidate achievements):</div><ul className="list-disc pl-5">{parsed.achievementLines.map((l) => <li key={l}>{l} <button className="text-xs text-accent underline" onClick={() => set("achievements", [...p.achievements, { text: l, evidence: "" }])}>add</button></li>)}</ul></div>}
              {parsed.experienceLines.length > 0 && <details><summary className="cursor-pointer font-medium">Experience section lines</summary><pre className="whitespace-pre-wrap text-xs">{parsed.experienceLines.join("\n")}</pre></details>}
              <p className="text-xs text-muted">Remember to click &quot;Save profile&quot;.</p>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

export default function ProfilePage() {
  return <Suspense><Profile /></Suspense>;
}
