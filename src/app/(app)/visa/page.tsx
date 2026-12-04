"use client";
import { useState } from "react";
import { api, useApi } from "@/lib/client";
import { OFFICIAL_SOURCES, VISA_CHECKLIST } from "@/content/career";
import { Badge, Button, Card, Input, PageHeader, Textarea } from "@/components/ui";

type Item = { itemId: string; done: boolean; notes: string; verifiedAt: string };

export default function VisaPage() {
  const { data, mutate } = useApi<Item[]>("/api/visa");
  const get = (id: string) => data?.find((d) => d.itemId === id);
  const groups = [...new Set(VISA_CHECKLIST.map((v) => v.group))];
  const today = new Date().toISOString().slice(0, 10);

  async function update(itemId: string, patch: Partial<Item>) {
    await api("/api/visa", { method: "PUT", body: { itemId, ...patch } });
    mutate();
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Visa & document preparation" subtitle="This page does not state visa rules, salary thresholds or eligibility as facts — they change every year. Read each official source yourself and record when you verified it. Nothing here guarantees a visa or a job." />
      <Card className="border-warn/40">
        <p className="text-sm">The official pages could not be read automatically when this app was built, so <strong>no figures are pre-filled</strong>. Every source below shows &quot;Not yet verified&quot; until you open it, read it and record the date and your notes (e.g. the current salary threshold exactly as stated, with its year).</p>
      </Card>
      <Card title="Official sources">
        <ul className="space-y-3">
          {OFFICIAL_SOURCES.map((s) => {
            const rec = get(`src:${s.id}`);
            return (
              <li key={s.id} className="rounded-md border border-border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent underline">{s.title}</a>
                  {rec?.verifiedAt ? <Badge tone="ok">Last verified {rec.verifiedAt}</Badge> : <Badge tone="warn">Not yet verified</Badge>}
                </div>
                <div className="text-xs text-muted">{s.publisher} · {s.url}</div>
                <div className="mt-1 text-sm text-muted">Covers: {s.covers}</div>
                <SourceNotes key={rec?.notes ?? "none"} initial={rec?.notes ?? ""} onSave={(notes) => update(`src:${s.id}`, { notes, verifiedAt: today })} />
              </li>
            );
          })}
        </ul>
      </Card>
      {groups.map((g) => (
        <Card key={g} title={g}>
          <ul className="space-y-2">
            {VISA_CHECKLIST.filter((v) => v.group === g).map((v) => {
              const rec = get(v.id);
              const src = OFFICIAL_SOURCES.find((s) => s.id === v.sourceId);
              return (
                <li key={v.id} className="rounded-md border border-border p-2">
                  <label className="flex items-start gap-2 text-sm">
                    <input type="checkbox" className="mt-1" checked={!!rec?.done} onChange={(e) => update(v.id, { done: e.target.checked })} />
                    <span><span className="font-medium">{v.title}</span>{v.detail && <span className="block text-xs text-muted">{v.detail}</span>}{src && <a className="text-xs text-accent underline" href={src.url} target="_blank" rel="noopener noreferrer">Source: {src.title}</a>}</span>
                  </label>
                  <NotesInput key={rec?.notes ?? "none"} initial={rec?.notes ?? ""} onSave={(notes) => update(v.id, { notes })} />
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
    </div>
  );
}

function SourceNotes({ initial, onSave }: { initial: string; onSave: (n: string) => void }) {
  const [v, setV] = useState(initial);
  return (
    <div className="mt-2">
      <Textarea className="min-h-16 text-xs" value={v} onChange={(e) => setV(e.target.value)} placeholder="What the official page says (copy figures exactly, with their year)…" />
      <Button size="sm" variant="secondary" className="mt-1" onClick={() => onSave(v)}>Save notes & mark verified today</Button>
    </div>
  );
}

function NotesInput({ initial, onSave }: { initial: string; onSave: (n: string) => void }) {
  const [v, setV] = useState(initial);
  return <Input className="mt-1 h-8 text-xs" value={v} onChange={(e) => setV(e.target.value)} onBlur={() => v !== initial && onSave(v)} placeholder="Notes (saved when you leave the field)" />;
}
