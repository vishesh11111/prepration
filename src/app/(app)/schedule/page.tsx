"use client";
import Link from "next/link";
import { useState } from "react";
import { useApi } from "@/lib/client";
import type { SummaryResponse } from "@/lib/planTypes";
import { Badge, Card, ErrorText, Loading, PageHeader, Tabs, minutesLabel } from "@/components/ui";
import { prettyDate } from "@/lib/schedule/dates";
import { MONTHS } from "@/content/curriculum";

export default function SchedulePage() {
  const [mode, setMode] = useState<"live" | "original">("live");
  const { data, error } = useApi<SummaryResponse>(`/api/plan?view=summary${mode === "original" ? "&original=1" : ""}`);
  const [openMonth, setOpenMonth] = useState<number | null>(null);
  if (error) return <ErrorText error={error} />;
  if (!data) return <Loading />;
  const months = [...new Set(data.days.map((d) => d.month))];
  const current = openMonth ?? data.currentMonth;

  return (
    <div>
      <PageHeader
        title="Day-by-day schedule"
        subtitle={`${data.days.length} study days${mode === "live" ? " from today" : ""} · programme ${prettyDate(data.settings.programStart)} → ${prettyDate(data.programmeEnd)}${data.extensionDays ? ` · +${data.extensionDays} extension days` : ""}. Every day: 240 min mandatory, optional up to 120 min.`}
      />
      <Tabs value={mode} onChange={setMode} options={[{ value: "live", label: "Live plan (re-flowed from today)" }, { value: "original", label: "Original plan (from day 1)" }]} />
      <div className="space-y-3">
        {months.map((m) => {
          const days = data.days.filter((d) => d.month === m);
          const def = MONTHS.find((x) => x.n === m);
          const weeks = [...new Set(days.map((d) => d.week))];
          const open = current === m;
          return (
            <Card key={m}>
              <button className="flex w-full flex-wrap items-center justify-between gap-2 text-left" onClick={() => setOpenMonth(open ? -1 : m)} aria-expanded={open}>
                <span className="font-medium">{m === 11 ? "Extension" : `Month ${m}`}: {def?.title ?? "Additional learning based on progress"}</span>
                <span className="flex gap-2 text-xs text-muted">
                  <Badge tone={def?.phase === "language" || m === 11 ? "ok" : "info"}>{def?.phase === "language" || m === 11 ? "English focus" : "Technical focus"}</Badge>
                  {days.length} days · {minutesLabel(days.reduce((a, d) => a + d.mandatory, 0))} mandatory
                </span>
              </button>
              {open && (
                <div className="mt-3 space-y-3">
                  {weeks.map((w) => {
                    const wd = days.filter((d) => d.week === w);
                    return (
                      <div key={w}>
                        <div className="mb-1 text-xs font-semibold text-muted">
                          Programme week {w} · {minutesLabel(wd.reduce((a, d) => a + d.mandatory, 0))} mandatory + {minutesLabel(wd.reduce((a, d) => a + d.optional, 0))} optional
                        </div>
                        <ul className="divide-y divide-border rounded-md border border-border">
                          {wd.map((d) => (
                            <li key={d.date}>
                              <Link href={`/schedule/${d.date}`} className="flex flex-wrap items-center gap-2 px-3 py-2 text-sm hover:bg-panel-2">
                                <span className="w-16 font-mono text-xs text-muted">Day {d.dayNumber}</span>
                                <span className="w-36 text-xs">{prettyDate(d.date)}</span>
                                {d.date === data.today && <Badge tone="accent">Today</Badge>}
                                {d.dayType !== "regular" && <Badge tone="warn">{d.dayType === "weekly_assessment" ? "Weekly test" : "Monthly test"}</Badge>}
                                <span className="min-w-0 flex-1 truncate">{d.objective}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
