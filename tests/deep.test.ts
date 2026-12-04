import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { ALL_TOPICS } from "@/content/curriculum";
import { parseDeepFile } from "@/lib/deep";
import { englishDeepMarkdown, lessonOfTopic } from "@/lib/englishDeep";

const dir = path.join(process.cwd(), "src", "content", "deep");
const all = new Map<string, string>();
const duplicates: string[] = [];
for (const f of readdirSync(dir).filter((n) => n.endsWith(".md"))) {
  for (const [k, v] of parseDeepFile(readFileSync(path.join(dir, f), "utf8"))) {
    if (all.has(k)) duplicates.push(k);
    all.set(k, v);
  }
}
// English-fluency topics (months 7–10) are generated from the Hindi → English course
for (const t of ALL_TOPICS) {
  const l = lessonOfTopic(t.id);
  if (l) all.set(t.id, englishDeepMarkdown(l, "en"));
}

const REQUIRED = ["How it works", "When to use", "Common mistakes"];

describe("deep-dive lessons (static, no AI required)", () => {
  it("no duplicate or unknown topic sections", () => {
    expect(duplicates).toEqual([]);
    const known = new Set(ALL_TOPICS.map((t) => t.id));
    expect([...all.keys()].filter((k) => !known.has(k))).toEqual([]);
  });

  it("every curriculum topic has a deep dive", () => {
    expect(ALL_TOPICS.filter((t) => !all.has(t.id)).map((t) => t.id)).toEqual([]);
  });

  for (const t of ALL_TOPICS) {
    it(`${t.id}: complete sections and examples`, () => {
      const md = all.get(t.id);
      if (!md) return; // reported by the coverage test above
      for (const h of REQUIRED) expect(md, `${t.id} missing "${h}"`).toContain(`### ${h}`);
      const fences = (md.match(/^~~~/gm) ?? []).length;
      expect(fences % 2, `${t.id} has an unclosed code fence`).toBe(0);
      if (t.kind !== "language") expect(fences / 2, `${t.id} needs at least 2 code/syntax examples`).toBeGreaterThanOrEqual(2);
      else expect(md, `${t.id} needs example sentences`).toMatch(/### Examples/);
      expect(md.length, `${t.id} is too short to be a deep explanation`).toBeGreaterThan(1200);
    });
  }
});
