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
