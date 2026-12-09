import { describe, it, expect, vi, beforeEach } from "vitest";

const calls: { system: string; timeoutMs?: number }[] = [];
let impl: (system: string) => Promise<string> = async () => "";
vi.mock("@/lib/ai/provider", () => ({
  aiChat: (system: string, _m: unknown, opts?: { timeoutMs?: number }) => { calls.push({ system, timeoutMs: opts?.timeoutMs }); return impl(system); },
}));

const { aiFullLesson, fixLanguage, isFullLesson, LESSON_PARTS } = await import("@/lib/ai/respond");

beforeEach(() => { calls.length = 0; });

describe("full lesson within the host's 60 s limit", () => {
  it("recognises the full-lesson request", () => {
    expect(isFullLesson("Teach me this lesson completely for my exam, in depth")).toBe(true);
    expect(isFullLesson("Give me 5 MCQs")).toBe(false);
  });
  it("writes the three parts at the same time, each with a time limit, and joins them in order", async () => {
    impl = async (system) => (system.includes("## 1. to ## 4.") ? "## 1. A\nEnglish text one two three four five six seven eight" : system.includes("## 5. to ## 8.") ? "## 5. B\nmore english words here for the test" : "## 9. C\n```flashcards\na :: b\n```");
    const out = await aiFullLesson("SYS", [{ role: "user", content: "x" }], "en", Date.now() + 50_000);
    expect(calls).toHaveLength(LESSON_PARTS.length);
    expect(calls.every((c) => (c.timeoutMs ?? 0) > 0 && (c.timeoutMs ?? 0) <= 50_000)).toBe(true);
    expect(out.indexOf("## 1. A")).toBeLessThan(out.indexOf("## 5. B"));
    expect(out.indexOf("## 5. B")).toBeLessThan(out.indexOf("## 9. C"));
  });
  it("still answers when one part fails, and fails clearly when all fail", async () => {
    impl = async (system) => { if (system.includes("## 9.")) throw new Error("timeout"); return "## 1. ok\nsome english words to read here"; };
    const out = await aiFullLesson("SYS", [], "en", Date.now() + 50_000);
    expect(out).toContain("could not be written in time");
    impl = async () => { throw new Error("The AI took too long"); };
    await expect(aiFullLesson("SYS", [], "en", Date.now() + 50_000)).rejects.toThrow("too long");
  });
  it("skips the language rewrite when there is no time left", async () => {
    impl = async () => "शब्द";
    const english = "## 1. Idea\nThis whole section is written only in English words for the student.";
    expect(await fixLanguage(english, "hi", Date.now() + 5_000)).toBe(english);
    expect(calls).toHaveLength(0);
  });
});

describe("lesson parts", () => {
  it("drops sections a part was not asked to write", async () => {
    const { keepPart } = await import("@/lib/ai/respond");
    const second = ["Intro line", "## 5. Notebook", "a", "## 8. Mistakes", "b", "## 9. Flashcards", "c", "## 10. Quiz", "d"].join("\n");
    const kept = keepPart(second, 1);
    expect(kept).toContain("## 5. Notebook");
    expect(kept).toContain("## 8. Mistakes");
    expect(kept).not.toContain("## 9.");
    expect(kept).not.toContain("Intro line");
    expect(keepPart(["# Title", "## 1. A", "x", "## Extra", "y"].join("\n"), 0)).toContain("# Title");
  });
});
