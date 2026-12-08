"use client";
/** Government-exam prep layer for the Study calendar: cell badge, list line and a section in the day pop-up. */
import Link from "next/link";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import clsx from "clsx";
import { useT } from "@/components/Prefs";
import { KindBadge, KIND_STYLE, taskHref, useGovt } from "./common";
import { EXAM } from "@/content/govt/exams";
import { TOPIC } from "@/content/govt/topics";
import { planDay, type GovtDay, planExams } from "@/lib/govt/plan";

type Ctx = { day: (date: string) => GovtDay | null; done: Set<string>; toggle: (id: string, v: boolean) => Promise<void>; exam: string | null };
const GovtCal = createContext<Ctx>({ day: () => null, done: new Set(), toggle: async () => {}, exam: null });

export function GovtCalProvider({ children }: { children: ReactNode }) {
  const g = useGovt();
  const s = g.data?.settings ?? null;
  const cache = useMemo(() => new Map<string, GovtDay | null>(), [s]);
  const value = useMemo<Ctx>(() => ({
    day: (date) => {
      if (!s) return null;
      if (!cache.has(date)) cache.set(date, planDay(s, date));
      return cache.get(date)!;
    },
    done: g.done, toggle: g.toggle, exam: s ? planExams(s).map((e) => EXAM[e].short).join(" + ") : null,
  }), [s, cache, g.data]); // eslint-disable-line react-hooks/exhaustive-deps
  return <GovtCal.Provider value={value}>{children}</GovtCal.Provider>;
}

/** Small purple line inside a month-grid cell. */
export function GovtCellLine({ date }: { date: string }) {
  const { day, done } = useContext(GovtCal);
  const d = day(date);
  if (!d) return null;
  const all = d.tasks.every((t) => done.has(t.id));
  const test = d.tasks.find((t) => t.kind === "weekly" || t.kind === "mock") ?? d.tasks.find((t) => t.kind === "sectional");
  return (
    <div className={clsx("mt-0.5 truncate rounded px-1 text-[10px] leading-4 ring-1", all ? "bg-ok/10 text-ok ring-ok/30" : "bg-violet-500/10 text-violet-700 ring-violet-500/30 dark:text-violet-300")}>
      🏛 {test ? `${KIND_STYLE[test.kind].icon} ${KIND_STYLE[test.kind].label}` : d.topicId ? TOPIC[d.topicId]!.name : "Govt prep"}
    </div>
  );
}

/** One line under a day in the mobile list view. */
export function GovtListLine({ date }: { date: string }) {
  const { day, done } = useContext(GovtCal);
  const d = day(date);
  if (!d) return null;
  const n = d.tasks.filter((t) => done.has(t.id)).length;
  return <div className="mt-1 truncate text-xs text-violet-700 dark:text-violet-300">🏛 {d.tasks.map((t) => KIND_STYLE[t.kind].label).join(" · ")} — {n}/{d.tasks.length}</div>;
}

/** Section in the day pop-up with every government-prep task for that date. */
export function GovtDaySection({ date }: { date: string }) {
  const t = useT();
  const { day, done, toggle, exam } = useContext(GovtCal);
  if (!exam) return (
    <div className="mb-4 rounded-xl border border-dashed border-violet-400/50 bg-violet-500/5 p-3 text-sm">
      🏛 {t("Preparing for IBPS SO IT / UGC NET / GATE?", "IBPS SO IT / UGC NET / GATE की तैयारी?")} <Link href="/govt" className="font-medium text-violet-700 underline dark:text-violet-300">{t("Set up your government-exam plan", "सरकारी परीक्षा प्लान बनाएँ")}</Link>
    </div>
  );
  const d = day(date);
  if (!d) return null;
  return (
    <section className="mb-4 rounded-xl border border-violet-400/40 bg-violet-500/5 p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-violet-700 dark:text-violet-300">🏛 {t(`Govt exam prep — ${exam} · day ${d.n}`, `सरकारी परीक्षा तैयारी — ${exam} · दिन ${d.n}`)}</h3>
        <Link href="/govt" className="text-xs text-violet-700 underline dark:text-violet-300">{t("Open dashboard", "डैशबोर्ड खोलें")}</Link>
      </div>
      <ul className="space-y-1.5">
        {d.tasks.map((x) => (
          <li key={x.id} className="flex flex-wrap items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4" checked={done.has(x.id)} onChange={(e) => toggle(x.id, e.target.checked)} aria-label={t("Mark done", "पूरा हुआ")} />
            <KindBadge kind={x.kind} />
            <span className={clsx("min-w-0 flex-1", done.has(x.id) && "text-muted line-through")}>{t(x.title, x.hi)}</span>
            <Link href={taskHref(x)} className="rounded-md bg-violet-600 px-2 py-0.5 text-xs font-medium text-white hover:bg-violet-700">{x.kind === "learn" ? t("Notes", "नोट्स") : t("Start", "शुरू")}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
