"use client";
import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { api } from "@/lib/client";
import { notebookBody, notebookTitle, type QA } from "@/lib/notebook";
import { useT } from "./Prefs";

const MAP_KEY = "gita-notebook-keys";
function savedId(key?: string): string | null {
  if (!key) return null;
  try { return (JSON.parse(localStorage.getItem(MAP_KEY) ?? "{}") as Record<string, string>)[key] ?? null; } catch { return null; }
}
function rememberId(key: string | undefined, id: string) {
  if (!key) return;
  try {
    const m = JSON.parse(localStorage.getItem(MAP_KEY) ?? "{}") as Record<string, string>;
    m[key] = id;
    localStorage.setItem(MAP_KEY, JSON.stringify(m));
  } catch { /* storage blocked: a second save creates a new note */ }
}

/**
 * 📓 Save to notebook — saves AI question(s) + answer(s) as one note in Notes & bookmarks.
 * Title = section name + first question. With `saveKey`, saving the same chat again updates
 * that note (so the whole conversation is kept in one place, no duplicates).
 */
export function SaveToNotebook({ section, items, saveKey, tags = [], topicId, label, size = "sm", className }: {
  section: string;
  items: QA[] | (() => QA[]);
  saveKey?: string;
  tags?: string[];
  topicId?: string | null;
  label?: string;
  size?: "xs" | "sm";
  className?: string;
}) {
  const t = useT();
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [err, setErr] = useState<string | null>(null);

  async function save() {
    const list = (typeof items === "function" ? items() : items).filter((x) => x.q.trim() || x.a.trim());
    if (!list.length) return;
    setState("saving"); setErr(null);
    const url = typeof window !== "undefined" ? window.location.href : "";
    const note = {
      title: notebookTitle(section, list),
      body: notebookBody(section, list, { url }),
      tags: [...new Set(["notebook", "ai", ...tags])].slice(0, 20),
      url,
      topicId: topicId ?? null,
    };
    try {
      const existing = savedId(saveKey);
      let id: string | null = null;
      if (existing) {
        try { await api(`/api/resources/notes/${existing}`, { method: "PATCH", body: note }); id = existing; } catch { id = null; }  // deleted meanwhile → create again
      }
      if (!id) {
        const created = await api<{ id: string }>("/api/resources/notes", { body: note });
        id = created.id;
        rememberId(saveKey, id);
      }
      setState("saved");
      setTimeout(() => setState((s) => (s === "saved" ? "idle" : s)), 4000);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
      setState("error");
    }
  }

  const text = state === "saving" ? t("Saving…", "सेव हो रहा है…")
    : state === "saved" ? t("Saved to notebook ✓", "नोटबुक में सेव ✓")
    : label ?? t("Save chat to notebook", "पूरी चैट नोटबुक में सेव करें");
  return (
    <span className={clsx("inline-flex flex-wrap items-center gap-2", className)} data-no-read>
      <button
        type="button"
        onClick={save}
        disabled={state === "saving"}
        className={clsx(
          "inline-flex items-center gap-1 rounded-md border font-medium transition disabled:opacity-60",
          size === "xs" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
          state === "saved" ? "border-ok/40 bg-ok/10 text-ok" : "border-accent/40 bg-accent/10 text-accent hover:bg-accent/20",
        )}
        title={t("Save the question(s) and answer(s) as one note — title from the section and the question", "सवाल और जवाब एक नोट में सेव करें — टाइटल सेक्शन और सवाल से")}
      >
        <span aria-hidden>📓</span>{text}
      </button>
      {state === "saved" && <Link href="/notes" className="text-[11px] text-accent underline">{t("Open notebook", "नोटबुक खोलें")}</Link>}
      {err && <span className="text-[11px] text-bad">{err}</span>}
    </span>
  );
}
