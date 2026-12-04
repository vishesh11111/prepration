"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Monaco = dynamic(() => import("@monaco-editor/react").then((m) => m.default), { ssr: false, loading: () => <div className="p-3 text-xs text-muted">Loading editor…</div> });

/** Monaco editor with a plain textarea fallback (e.g. offline, when the editor CDN is unavailable). */
export function CodeEditor({ value, onChange, language = "javascript", height = 360 }: { value: string; onChange: (v: string) => void; language?: string; height?: number }) {
  const [dark, setDark] = useState(false);
  const [plain, setPlain] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    const t = setTimeout(() => { if (!document.querySelector(".monaco-editor")) setPlain(true); }, 8000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="overflow-hidden rounded-md border border-border">
      {plain ? (
        <textarea
          aria-label="Code editor"
          spellCheck={false}
          className="block w-full bg-panel p-3 font-mono text-sm outline-none"
          style={{ height }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Tab") {
              e.preventDefault();
              const el = e.currentTarget;
              const s = el.selectionStart;
              onChange(value.slice(0, s) + "  " + value.slice(el.selectionEnd));
              requestAnimationFrame(() => el.setSelectionRange(s + 2, s + 2));
            }
          }}
        />
      ) : (
        <Monaco
          height={height}
          language={language}
          theme={dark ? "vs-dark" : "light"}
          value={value}
          onChange={(v) => onChange(v ?? "")}
          onMount={() => setPlain(false)}
          options={{ minimap: { enabled: false }, fontSize: 13, tabSize: 2, scrollBeyondLastLine: false, automaticLayout: true }}
        />
      )}
      <div className="flex justify-end border-t border-border bg-panel-2 px-2 py-1">
        <button className="text-[11px] text-muted underline" onClick={() => setPlain(!plain)}>{plain ? "Use rich editor" : "Use plain editor"}</button>
      </div>
    </div>
  );
}
