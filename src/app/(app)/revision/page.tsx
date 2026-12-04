import Link from "next/link";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { masteryMap } from "@/lib/services/plan";
import { ALL_TOPICS } from "@/content/curriculum";
import { MASTERY_LABEL } from "@/lib/mastery";
import { diffDays, todayIn } from "@/lib/schedule/dates";
import { getSettings } from "@/lib/services/plan";

const SPACING = [1, 3, 7, 14, 30];

export default async function RevisionPage() {
  const userId = (await currentUserId())!;
  const [mastery, logs, notes] = await Promise.all([
    masteryMap(userId),
    prisma.taskLog.findMany({ where: { userId, topicId: { not: null } }, select: { topicId: true, date: true, unitId: true } }),
    prisma.note.count({ where: { userId } }),
  ]);
  const today = todayIn((await getSettings(userId)).timezone);
  const firstLearned = new Map<string, string>();
  for (const l of logs) if (l.unitId && /#(learn|fasttrack)$/.test(l.unitId) && (!firstLearned.has(l.topicId!) || firstLearned.get(l.topicId!)! > l.date)) firstLearned.set(l.topicId!, l.date);
  const due = [...firstLearned.entries()].filter(([, d]) => SPACING.includes(diffDays(today, d)) || diffDays(today, d) > 30 && diffDays(today, d) % 30 === 0);
  const weak = ALL_TOPICS.filter((t) => mastery.get(t.id)?.level === "needs_revision").sort((a, b) => (mastery.get(a.id)!.score - mastery.get(b.id)!.score));
  const learning = ALL_TOPICS.filter((t) => mastery.get(t.id)?.level === "learning");
  const title = (id: string) => ALL_TOPICS.find((t) => t.id === id)?.title ?? id;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Revision centre</h1>
        <p className="mt-1 text-sm text-muted">Spaced repetition (1, 3, 7, 14, 30 days after learning) plus weak topics detected from quizzes and practical work. The daily schedule includes these automatically in the revision block.</p>
      </div>
      <section className="rounded-lg border border-border bg-panel p-4">
        <h2 className="mb-2 text-sm font-semibold">Due for spaced revision today ({due.length})</h2>
        {due.length ? (
          <div className="flex flex-wrap gap-2">
            {due.map(([id]) => <Link key={id} href={`/quiz?topics=${id}`} className="rounded-md border border-border px-2 py-1 text-sm hover:bg-panel-2">{title(id)} — quiz</Link>)}
            <Link href={`/quiz?topics=${due.map(([id]) => id).join(",")}`} className="rounded-md bg-accent px-2 py-1 text-sm text-accent-fg">Combined quiz</Link>
          </div>
        ) : <p className="text-sm text-muted">Nothing due today. Topics appear here after you complete their learning tasks.</p>}
      </section>
      <section className="rounded-lg border border-border bg-panel p-4">
        <h2 className="mb-2 text-sm font-semibold">Weak topics — needs revision ({weak.length})</h2>
        {weak.length ? (
          <ul className="space-y-1 text-sm">
            {weak.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-2">
                <Link className="text-accent underline" href={`/lessons/${t.id}`}>{t.title}</Link>
                <span className="text-xs text-muted">{mastery.get(t.id)!.reasons.join(" · ")}</span>
                <Link className="text-xs underline" href={`/quiz?topics=${t.id}`}>retake quiz</Link>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted">No weak topics detected yet.</p>}
      </section>
      <section className="rounded-lg border border-border bg-panel p-4">
        <h2 className="mb-2 text-sm font-semibold">Learning but not yet assessed ({learning.length})</h2>
        <div className="flex flex-wrap gap-2">{learning.slice(0, 40).map((t) => <Link key={t.id} href={`/quiz?topics=${t.id}`} className="rounded border border-border px-2 py-0.5 text-xs hover:bg-panel-2">{t.title} · {MASTERY_LABEL.learning}</Link>)}</div>
      </section>
      <p className="text-sm text-muted">You have {notes} notes — review them in <Link href="/notes" className="underline">Notes & bookmarks</Link>.</p>
    </div>
  );
}
