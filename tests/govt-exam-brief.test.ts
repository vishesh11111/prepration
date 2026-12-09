import { describe, it, expect } from "vitest";
import { examBrief, OPTIONS } from "@/lib/govt/examBrief";
import { parseQuiz } from "@/components/AiAnswer";

describe("exam brief for the AI teacher", () => {
  it("describes the real papers: options, time per question, negative marking, chapter", () => {
    const b = examBrief(["ibps-so-it", "ssc-cgl"], "eng-grammar");
    expect(b).toContain("IBPS SO IT + SSC CGL".split(" + ")[0]!.slice(0, 4));
    expect(b).toMatch(/5 options \(A–E\)/);
    expect(b).toMatch(/4 options \(A–D\)/);
    expect(b).toMatch(/s\/question/);
    expect(b).toMatch(/per wrong answer/);
    expect(b).toContain("error spotting");
  });
  it("is empty without exams and knows every exam's option count", () => {
    expect(examBrief([])).toBe("");
    expect(OPTIONS["ibps-clerk"]).toBe(5);
    expect(OPTIONS["ugc-net-cs"]).toBe(4);
  });
});

describe("exam-style quiz parsing", () => {
  it("reads 5 options, the exam tag and the sentence parts", () => {
    const body = ["Q: [IBPS SO · Prelims · Error spotting · Moderate · 40 s] Find the part with an error.", "(A) Each of the boys / (B) have done / (C) their homework / (D) on time.", "A) A", "B) B", "C) C", "D) D", "E) No error", "Answer: B | Each takes a singular verb: has done"].join("\n");
    const [q] = parseQuiz(body);
    expect(q!.options).toHaveLength(5);
    expect(q!.answer).toBe(1);
    expect(q!.tag).toBe("IBPS SO · Prelims · Error spotting · Moderate · 40 s");
    expect(q!.q).toContain("(A) Each of the boys");
    expect(q!.q.startsWith("Find the part")).toBe(true);
  });
});
