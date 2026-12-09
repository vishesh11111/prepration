import { describe, it, expect } from "vitest";
import { notebookBody, notebookTitle, pairChat, questionHeadline } from "@/lib/notebook";
import { languageRule, uiLangFrom } from "@/lib/ai/lang";
import { devanagariShare, keepsBlocks, needsRewrite, sectionsToRewrite, splitTopSections } from "@/lib/ai/respond";
import { buildSystemPrompt } from "@/lib/ai/prompts";

describe("save to notebook", () => {
  const chat = [
    { role: "user", content: "How does the **call stack** work?" },
    { role: "assistant", content: "It is a LIFO list of execution contexts." },
    { role: "user", content: "Give an example" },
    { role: "user", content: "with recursion please" },
    { role: "assistant", content: "```js\nfunction f(n){ return n ? f(n-1) : 0 }\n```" },
  ];

  it("pairs the whole chat into question → answer items (merging consecutive questions)", () => {
    const qa = pairChat(chat);
    expect(qa).toHaveLength(2);
    expect(qa[0]).toEqual({ q: "How does the **call stack** work?", a: "It is a LIFO list of execution contexts." });
    expect(qa[1]!.q).toBe("Give an example\n\nwith recursion please");
    expect(qa[1]!.a).toContain("function f(n)");
  });

  it("keeps an AI message that comes before any question", () => {
    expect(pairChat([{ role: "assistant", content: "Welcome!" }])).toEqual([{ q: "", a: "Welcome!" }]);
  });

  it("titles the note with the section name and the first question", () => {
    expect(notebookTitle("AI instructor", pairChat(chat))).toBe("AI instructor — How does the call stack work? (+1 more)");
    expect(notebookTitle("Progress report", [{ q: "", a: "report" }])).toBe("Progress report");
  });

  it("question headline drops quotes, Markdown and code, and is shortened", () => {
    expect(questionHeadline("> The call stack is LIFO\n\nExplain simply")).toBe("The call stack is LIFO");
    expect(questionHeadline("```js\nx\n```\n**Review** my code")).toBe("Review my code");
    expect(questionHeadline("a".repeat(200), 20)).toHaveLength(20);
  });

  it("note body contains every question with its full answer, the section and the page", () => {
    const body = notebookBody("AI instructor", pairChat(chat), { url: "http://localhost:3000/instructor", date: new Date("2026-11-27T10:00:00Z") });
    expect(body).toContain("**Section:** AI instructor");
    expect(body).toContain("http://localhost:3000/instructor");
    expect(body).toContain("### 1. How does the call stack work?");
    expect(body).toContain("### 2. Give an example");
    expect(body).toContain("It is a LIFO list of execution contexts.");
    expect(body).toContain("function f(n)");
    expect(body.match(/\*\*Answer\*\*/g)).toHaveLength(2);
  });
});

describe("answer language follows the header switch", () => {
  const req = (h?: string) => new Request("http://x", { headers: h ? { "x-ui-lang": h } : {} });
  it("English by default, Hindi only when selected", () => {
    expect(uiLangFrom(req())).toBe("en");
    expect(uiLangFrom(req("hi"))).toBe("hi");
    expect(uiLangFrom(req("de"))).toBe("en");
  });
  it("the language rule is the LAST part of every system prompt", () => {
    const hi = buildSystemPrompt("lesson", "ctx", "hi");
    expect(hi.trim().endsWith(languageRule("hi", "lesson"))).toBe(true);
    expect(hi).toContain("Devanagari");
    expect(buildSystemPrompt("lesson", "ctx")).toContain("Reply in clear, simple English");
  });
  it("English practice keeps English; other modes follow the switch", () => {
    expect(languageRule("hi", "english")).toContain("Converse in English");
    expect(languageRule("hi", "lesson")).toContain("Devanagari");
  });
  it("detects answers in the wrong script so they get rewritten", () => {
    const hindi = "call stack एक LIFO संरचना है जो ट्रैक करती है कि कौन सा function अभी चल रहा है और कब खत्म होगा।";
    const english = "The call stack is a LIFO structure that tracks which function is currently running right now.";
    const hinglish = "Call stack ek LIFO structure hai jo track karta hai ki abhi kaunsa function chal raha hai.";
    expect(devanagariShare(hindi)!).toBeGreaterThan(0.5);
    expect(needsRewrite(hindi, "hi")).toBe(false);
    expect(needsRewrite(english, "hi")).toBe(true);
    expect(needsRewrite(hinglish, "hi")).toBe(true);
    expect(needsRewrite(hindi, "en")).toBe(true);
    expect(needsRewrite(english, "en")).toBe(false);
  });
});

