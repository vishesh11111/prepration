import { describe, it, expect } from "vitest";
import { courseInfo, type GovtSettings } from "@/lib/govt/plan";
import { courseProgress, daySteps, studyDateFrom } from "@/lib/govt/timetable";

const base: GovtSettings = { exam: "ibps-so-it", start: "2026-12-01", restDay: 0, pace: 1, hours: 5 };
const finish = (done: Set<string>, n: number) => daySteps(base, n).all.forEach((id) => done.add(id));

describe("course moves only when a day is finished", () => {
  it("stays on Day 1 however many calendar days pass", () => {
    const p = courseProgress(base, new Set(), "2026-12-20");
    expect(p.n).toBe(1);
    expect(p.behind).toBeGreaterThan(10);
    expect(p.projectedEnd > courseInfo(base).ends).toBe(true);
  });

  it("does not move on while even one step of either session is left", () => {
    const done = new Set<string>();
    const steps = daySteps(base, 1);
    expect(steps.prelims.length).toBeGreaterThan(0);
    expect(steps.mains.length).toBeGreaterThan(0);
    steps.prelims.forEach((id) => done.add(id));
    steps.mains.slice(1).forEach((id) => done.add(id));
    expect(courseProgress(base, done, "2026-12-01").n).toBe(1);
    done.add(steps.mains[0]!);
    expect(courseProgress(base, done, "2026-12-01").n).toBe(2);
  });

  it("opens the next day straight after finishing, even on the same date", () => {
    const done = new Set<string>();
    finish(done, 1); finish(done, 2); finish(done, 3);
    const p = courseProgress(base, done, "2026-12-01");
    expect(p.n).toBe(4);
    expect(p.behind).toBeLessThan(0); // ahead of the calendar
  });

  it("finishes when every day is done", () => {
    const done = new Set<string>();
    const total = courseInfo(base).total;
    for (let n = 1; n <= total; n++) finish(done, n);
    const p = courseProgress(base, done, "2027-01-10");
    expect(p.finished).toBe(true);
    expect(p.n).toBe(total + 1);
  });

  it("projects dates over study days only (skips the weekly rest day)", () => {
    // 2026-12-05 is a Saturday, rest day is Sunday (0)
    expect(studyDateFrom(base, "2026-12-05", 0)).toBe("2026-12-05");
    expect(studyDateFrom(base, "2026-12-05", 1)).toBe("2026-12-07");
    expect(studyDateFrom(base, "2026-12-06", 0)).toBe("2026-12-07");
  });
});
