"use client";
import { useEffect, useState } from "react";
import { api, useApi } from "@/lib/client";
import { Button, Card, Empty, ErrorText, Field, Input, PageHeader, Textarea } from "@/components/ui";
import { MermaidView } from "@/components/MermaidView";

type Diagram = { id: string; title: string; source: string; notes: string; updatedAt: string };

const TEMPLATES: Record<string, string> = {
  Flowchart: "flowchart LR\n  Client --> API[API service]\n  API --> DB[(PostgreSQL)]\n  API --> Cache[(Redis)]",
  Sequence: "sequenceDiagram\n  participant U as User\n  participant A as API\n  participant P as Payment\n  U->>A: POST /bookings\n  A->>P: charge (idempotency key)\n  P-->>A: ok\n  A-->>U: 201 Created",
  "ER diagram": "erDiagram\n  STUDENT ||--o{ ENROLMENT : has\n  CLASS ||--o{ ENROLMENT : includes\n  STUDENT {\n    string id\n    string name\n  }",
  "State machine": "stateDiagram-v2\n  [*] --> Pending\n  Pending --> Confirmed: payment ok\n  Pending --> Cancelled: timeout\n  Confirmed --> [*]",
};

export default function DiagramsPage() {
  const { data, error, mutate } = useApi<Diagram[]>("/api/resources/diagrams");
  const [sel, setSel] = useState<Diagram | null>(null);
  const [title, setTitle] = useState("New diagram");
  const [source, setSource] = useState(TEMPLATES.Flowchart!);
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState<unknown>();
  useEffect(() => { if (sel) { setTitle(sel.title); setSource(sel.source); setNotes(sel.notes); } }, [sel]);

  async function save() {
    setErr(undefined);
    try {
      if (sel) await api(`/api/resources/diagrams/${sel.id}`, { method: "PATCH", body: { title, source, notes } });
      else { const d = await api<Diagram>("/api/resources/diagrams", { body: { title, source, notes } }); setSel(d); }
      mutate();
    } catch (e) { setErr(e); }
  }

  return (
    <div>
      <PageHeader title="Architecture diagram workspace" subtitle="Write diagrams as Mermaid code (version-friendly, interview-friendly). Rendering is live; diagrams are saved to your account." />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @3xl:grid-cols-[220px_minmax(0,1fr)]">
        <Card title="Saved" actions={<Button size="sm" variant="secondary" onClick={() => { setSel(null); setTitle("New diagram"); setSource(TEMPLATES.Flowchart!); setNotes(""); }}>New</Button>}>
          {error && <ErrorText error={error} />}
          {data?.length ? (
            <ul className="space-y-1">{data.map((d) => <li key={d.id}><button className={`w-full truncate rounded px-2 py-1 text-left text-sm ${sel?.id === d.id ? "bg-accent/10" : "hover:bg-panel-2"}`} onClick={() => setSel(d)}>{d.title}</button></li>)}</ul>
          ) : <Empty>No diagrams yet.</Empty>}
        </Card>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">{Object.keys(TEMPLATES).map((k) => <Button key={k} size="sm" variant="ghost" onClick={() => setSource(TEMPLATES[k]!)}>{k} template</Button>)}</div>
          <Field label="Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <div className="grid gap-3 xl:grid-cols-2">
            <Textarea className="min-h-80 font-mono text-xs" value={source} onChange={(e) => setSource(e.target.value)} aria-label="Mermaid source" />
            <MermaidView source={source} />
          </div>
          <Field label="Notes (decisions, trade-offs)"><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
          <ErrorText error={err} />
          <div className="flex gap-2">
            <Button onClick={save}>Save</Button>
            {sel && <Button variant="danger" onClick={async () => { if (confirm("Delete this diagram?")) { await api(`/api/resources/diagrams/${sel.id}`, { method: "DELETE" }); setSel(null); mutate(); } }}>Delete</Button>}
          </div>
        </div>
      </div>
    </div>
  );
}
