import { describe, it, expect } from "vitest";
import { ALL_TOPICS } from "@/content/curriculum";
import { INTERVIEW_BANK } from "@/content/interviewBank";
import { getDeepLesson } from "@/lib/deep";
import { buildAllCards, deepSection, topicCards, DECKS } from "@/lib/studyCards";

const cards = buildAllCards(getDeepLesson);

describe("study flashcards", () => {
  it("every topic gets cards for concept, key points, mistakes, interview answer and real-world use", () => {
    for (const t of ALL_TOPICS) {
      const kinds = new Set(cards.filter((c) => c.topicId === t.id && c.deck.startsWith("month:")).map((c) => c.kind));
      for (const k of ["concept", "points", "mistakes", "interview", "realworld"] as const) expect(kinds.has(k), `${t.id} missing ${k}`).toBe(true);
    }
  });

  it("card ids are unique and fit the review API (<= 100 chars)", () => {
    const ids = cards.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(Math.max(...ids.map((i) => i.length))).toBeLessThanOrEqual(100);
  });

  it("every card has front text in English and Hindi and a non-empty answer", () => {
    for (const c of cards) {
      expect(c.front.length).toBeGreaterThan(5);
      expect(c.frontHi).toMatch(/[ऀ-ॿ]/);
      expect(c.back.trim().length).toBeGreaterThan(3);
    }
  });

  it("common mistakes and key points are marked important (yellow box)", () => {
    expect(cards.filter((c) => c.kind === "mistakes").every((c) => c.important)).toBe(true);
    expect(cards.filter((c) => c.kind === "points").every((c) => c.important)).toBe(true);
  });

  it("concept cards carry the simple Hindi/Hinglish explanation", () => {
    const concept = cards.filter((c) => c.kind === "concept");
    expect(concept.length).toBe(ALL_TOPICS.length);
    expect(concept.every((c) => !!c.hi)).toBe(true);
  });

  it("quiz questions are never turned into cards (quizzes stay a fair test)", () => {
    const quizQs = new Set(ALL_TOPICS.flatMap((t) => t.quiz.map((q) => q.q)));
    expect(cards.some((c) => quizQs.has(c.front))).toBe(false);
  });

  it("interview and English decks exist; every card's deck is known", () => {
    expect(cards.filter((c) => c.deck === "interview").length).toBe(INTERVIEW_BANK.length);
    expect(cards.filter((c) => c.deck === "english").length).toBe(48);
    const deckIds = new Set(DECKS.map((d) => d.id));
    expect(cards.every((c) => deckIds.has(c.deck))).toBe(true);
  });

  it("deepSection extracts one section and stops at the next heading", () => {
    const md = "### How it works\nA\nB\n\n### Syntax\n~~~js\nx\n~~~\n### Common mistakes\n- one";
    expect(deepSection(md, "How it works")).toBe("A\nB");
    expect(deepSection(md, "Missing", "Common mistakes")).toBe("- one");
    expect(deepSection(null, "Syntax")).toBeNull();
  });

  it("works without a deep lesson (falls back to key points)", () => {
    const t = ALL_TOPICS[0]!;
    const c = topicCards(t, null);
    expect(c.find((x) => x.kind === "concept")!.back).toContain(t.points[0]!.slice(0, 10));
    expect(c.some((x) => x.kind === "mistakes")).toBe(false);
  });
});
