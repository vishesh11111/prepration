import { authed } from "@/lib/api";
import { getLivePlan } from "@/lib/services/plan";
import { weeklyTotals } from "@/lib/schedule/engine";

/**
 * GET /api/plan?view=summary|day|month|all&date=YYYY-MM-DD&month=N&original=1
 * The full plan is computed server-side; responses are sliced to keep payloads small.
 */
export const GET = authed(async ({ userId, req }) => {
  const sp = new URL(req.url).searchParams;
  const plan = await getLivePlan(userId, { original: sp.get("original") === "1" });
  const view = sp.get("view") ?? "summary";
  const meta = {
    today: plan.today, settings: plan.settings, timezone: plan.timezone, behind: plan.behind,
    remainingTech: plan.remainingTech, remainingLanguage: plan.remainingLanguage, progressPercent: plan.progressPercent,
    programmeEnd: plan.programmeEnd, currentMonth: plan.currentMonth, doneTaskKeys: plan.doneTaskKeys,
    totalDays: plan.days.length, lastDay: plan.days.at(-1)?.date ?? null,
    extensionDays: plan.days.filter((d) => d.isExtension).length,
  };
  if (view === "day") {
    const date = sp.get("date") ?? plan.today;
    return { ...meta, day: plan.days.find((d) => d.date === date) ?? null, next: plan.days.find((d) => d.date > date)?.date ?? null, prev: [...plan.days].reverse().find((d) => d.date < date)?.date ?? null };
  }
  if (view === "month") {
    const month = Number(sp.get("month") ?? plan.currentMonth);
    return { ...meta, month, days: plan.days.filter((d) => d.month === month) };
  }
  if (view === "week") {
    const date = sp.get("date") ?? plan.today;
    const anchor = plan.days.find((d) => d.date >= date) ?? plan.days[0];
    const days = anchor ? plan.days.filter((d) => d.week === anchor.week) : [];
    return { ...meta, week: anchor?.week ?? null, days, totals: weeklyTotals(days)[0] ?? null };
  }
  // summary: compact overview of every study day (no items)
  return {
    ...meta,
    weeks: weeklyTotals(plan.days),
    days: plan.days.map((d) => ({
      date: d.date, dayNumber: d.dayNumber, month: d.month, week: d.week, weekInMonth: d.weekInMonth, phase: d.phase, dayType: d.dayType,
      isExtension: d.isExtension, objective: d.objective, mandatory: d.totals.mandatory, optional: d.totals.optional,
    })),
  };
});
