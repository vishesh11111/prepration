"use client";
import { useEffect, useId, useState } from "react";

/** Renders Mermaid source to SVG client-side (strict security level: no scripts/links in diagrams). */
export function MermaidView({ source }: { source: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [svg, setSvg] = useState("");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: document.documentElement.classList.contains("dark") ? "dark" : "default" });
        await mermaid.parse(source);
        const { svg } = await mermaid.render(`m${id}${Date.now()}`, source);
        if (!cancelled) { setSvg(svg); setError(null); }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message.split("\n")[0]! : "Invalid diagram");
      }
    }, 300);
    return () => { cancelled = true; clearTimeout(t); };
  }, [source, id]);
  return (
    <div className="min-h-40 overflow-auto rounded-md border border-border bg-white p-3 dark:bg-panel-2">
      {error ? <p className="text-sm text-bad">Diagram error: {error}</p> : <div dangerouslySetInnerHTML={{ __html: svg }} />}
    </div>
  );
}
