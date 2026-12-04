"use client";
import { useMemo, useState } from "react";
import hljs from "highlight.js/lib/core";
import javascript from "highlight.js/lib/languages/javascript";
import typescript from "highlight.js/lib/languages/typescript";
import sql from "highlight.js/lib/languages/sql";
import bash from "highlight.js/lib/languages/bash";
import yaml from "highlight.js/lib/languages/yaml";
import json from "highlight.js/lib/languages/json";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import nginx from "highlight.js/lib/languages/nginx";
import xml from "highlight.js/lib/languages/xml";
import css from "highlight.js/lib/languages/css";
import python from "highlight.js/lib/languages/python";
import java from "highlight.js/lib/languages/java";
import plaintext from "highlight.js/lib/languages/plaintext";

const LANGS: Record<string, Parameters<typeof hljs.registerLanguage>[1]> = { javascript, typescript, sql, bash, yaml, json, dockerfile, nginx, xml, css, python, java, plaintext };
for (const [name, def] of Object.entries(LANGS)) if (!hljs.getLanguage(name)) hljs.registerLanguage(name, def);

const ALIASES: Record<string, string> = {
  js: "javascript", jsx: "javascript", mjs: "javascript", cjs: "javascript", node: "javascript",
  ts: "typescript", tsx: "typescript", sh: "bash", shell: "bash", zsh: "bash", console: "bash", powershell: "bash", ps1: "bash",
  yml: "yaml", html: "xml", jsonc: "json", docker: "dockerfile", py: "python", text: "plaintext", txt: "plaintext", de: "plaintext", mermaid: "plaintext", graphql: "plaintext", prisma: "plaintext",
};

export function normalizeLang(lang?: string): string {
  const l = (lang ?? "").trim().toLowerCase();
  if (!l) return "";
  const a = ALIASES[l] ?? l;
  return hljs.getLanguage(a) ? a : "plaintext";
}

/**
 * Highlighted code block. highlight.js escapes the input, so the generated HTML is safe
 * to inject (no user HTML passes through unescaped).
 */
export function CodeBlock({ code, lang, className }: { code: string; lang?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const language = normalizeLang(lang);
  const html = useMemo(() => {
    try {
      if (language && language !== "plaintext") return hljs.highlight(code, { language, ignoreIllegals: true }).value;
      if (!language) {
        const auto = hljs.highlightAuto(code, ["javascript", "typescript", "sql", "bash", "json", "yaml"]);
        if (auto.relevance >= 5) return auto.value;
      }
    } catch {
      /* fall through to escaped plain text */
    }
    return code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }, [code, language]);

  return (
    <div className={`code-block group relative my-2 overflow-hidden rounded-lg border border-border ${className ?? ""}`}>
      <div className="flex items-center justify-between border-b border-border bg-panel-2 px-3 py-1 text-[11px] text-muted">
        <span className="font-mono">{language && language !== "plaintext" ? language : lang || "code"}</span>
        <button
          type="button"
          className="rounded px-1.5 py-0.5 hover:bg-panel hover:text-fg"
          onClick={() => {
            navigator.clipboard?.writeText(code).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }).catch(() => {});
          }}
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <pre className="hljs m-0 overflow-x-auto p-3 text-[13px] leading-relaxed"><code dangerouslySetInnerHTML={{ __html: html }} /></pre>
    </div>
  );
}
