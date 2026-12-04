"use client";
import Link from "next/link";
import { use } from "react";
import { useApi } from "@/lib/client";
import type { DayResponse } from "@/lib/planTypes";
import { DayView } from "@/components/DayView";
import { Card, ErrorText, Loading, PageHeader } from "@/components/ui";
import { prettyDate } from "@/lib/schedule/dates";

type Log = { id: string; title: string; category: string; mandatory: boolean; scheduledMinutes: number; actualMinutes: number; notes: string };

export default function ScheduleDayPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = use(params);
  const { data, error, mutate } = useApi<DayResponse>(`/api/plan?view=day&date=${date}`);
  const { data: logs } = useApi<Log[]>(`/api/tasks?from=${date}&to=${date}`);
  if (error) return <ErrorText error={error} />;
  if (!data) return <Loading />;
  const isPast = date < data.today;
  return (
    <div>
      <PageHeader
        title={`Study plan — ${prettyDate(date)}`}
        actions={
          <div className="flex gap-3 text-sm">
            {data.prev && <Link className="text-accent underline" href={`/schedule/${data.prev}`}>← Previous</Link>}
            <Link className="text-accent underline" href="/schedule">All days</Link>
            {data.next && <Link className="text-accent underline" href={`/schedule/${data.next}`}>Next →</Link>}
          </div>
        }
      />
      {isPast ? (
        <Card title="History (recorded work)">
          {logs?.length ? (
            <ul className="space-y-1 text-sm">
              {logs.map((l) => (
                <li key={l.id}>✓ {l.title} — scheduled {l.scheduledMinutes} min, actual {l.actualMinutes} min {l.mandatory ? "" : "(optional)"}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No tasks were recorded for this day.</p>
          )}
          <p className="mt-2 text-xs text-muted">Unfinished work from past days is not lost — it was moved forward into upcoming days.</p>
        </Card>
      ) : data.day ? (
        <DayView day={data.day} editable={date === data.today} done={date === data.today ? data.doneTaskKeys : undefined} onChange={() => mutate()} />
      ) : (
        <Card><p className="text-sm">No study plan for this date (rest day, day off, or outside the programme).</p></Card>
      )}
    </div>
  );
}
