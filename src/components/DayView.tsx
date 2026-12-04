"use client";
import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import type { DayPlan, PlanTask } from "@/lib/schedule/engine";
import { api } from "@/lib/client";
import { Badge, Card, minutesLabel } from "./ui";
import { prettyDate } from "@/lib/schedule/dates";

const CAT_TONE: Record<string, "accent" | "info" | "ok" | "warn" | "neutral" | "bad"> = {
  technical: "accent", project: "accent", revision: "info", assessment: "warn", english: "ok", career: "ok",
  review: "neutral", language: "accent", language_practice: "info", interview: "warn", optional: "neutral",
};

const DAY_TYPE_LABEL = { regular: "Regular day", weekly_assessment: "Weekly assessment day", monthly_assessment: "Monthly assessment day" };

export function DayHeader({ day }: { day: DayPlan }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
      <Badge tone="accent">Day {day.dayNumber}</Badge>
      <span className="font-medium">{prettyDate(day.date)}</span>
      <Badge>{day.isExtension ? "Extension" : `Month ${day.month}`} · Week {day.weekInMonth || day.week}</Badge>
      <Badge tone={day.phase === "technical" ? "info" : "ok"}>{day.phaseLabel}</Badge>
      {day.dayType !== "regular" && <Badge tone="warn">{DAY_TYPE_LABEL[day.dayType]}</Badge>}
    </div>
  );
}

export function DayTotals({ day }: { day: DayPlan }) {
  const t = day.totals;
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {[
        ["Mandatory study", minutesLabel(t.mandatory)],
        ["Optional extension", minutesLabel(t.optional)],
        ["Breaks (not counted)", minutesLabel(t.breaks)],
        ["Total study", minutesLabel(t.study)],
        ["Unplanned of availability", minutesLabel(Math.max(0, t.remaining))],
      ].map(([k, v]) => (
        <div key={k} className="rounded-md border border-border bg-panel-2 px-3 py-2">
          <div className="text-[11px] text-muted">{k}</div>
          <div className="text-sm font-semibold tabular-nums">{v}</div>
        </div>
      ))}
    </div>
  );
}

export function DayView({ day, editable, done, onChange }: {
  day: DayPlan;
  editable: boolean;
  done?: Record<string, { actualMinutes: number; notes: string }>;
  onChange?: () => unknown;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [actual, setActual] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [optimistic, setOptimistic] = useState<Record<string, boolean>>({});
  const isTaskDone = (key: string) => optimistic[key] ?? !!done?.[key];
  const doneMinutes = day.items.filter((i): i is PlanTask => i.kind === "task" && isTaskDone(i.key) && i.mandatory).reduce((a, i) => a + i.minutes, 0);

  async function toggle(task: PlanTask, value: boolean) {
    setBusy(task.key);
    setError(null);
    setOptimistic((o) => ({ ...o, [task.key]: value }));
    try {
      const raw = actual[task.key];
      await api("/api/tasks", { body: { date: day.date, taskKey: task.key, done: value, actualMinutes: raw ? Number(raw) : undefined } });
      await onChange?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setOptimistic((o) => {
        const { [task.key]: _removed, ...rest } = o;
        void _removed;
        return rest;
      });
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      <DayHeader day={day} />
      <Card>
        <div className="text-xs text-muted">Daily learning objective</div>
        <div className="mt-1 font-medium">{day.objective}</div>
        <div className="mt-3"><DayTotals day={day} /></div>
        {editable && (
          <div className="mt-3 text-sm text-muted">
            Mandatory completed: <span className="font-medium text-fg">{minutesLabel(doneMinutes)}</span> of {minutesLabel(day.totals.mandatory)} · remaining {minutesLabel(day.totals.mandatory - doneMinutes)}
          </div>
        )}
      </Card>
      {error && <p className="text-sm text-bad">{error}</p>}
      <ol className="space-y-2">
        {day.items.map((it) => {
          if (it.kind === "break") {
            return (
              <li key={it.key} className="flex items-center gap-3 rounded-md border border-dashed border-border px-3 py-2 text-sm text-muted">
                <span className="w-28 shrink-0 font-mono text-xs">{it.start}–{it.end}</span>
                <span>☕ {it.title} · {it.minutes} min</span>
              </li>
            );
          }
          const isDone = isTaskDone(it.key);
          return (
            <li key={it.key} className={clsx("rounded-lg border bg-panel p-3", it.mandatory ? "border-border" : "border-dashed border-border", isDone && "opacity-70")}>
              <div className="flex flex-wrap items-start gap-3">
                {editable && (
                  <input
                    type="checkbox"
                    aria-label={`Mark ${it.title} complete`}
                    className="mt-1 h-4 w-4 accent-[var(--accent)]"
                    checked={isDone}
                    disabled={busy === it.key}
                    onChange={(e) => toggle(it, e.target.checked)}
                  />
                )}
                <div className="w-28 shrink-0 font-mono text-xs text-muted">{it.start}–{it.end}<div>{it.minutes} min</div></div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={it.mandatory ? "accent" : "neutral"}>{it.mandatory ? "Mandatory" : "Optional"}</Badge>
                    <Badge tone={CAT_TONE[it.category] ?? "neutral"}>{it.category.replace("_", " ")}</Badge>
                    {isDone && <Badge tone="ok">Done{done?.[it.key]?.actualMinutes !== undefined ? ` · actual ${done[it.key]!.actualMinutes} min` : ""}</Badge>}
                  </div>
                  <div className={clsx("mt-1 font-medium", isDone && "line-through")}>{it.title}</div>
                  <div className="mt-1 text-sm text-muted"><span className="font-medium text-fg">Objective:</span> {it.objective}</div>
                  <div className="mt-0.5 text-sm text-muted"><span className="font-medium text-fg">Completion criteria:</span> {it.completion}</div>
                  {it.deliverable && <div className="mt-0.5 text-sm text-muted"><span className="font-medium text-fg">Deliverable:</span> {it.deliverable}</div>}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {it.link && <Link href={it.link} className="text-sm text-accent underline">Open {it.topicId ? "lesson" : "activity"} →</Link>}
                    {editable && !isDone && (
                      <label className="flex items-center gap-1 text-xs text-muted">
                        Actual minutes
                        <input
                          inputMode="numeric"
                          className="h-7 w-16 rounded border border-border bg-panel px-1.5 text-xs"
                          placeholder={String(it.minutes)}
                          value={actual[it.key] ?? ""}
                          onChange={(e) => setActual({ ...actual, [it.key]: e.target.value.replace(/\D/g, "") })}
                        />
                      </label>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <Card>
        <div className="text-sm"><span className="font-medium">Expected deliverable:</span> {day.deliverable}</div>
        <div className="mt-1 text-sm"><span className="font-medium">Revision recommendation:</span> {day.revisionRecommendation}</div>
      </Card>
    </div>
  );
}
