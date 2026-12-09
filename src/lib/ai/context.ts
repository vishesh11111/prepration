import "server-only";
import { prisma } from "@/lib/db";
import { masteryMap } from "@/lib/services/plan";
import { TOPIC_MAP } from "@/content/curriculum";
import { MASTERY_LABEL } from "@/lib/mastery";
import { TOPIC as GOVT_TOPIC } from "@/content/govt/topics";
import { EXAM, type ExamId } from "@/content/govt/exams";
import { examBrief } from "@/lib/govt/examBrief";

/** What the AI teacher knows about the student (shared by the chat and the streaming routes). */
/** The student's government exams (from their saved plan) as a pattern brief for the exam teacher. */
export async function govtContext(userId: string, topicId?: string): Promise<string> {
  const row = await prisma.visaItem.findUnique({ where: { userId_itemId: { userId, itemId: "govt:settings" } } });
  type Saved = { exam?: string; also?: string[] };
  let s: Saved = {};
  try { s = row ? (JSON.parse(row.notes) as Saved) : {}; } catch { s = {}; }
  const exams = [...new Set([s.exam, ...(s.also ?? [])])].filter((e): e is ExamId => !!e && e in EXAM);
  return examBrief(exams, topicId && topicId in GOVT_TOPIC ? topicId : undefined);
}

export async function studentContext(userId: string, topicId?: string): Promise<string> {
  const [profile, mastery, quizzes, english] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    masteryMap(userId),
    prisma.quizAttempt.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.quizAttempt.findFirst({ where: { userId, kind: "english" }, orderBy: { createdAt: "desc" } }),
  ]);
  const counts: Record<string, number> = {};
  const weak: string[] = [];
  for (const [id, m] of mastery) {
    counts[m.level] = (counts[m.level] ?? 0) + 1;
    if (m.level === "needs_revision") weak.push(TOPIC_MAP.get(id)?.title ?? id);
  }
  const t = topicId ? TOPIC_MAP.get(topicId) : undefined;
  const exp = (profile?.experience as { title: string; company: string; from: string; to: string }[] | undefined) ?? [];
  return [
    `Name: ${profile?.fullName}; location: ${profile?.location}; goal: ${profile?.goal}`,
    `Experience: ${exp.map((e) => `${e.title} at ${e.company} (${e.from}–${e.to})`).join("; ")}`,
    `Mastery counts: ${Object.entries(counts).map(([k, v]) => `${MASTERY_LABEL[k as keyof typeof MASTERY_LABEL]}=${v}`).join(", ")}`,
    `Weak topics: ${weak.slice(0, 10).join(", ") || "none detected yet"}`,
    `Recent quiz scores: ${quizzes.map((q) => `${q.quizId} ${q.percent}%`).join("; ") || "none"}`,
    `Latest English assessment: ${english ? `${english.percent}%` : "none yet"} (English level is not certified).`,
    t ? `Current topic: ${t.title} (Month ${t.month}). Key points: ${t.points.join(" | ")}. Assignment: ${t.assignment}` : "",
  ].filter(Boolean).join("\n");
}