describe("notebook note reader (parseNotebook)", () => {
  it("round-trips: saved questions and answers come back exactly", async () => {
    const { notebookBody, parseNotebook } = await import("@/lib/notebook");
    const items = [
      { q: "How does the call stack work?", a: "It is LIFO.\n\n---\n\n**Answer** inside the answer must not split it.\n\n```js\nf()\n```" },
      { q: "> quoted selection\n\nExplain with a diagram", a: "```mermaid\nflowchart TD\nA-->B\n```" },
    ];
    const parsed = parseNotebook(notebookBody("Ask AI", items, { url: "http://x/y" }))!;
    expect(parsed.section).toBe("Ask AI");
    expect(parsed.page).toBe("http://x/y");
    expect(parsed.items).toEqual(items);
  });
  it("still reads notes saved in the earlier format", async () => {
    const { parseNotebook } = await import("@/lib/notebook");
    const old = "**Section:** AI instructor  \n**Saved:** 27 Nov 2026\n\n---\n\n### 1. What is a closure?\n\n**Question**\n\nWhat is a closure?\n\n**Answer**\n\nA function with its scope.\n\n---\n\n**Answer**\n\nOnly an answer.\n";
    const p = parseNotebook(old)!;
    expect(p.items).toEqual([{ q: "What is a closure?", a: "A function with its scope." }, { q: "", a: "Only an answer." }]);
  });
  it("normal notes are not treated as chats", async () => {
    const { parseNotebook } = await import("@/lib/notebook");
    expect(parseNotebook("# My note\n\nSome text\n\n---\n\nMore")).toBeNull();
  });
  it("keeps the original answer when the language rewrite drops flashcards or quiz", () => {
    const head = ["## 1. Idea", "text text text", "```flashcards", "a :: b", "```"];
    const original = [...head, "```quiz", "Q: x", "A) 1", "B) 2", "Answer: A | y", "```"].join("\n");
    expect(keepsBlocks(original, original.replace("text", "शब्द"))).toBe(true);
    expect(keepsBlocks(original, head.join("\n"))).toBe(false);
    expect(keepsBlocks(original, "")).toBe(false);
  });
});

describe("per-section language check", () => {
  const hindi = "## 1. Simple explanation\nSubject और verb का number हमेशा एक जैसा होना चाहिए। जब subject एक हो तो verb भी singular होता है, जैसे The bird sings में bird एक है इसलिए sings आता है।";
  const english = "## 5. Write this in your notebook\n### Rule 1: Singular Subject\n- **Rule:** Singular subject takes a singular verb.\n- **Why / how to think:** The subject's number determines the verb's form.\n- **✓ Example:** \"The bird sings.\"\n- **Exception / exam trap:** If using each or every, the verb is still singular.";
  it("finds an English notebook section inside a Hindi answer", () => {
    const answer = [hindi, hindi.replace("1. Simple", "2. Deep"), hindi.replace("1. Simple", "3. Solved"), english].join("\n\n");
    expect(needsRewrite(answer, "hi")).toBe(false);          // the whole answer looks Hindi on average …
    const parts = splitTopSections(answer);
    expect(parts).toHaveLength(4);
    expect(sectionsToRewrite(parts, "hi")).toEqual([3]);      // … but the notebook section is caught
    expect(sectionsToRewrite(parts, "en")).toEqual([0, 1, 2]);
  });
  it("does not split on headings inside code blocks", () => {
    expect(splitTopSections(["## A", "```md", "## not a heading", "```", "## B"].join("\n"))).toHaveLength(2);
  });
});
