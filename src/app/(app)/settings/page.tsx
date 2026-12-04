"use client";
import { useEffect, useState } from "react";
import { api, useApi } from "@/lib/client";
import { Badge, Button, Card, ErrorText, Field, Input, Loading, PageHeader, Select } from "@/components/ui";
import { ThemeToggle } from "@/components/Shell";
import { WEEKDAYS } from "@/lib/schedule/dates";
import { VoiceSettings } from "@/components/VoiceSettings";

type S = { programStart: string; startTime: string; timezone: string; dailyMinutes: number; restDay: number; breakMinutes: number };
type Avail = { id: string; date: string; minutes: number; note: string };
const TIMEZONES = ["Asia/Kolkata", "Europe/Berlin", "Europe/Vienna", "Europe/Zurich", "Europe/London", "UTC"];

export default function SettingsPage() {
  const { data, mutate } = useApi<{ settings: S; ai: { enabled: boolean; provider: string; model: string | null } }>("/api/settings");
  const { data: avail, mutate: mutateAvail } = useApi<Avail[]>("/api/availability");
  const [s, setS] = useState<S | null>(null);
  const [err, setErr] = useState<unknown>();
  const [ok, setOk] = useState(false);
  const [day, setDay] = useState({ date: "", minutes: "0", note: "" });
  const [dayErr, setDayErr] = useState<unknown>();
  useEffect(() => { if (data) setS(data.settings); }, [data]);
  if (!s || !data) return <Loading />;
  const optional = s.dailyMinutes - 240;

  async function save() {
    setErr(undefined); setOk(false);
    try { await api("/api/settings", { method: "PUT", body: s }); setOk(true); mutate(); } catch (e) { setErr(e); }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Settings" subtitle="Changes re-calculate the whole schedule. Completed work is never lost." />
      <Card title="Study schedule">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Programme start date" hint="Day 1 of the 10-month programme."><Input type="date" value={s.programStart} onChange={(e) => setS({ ...s, programStart: e.target.value })} /></Field>
          <Field label="Afternoon start time" hint="Between 12:00 and 17:59."><Input type="time" value={s.startTime} onChange={(e) => setS({ ...s, startTime: e.target.value })} /></Field>
          <Field label="Time zone"><Select value={s.timezone} onChange={(e) => setS({ ...s, timezone: e.target.value })}>{[...new Set([s.timezone, ...TIMEZONES])].map((t) => <option key={t}>{t}</option>)}</Select></Field>
          <Field label="Rest day" hint={s.restDay < 0 ? "Studying every day: weeks run Mon–Sun, revision round 2 + weekly test on Sunday." : "Weeks end the day before the rest day."}><Select value={s.restDay} onChange={(e) => setS({ ...s, restDay: Number(e.target.value) })}><option value={-1}>No rest day (study 7 days a week)</option>{WEEKDAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</Select></Field>
          <Field label={`Daily availability: ${Math.floor(s.dailyMinutes / 60)} h ${s.dailyMinutes % 60 ? `${s.dailyMinutes % 60} min` : ""}`} hint={`240 min mandatory + ${optional} min optional extension. Weekly: ${(s.restDay < 0 ? 7 : 6) * 4} h mandatory + ${((s.restDay < 0 ? 7 : 6) * optional) / 60} h optional.`}>
            <input type="range" min={240} max={360} step={15} className="w-full" value={s.dailyMinutes} onChange={(e) => setS({ ...s, dailyMinutes: Number(e.target.value) })} />
          </Field>
          <Field label="Break length (minutes)" hint="Breaks are labelled separately and never counted as study time."><Input type="number" min={0} max={30} value={s.breakMinutes} onChange={(e) => setS({ ...s, breakMinutes: Number(e.target.value) })} /></Field>
        </div>
        <ErrorText error={err} />
        <div className="mt-3 flex items-center gap-2"><Button onClick={save}>Save settings</Button>{ok && <span className="text-xs text-ok">Saved — schedule recalculated.</span>}</div>
      </Card>
      <Card title="Availability for specific dates">
        <p className="mb-2 text-sm text-muted">Mark a day off (0) or set 4–6 hours for a single date. Days off shift the plan forward without overloading other days.</p>
        <div className="grid gap-2 sm:grid-cols-[160px_200px_1fr_auto]">
          <Input type="date" value={day.date} onChange={(e) => setDay({ ...day, date: e.target.value })} />
          <Select value={day.minutes} onChange={(e) => setDay({ ...day, minutes: e.target.value })}>
            <option value="0">Day off (0)</option>{[240, 255, 270, 285, 300, 315, 330, 345, 360].map((m) => <option key={m} value={m}>{m / 60} h ({m} min)</option>)}
          </Select>
          <Input placeholder="Note (optional)" value={day.note} onChange={(e) => setDay({ ...day, note: e.target.value })} />
          <Button onClick={async () => { setDayErr(undefined); try { await api("/api/availability", { method: "PUT", body: { date: day.date, minutes: Number(day.minutes), note: day.note } }); mutateAvail(); setDay({ date: "", minutes: "0", note: "" }); } catch (e) { setDayErr(e); } }} disabled={!day.date}>Set</Button>
        </div>
        <ErrorText error={dayErr} />
        <ul className="mt-3 divide-y divide-border text-sm">
          {(avail ?? []).map((a) => (
            <li key={a.id} className="flex items-center justify-between py-1.5">
              <span>{a.date} — {a.minutes === 0 ? "Day off" : `${a.minutes} min`} {a.note && <span className="text-muted">({a.note})</span>}</span>
              <Button size="sm" variant="ghost" onClick={async () => { await api(`/api/availability?date=${a.date}`, { method: "DELETE" }); mutateAvail(); }}>Remove</Button>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="AI instructor">
        <div className="flex items-center gap-2 text-sm">Status: {data.ai.enabled ? <Badge tone="ok">Enabled · {data.ai.provider} · {data.ai.model}</Badge> : <Badge tone="warn">Not configured</Badge>}</div>
        <p className="mt-2 text-sm text-muted">Configured on the server via environment variables (<code>OPENAI_API_KEY</code>, optional <code>OPENAI_MODEL</code>). Keys are never sent to the browser. Without AI, lessons, quizzes, coding tests, static reviews and tracking all work.</p>
      </Card>
      <VoiceSettings />
      <Card title="Appearance"><ThemeToggle /></Card>
    </div>
  );
}
