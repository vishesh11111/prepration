"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, useApi } from "@/lib/client";
import { COURSE, DEFAULT_PREFS, type AccountPrefs } from "@/lib/account";
import { usePrefs, useT } from "./Prefs";

export type Account = { email: string; name: string; since: string; prefs: AccountPrefs; chosen: boolean; admin?: boolean };

/** The signed-in student's account and course choice (cached; shared by the header, sidebar and Account page). */
export function useAccount() {
  const r = useApi<Account>("/api/account");
  return { ...r, prefs: r.data?.prefs ?? DEFAULT_PREFS };
}

export const initials = (name: string, email: string) => {
  const parts = (name || email.split("@")[0] || "?").trim().split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? parts[parts.length - 1]![0] : "")).toUpperCase();
};

/** Round profile button in the header with a dropdown: who you are, account, courses, settings, sign out. */
export function AccountMenu() {
  const t = useT();
  const router = useRouter();
  const { data, prefs } = useAccount();
  const { prefs: ui, setPrefs } = usePrefs();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);
  const name = data?.name || t("Student", "विद्यार्थी");
  const email = data?.email ?? "";
  const main = COURSE[prefs.main];
  const item = "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm hover:bg-panel-2";

  return (
    <div className="relative" ref={box} data-no-read>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("Account menu", "अकाउंट मेन्यू")}
        title={data ? `${name} · ${email}` : undefined}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-[13px] font-bold shadow-brand ring-2 ring-white/60 hover:brightness-105 dark:ring-white/10"
      >
        {data ? initials(data.name, data.email) : "👤"}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-11 z-40 w-[min(18rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-border bg-panel shadow-xl">
          <div className="flex items-center gap-3 border-b border-border p-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold">{data ? initials(data.name, data.email) : "👤"}</span>
            <div className="min-w-0">
              <div className="truncate font-semibold">{name}</div>
              <div className="truncate text-xs text-muted">{email}</div>
            </div>
          </div>
          <div className="border-b border-border px-3 py-2 text-xs">
            <span className="text-muted">{t("Main course", "मुख्य कोर्स")}:</span> <b>{main.icon} {t(main.name, main.hi)}</b>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2 text-xs">
            <span className="text-muted">{t("Voice", "आवाज़")}:</span>
            <div className="flex overflow-hidden rounded-lg border border-border">
              {(["female", "male"] as const).map((g) => <button key={g} onClick={() => setPrefs({ gender: g })} aria-pressed={ui.gender === g} className={ui.gender === g ? "bg-brand px-2 py-1 font-semibold" : "px-2 py-1 hover:bg-panel-2"}>{g === "female" ? `👩 ${t("Female", "महिला")}` : `👨 ${t("Male", "पुरुष")}`}</button>)}
            </div>
            <select aria-label={t("Speaking speed", "बोलने की गति")} className="rounded-lg border border-border bg-panel px-1 py-1" value={ui.rate} onChange={(e) => setPrefs({ rate: Number(e.target.value) })}>
              {[0.75, 0.85, 0.95, 1.05, 1.2].map((r) => <option key={r} value={r}>{r === 0.95 ? "1×" : `${r}×`}</option>)}
            </select>
          </div>
          <div className="p-1.5">
            <Link role="menuitem" href="/account" onClick={() => setOpen(false)} className={item}>👤 {t("My account", "मेरा अकाउंट")}</Link>
            <Link role="menuitem" href="/account#courses" onClick={() => setOpen(false)} className={item}>📚 {t("Choose / change course", "कोर्स चुनें / बदलें")}</Link>
            {data?.admin && <Link role="menuitem" href="/admin/users" onClick={() => setOpen(false)} className={item}>👥 {t("Manage users", "यूज़र मैनेज करें")}</Link>}
            <Link role="menuitem" href="/settings" onClick={() => setOpen(false)} className={item}>⚙️ {t("Settings", "सेटिंग्स")}</Link>
            <button
              role="menuitem"
              className={`${item} text-bad`}
              onClick={async () => { setOpen(false); await api("/api/auth/logout", { method: "POST" }); router.push("/login"); }}
            >
              ⎋ {t("Sign out", "साइन आउट")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
