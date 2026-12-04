"use client";
import { useState } from "react";
import { api, useApi } from "@/lib/client";
import { JOB_STATUSES } from "@/content/career";
import { Badge, Button, Card, Empty, ErrorText, Field, Input, PageHeader, Select, Textarea } from "@/components/ui";

type App = { id: string; company: string; role: string; city: string; language: string; url: string; source: string; status: string; appliedAt: string; nextAction: string; nextDate: string; contact: string; salary: string; notes: string; updatedAt: string };
const blank = { company: "", role: "", city: "", language: "English", url: "", source: "", status: "researching", appliedAt: "", nextAction: "", nextDate: "", contact: "", salary: "", notes: "" };

export default function JobsPage() {
  const { data, mutate } = useApi<App[]>("/api/resources/applications");
  const [form, setForm] = useState<typeof blank & { id?: string }>(blank);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [err, setErr] = useState<unknown>();
  const list = (data ?? []).filter((a) => filter === "all" || a.status === filter);
  const counts = Object.fromEntries(JOB_STATUSES.map((s) => [s, (data ?? []).filter((a) => a.status === s).length]));

  async function save() {
    setErr(undefined);
    try {
      const { id, ...body } = form;
      if (id) await api(`/api/resources/applications/${id}`, { method: "PATCH", body });
      else await api("/api/resources/applications", { body });
      setForm(blank); setOpen(false); mutate();
    } catch (e) { setErr(e); }
  }

  return (
    <div>
      <PageHeader title="Germany job application tracker" subtitle="Record only real openings you found, with the link and date. Track status, next actions and follow-ups." actions={<Button onClick={() => { setForm(blank); setOpen(true); }}>+ Add application</Button>} />
      <div className="mb-4 flex flex-wrap gap-1">
        <Button size="sm" variant={filter === "all" ? "primary" : "secondary"} onClick={() => setFilter("all")}>All ({data?.length ?? 0})</Button>
        {JOB_STATUSES.map((s) => <Button key={s} size="sm" variant={filter === s ? "primary" : "secondary"} onClick={() => setFilter(s)}>{s.replace("_", " ")} ({counts[s]})</Button>)}
      </div>
      {open && (
        <Card className="mb-4" title={form.id ? "Edit application" : "New application"}>
          <div className="grid gap-3 sm:grid-cols-3">
            {(["company", "role", "city", "url", "source", "contact", "salary", "nextAction"] as const).map((k) => <Field key={k} label={k === "salary" ? "Salary info (with source)" : k === "nextAction" ? "Next action" : k}><Input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></Field>)}
            <Field label="Language"><Select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}><option>English</option><option>German</option><option>English + German</option></Select></Field>
            <Field label="Status"><Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{JOB_STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</Select></Field>
            <Field label="Applied on"><Input type="date" value={form.appliedAt} onChange={(e) => setForm({ ...form, appliedAt: e.target.value })} /></Field>
            <Field label="Next action date"><Input type="date" value={form.nextDate} onChange={(e) => setForm({ ...form, nextDate: e.target.value })} /></Field>
            <div className="sm:col-span-3"><Field label="Notes"><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field></div>
          </div>
          <ErrorText error={err} />
          <div className="mt-3 flex gap-2"><Button onClick={save} disabled={!form.company || !form.role}>Save</Button><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button></div>
        </Card>
      )}
      {!list.length ? <Empty>No applications yet. Research target employers in <a className="text-accent underline" href="/career">Germany job prep</a>.</Empty> : (
        <div className="overflow-x-auto rounded-lg border border-border bg-panel">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-panel-2 text-left text-xs text-muted"><tr><th className="p-2">Company / role</th><th>City</th><th>Language</th><th>Status</th><th>Applied</th><th>Next action</th><th /></tr></thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id} className="border-t border-border">
                  <td className="p-2"><div className="font-medium">{a.company}</div><div className="text-xs text-muted">{a.url ? <a className="underline" href={a.url} target="_blank" rel="noopener noreferrer">{a.role}</a> : a.role}</div></td>
                  <td>{a.city}</td><td>{a.language}</td>
                  <td><Badge tone={a.status === "offer" ? "ok" : a.status === "rejected" ? "bad" : "info"}>{a.status.replace("_", " ")}</Badge></td>
                  <td className="text-xs">{a.appliedAt}</td>
                  <td className="text-xs">{a.nextAction}{a.nextDate && <div className="text-muted">{a.nextDate}</div>}</td>
                  <td className="whitespace-nowrap pr-2 text-right">
                    <Button size="sm" variant="ghost" onClick={() => { setForm({ ...blank, ...a }); setOpen(true); }}>Edit</Button>
                    <Button size="sm" variant="ghost" className="text-bad" onClick={async () => { if (confirm(`Delete ${a.company}?`)) { await api(`/api/resources/applications/${a.id}`, { method: "DELETE" }); mutate(); } }}>Delete</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
