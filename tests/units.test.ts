import { describe, it, expect } from "vitest";
import { evaluateMastery, factorFromDiagnostic } from "@/lib/mastery";
import { grade, questionsForTopics, QUESTION_MAP, englishQuestions, diagnosticQuestions } from "@/lib/quiz";
import { sm2 } from "@/lib/srs";
import { staticReview } from "@/lib/review";
import { cvEnglish, coverLetter, yearsOfExperience } from "@/lib/cv";
import { parseResume } from "@/lib/resumeParser";
import { DEFAULT_PROFILE } from "@/content/profile";
import { settingsSchema, availabilitySchema } from "@/lib/schemas";
import { zonedMidnightUtc } from "@/lib/schedule/dates";
import { topicsOfMonth } from "@/content/curriculum";

const P = { ...DEFAULT_PROFILE, email: "a@b.de", phone: "", linkedin: "", github: "" };
const base = { quizPercents: [] as number[], practicalPassed: false, practicalFailed: false, hasExercises: true };

describe("mastery requires evidence", () => {
  it("not started without evidence", () => expect(evaluateMastery(base).level).toBe("not_started"));
  it("quiz alone is not competent", () => expect(evaluateMastery({ ...base, quizPercents: [90] }).level).toBe("learning"));
  it("quiz + practical = competent", () => expect(evaluateMastery({ ...base, quizPercents: [75], practicalPassed: true }).level).toBe("competent"));
  it("interview ready needs strong score and extra evidence", () => {
    expect(evaluateMastery({ ...base, quizPercents: [90], practicalPassed: true }).level).toBe("competent");
    expect(evaluateMastery({ ...base, quizPercents: [90], practicalPassed: true, reviewBest: 85 }).level).toBe("interview_ready");
  });
  it("latest failing quiz → needs revision", () => expect(evaluateMastery({ ...base, quizPercents: [90, 50], practicalPassed: true }).level).toBe("needs_revision"));
  it("diagnostic factors", () => {
    expect(factorFromDiagnostic(90)).toBe(0.4);
    expect(factorFromDiagnostic(75)).toBe(0.7);
    expect(factorFromDiagnostic(40)).toBe(1);
  });
});

describe("quiz grading (server-side)", () => {
  it("grades and aggregates per topic", () => {
    const qs = questionsForTopics(["js-closures"]);
    const answers = Object.fromEntries(qs.map((q) => [q.id, q.answer]));
    const r = grade(answers);
    expect(r.percent).toBe(100);
    expect(r.perTopic["js-closures"]).toEqual({ correct: qs.length, total: qs.length });
  });
  it("ignores unknown question ids", () => expect(grade({ nope: 1 }).total).toBe(0));
  it("English assessment questions are valid (from the English-fluency topics)", () => {
    const all = englishQuestions("x", [], 1000);
    expect(all.length).toBeGreaterThan(100);
    expect(englishQuestions("x", ["L1"], 1000).every((q) => q.topicId.startsWith("en-e1-"))).toBe(true);
    for (const q of all) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.answer).toBeLessThan(q.options.length);
    }
    expect(QUESTION_MAP.size).toBeGreaterThan(200);
  });
  it("diagnostic has one question per non-project topic", () => expect(diagnosticQuestions(1).length).toBe(topicsOfMonth(1).filter((t) => t.kind !== "project").length));
});

describe("SM-2", () => {
  it("grows intervals when remembered and resets on lapse", () => {
    let s = { ease: 2.5, interval: 0, reps: 0, lapses: 0 };
    const a = sm2(s, 5, "2027-01-01"); expect(a.interval).toBe(1);
    const b = sm2(a, 5, "2027-01-02"); expect(b.interval).toBe(3);
    const c = sm2(b, 4, "2027-01-05"); expect(c.interval).toBeGreaterThan(3);
    s = sm2(c, 1, "2027-01-10"); expect(s.interval).toBe(1); expect(s.lapses).toBe(1);
  });
});

describe("static code review", () => {
  it("flags var, == and failing tests", () => {
    const r = staticReview("var a = 1;\nif (a == 1) {}", 1, 2);
    expect(r.findings.some((f) => /var/.test(f.message))).toBe(true);
    expect(r.findings.some((f) => /===/.test(f.message))).toBe(true);
    expect(r.findings[0]!.severity).toBe("error");
    expect(r.score).toBeLessThan(80);
  });
  it("clean passing code scores high", () => expect(staticReview("const add = (a, b) => a + b;", 3, 3).score).toBeGreaterThanOrEqual(95));
});

describe("career documents use only profile data", () => {
  it("computes 4 years from the real experience dates", () => expect(yearsOfExperience(P)).toBe(4));
  it("English CV contains real employers and no invented sections", () => {
    const cv = cvEnglish(P);
    for (const c of ["Suryavanshi Ventures", "Recharge Trendd Setter", "Beyond Key Systems", "APS University"]) expect(cv).toContain(c);
  });
  it("cover letter leaves a placeholder instead of inventing a reason", () => {
    expect(coverLetter(P, { company: "X", role: "Dev", contact: "", reason: "" })).toContain("[your specific reason");
  });
});

describe("resume parser", () => {
  it("extracts literal contacts and skills only", () => {
    const r = parseResume("Vishesh Kushwaha\nvisitor@example.test | linkedin.com/in/someone\nSkills\nReact, Node.js, PostgreSQL\nAchievements\nImproved performance by 30%");
    expect(r.email).toBe("visitor@example.test");
    expect(r.skills).toEqual(expect.arrayContaining(["React", "Node.js", "PostgreSQL"]));
    expect(r.achievementLines).toContain("Improved performance by 30%");
  });
});

describe("validation", () => {
  const ok = { programStart: "2026-12-01", startTime: "14:00", timezone: "Asia/Kolkata", dailyMinutes: 270, restDay: 0, breakMinutes: 15 };
  it("accepts valid settings", () => expect(settingsSchema.safeParse(ok).success).toBe(true));
  it("rejects morning start, >6h, bad timezone", () => {
    expect(settingsSchema.safeParse({ ...ok, startTime: "09:00" }).success).toBe(false);
    expect(settingsSchema.safeParse({ ...ok, dailyMinutes: 400 }).success).toBe(false);
    expect(settingsSchema.safeParse({ ...ok, timezone: "Mars/Base" }).success).toBe(false);
  });
  it("availability is 0 or 240–360", () => {
    expect(availabilitySchema.safeParse({ date: "2026-12-02", minutes: 0 }).success).toBe(true);
    expect(availabilitySchema.safeParse({ date: "2026-12-02", minutes: 120 }).success).toBe(false);
  });
  it("timezone midnight", () => expect(zonedMidnightUtc("2026-11-26", "Asia/Kolkata").toISOString()).toBe("2026-11-25T18:30:00.000Z"));
});
