import { describe, it, expect } from "vitest";
import { shownQuestion, threadTitle } from "@/lib/ai/thread-title";

const lesson = "I am preparing for: IBPS SO IT.\nChapter: Grammar, error spotting & fillers (subject: English Language).\nLesson 4 of 4: Fillers and cloze test strategy.\nLesson text from my course:\n- Remember: x\n\nMy doubt: Explain this lesson fully\n\nAnswer in हिंदी + English: simple Hindi …";
const sel = 'I selected this text on the page "Syllabus" (/govt/syllabus):\n"""\nRepo rate is the rate at which RBI lends\n"""\n\nMy question: What is repo rate?\n\nAnswer in clear, simple English.';

describe("Ask-AI history titles", () => {
  it("shows the student's own question, not the hidden context", () => {
    expect(shownQuestion(lesson)).toBe("Explain this lesson fully");
    expect(shownQuestion(sel)).toBe("What is repo rate?");
    expect(shownQuestion("Give 5 more MCQs\n\nAnswer in clear, simple English.")).toBe("Give 5 more MCQs");
  });
  it("names a chat after its lesson or the selected text", () => {
    expect(threadTitle(lesson)).toBe("Grammar, error spotting & fillers — Lesson 4: Fillers and cloze test strategy");
    expect(threadTitle(sel)).toBe("“Repo rate is the rate at which RBI lends”");
  });
});
