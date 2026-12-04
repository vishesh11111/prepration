"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CodeEditor } from "@/components/CodeEditor";
import { Button, Card, PageHeader } from "@/components/ui";
import { runInSandbox, SANDBOX_NOTE, type RunResult } from "@/lib/sandbox";
import { getTopic } from "@/content/curriculum";

const DEFAULT = `// Event loop ordering — predict the output, then run.
console.log("1 sync");
setTimeout(() => console.log("4 macrotask"), 0);
Promise.resolve().then(() => console.log("3 microtask"));
console.log("2 sync");
await __sleep(10); // top-level await is allowed in the playground
`;

function Playground() {
  const sp = useSearchParams();
  const [code, setCode] = useState(DEFAULT);
  const [out, setOut] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const t = sp.get("topic");
    const ex = t ? getTopic(t)?.example : undefined;
    if (ex && ["javascript", "typescript"].includes(ex.lang)) setCode(`// ${getTopic(t!)!.title}\n${ex.code}\n`);
    else {
      try { const saved = localStorage.getItem("playground"); if (saved) setCode(saved); } catch {}
    }
  }, [sp]);

  async function run() {
    setBusy(true);
    try { localStorage.setItem("playground", code); } catch {}
    // Allow top-level await by wrapping in an async IIFE.
    setOut(await runInSandbox(`return (async () => {\n${code}\n})();`));
    setBusy(false);
  }

  return (
    <div>
      <PageHeader title="Code playground" subtitle={`Experiment with JavaScript. ${SANDBOX_NOTE} TypeScript type annotations are not executed here — use plain JS.`} actions={<Button onClick={run} disabled={busy}>{busy ? "Running…" : "▶ Run"}</Button>} />
      <div className="grid gap-4 @3xl:grid-cols-2">
        <CodeEditor value={code} onChange={setCode} height={460} />
        <Card title="Console output">
          {out ? (
            <div className="font-mono text-xs">
              {out.logs.map((l, i) => <div key={i} className="border-b border-border/50 py-0.5">{l}</div>)}
              {out.error && <div className="mt-2 whitespace-pre-wrap text-bad">{out.error}</div>}
              <div className="mt-2 text-muted">Finished in {out.ms} ms</div>
            </div>
          ) : <p className="text-sm text-muted">Run the code to see output.</p>}
        </Card>
      </div>
    </div>
  );
}

export default function PlaygroundPage() {
  return <Suspense><Playground /></Suspense>;
}
