"use client";
import { useEffect, useState } from "react";
import { api, useApi } from "@/lib/client";
import { Button, Card, minutesLabel } from "./ui";

type Sessions = { totals: { study: number; break: number; optional: number }; open: { id: string; kind: string; startedAt: string } | null };

/** Actual-time tracker (separate from scheduled minutes). */
export function StudyTimer() {
  const { data, mutate } = useApi<Sessions>("/api/sessions");
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);
  const running = data?.open ? Math.round((now - new Date(data.open.startedAt).getTime()) / 60000) : 0;

  async function act(action: "start" | "stop", kind: "study" | "break" | "optional" = "study") {
    await api("/api/sessions", { body: { action, kind } });
    mutate();
  }

  return (
    <Card title="Actual time tracker" actions={
      data?.open
        ? <Button size="sm" variant="secondary" onClick={() => act("stop")}>Stop ({data.open.kind}, {running} min)</Button>
        : <>
            <Button size="sm" onClick={() => act("start", "study")}>Start study</Button>
            <Button size="sm" variant="secondary" onClick={() => act("start", "optional")}>Start optional</Button>
            <Button size="sm" variant="secondary" onClick={() => act("start", "break")}>Start break</Button>
          </>
    }>
      <div className="grid grid-cols-3 gap-2 text-sm">
        <div><div className="text-xs text-muted">Study (timer)</div><div className="font-semibold">{minutesLabel(data?.totals.study ?? 0)}</div></div>
        <div><div className="text-xs text-muted">Optional (timer)</div><div className="font-semibold">{minutesLabel(data?.totals.optional ?? 0)}</div></div>
        <div><div className="text-xs text-muted">Breaks</div><div className="font-semibold">{minutesLabel(data?.totals.break ?? 0)}</div></div>
      </div>
      <p className="mt-2 text-xs text-muted">Timer time is stored separately from scheduled task minutes so you can compare plan vs reality in Progress.</p>
    </Card>
  );
}
