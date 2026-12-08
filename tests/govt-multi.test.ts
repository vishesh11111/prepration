import { describe, it, expect } from "vitest";
import { examTopicsMerged } from "@/content/govt/exams";
import { courseInfo, planExams, planTopics, topicOrder, type GovtSettings } from "@/lib/govt/plan";
import { buildTimetable } from "@/lib/govt/timetable";
import { seriesTask, testSeries } from "@/lib/govt/series";
import { checkEligibility } from "@/lib/govt/eligibility";

const one: GovtSettings = { exam: "ibps-so-it", start: "2026-12-01", restDay: 0, pace: 1, hours: 5 };
const two: GovtSettings = { ...one, also: ["ugc-net-cs"] };

describe("preparing several exams together", () => {
  it("lists the main exam first and ignores duplicates", () => {
    expect(planExams({ exam: "ibps-so-it", also: ["ugc-net-cs", "ibps-so-it", "ugc-net-cs"] })).toEqual(["ibps-so-it", "ugc-net-cs"]);
    expect(planExams("gate-cse")).toEqual(["gate-cse"]);
  });

  it("merges the syllabi: every topic of both exams, shared topics first", () => {
    const merged = new Set(planTopics(two).map((t) => t.topicId));
    for (const t of [...examTopicsMerged("ibps-so-it"), ...examTopicsMerged("ugc-net-cs")]) expect(merged.has(t.topicId), t.topicId).toBe(true);
    const order = topicOrder(two).map((t) => t.topicId);
    // a topic in both papers (DBMS SQL) comes before a NET-only one (computer graphics)
    expect(order.indexOf("dbms-sql")).toBeLessThan(order.indexOf("cg"));
    expect(courseInfo(two).total).toBeGreaterThan(courseInfo(one).total);
  });

  it("adds a NET Paper 1 block to the daily timetable when NET is prepared with IBPS SO", () => {
    const keys = (s: GovtSettings) => buildTimetable(s, "2026-12-02")!.prelims.blocks.map((b) => b.key);
    expect(keys(one)).not.toContain("p1");
    expect(keys(two)).toContain("p1");
    expect(buildTimetable(two, "2026-12-02")!.prelims.label).toContain("Paper 1");
  });

  it("opens the test series of a second exam from its id", () => {
    const net = testSeries("ugc-net-cs", "ibps-so-it");
    const t = net[0]!.tests[0]!;
    expect(t.id.endsWith("|ugc-net-cs")).toBe(true);
    const task = seriesTask(two, t.id)!;
    expect(task.test!.negative).toBe(0); // NET marking, not IBPS
    expect(seriesTask(two, testSeries("ibps-so-it")[0]!.tests[0]!.id)!.test!.negative).toBe(0.25);
  });

  it("gives aptitude-led exams a full course of chapters", () => {
    for (const exam of ["ibps-po", "lic-aao"] as const) expect(topicOrder(exam).length, exam).toBeGreaterThan(10);
  });

  it("checks the new exams for a 1999-born OBC-NCL M.Sc. CS candidate", () => {
    const r = checkEligibility({ degree: "msc-cs", category: "obc-ncl", dob: "1999-01-01", percent: 70 }, "2026-12-08");
    for (const id of ["ibps-po", "sbi-so-it", "lic-aao", "ibps-so-it"] as const) {
      const e = r.find((x) => x.examId === id)!;
      expect(e.status, id).toBe("eligible");
      expect(e.lastYear!, id).toBeGreaterThanOrEqual(2030);
    }
    expect(r.find((x) => x.examId === "sbi-so-it" && x.status === "eligible")).toBeTruthy();
    expect(checkEligibility({ degree: "bca", category: "general", dob: "1999-01-01" }, "2026-12-08").find((x) => x.examId === "sbi-so-it")!.status).toBe("not-eligible");
  });
});
