"use client";
import { useState } from "react";
import { Button, Card, ErrorText, Field, Input, Loading, PageHeader } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { initials, useAccount } from "@/components/AccountMenu";
import { api, useApi } from "@/lib/client";
import { prettyDate } from "@/lib/schedule/dates";

type U = { id: string; email: string; name: string; phone: string; createdAt: string; admin: boolean; me: boolean };

/** Admin only: create logins for students and reset their passwords. */
export default function AdminUsersPage() {
  const t = useT();
  const acc = useAccount();
  const list = useApi<{ users: U[] }>(acc.data?.admin ? "/api/admin/users" : null);
  const empty = { name: "", email: "", phone: "", password: "", again: "" };
  const [f, setF] = useState(empty);
  const [err, setErr] = useState<unknown>();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [reset, setReset] = useState<{ id: string; pw: string } | null>(null);
  const [resetMsg, setResetMsg] = useState("");

  if (!acc.data) return acc.error ? <ErrorText error={acc.error} /> : <Loading />;
  if (!acc.data.admin) {
    return <Card title={t("Not allowed", "अनुमति नहीं")}><p className="text-sm">{t("Only the admin can create users. Sign in with your own account to study.", "सिर्फ़ admin नए users बना सकता है। पढ़ाई के लिए अपने account से sign in करें।")}</p></Card>;
  }
  const valid = f.name.trim() && /\S+@\S+\.\S+/.test(f.email) && f.password.length >= 8 && f.password === f.again;

  return (
    <div className="space-y-4">
      <PageHeader title={t("Manage users", "यूज़र मैनेज करें")} subtitle={t("Create a login for a student. They sign in on the login page with this email and password — they cannot create accounts themselves.", "किसी student के लिए login बनाएँ। वो इसी email और password से login page पर sign in करेंगे — ख़ुद account नहीं बना सकते।")} />

      <Card title={t("Create a new user", "नया user बनाएँ")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t("Full name", "पूरा नाम")}><Input value={f.name} onChange={(e) => { setF({ ...f, name: e.target.value }); setMsg(""); }} autoComplete="off" /></Field>
          <Field label={t("Email (login)", "Email (login)")}><Input type="email" value={f.email} onChange={(e) => { setF({ ...f, email: e.target.value }); setMsg(""); }} autoComplete="off" /></Field>
          <Field label={t("Phone (optional)", "फ़ोन (वैकल्पिक)")}><Input type="tel" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoComplete="off" /></Field>
          <div className="hidden sm:block" />
          <Field label={t("Password", "पासवर्ड")} hint={t("At least 8 characters", "कम से कम 8 अक्षर")}><Input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="new-password" /></Field>
          <Field label={t("Password again", "पासवर्ड दोबारा")}><Input type="password" value={f.again} onChange={(e) => setF({ ...f, again: e.target.value })} autoComplete="new-password" /></Field>
        </div>
        {f.again && f.password !== f.again && <p className="mt-2 text-sm text-bad">{t("The two passwords differ", "दोनों पासवर्ड अलग हैं")}</p>}
        <ErrorText error={err} />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button disabled={!valid || busy} onClick={async () => {
            setBusy(true); setErr(undefined); setMsg("");
            try {
              await api("/api/admin/users", { body: { action: "create", name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), password: f.password } });
              setMsg(t(`✓ Account created for ${f.email.trim()} — share the email and password with them.`, `✓ ${f.email.trim()} का account बन गया — उन्हें email और password बता दें।`));
              setF(empty); await list.mutate();
            } catch (e) { setErr(e); } finally { setBusy(false); }
          }}>{busy ? t("Creating…", "बन रहा है…") : t("Create user", "User बनाएँ")}</Button>
          {msg && <span className="text-sm font-semibold text-ok">{msg}</span>}
        </div>
      </Card>

      <Card title={t(`All users (${list.data?.users.length ?? "…"})`, `सभी users (${list.data?.users.length ?? "…"})`)}>
        {!list.data ? (list.error ? <ErrorText error={list.error} /> : <Loading />) : (
          <ul className="divide-y divide-border">
            {list.data.users.map((u) => (
              <li key={u.id} className="py-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold">{initials(u.name, u.email)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{u.name || t("(no name)", "(नाम नहीं)")} {u.admin && <span className="ml-1 rounded bg-accent/15 px-1.5 py-0.5 text-[11px] font-semibold text-accent">admin</span>} {u.me && <span className="ml-1 text-[11px] text-muted">({t("you", "आप")})</span>}</div>
                    <div className="truncate text-sm text-muted">{u.email}{u.phone ? ` · ${u.phone}` : ""} · {t("since", "से")} {prettyDate(String(u.createdAt).slice(0, 10))}</div>
                  </div>
                  {!u.me && <Button variant="secondary" size="sm" onClick={() => { setReset(reset?.id === u.id ? null : { id: u.id, pw: "" }); setResetMsg(""); }}>{t("Reset password", "पासवर्ड रीसेट")}</Button>}
                </div>
                {reset?.id === u.id && (
                  <div className="mt-2 flex flex-wrap items-end gap-2 sm:pl-[52px]">
                    <div className="w-full max-w-xs"><Field label={t("New password (8+ characters)", "नया पासवर्ड (8+ अक्षर)")}><Input type="password" value={reset.pw} onChange={(e) => setReset({ id: u.id, pw: e.target.value })} autoComplete="new-password" /></Field></div>
                    <Button size="sm" disabled={reset.pw.length < 8} onClick={async () => { try { await api("/api/admin/users", { body: { action: "password", userId: u.id, password: reset.pw } }); setResetMsg(t("✓ Password changed", "✓ पासवर्ड बदल गया")); setReset(null); } catch (e) { setResetMsg(e instanceof Error ? e.message : String(e)); } }}>{t("Save", "सेव")}</Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {resetMsg && <p className="mt-2 text-sm font-semibold text-ok">{resetMsg}</p>}
      </Card>
    </div>
  );
}
