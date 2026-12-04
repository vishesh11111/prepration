import { notFound } from "next/navigation";
import { getTopic, ALL_TOPICS } from "@/content/curriculum";
import { EXERCISE_MAP } from "@/content/exercises";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { masteryMap } from "@/lib/services/plan";
import { aiStatus } from "@/lib/ai/provider";
import { LessonPlayer } from "./LessonPlayer";
import { getDeepLesson, getTopicHi } from "@/lib/deep";

export default async function LessonPage({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = await params;
  const t = getTopic(topicId);
  if (!t) notFound();
  const userId = (await currentUserId())!;
  const [progress, mastery] = await Promise.all([
    prisma.lessonProgress.findUnique({ where: { userId_topicId: { userId, topicId } } }),
    masteryMap(userId),
  ]);
  const idx = ALL_TOPICS.findIndex((x) => x.id === topicId);
  // Quiz answers are NOT passed to the client; the quiz is served by /api/quiz.
  const lesson = {
    id: t.id, title: t.title, month: t.month, moduleTitle: t.moduleTitle, kind: t.kind, hi: t.hi, terms: t.terms, points: t.points,
    example: t.example ?? null, realWorld: t.realWorld, assignment: t.assignment,
    deps: (t.deps ?? []).map((d) => ({ id: d, title: getTopic(d)?.title ?? d, level: mastery.get(d)?.level ?? "not_started" })),
    exercises: (t.exerciseIds ?? []).map((id) => ({ id, title: EXERCISE_MAP.get(id)?.title ?? id })),
    deep: getDeepLesson(t.id),
    deepHi: getDeepLesson(t.id, "hi"),
    topicHi: getTopicHi(t.id),
  };
  return (
    <LessonPlayer
      lesson={lesson}
      stepsDone={(progress?.stepsDone as string[]) ?? []}
      completed={progress?.status === "completed"}
      mastery={mastery.get(topicId)!}
      prev={idx > 0 ? { id: ALL_TOPICS[idx - 1]!.id, title: ALL_TOPICS[idx - 1]!.title } : null}
      next={idx < ALL_TOPICS.length - 1 ? { id: ALL_TOPICS[idx + 1]!.id, title: ALL_TOPICS[idx + 1]!.title } : null}
      aiEnabled={aiStatus().enabled}
    />
  );
}
