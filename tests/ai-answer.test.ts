import { describe, it, expect } from "vitest";
import { parseCards, parseQuiz, splitAnswer } from "@/components/AiAnswer";

const answer = `## 1. Simple explanation
Text here.

## 8. Flashcards
\`\`\`flashcards
Cloze test :: एक passage जिसमें खाली जगह भरनी है
Collocation :: words that go together — "heavy rain"
\`\`\`

## 9. Quiz
\`\`\`quiz
Q: Which pair is a correct collocation?
A) strong rain
B) heavy rain
C) big rain
D) tall rain
Answer: B | "heavy rain" is the natural pair

Q2: First step in a cloze test?
A) Read options
B) Read the whole passage
C) Guess
D) Skip
Answer: B — understand the meaning first
\`\`\`
Good luck!`;

describe("AI answer blocks", () => {
  it("splits Markdown, flashcards and quiz", () => {
    const parts = splitAnswer(answer);
    expect(parts.map((p) => p.kind)).toEqual(["md", "cards", "md", "quiz", "md"]);
  });
  it("reads flashcards and quiz answers", () => {
    expect(parseCards("a :: b\n- c :: d\nnothing")).toEqual([{ front: "a", back: "b" }, { front: "c", back: "d" }]);
    const q = parseQuiz(answer.split("```quiz\n")[1]!.split("```")[0]!);
    expect(q).toHaveLength(2);
    expect(q[0]).toMatchObject({ answer: 1, options: ["strong rain", "heavy rain", "big rain", "tall rain"] });
    expect(q[1]!.reason).toContain("understand");
  });
  it("keeps a block as plain text when it cannot be read", () => {
    expect(splitAnswer("```quiz\nnot a quiz\n```").map((p) => p.kind)).toEqual(["md"]);
  });
  it("reads a flashcards block that was cut off at the end", () => {
    const parts = splitAnswer(["## 9. Flashcards", "```flashcards", "noun :: naming word", "verb :: action word", ""].join("\n"));
    expect(parts.map((p) => p.kind)).toEqual(["md", "cards"]);
  });
});
