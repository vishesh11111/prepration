"use client";
import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import { useApi } from "@/lib/client";
import type { WeekResponse } from "@/lib/planTypes";
import { Badge, Button, Card, ErrorText, Loading, PageHeader, minutesLabel } from "@/components/ui";
import { addDays, prettyDate } from "@/lib/schedule/dates";

export default function TimetablePage() {
  const [anchor, setAnchor] = useState<string | null>(null);
  const { data, error } = useApi<WeekResponse>(`/api/plan?view=week${anchor ? `&date=${anchor}` : ""}`);
  if (error) return <ErrorText error={error} />;
  if (!data) return <Loading />;
  const first = data.days[0]?.date ?? data.today;
  return (
    <div>
      <PageHeader
        title="Weekly timetable"
        subtitle={data.totals ? `Programme week ${data.week}: ${data.totals.studyDays} study days · ${minutesLabel(data.totals.mandatory)} mandatory (target 24 h) · ${minutesLabel(data.totals.optional)} optional (max 12 h)` : "No study days in this week."}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setAnchor(addDays(first, -7))} disabled={first <= data.today}>← Previous week</Button>
            <Button variant="secondary" size="sm" onClick={() => setAnchor(null)}>This week</Button>
            <Button variant="secondary" size="sm" onClick={() => setAnchor(addDays(first, 7))}>Next week →</Button>
          </>
        }
      />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {data.days.map((d) => (
          <Card key={d.date} className={clsx(d.date === data.today && "border-accent")} title={<Link href={`/schedule/${d.date}`} className="hover:underline">{prettyDate(d.date)} · Day {d.dayNumber}</Link>} actions={d.dayType !== "regular" ? <Badge tone="warn">{d.dayType === "weekly_assessment" ? "Weekly test" : "Monthly test"}</Badge> : undefined}>
            <ul className="space-y-1 text-xs">
              {d.items.map((i) => (
                <li key={i.key} className={clsx("flex gap-2", i.kind === "break" && "text-muted", i.kind === "task" && !i.mandatory && "text-muted italic")}>
                  <span className="w-24 shrink-0 font-mono">{i.start}–{i.end}</span>
                  <span className="min-w-0">{i.kind === "break" ? "Break" : i.title}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 text-xs text-muted">{minutesLabel(d.totals.mandatory)} mandatory · {minutesLabel(d.totals.optional)} optional · {d.totals.breaks} min breaks</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
