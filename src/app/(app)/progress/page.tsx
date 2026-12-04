"use client";
import Link from "next/link";
import { useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useApi } from "@/lib/client";
import { Badge, Button, Card, ErrorText, Loading, PageHeader, ProgressBar, Stat, Tabs, minutesLabel } from "@/components/ui";
import { Markdown } from "@/components/Markdown";
import { SaveToNotebook } from "@/components/SaveToNotebook";

type Report = {
  today: string; progressPercent: number; behind: number; programmeEnd: string; lastDay: string | null; extensionDays: number;
  totals: { scheduledDone: number; actualLogged: number; timer: number; breaks: number; studyDays: number; tasks: number };
  daily: { date: string; scheduled: number; actual: number; timer: number; tasks: number }[];
  levelCounts: Record<string, number>; levelLabels: Record<string, string>;
  perMonth: { month: number; title: string; total: number; competent: number; interviewReady: number; needsRevision: number }[];
  weak: { id: string; title: string; score: number }[];
  quizzes: { date: string; quizId: string; kind: string; percent: number }[];
  interviews: { date: string; kind: string; score: number; title: string }[];
  career: { cvEn: boolean; linkedin: boolean; coverLetters: number; applications: number; interviewsStage: number; offers: number; mockInterviews: number };
  projects: { milestonesDone: number }; speaking: number; flashcards: number; readiness: number; aiReport?: string;
};

const axis = { stroke: "var(--muted)", fontSize: 11 };
const tooltipStyle = { background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 6, color: "var(--fg)", fontSize: 12 };

