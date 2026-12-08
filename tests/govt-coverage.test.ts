import { describe, it, expect } from "vitest";
import { EXAMS, type ExamId } from "@/content/govt/exams";
import { LESSON_STEPS } from "@/content/govt/lessons";
import { aptStage, courseInfo, dateOfStudyDay, planDay, planTopics, prelimsPaper, type GovtSettings } from "@/lib/govt/plan";
import { buildTimetable, syllabusCoverage, trackLabelsFor } from "@/lib/govt/timetable";

const plan = (exam: ExamId, also: ExamId[] = []): GovtSettings => ({ exam, also, start: "2026-12-01", restDay: 0, pace: 1, hours: 5 });
const PLANS: GovtSettings[] = [
  ...EXAMS.map((e) => plan(e.id)),
  plan("ibps-so-it", ["ugc-net-cs", "sbi-so-it", "ibps-clerk"]),
  plan("ibps-clerk", ["ibps-po", "lic-aao", "ssc-cgl", "rrb-ntpc"]),
  plan("ssc-cgl", ["rrb-ntpc"]),
  { ...plan("ibps-so-it", ["ugc-net-cs"]), pace: 2 },
];

describe("the course covers the whole syllabus of the chosen exams", () => {
  it.each(PLANS.map((p) => [[p.exam, ...(p.also ?? [])].join("+") + (p.pace === 2 ? " (fast)" : ""), p] as const))("%s", (_, s) => {
    const cov = new Map(syllabusCoverage(s).map((c) => [c.topicId, c]));
    const c = courseInfo(s);
    for (const t of planTopics(s)) {
      if (!(LESSON_STEPS[t.topicId]?.length)) continue;
      const x = cov.get(t.topicId);
      expect(x, `${t.topicId} not taught`).toBeDefined();
      expect(x!.to, `${t.topicId} taught after the learning phase`).toBeLessThanOrEqual(c.learnDays);
    }
  });
});

describe("timetable follows the exam pattern", () => {
  it("names the sessions after each exam's own stages", () => {
    expect(trackLabelsFor(plan("ssc-cgl")).prelims.label).toBe("Tier 1");
    expect(trackLabelsFor(plan("rrb-ntpc")).mains.label).toBe("CBT 2");
    expect(trackLabelsFor(plan("sbi-so-it")).prelims.label).not.toMatch(/Prelims/);
    expect(trackLabelsFor(plan("gate-cse")).prelims.label).not.toMatch(/Prelims/);
  });

  it("uses each exam's own pattern paper and negative marking", () => {
    expect(aptStage("ssc-cgl")!.stage).toMatch(/^Tier 1/);
    expect(aptStage("sbi-so-it")!.stage).toMatch(/^Aptitude/);
    expect(aptStage("gate-cse")).toBeNull();
    expect(aptStage("ugc-net-cs")).toBeNull();
    const ssc = prelimsPaper(plan("ssc-cgl"), "2027-03-01", "2027-03-01|prelims|full");
    expect(ssc.test!.topics.reduce((a, t) => a + t.n, 0)).toBe(100);
    expect(ssc.test!.negative).toBe(0.25);
    expect(prelimsPaper(plan("rrb-ntpc"), "2027-03-01", "x|prelims|full").test!.negative).toBeCloseTo(1 / 3);
  });

  it("puts a full pattern mock on every mock day, for every exam with an aptitude stage", () => {
    for (const exam of ["ssc-cgl", "ibps-clerk", "rrb-ntpc", "ibps-po", "sbi-so-it", "ibps-so-it"] as const) {
      const s = plan(exam);
      const day = planDay(s, dateOfStudyDay(s, courseInfo(s).total))!;
      expect(day.phase).toBe("mock");
      expect(day.tasks.some((t) => t.kind === "prelims"), exam).toBe(true);
      const tt = buildTimetable(s, dateOfStudyDay(s, courseInfo(s).total))!;
      const text = JSON.stringify(tt.prelims.blocks);
      if (exam !== "ibps-so-it") expect(text, exam).not.toContain("No negative marking");
    }
  });
});
