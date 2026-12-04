import Link from "next/link";
import { MONTHS } from "@/content/curriculum";
import { PROJECTS } from "@/content/projects";
import { currentUserId } from "@/lib/auth";
import { masteryMap } from "@/lib/services/plan";
import { MASTERY_LABEL } from "@/lib/mastery";

const TONE: Record<string, string> = {
  not_started: "text-muted", learning: "text-info", needs_revision: "text-bad", competent: "text-ok", interview_ready: "text-ok font-semibold",
};

export default async function CurriculumPage() {
  const userId = (await currentUserId())!;
  const mastery = await masteryMap(userId);
  return (
    <div>
      <div className="mb-5">
        <h1 className="text-xl font-semibold">10-month curriculum</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">Months 1–6: technical preparation first. Months 7–10: English fluency (the Hindi → English course, basic → fluent) becomes the main priority while technical revision, interview preparation and the job campaign continue. Topic durations are calculated per day in the schedule.</p>
      </div>
      <div className="space-y-4">
        {MONTHS.map((m) => (
          <details key={m.n} className="rounded-lg border border-border bg-panel p-4" open={m.n === 1}>
            <summary className="cursor-pointer">
              <span className="font-semibold">Month {m.n}: {m.title}</span>
              <span className="ml-2 text-xs text-muted">{m.phase === "technical" ? "Technical focus" : "English focus"}</span>
            </summary>
            <p className="mt-2 text-sm text-muted">{m.goal}</p>
            <div className="mt-2 text-sm"><span className="font-medium">Deliverables:</span> {m.deliverables.join(" · ")}</div>
            {m.techMaintenance && <div className="mt-1 text-sm"><span className="font-medium">Technical maintenance:</span> {m.techMaintenance.join(" · ")}</div>}
            {m.career && <div className="mt-1 text-sm"><span className="font-medium">Career:</span> {m.career.join(" · ")}</div>}
            {PROJECTS.filter((p) => p.month === m.n).map((p) => (
              <div key={p.key} className="mt-1 text-sm"><span className="font-medium">Project:</span> <Link className="text-accent underline" href="/projects">{p.title}</Link></div>
            ))}
            {m.modules.map((mod) => (
              <div key={mod.id} className="mt-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-muted">{mod.title}</div>
                <ul className="mt-1 grid grid-cols-[minmax(0,1fr)] gap-1 sm:grid-cols-2">
                  {mod.topics.map((t) => {
                    const ms = mastery.get(t.id);
                    return (
                      <li key={t.id} className="flex items-center justify-between gap-2 rounded-md px-2 py-1 text-sm hover:bg-panel-2">
                        <Link href={`/lessons/${t.id}`} className="min-w-0 truncate hover:underline">{t.title}</Link>
                        <span className={`shrink-0 text-xs ${TONE[ms?.level ?? "not_started"]}`}>{MASTERY_LABEL[ms?.level ?? "not_started"]}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </details>
        ))}
      </div>
    </div>
  );
}
