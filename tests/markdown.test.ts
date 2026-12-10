import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Markdown, InlineMd } from "@/components/Markdown";

const html = (text: string) => renderToStaticMarkup(createElement(Markdown, { text }));

describe("Markdown renderer", () => {
  it("renders fenced code with highlighting and language label", () => {
    const out = html("Theory first.\n\n```javascript\nconst x = 1; // c\nfunction f() { return x; }\n```\n\nAfter.");
    expect(out).toContain("hljs-keyword");
    expect(out).toContain("hljs-comment");
    expect(out).toContain(">javascript<");
    expect(out).toContain("<p>After.</p>");
  });
  it("renders code fences indented inside numbered lists", () => {
    const out = html("1. Step one:\n   ```js\n   let a = [1, 2];\n   ```\n2. Step two");
    expect(out).toContain("<ol");
    expect(out).toContain("hljs");
    expect(out).toContain("Step two");
    expect(out).not.toContain("```");
  });
  it("renders an unclosed fence as code instead of raw text", () => {
    const out = html("Example:\n```ts\ntype A = { id: string }");
    expect(out).toContain("hljs");
    expect(out).not.toContain("```");
  });
  it("supports tilde fences, tables, headings, quotes and inline code", () => {
    const out = html("## Event loop\n\n> Note: `await` pauses\n\n| Queue | Example |\n|---|---|\n| micro | `Promise.then` |\n\n~~~sql\nSELECT 1;\n~~~");
    expect(out).toContain("<h2");
    expect(out).toContain("<blockquote");
    expect(out).toContain("<table");
    expect(out).toContain('<code class="inline-code">Promise.then</code>');
    expect(out).toContain("hljs-keyword");
  });
  it("never injects raw HTML", () => {
    const out = html('<img src=x onerror="alert(1)"> and ```\n<script>alert(1)</script>\n```');
    expect(out).not.toContain("<img");
    expect(out).not.toContain("<script>");
  });
  it("inline markdown renders backticks as code", () => {
    const out = renderToStaticMarkup(createElement(InlineMd, { text: "`var` function-scoped hota hai, **bold** aur *italic*" }));
    expect(out).toContain('<code class="inline-code">var</code>');
    expect(out).toContain("<strong>bold</strong>");
    expect(out).toContain("<em>italic</em>");
  });
  it("does not italicise multiplication", () => {
    const out = renderToStaticMarkup(createElement(InlineMd, { text: "2 * 3 * 4 = 24" }));
    expect(out).not.toContain("<em>");
  });
});

describe("notebook section", () => {
  it("keeps its Rule sub-headings inside the notebook box", () => {
    const text = ["## 5. Write this in your notebook", "### Rule 1: Each / every", "- **Rule:** singular verb", "### Rule 2: Neither … nor", "- **Rule:** verb agrees with the nearer subject", "## 6. Key terms", "text"].join("\n");
    const out = html(text);
    const box = out.slice(out.indexOf("notebook-box"), out.indexOf("6. Key terms"));
    expect(box).toContain("Rule 1: Each / every");
    expect(box).toContain("Rule 2: Neither … nor");
    expect(out.match(/notebook-box/g)).toHaveLength(1);
  });
});

describe("AI Markdown slips", () => {
  const N = String.fromCharCode(10);
  it("turns indented, space-less and list-item headings into real headings", () => {
    const out = html(["## 3. Key Concepts", "      ### Singular vs. Plural Subjects", "      जब एकल विषय होता है", "###Special Cases", "- ### Collective Nouns", "text"].join(N));
    expect(out).not.toContain("###");
    expect((out.match(/<h3/g) ?? []).length).toBe(3);
  });
  it("leaves code blocks and #hashtags alone", async () => {
    const { normalizeMd } = await import("@/lib/mdNormalize");
    const code = ["```python", "    ## not a heading", "```", "#1 rank"].join(N);
    expect(normalizeMd(code)).toBe(code);
  });
});

describe("study blocks everywhere (notebook, notes)", () => {
  const N = String.fromCharCode(10);
  it("draws flashcards and quiz from Markdown, also loose or split-fence ones", () => {
    const fenced = html(["## 9. Flashcards", "```flashcards", "noun :: naming word", "```", "## 10. Quiz", "```quiz", "Q: [IBPS · Easy] Pick the noun", "A) run", "B) Delhi", "Answer: B | proper noun", "```"].join(N));
    expect(fenced).toContain("flashcards — ");
    expect(fenced).toContain("Quiz — ");
    expect(fenced).not.toContain("```");
    const split = html(["## 9. Flashcards", "```", "flashcards", "verb :: action word", "```"].join(N));
    expect(split).toContain("flashcards — ");
    const loose = html(["## 10. Quiz", "Q: Pick the noun", "A) run", "B) Delhi", "Answer: B | proper noun"].join(N));
    expect(loose).toContain("Quiz — ");
  });
});

describe("math formulas", () => {
  const sample = String.raw`### 2.1 Simple Percentage
प्रतिशत परिवर्तन को एक फार्मूला से व्यक्त किया जा सकता है:
\[
\text{Percentage Change} = \frac{\text{New} - \text{Old}}{\text{Old}} \times 100
\]

उदाहरण: inline \(a^2 + b^2\) and $\frac{1}{2}$ but $5 and $10 stay text.
[
\text{Net} = a + b + \frac{a \times b}{100}
]
[
just a bracket
]`;
  it("draws display and inline formulas with KaTeX, keeps prices and plain brackets as text", () => {
    const out = html(sample);
    expect((out.match(/class="math-block/g) ?? []).length).toBe(2);
    expect((out.match(/class="math-inline/g) ?? []).length).toBe(2);
    expect(out).toContain("katex");
    expect(out).not.toContain(String.raw`\frac`);
    expect(out).toContain("$5 and $10 stay text");
    expect(out).toContain("just a bracket");
  });
  it("speaks formulas as words", async () => {
    const { texToSpeech, speakMathIn } = await import("@/lib/mathSpeech");
    expect(texToSpeech(String.raw`\text{Percentage Change} = \frac{250 - 200}{200} \times 100 = 25\%`)).toBe("Percentage Change equals 250 minus 200, divided by 200, times 100 equals 25 percent");
    expect(texToSpeech("a^2 + b^{n}")).toBe("a squared plus b to the power n");
    expect(speakMathIn(String.raw`So \(x^3\) here`)).toBe("So x cubed here");
  });
});

