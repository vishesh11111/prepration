import Link from "next/link";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { masteryMap } from "@/lib/services/plan";
import { MONTHS, topicsOfMonth } from "@/content/curriculum";
import { PROJECTS } from "@/content/projects";
import { MASTERY_LABEL } from "@/lib/mastery";

export default async function AssessmentsPage() {
  const userId = (await currentUserId())!;
  const [attempts, mastery, interviews, projects] = await Promise.all([
    prisma.quizAttempt.findMany({ where: { userId, kind: { in: ["monthly", "english", "weekly"] } }, orderBy: { createdAt: "desc" } }),
    masteryMap(userId),
    prisma.interviewResult.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.project.findMany({ where: { userId } }),
  ]);
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Monthly assessments</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">Each month ends with a comprehensive assessment, a practical project review, an interview simulation, a mastery score and a revision plan. The last study day of every month is scheduled as the assessment day.</p>
      </div>
      {MONTHS.map((m) => {
        const topics = topicsOfMonth(m.n);
        const monthly = attempts.filter((a) => a.quizId === `monthly:${m.n}`);
        const best = monthly.length ? Math.max(...monthly.map((a) => a.percent)) : null;
        const competent = topics.filter((t) => ["competent", "interview_ready"].includes(mastery.get(t.id)!.level)).length;
        const weak = topics.filter((t) => mastery.get(t.id)!.level === "needs_revision");
        const proj = PROJECTS.filter((p) => p.month === m.n).map((p) => {
          const saved = projects.find((x) => x.key === p.key);
          const ms = (saved?.milestones as Record<string, { done: boolean }>) ?? {};
          const total = p.milestones.reduce((a, x) => a + x.weight, 0);
          return { title: p.title, pct: Math.round((p.milestones.filter((x) => ms[x.id]?.done).reduce((a, x) => a + x.weight, 0) / total) * 100) };
        });
        const masteryScore = Math.round((competent / topics.length) * 100);
        return (
          <section key={m.n} className="rounded-lg border border-border bg-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Month {m.n}: {m.title}</h2>
              <div className="flex gap-2 text-sm">
                <Link className="rounded-md bg-accent px-3 py-1 text-accent-fg" href={`/quiz?kind=monthly&month=${m.n}`}>Take assessment</Link>
                {m.phase === "language" && <Link className="rounded-md border border-border px-3 py-1" href="/quiz?kind=english">English test</Link>}
                <Link className="rounded-md border border-border px-3 py-1" href="/mock-interview">Interview simulation</Link>
              </div>
            </div>
            <div className="mt-3 grid gap-3 text-sm sm:grid-cols-4">
              <div><div className="text-xs text-muted">Comprehensive assessment</div><div className="font-semibold">{best !== null ? `${best}% best (${monthly.length} attempts)` : "Not taken"}</div></div>
              <div><div className="text-xs text-muted">Skill mastery score</div><div className="font-semibold">{masteryScore}% ({competent}/{topics.length} competent)</div></div>
              <div><div className="text-xs text-muted">Project review</div><div className="font-semibold">{proj.length ? proj.map((p) => `${p.title}: ${p.pct}%`).join(", ") : "—"}</div></div>
              <div><div className="text-xs text-muted">Interviews (all time)</div><div className="font-semibold">{interviews.length}</div></div>
            </div>
            <div className="mt-3 text-sm">
              <span className="font-medium">Revision plan:</span>{" "}
              {weak.length ? weak.map((t, i) => <span key={t.id}>{i > 0 && ", "}<Link className="text-accent underline" href={`/lessons/${t.id}`}>{t.title}</Link> ({MASTERY_LABEL.needs_revision})</span>) : <span className="text-muted">no weak topics recorded for this month.</span>}
            </div>
          </section>
        );
      })}
      <section className="rounded-lg border border-border bg-panel p-4">
        <h2 className="text-sm font-semibold">Weekly & English test history</h2>
        <ul className="mt-2 divide-y divide-border text-sm">
          {attempts.filter((a) => a.kind !== "monthly").slice(0, 20).map((a) => <li key={a.id} className="flex justify-between py-1"><span>{a.quizId} <span className="text-xs text-muted">{a.createdAt.toLocaleDateString()}</span></span><span>{a.percent}%</span></li>)}
        </ul>
      </section>
    </div>
  );
}
