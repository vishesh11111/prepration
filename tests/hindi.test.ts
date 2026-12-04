import { describe, it, expect } from "vitest";
import { ALL_TOPICS } from "@/content/curriculum";
import { getDeepLesson, getInterviewHi, getTopicHi } from "@/lib/deep";
import { buildAllCards } from "@/lib/studyCards";
import { joinMarkdown, protect, restore, splitMarkdown, STANDARD_HEADINGS } from "../scripts/translate-hi";

const codeBlocks = (md: string) => md.match(/^\s*(```|~~~)[\s\S]*?^\s*\1\s*$/gm) ?? [];
const headings = (md: string) => (md.match(/^###\s+(.*)$/gm) ?? []).map((h) => h.replace(/^###\s+/, "").trim()).filter((h) => STANDARD_HEADINGS.includes(h));

describe("Hindi lessons (pre-translated)", () => {
  it("every topic has a Hindi deep lesson", () => {
    const missing = ALL_TOPICS.filter((t) => !getDeepLesson(t.id, "hi")).map((t) => t.id);
    expect(missing).toEqual([]);
  });

  it("Hindi lessons are mostly Devanagari but keep code exactly as in English", () => {
    for (const t of ALL_TOPICS) {
      const en = getDeepLesson(t.id)!;
      const hi = getDeepLesson(t.id, "hi")!;
      expect(codeBlocks(hi), t.id).toEqual(codeBlocks(en));
      expect(/[ऀ-ॿ]/.test(hi), t.id).toBe(true);
    }
  });

  it("standard section headings stay identical (so sections, yellow boxes and flashcards work)", () => {
    for (const t of ALL_TOPICS) expect(headings(getDeepLesson(t.id, "hi")!), t.id).toEqual(headings(getDeepLesson(t.id)!));
  });

  it("no translation placeholder is left in any Hindi text", () => {
    for (const t of ALL_TOPICS) {
      expect(getDeepLesson(t.id, "hi")!, t.id).not.toMatch(/\[\[\d+\]\]/);
      const th = getTopicHi(t.id)!;
      expect(th, t.id).toBeTruthy();
      expect(JSON.stringify(th)).not.toMatch(/\[\[\d+\]\]/);
      expect(th.points.length).toBe(t.points.length);
    }
  });

  it("flashcards get Hindi answers (except code-only syntax cards and English term lists)", () => {
    const cards = buildAllCards(getDeepLesson, getTopicHi, getInterviewHi).filter((c) => c.kind !== "syntax" && c.kind !== "example" && c.kind !== "terms" && c.kind !== "speaking");
    const missing = cards.filter((c) => !(c.backHi && /[ऀ-ॿ]/.test(c.backHi)));
    expect(missing.length / cards.length).toBeLessThan(0.02);
  });
});

describe("translation helpers", () => {
  it("protects code, names, German words and technical terms", () => {
    const { masked, parts } = protect("My name is Vishesh. Use `useState` in a function, see *Wasser* (Sentry).");
    expect(masked).not.toMatch(/Vishesh|useState|Wasser|function|Sentry/);
    expect(parts).toContain("Vishesh");
    expect(parts).toContain("`useState`");
  });
  it("restore puts every part back, or refuses when Google lost a placeholder", () => {
    expect(restore("[[2]] और [[1]]", ["a", "b"])).toBe("b और a");
    expect(restore("[ [1] ] ठीक", ["x"])).toBe("x ठीक");
    expect(restore("केवल [[1]]", ["a", "b"])).toBeNull();
  });
  it("split/join keeps Markdown structure and code byte-identical", () => {
    const md = "### How it works\n- item **one**\n| a | b |\n|---|---|\n~~~js\nconst x = 1; // comment\n~~~\n<!-- topic: t -->";
    expect(joinMarkdown(splitMarkdown(md), (s) => s)).toBe(md);
    const out = joinMarkdown(splitMarkdown(md), (s) => `HI(${s})`);
    expect(out).toContain("### How it works");
    expect(out).toContain("const x = 1; // comment");
    expect(out).toContain("- HI(item **one**)");
    expect(out).toContain("|---|---|");
  });
});
