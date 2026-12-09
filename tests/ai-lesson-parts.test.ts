import { describe, it, expect } from "vitest";
import { isFullLesson, LESSON_SECTIONS, onlySection, partInstruction } from "@/lib/ai/lessonParts";
import { FULL_LESSON_PROMPT } from "@/components/govt/lessonDoubt";

describe("full lesson in sections", () => {
  it("has the ten sections and knows the full-lesson request", () => {
    expect(LESSON_SECTIONS.map((s) => s.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(isFullLesson(FULL_LESSON_PROMPT)).toBe(true);
    expect(partInstruction(5)).toContain('"## 5. Write this in your notebook"');
    expect(partInstruction(1)).toContain("main title");
    expect(partInstruction(3)).toContain("Do NOT write the main title");
  });
  it("keeps only the asked section", () => {
    const text = ["# Title", "## 4. Most important", "a", "## 5. Write this in your notebook", "#### 📒 page", "### Rule 1", "b", "## 6. Key terms", "c"].join("\n");
    const five = onlySection(text, 5);
    expect(five.startsWith("## 5. Write this in your notebook")).toBe(true);
    expect(five).toContain("### Rule 1");
    expect(five).not.toContain("## 6.");
    expect(five).not.toContain("# Title");
    expect(onlySection(["# Title", "## 1. Simple explanation", "x", "## 2. Deep", "y"].join("\n"), 1)).toBe(["# Title", "", "## 1. Simple explanation", "x"].join("\n"));
  });
  it("adds the heading when the AI forgot it, and keeps code blocks whole", () => {
    expect(onlySection("Just the content", 7)).toBe("## 7. Memory trick\n\nJust the content");
    const cards = ["## 9. Flashcards", "```flashcards", "## not a heading :: back", "```"].join("\n");
    expect(onlySection(cards, 9)).toBe(cards);
  });
  it("keeps only section n when the AI wrote the whole lesson (even inside a markdown fence)", () => {
    const whole = ["```markdown", "# Title", "## 1. Simple explanation", "a", "## 5. Write this in your notebook", "b", "## 6. Key terms (English → Hindi)", "| x | y |", "## 9. Flashcards", "```flashcards", "q :: a", "```", "```"].join(String.fromCharCode(10));
    expect(onlySection(whole, 6)).toBe(["## 6. Key terms (English → Hindi)", "| x | y |"].join(String.fromCharCode(10)));
    expect(onlySection(whole, 9)).toContain("q :: a");
    expect(onlySection(whole, 9)).not.toContain("## 1.");
    expect(onlySection(whole, 3)).toBe("");                       // not there → asked again
    expect(onlySection(["## Key terms", "| a | b |"].join(String.fromCharCode(10)), 6)).toContain("| a | b |"); // unnumbered heading found by name
  });
});

describe("a section that repeats the lesson inside itself", () => {
  it("stops at sub-headings that are other sections and drops their cards / quiz", () => {
    const two = ["## 2. Deep understanding", "### Subject-Verb Agreement", "rule", "### Common Errors", "e", "### Solved Examples", "q", "### Write this in your notebook", "n", "```flashcards", "a :: b", "```"].join(String.fromCharCode(10));
    const kept = onlySection(two, 2);
    expect(kept).toContain("### Common Errors");
    expect(kept).not.toContain("Solved Examples");
    expect(kept).not.toContain("notebook");
    expect(onlySection(["## 3. Solved examples", "x", "```quiz", "Q: y", "```"].join(String.fromCharCode(10)), 3)).not.toContain("```quiz");
  });
});

describe("quiz / flashcards written without their fence", () => {
  it("wraps them so they still become the interactive quiz and cards", async () => {
    const { parseQuiz, splitAnswer } = await import("@/components/AiAnswer");
    const { fenceLooseBlocks } = await import("@/lib/ai/lessonParts");
    const N = String.fromCharCode(10);
    const quiz = ["## 10. Quiz", "", "Q: [IBPS SO · Prelims · Error spotting · Easy · 40 s] Each of the students have submitted.", "A) has", "B) have", "C) are", "D) were", "E) No error", "Answer: A | reason: Each is singular.", "", "Q: Pick the noun.", "A) run", "B) Delhi", "C) quickly", "D) and", "Answer: B | proper noun"].join(N);
    const fenced = fenceLooseBlocks(quiz);
    expect(fenced).toContain("```quiz");
    const part = splitAnswer(fenced).find((p) => p.kind === "quiz");
    expect(part && part.kind === "quiz" ? part.questions.length : 0).toBe(2);
    expect(parseQuiz(fenced.split("```quiz" + N)[1]!.split("```")[0]!)[0]!.reason).toBe("Each is singular.");
    const cards = fenceLooseBlocks(["## 9. Flashcards", "Intro line", "noun :: naming word", "verb :: action word"].join(N));
    expect(splitAnswer(cards).some((p) => p.kind === "cards")).toBe(true);
    const already = ["## 9. Flashcards", "```flashcards", "a :: b", "```"].join(N);
    expect(fenceLooseBlocks(already)).toBe(already);
  });
});
