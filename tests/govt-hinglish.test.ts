import { describe, it, expect } from "vitest";
import { TOPICS } from "@/content/govt/topics";
import { EASY } from "@/content/govt/easy";
import { HINGLISH_TOPICS, toHinglish } from "@/content/govt/hinglish";
import { UI_HINGLISH } from "@/content/govt/hinglish/ui";

describe("govt Hinglish content", () => {
  it("covers every topic, aligned 1:1 with the English notes and lessons", () => {
    for (const t of TOPICS) {
      const h = HINGLISH_TOPICS[t.id];
      expect(h, `missing Hinglish for ${t.id}`).toBeDefined();
      expect(h!.notes.length, `${t.id} notes`).toBe(t.notes.length);
      const easy = EASY[t.id] ?? [];
      expect(h!.simple.length, `${t.id} simple`).toBe(easy.length);
      expect(h!.remember.length, `${t.id} remember`).toBe(easy.length);
      for (const s of [...h!.notes, ...h!.simple, ...h!.remember]) expect(s.trim().length).toBeGreaterThan(0);
    }
  });

  it("has no ids that are not real topics", () => {
    const ids = new Set(TOPICS.map((t) => t.id));
    for (const id of Object.keys(HINGLISH_TOPICS)) expect(ids.has(id), id).toBe(true);
  });

  it("translates topic text and keeps the same paragraph structure", () => {
    for (const t of TOPICS) {
      const h = HINGLISH_TOPICS[t.id]!;
      // Formula / keyword-list lines may read the same in Hinglish; what matters is that each maps to its entry.
      t.notes.forEach((n, i) => expect(toHinglish(n)).toBe(h.notes[i]));
      (EASY[t.id] ?? []).forEach((e, i) => {
        const hl = toHinglish(e.simple);
        expect(hl).toBe(h.simple[i]);
        expect(toHinglish(e.remember)).toBe(h.remember[i]);
        expect(hl.split("\n\n").length, `${t.id} paragraphs`).toBe(e.simple.split("\n\n").length);
      });
    }
  });

  it("keeps placeholders in UI templates", () => {
    for (const [en, hl] of Object.entries(UI_HINGLISH)) {
      const a = (en.match(/\{\d+\}/g) ?? []).sort().join();
      const b = (hl.match(/\{\d+\}/g) ?? []).sort().join();
      expect(b, en).toBe(a);
    }
  });

  it("fills templates and translates their parts", () => {
    expect(toHinglish("Day 3 of 49")).toBe("दिन 3 / 49");
    expect(toHinglish("not a known string")).toBe("not a known string");
  });
});

describe("हिंदी + English style", () => {
  const all = () => [...Object.values(HINGLISH_TOPICS).flatMap((h) => [...h.notes, ...h.simple, ...h.remember]), ...Object.values(UI_HINGLISH)];
  it("explains in Devanagari (no Roman-Hindi words left)", () => {
    const roman = /\b(hai|hain|karo|karta|karte|mein|nahi|aur|ke liye|hota|chahiye|sakte|wala|wale|pehle|sirf)\b/;
    const bad = all().filter((s) => roman.test(s));
    expect(bad.slice(0, 5)).toEqual([]);
  });
  it("keeps technical terms in English", () => {
    const sync = HINGLISH_TOPICS["os-sync"]!.simple.join(" ");
    for (const term of ["Deadlock", "Mutual exclusion", "semaphore", "Banker's algorithm"]) expect(sync.toLowerCase()).toContain(term.toLowerCase());
    expect(sync).toMatch(/[\u0900-\u097F]/);
  });
});
