"use client";
import clsx from "clsx";
import { api, useApi } from "@/lib/client";
import type { Attempt, GovtSettings, GovtTask } from "@/lib/govt/plan";
import { SUBJECT, type SubjectId } from "@/content/govt/topics";

export type GovtState = { settings: GovtSettings | null; done: string[]; attempts: Attempt[] };

export function useGovt() {
  const r = useApi<GovtState>("/api/govt");
  const done = new Set(r.data?.done ?? []);
  return {
    ...r,
    done,
    async toggle(taskId: string, value: boolean) {
      // optimistic: tick immediately, then confirm with the server
      await r.mutate(async (cur) => {
        await api("/api/govt", { body: { action: "toggle", taskId, done: value } });
        return cur;
      }, {
        optimisticData: (cur) => {
          const base: GovtState = cur ?? { settings: null, done: [], attempts: [] };
          return { ...base, done: value ? [...new Set([...base.done, taskId])] : base.done.filter((x) => x !== taskId) };
        },
        rollbackOnError: true, revalidate: true, populateCache: false,
      });
    },
    async saveSettings(settings: GovtSettings) { await api("/api/govt", { body: { action: "settings", settings: { ...settings, examDate: settings.examDate ?? "" } } }); await r.mutate(); },
  };
}

/** Local calendar date (YYYY-MM-DD). */
export const localToday = () => new Date().toLocaleDateString("en-CA");

export const KIND_STYLE: Record<GovtTask["kind"], { icon: string; label: string; hi: string; tone: string }> = {
  learn: { icon: "📘", label: "Learn", hi: "पढ़ें", tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300 ring-sky-500/30" },
  practice: { icon: "✍️", label: "Practice", hi: "अभ्यास", tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-emerald-500/30" },
  apt: { icon: "🧮", label: "Aptitude", hi: "अभियोग्यता", tone: "bg-orange-500/10 text-orange-700 dark:text-orange-300 ring-orange-500/30" },
  revision: { icon: "🔁", label: "Revision", hi: "दोहराव", tone: "bg-violet-500/10 text-violet-700 dark:text-violet-300 ring-violet-500/30" },
  sectional: { icon: "📝", label: "Subject test", hi: "विषय टेस्ट", tone: "bg-amber-500/15 text-amber-800 dark:text-amber-300 ring-amber-500/40" },
  weekly: { icon: "🏆", label: "Weekly exam", hi: "साप्ताहिक परीक्षा", tone: "bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-rose-500/40" },
  mock: { icon: "🎯", label: "Full mock", hi: "पूरा मॉक", tone: "bg-rose-600/15 text-rose-700 dark:text-rose-300 ring-rose-600/40" },
  prelims: { icon: "⏱️", label: "Exam-pattern paper", hi: "Exam-pattern पेपर", tone: "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 ring-fuchsia-500/40" },
  paper: { icon: "📄", label: "Daily paper", hi: "रोज़ का पेपर", tone: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 ring-indigo-500/40" },
  paper1: { icon: "🎓", label: "Paper 1", hi: "पेपर 1", tone: "bg-amber-500/15 text-amber-800 dark:text-amber-300 ring-amber-500/40" },
};

export function KindBadge({ kind, hi }: { kind: GovtTask["kind"]; hi?: boolean }) {
  const k = KIND_STYLE[kind];
  return <span className={clsx("inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium ring-1", k.tone)}>{k.icon} {hi ? k.hi : k.label}</span>;
}

export function SubjectDot({ id }: { id: SubjectId }) {
  return <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: SUBJECT[id].color }} />;
}

/** Where a task opens: learning page for "learn", test runner for everything with questions. */
export const taskHref = (t: GovtTask) => (t.kind === "learn" ? `/govt/learn/${t.topicIds[0]}?task=${encodeURIComponent(t.id)}` : `/govt/test?id=${encodeURIComponent(t.id)}`);

export const PRIORITY_STYLE = {
  high: "bg-rose-500/15 text-rose-700 ring-rose-500/40 dark:text-rose-300",
  medium: "bg-amber-500/15 text-amber-800 ring-amber-500/40 dark:text-amber-300",
  low: "bg-slate-500/10 text-muted ring-border",
} as const;
