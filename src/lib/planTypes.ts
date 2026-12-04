import type { DayPlan, ScheduleSettings } from "./schedule/engine";

export type PlanMeta = {
  today: string;
  settings: ScheduleSettings;
  timezone: string;
  behind: number;
  remainingTech: number;
  remainingLanguage: number;
  progressPercent: number;
  programmeEnd: string;
  currentMonth: number;
  doneTaskKeys: Record<string, { actualMinutes: number; notes: string }>;
  totalDays: number;
  lastDay: string | null;
  extensionDays: number;
};

export type DayResponse = PlanMeta & { day: DayPlan | null; next: string | null; prev: string | null };
export type WeekResponse = PlanMeta & { week: number | null; days: DayPlan[]; totals: { week: number; from: string; to: string; studyDays: number; mandatory: number; optional: number } | null };
export type SummaryDay = { date: string; dayNumber: number; month: number; week: number; weekInMonth: number; phase: string; dayType: string; isExtension: boolean; objective: string; mandatory: number; optional: number };
export type SummaryResponse = PlanMeta & { weeks: { week: number; from: string; to: string; studyDays: number; mandatory: number; optional: number }[]; days: SummaryDay[] };
