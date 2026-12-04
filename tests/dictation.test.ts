import { describe, it, expect } from "vitest";
import { appendPhrase, collapseFinals, deltaText } from "@/lib/dictation";

/** Replays recognition events the way the Dictation component processes them. */
function replay(events: string[][]): string {
  let answer = "";
  let emitted = "";
  for (const finals of events) {
    const full = collapseFinals(finals);
    const add = deltaText(emitted, full);
    if (add) { emitted = full; answer = appendPhrase(answer, add); }
  }
  return answer;
}

describe("dictation (no repeated text)", () => {
  it("desktop Chrome: results list grows with every phrase → each phrase written once", () => {
    const answer = replay([
      ["First I wake up at seven."],
      ["First I wake up at seven.", "Then I check my emails."],
      ["First I wake up at seven.", "Then I check my emails.", "After that I start coding."],
      ["First I wake up at seven.", "Then I check my emails.", "After that I start coding.", "Finally I review my code."],
    ]);
    expect(answer).toBe("First I wake up at seven. Then I check my emails. After that I start coding. Finally I review my code.");
  });

  it("Android Chrome: cumulative finals are merged, not repeated", () => {
    const answer = replay([
      ["first I"],
      ["first I", "first I wake up"],
      ["first I", "first I wake up", "first I wake up at seven"],
      ["first I", "first I wake up", "first I wake up at seven", "then I have breakfast"],
    ]);
    expect(answer).toBe("first I wake up at seven then I have breakfast");
  });

  it("the same final delivered twice is written once", () => {
    expect(replay([["Then I go to office."], ["Then I go to office.", "Then I go to office."]])).toBe("Then I go to office.");
  });

  it("repeating the same event 5 times adds nothing new", () => {
    const ev = ["I work as a developer.", "I use React."];
    expect(replay([ev, ev, ev, ev, ev])).toBe("I work as a developer. I use React.");
  });

  it("a new session (after a pause) continues the answer without repeating it", () => {
    let answer = replay([["First I wake up."], ["First I wake up.", "Then I code."]]);
    // session restarts → results list starts empty again
    answer = appendPhrase(answer, replay([["After that I eat lunch."], ["After that I eat lunch.", "Finally I sleep."]]));
    expect(answer).toBe("First I wake up. Then I code. After that I eat lunch. Finally I sleep.");
  });

  it("a revised earlier word does not duplicate the sentence", () => {
    expect(deltaText("I work at home", "I walk at home")).toBe("");
    expect(deltaText("I work at home", "I walk at home today")).toBe("today");
  });

  it("appendPhrase joins with one space and keeps typed text", () => {
    expect(appendPhrase("", "Hello")).toBe("Hello");
    expect(appendPhrase("Typed text  ", "spoken")).toBe("Typed text spoken");
    expect(appendPhrase("abc", "   ")).toBe("abc");
  });
});