export default function ProgressPage() {
  const [ai, setAi] = useState(false);
  const { data, error, isLoading } = useApi<Report>(`/api/progress${ai ? "?ai=1" : ""}`);
  const [view, setView] = useState<"chart" | "table">("chart");
  if (error) return <ErrorText error={error} />;
  if (!data) return <Loading />;
  const daily = data.daily.slice(-30);
  const quizzes = data.quizzes.slice(-30).map((q) => ({ ...q, label: new Date(q.date).toLocaleDateString() }));

  return (
    <div className="space-y-4">
      <PageHeader title="Progress tracking" subtitle="Scheduled time (from ticked tasks), your logged actual time and timer time are tracked separately. Missed days never erase progress." actions={<Button variant="secondary" onClick={() => setAi(true)} disabled={isLoading}>Generate AI report</Button>} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Curriculum completed" value={`${data.progressPercent}%`} />
        <Stat label="Behind original plan" value={data.behind ? minutesLabel(data.behind) : "On track"} hint={data.lastDay ? `plan ends ${data.lastDay}` : undefined} />
        <Stat label="Scheduled minutes done" value={minutesLabel(data.totals.scheduledDone)} hint={`${data.totals.tasks} tasks`} />
        <Stat label="Actual time" value={minutesLabel(data.totals.actualLogged)} hint={`timer ${minutesLabel(data.totals.timer)} · breaks ${minutesLabel(data.totals.breaks)}`} />
      </div>
      {data.aiReport && (
        <Card title="AI progress report" actions={
          <SaveToNotebook size="xs" section="Progress report" saveKey={`progress:${new Date().toISOString().slice(0, 10)}`} tags={["progress"]} label="Save to notebook"
            items={[{ q: `Weekly progress report (${new Date().toLocaleDateString("en-IN", { dateStyle: "medium" })})`, a: data.aiReport }]} />
        }><Markdown text={data.aiReport} /></Card>
      )}

      <Card title="Study minutes per day — last 30 recorded days" actions={<Tabs value={view} onChange={setView} options={[{ value: "chart", label: "Chart" }, { value: "table", label: "Table" }]} />}>
        {!daily.length ? <p className="text-sm text-muted">No recorded study yet. Tick tasks in <Link className="text-accent underline" href="/today">Today&apos;s plan</Link>.</p> : view === "chart" ? (
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={daily} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="var(--grid)" vertical={false} />
                <XAxis dataKey="date" tick={axis} tickLine={false} axisLine={false} />
                <YAxis tick={axis} tickLine={false} axisLine={false} unit=" m" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="scheduled" name="Scheduled minutes completed" stroke="var(--series-1)" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="actual" name="Actual minutes logged" stroke="var(--series-2)" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <table className="w-full text-sm"><thead><tr className="text-left text-muted"><th>Date</th><th>Scheduled</th><th>Actual</th><th>Timer</th><th>Tasks</th></tr></thead>
            <tbody>{daily.map((d) => <tr key={d.date} className="border-t border-border"><td>{d.date}</td><td>{d.scheduled}</td><td>{d.actual}</td><td>{d.timer}</td><td>{d.tasks}</td></tr>)}</tbody></table>
        )}
      </Card>

      <Card title="Quiz scores (%)" actions={<Tabs value={view} onChange={setView} options={[{ value: "chart", label: "Chart" }, { value: "table", label: "Table" }]} />}>
        {!quizzes.length ? <p className="text-sm text-muted">No quizzes yet.</p> : view === "chart" ? (
          <div className="h-56">
            <ResponsiveContainer>
              <LineChart data={quizzes} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="var(--grid)" vertical={false} />
                <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} tick={axis} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v}%`, "Score"]} labelFormatter={(_, p) => (p?.[0]?.payload as { quizId?: string })?.quizId ?? ""} />
                <Line type="monotone" dataKey="percent" name="Score" stroke="var(--series-1)" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <table className="w-full text-sm"><thead><tr className="text-left text-muted"><th>Date</th><th>Quiz</th><th>Score</th></tr></thead>
            <tbody>{quizzes.map((q, i) => <tr key={i} className="border-t border-border"><td>{q.label}</td><td>{q.quizId}</td><td>{q.percent}%</td></tr>)}</tbody></table>
        )}
      </Card>

      <div className="grid gap-4 @3xl:grid-cols-2">
        <Card title="Mastery by month (competent or better)">
          <div className="space-y-2">
            {data.perMonth.map((m) => (
              <div key={m.month}>
                <div className="flex justify-between text-xs"><span>M{m.month} · {m.title}</span><span className="tabular-nums text-muted">{m.competent}/{m.total}{m.needsRevision ? ` · ${m.needsRevision} need revision` : ""}</span></div>
                <ProgressBar value={(m.competent / m.total) * 100} tone="ok" />
              </div>
            ))}
          </div>
        </Card>
        <Card title="Mastery levels">
          <table className="w-full text-sm"><tbody>{Object.entries(data.levelLabels).map(([k, l]) => <tr key={k} className="border-t border-border first:border-0"><td className="py-1">{l}</td><td className="text-right tabular-nums">{data.levelCounts[k] ?? 0}</td></tr>)}</tbody></table>
          <div className="mt-4 text-sm font-medium">Weak topics</div>
          {data.weak.length ? <ul className="mt-1 space-y-0.5 text-sm">{data.weak.map((w) => <li key={w.id}><Link className="text-accent underline" href={`/lessons/${w.id}`}>{w.title}</Link> <span className="text-muted">{w.score}%</span></li>)}</ul> : <p className="text-sm text-muted">None detected.</p>}
        </Card>
        <Card title="Career readiness" actions={<Badge tone="accent">{data.readiness}/100</Badge>}>
          <ul className="space-y-1 text-sm">
            <li>English CV: {data.career.cvEn ? "✓" : "—"} · LinkedIn profile: {data.career.linkedin ? "✓" : "—"} · Cover letters: {data.career.coverLetters}</li>
            <li>Applications tracked: {data.career.applications} · in interview stages: {data.career.interviewsStage} · offers: {data.career.offers}</li>
            <li>Mock interviews: {data.career.mockInterviews} · project milestones done: {data.projects.milestonesDone}</li>
            <li>Speaking/writing samples: {data.speaking} · flashcards started: {data.flashcards}</li>
          </ul>
          <p className="mt-2 text-xs text-muted">Weighted checklist: technical mastery 40, English mastery 20, project milestones 15, mock interviews 10, documents 10, applications 5. It measures preparation, not hiring probability.</p>
        </Card>
        <Card title="Interview results">
          {data.interviews.length ? <ul className="space-y-1 text-sm">{data.interviews.slice(-10).map((i, j) => <li key={j} className="flex justify-between"><span>{i.title} <span className="text-xs text-muted">{new Date(i.date).toLocaleDateString()}</span></span><span className="tabular-nums">{i.score}/100</span></li>)}</ul> : <p className="text-sm text-muted">No mock interviews yet.</p>}
        </Card>
      </div>
    </div>
  );
}
