import { describe, it, expect } from "vitest";
import { EXAMS, examTopicsMerged } from "@/content/govt/exams";
import { TOPIC } from "@/content/govt/topics";
import { CALENDAR, monthsOf, upcomingEvents } from "@/content/govt/calendar";
import { CUTOFFS } from "@/content/govt/cutoffs";
import { STATES } from "@/content/govt/states";
import { checkEligibility, type Profile } from "@/lib/govt/eligibility";
import { recommend, suggestedPlan, syllabusShare } from "@/lib/govt/recommend";
import { courseInfo, topicOrder } from "@/lib/govt/plan";
import { buildTimetable } from "@/lib/govt/timetable";
import { testSeries } from "@/lib/govt/series";

const today = "2026-12-08";
const me: Profile = { degree: "msc-cs", category: "obc-ncl", dob: "1999-01-01", percent: 70, state: "UP", gender: "male" };
const ba: Profile = { degree: "ba", category: "general", dob: "2001-05-01", gender: "female", state: "BR" };
const status = (p: Profile, id: string) => checkEligibility(p, today).find((e) => e.examId === id)!.status;

describe("profile-based eligibility", () => {
  it("opens SSC, clerk and railway exams to any graduate and closes CS-only exams to non-CS degrees", () => {
    for (const id of ["ssc-cgl", "ibps-clerk", "rrb-ntpc", "ibps-po", "lic-aao"]) expect(status(ba, id), id).toBe("eligible");
    for (const id of ["ibps-so-it", "ugc-net-cs", "sbi-so-it", "isro-cs"]) expect(status(ba, id), id).toBe("not-eligible");
    expect(status({ ...ba, degree: "btech-other" }, "ibps-so-it")).toBe("check");
  });

  it("applies age limits with category and PwBD relaxation", () => {
    // born 1993: 33 on 1 Aug 2026 — above clerk's 28 (+3 OBC = 31) but inside with PwBD (+10)
    const old: Profile = { degree: "ba", category: "obc-ncl", dob: "1993-01-01" };
    expect(status(old, "ibps-clerk")).toBe("not-eligible");
    expect(status({ ...old, pwd: true }, "ibps-clerk")).toBe("eligible");
  });

  it("gives women +5 years for UGC NET JRF", () => {
    const p: Profile = { degree: "msc-cs", category: "general", dob: "1993-06-01", percent: 70 };
    const jrf = (x: Profile) => checkEligibility(x, today).find((e) => e.examId === "ugc-net-cs")!.lastYear;
    expect(jrf(p)).toBeUndefined();
    expect(jrf({ ...p, gender: "female" })).toBeGreaterThanOrEqual(2027);
  });
});

describe("recommendations", () => {
  it("suggests IBPS SO as the main exam for an M.Sc. CS with NET alongside", () => {
    const plan = suggestedPlan(recommend(me, today))!;
    expect(plan.exam).toBe("ibps-so-it");
    expect(plan.also).toContain("ugc-net-cs");
  });

  it("suggests aptitude/GS exams for a B.A. graduate and only eligible ones", () => {
    const recs = recommend(ba, today);
    expect(recs.map((r) => r.examId)).not.toContain("ibps-so-it");
    const plan = suggestedPlan(recs)!;
    expect(["ibps-clerk", "ibps-po", "ssc-cgl", "rrb-ntpc", "lic-aao"]).toContain(plan.exam);
    expect(recs[0]!.reasons.length).toBeGreaterThan(0);
  });

  it("measures shared syllabus between exams", () => {
    expect(syllabusShare("ssc-cgl", "rrb-ntpc")).toBeGreaterThan(80);
    expect(syllabusShare("ibps-so-it", "ugc-net-cs")).toBeLessThan(60);
  });
});

describe("new exams and calendar", () => {
  it("has a calendar, cut-off rules and real topics for every exam", () => {
    for (const e of EXAMS) {
      expect(CALENDAR[e.id], e.id).toBeDefined();
      for (const ev of CALENDAR[e.id].events) expect(monthsOf(ev).length).toBeLessThanOrEqual(6);
      for (const w of e.weights) for (const id of Object.keys(w.topics)) expect(TOPIC[id], `${e.id}: ${id}`).toBeDefined();
    }
    for (const id of ["ssc-cgl", "ibps-clerk", "rrb-ntpc"] as const) expect(CUTOFFS[id]!.passing.length).toBeGreaterThan(0);
  });

  it("question counts of the new exams match their sections", () => {
    const qs = (id: string, i: number) => Object.values(EXAMS.find((e) => e.id === id)!.weights[i]!.topics).reduce((a, b) => a + b, 0);
    expect(qs("ssc-cgl", 0)).toBe(100);
    expect(qs("ssc-cgl", 1)).toBe(60);
    expect(qs("ssc-cgl", 2)).toBe(70);
    expect(qs("ibps-clerk", 0)).toBe(100);
    expect(qs("rrb-ntpc", 0)).toBe(100);
    expect(qs("rrb-ntpc", 1)).toBe(120);
  });

  it("lists upcoming events in date order, wrapping over the new year", () => {
    const ev = upcomingEvents(["ugc-net-cs", "ssc-cgl"], today, 12);
    expect(ev.length).toBeGreaterThan(4);
    const keys = ev.map((e) => e.year * 12 + e.month);
    expect([...keys].sort((a, b) => a - b)).toEqual(keys);
    expect(ev.some((e) => e.ev.what.includes("December exam"))).toBe(true); // Dec–Jan exam running now
  });

  it("builds a full course, timetable and test series for the new exams", () => {
    for (const exam of ["ssc-cgl", "ibps-clerk", "rrb-ntpc"] as const) {
      expect(topicOrder(exam).length, exam).toBeGreaterThan(10);
      expect(examTopicsMerged(exam).some((t) => t.subject === "gs" || t.subject === "ga"), exam).toBe(true);
      const s = { exam, start: "2026-12-01", restDay: 0, pace: 1 as const, hours: 5 as const };
      expect(courseInfo(s).total).toBeGreaterThan(20);
      expect(buildTimetable(s, "2026-12-02")).toBeTruthy();
      expect(testSeries(exam)[0]!.tests.length).toBeGreaterThan(0);
    }
  });

  it("knows every state's language and PSC", () => {
    expect(STATES.length).toBe(36);
    for (const s of STATES) { expect(s.lang.length).toBeGreaterThan(0); expect(s.psc.length).toBeGreaterThan(0); }
  });
});

import { bestCombos, jobLadder } from "@/lib/govt/recommend";
describe("easy-to-hard job list and combinations", () => {
  it("sorts eligible exams from easiest to hardest", () => {
    const l = jobLadder(me, today);
    for (let i = 1; i < l.length; i++) expect(l[i - 1]!.easiness).toBeGreaterThanOrEqual(l[i]!.easiness);
    expect(l.find((r) => r.examId === "ibps-so-it")!.learn).not.toBe("hard");
    expect(jobLadder(ba, today).find((r) => r.examId === "ibps-clerk")!.learn).not.toBe("hard");
  });
  it("offers a single exam, a pair and bigger plans that all start from a permanent job", () => {
    const c = bestCombos(me, today);
    expect(c[0]).toMatchObject({ key: "single", exam: "ibps-so-it", also: [] });
    expect(c.find((x) => x.key === "pair")!.also).toHaveLength(1);
    for (const x of c) expect(x.also).not.toContain(x.exam);
    expect(bestCombos(ba, today)[0]!.exam).not.toBe("ugc-net-cs");
  });
});
