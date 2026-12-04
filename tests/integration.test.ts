/**
 * Integration test against the real PostgreSQL database (docker compose).
 * Creates an isolated test user and deletes it afterwards.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { getLivePlan, masteryMap } from "@/lib/services/plan";
import { DEFAULT_PROFILE } from "@/content/profile";
import { addDays, todayIn } from "@/lib/schedule/dates";
import { validateDay } from "@/lib/schedule/engine";

let userId = "";
const today = todayIn("Asia/Kolkata");

beforeAll(async () => {
  const u = await prisma.user.create({
    data: {
      email: `itest-${Date.now()}@example.test`, passwordHash: "x",
      profile: { create: { ...DEFAULT_PROFILE } },
      settings: { create: { programStart: addDays(today, -14) } },
    },
  });
  userId = u.id;
});

afterAll(async () => {
  if (userId) await prisma.user.delete({ where: { id: userId } });
  await prisma.$disconnect();
});

describe("plan service with database", () => {
  it("reports work as behind after 2 missed weeks and keeps every day valid", async () => {
    const plan = await getLivePlan(userId);
    expect(plan.behind).toBeGreaterThan(0);
    expect(plan.days.every((d) => validateDay(d).length === 0)).toBe(true);
    expect(plan.days[0]!.date >= today).toBe(true);
  });

  it("completed past work is kept and removed from future plan", async () => {
    const before = await getLivePlan(userId);
    const first = before.days[0]!.items.find((i) => i.kind === "task" && i.unitId);
    if (!first || first.kind !== "task") throw new Error("no unit task");
    // Pretend it was completed yesterday (history snapshot).
    await prisma.taskLog.create({ data: { userId, date: addDays(today, -1), taskKey: "past", unitId: first.unitId, topicId: first.topicId, title: first.title, category: first.category, mandatory: true, scheduledMinutes: first.minutes, actualMinutes: first.minutes } });
    const after = await getLivePlan(userId);
    const stillFirst = after.days[0]!.items.find((i) => i.kind === "task" && i.unitId === first.unitId && i.title === first.title);
    expect(stillFirst).toBeUndefined();
    expect(after.behind).toBeLessThan(before.behind);
    expect(after.progressPercent).toBeGreaterThan(before.progressPercent);
  });

  it("failing quiz marks the topic for revision and schedules it", async () => {
    await prisma.quizAttempt.create({ data: { userId, quizId: "topic:js-hoisting", kind: "topic", score: 0, total: 1, percent: 0, topicIds: ["js-hoisting"], answers: { perTopic: { "js-hoisting": { correct: 0, total: 1 } } }, createdAt: new Date(Date.now() - 2 * 86400000) } });
    const m = await masteryMap(userId);
    expect(m.get("js-hoisting")!.level).toBe("needs_revision");
    const plan = await getLivePlan(userId);
    const hasWeak = plan.days.slice(0, 12).some((d) => d.items.some((i) => i.kind === "task" && /Weak-topic revision: Hoisting/.test(i.title)));
    expect(hasWeak).toBe(true);
  });
});
