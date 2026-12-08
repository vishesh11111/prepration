"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { Button, Card, ErrorText, Field, Input, Loading, PageHeader, Select } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { initials, useAccount } from "@/components/AccountMenu";
import { useGovt } from "@/components/govt/common";
import { ExamPicker } from "@/components/govt/ExamPicker";
import { EXAM } from "@/content/govt/exams";
import { STATE } from "@/content/govt/states";
import { DEGREES } from "@/lib/govt/eligibility";
import { courseInfo, planExams, type GovtSettings } from "@/lib/govt/plan";
import { api, useApi } from "@/lib/client";
import { COURSES, COURSE, type CourseId } from "@/lib/account";
import { prettyDate } from "@/lib/schedule/dates";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAYS_HI = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];

/** Name, email and password. */
function DetailsCard() {
  const t = useT();
  const acc = useAccount();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState<unknown>();
  useEffect(() => { if (acc.data) { setName(acc.data.name); setEmail(acc.data.email); } }, [acc.data]);
  const [pw, setPw] = useState({ current: "", next: "", again: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState<unknown>();
  if (!acc.data) return <Card title={t("Your details", "आपकी जानकारी")}><Loading /></Card>;
  const changed = name.trim() !== acc.data.name || email.trim().toLowerCase() !== acc.data.email;
  return (
    <Card title={t("Your details", "आपकी जानकारी")}>
      <div className="mb-4 flex items-center gap-4">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-accent text-2xl font-bold text-accent-fg">{initials(acc.data.name, acc.data.email)}</span>
        <div className="min-w-0">
          <div className="truncate text-lg font-bold">{acc.data.name || t("Student", "विद्यार्थी")}</div>
          <div className="truncate text-sm text-muted">{acc.data.email}</div>
          <div className="text-xs text-muted">{t("Member since", "सदस्य")} {prettyDate(String(acc.data.since).slice(0, 10))}</div>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("Full name", "पूरा नाम")}><Input value={name} onChange={(e) => { setName(e.target.value); setMsg(""); }} /></Field>
        <Field label={t("Email (used to sign in)", "Email (sign in के लिए)")}><Input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setMsg(""); }} /></Field>
      </div>
      <ErrorText error={err} />
      <div className="mt-3 flex items-center gap-3">
        <Button disabled={!changed} onClick={async () => { setErr(undefined); try { await api("/api/account", { body: { action: "profile", name: name.trim(), email: email.trim() } }); await acc.mutate(); setMsg(t("✓ Saved", "✓ सेव हो गया")); } catch (e) { setErr(e); } }}>{t("Save details", "जानकारी सेव करें")}</Button>
        {msg && <span className="text-sm font-semibold text-ok">{msg}</span>}
      </div>

      <details className="mt-5 rounded-xl ring-1 ring-border">
        <summary className="cursor-pointer px-3 py-2 text-sm font-semibold">🔒 {t("Change password", "पासवर्ड बदलें")}</summary>
        <div className="grid gap-3 p-3 sm:grid-cols-3">
          <Field label={t("Current password", "मौजूदा पासवर्ड")}><Input type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></Field>
          <Field label={t("New password", "नया पासवर्ड")} hint={t("At least 10 characters", "कम से कम 10 अक्षर")}><Input type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
          <Field label={t("New password again", "नया पासवर्ड दोबारा")}><Input type="password" autoComplete="new-password" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} /></Field>
        </div>
        <div className="flex items-center gap-3 px-3 pb-3">
          <Button disabled={!pw.current || pw.next.length < 10 || pw.next !== pw.again} onClick={async () => { setPwErr(undefined); setPwMsg(""); try { await api("/api/account", { body: { action: "password", current: pw.current, next: pw.next } }); setPw({ current: "", next: "", again: "" }); setPwMsg(t("✓ Password changed", "✓ पासवर्ड बदल गया")); } catch (e) { setPwErr(e); } }}>{t("Change password", "पासवर्ड बदलें")}</Button>
          {pw.again && pw.next !== pw.again && <span className="text-sm text-bad">{t("The two new passwords differ", "दोनों नए पासवर्ड अलग हैं")}</span>}
          {pwMsg && <span className="text-sm font-semibold text-ok">{pwMsg}</span>}
        </div>
        <div className="px-3 pb-3"><ErrorText error={pwErr} /></div>
      </details>
    </Card>
  );
}

/** Which courses are on, and which one is the main course (home page, menu order, title). */
function CoursesCard() {
  const t = useT();
  const acc = useAccount();
  const [sel, setSel] = useState<CourseId[]>([]);
  const [main, setMain] = useState<CourseId>("germany-it");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState<unknown>();
  useEffect(() => { setSel(acc.prefs.courses); setMain(acc.prefs.main); }, [acc.prefs.courses.join(), acc.prefs.main]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (id: CourseId) => {
    setMsg("");
    const next = sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id];
    if (!next.length) return;
    setSel(next);
    if (!next.includes(main)) setMain(next[0]!);
  };
  const changed = sel.slice().sort().join() !== acc.prefs.courses.slice().sort().join() || main !== acc.prefs.main;
  return (
    <section id="courses" className="scroll-mt-20">
      <Card title={t("My courses", "मेरे कोर्स")}>
        <p className="mb-3 text-sm text-muted">{t("Tick the courses you are doing and choose your main course. The menu, the home page and the app title follow your choice; each course keeps its own study plan and timetable (edit them below).", "जो कोर्स कर रहे हो उन्हें tick करो और मुख्य कोर्स चुनो। Menu, home page और app का title आपकी पसंद से बदलते हैं; हर कोर्स का अपना study plan और timetable है (नीचे बदल सकते हो)।")}</p>
        <div className="grid gap-3 md:grid-cols-3">
          {COURSES.map((c) => {
            const on = sel.includes(c.id);
            return (
              <div key={c.id} className={clsx("rounded-xl border-2 p-3 transition", on ? "border-accent bg-accent/5" : "border-border opacity-80")}>
                <label className="flex cursor-pointer items-start gap-2">
                  <input type="checkbox" className="mt-1 h-4 w-4" checked={on} onChange={() => toggle(c.id)} aria-label={c.name} />
                  <span><span className="font-semibold">{c.icon} {t(c.name, c.hi)}</span><span className="mt-0.5 block text-[13px] text-muted">{t(c.desc, c.descHi)}</span></span>
                </label>
                <label className={clsx("mt-2 flex items-center gap-2 text-sm", !on && "pointer-events-none opacity-40")}>
                  <input type="radio" name="main-course" className="h-4 w-4" disabled={!on} checked={main === c.id} onChange={() => { setMain(c.id); setMsg(""); }} aria-label={`${c.name} main`} />
                  {main === c.id ? <b className="text-accent">★ {t("Main course", "मुख्य कोर्स")}</b> : t("Make main course", "मुख्य कोर्स बनाओ")}
                </label>
              </div>
            );
          })}
        </div>
        <ErrorText error={err} />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button disabled={!changed} onClick={async () => { setErr(undefined); try { await api("/api/account", { body: { action: "courses", courses: sel, main } }); await acc.mutate(); setMsg(t("✓ Saved — menu and home page updated", "✓ सेव हो गया — menu और home page बदल गए")); } catch (e) { setErr(e); } }}>{t("Save courses", "कोर्स सेव करें")}</Button>
          {msg && <><span className="text-sm font-semibold text-ok">{msg}</span><Link href={COURSE[main].home} className="text-sm font-semibold text-accent underline">{t("Open main course →", "मुख्य कोर्स खोलो →")}</Link></>}
        </div>
      </Card>
    </section>
  );
}

/** Govt course: exams, profile summary, daily hours and rest day — saving rebuilds the timetable. */
function GovtCourseCard() {
  const t = useT();
  const g = useGovt();
  const s = g.data?.settings ?? null;
  const [draft, setDraft] = useState<GovtSettings | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => { setDraft(s); }, [s]);
  if (!g.data) return <Loading />;
  if (!s || !draft) {
    return <p className="text-sm">{t("You have not made your government-exam plan yet.", "आपने अभी सरकारी exam का plan नहीं बनाया है।")} <Link href="/govt" className="font-semibold text-accent underline">{t("Create it now →", "अभी बनाओ →")}</Link></p>;
  }
  const p = s.profile;
  const changed = JSON.stringify([draft.hours, draft.restDay, draft.startTime, draft.pace]) !== JSON.stringify([s.hours, s.restDay, s.startTime, s.pace]);
  const info = courseInfo(draft);
  return (
    <div className="space-y-3">
      <ExamPicker />
      {p && (
        <div className="rounded-lg bg-panel-2 p-3 text-[13.5px]">
          <b>{t("Profile used for suggestions", "Suggestions के लिए profile")}:</b> {DEGREES.find((d) => d.id === p.degree)?.name} · {p.category.toUpperCase()}{p.state ? ` · ${STATE[p.state]?.name ?? p.state}` : ""}{p.gender ? ` · ${p.gender}` : ""}{p.dob ? ` · ${t("born", "जन्म")} ${prettyDate(p.dob)}` : ""}{p.pwd ? " · PwBD" : ""}
          {" "}<Link href="/govt/eligibility" className="font-semibold text-accent underline">{t("Edit profile", "Profile बदलें")}</Link>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-4">
        <Field label={t("Study hours per day", "रोज़ पढ़ाई के घंटे")}>
          <Select value={draft.hours ?? 5} onChange={(e) => { setDraft({ ...draft, hours: Number(e.target.value) as 4 | 5 | 6 }); setMsg(""); }}>
            {[4, 5, 6].map((h) => <option key={h} value={h}>{t(`${h} hours`, `${h} घंटे`)}</option>)}
          </Select>
        </Field>
        <Field label={t("Pace", "गति")}>
          <Select value={draft.pace ?? 1} onChange={(e) => { setDraft({ ...draft, pace: Number(e.target.value) as 1 | 2 }); setMsg(""); }}>
            <option value={1}>{t("Normal — 1 topic a day", "सामान्य — रोज़ 1 topic")}</option>
            <option value={2}>{t("Fast track — 2 topics a day", "फ़ास्ट ट्रैक — रोज़ 2 topics")}</option>
          </Select>
        </Field>
        <Field label={t("Day starts at", "दिन शुरू")}>
          <Input type="time" value={draft.startTime ?? "06:30"} onChange={(e) => { setDraft({ ...draft, startTime: e.target.value }); setMsg(""); }} />
        </Field>
        <Field label={t("Weekly rest day", "साप्ताहिक छुट्टी")}>
          <Select value={draft.restDay ?? ""} onChange={(e) => { setDraft({ ...draft, restDay: e.target.value === "" ? null : Number(e.target.value) }); setMsg(""); }}>
            <option value="">{t("No rest day", "कोई छुट्टी नहीं")}</option>
            {WEEKDAYS.map((d, i) => <option key={d} value={i}>{t(d, WEEKDAYS_HI[i]!)}</option>)}
          </Select>
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Button disabled={!changed} onClick={async () => { await g.saveSettings(draft); setMsg(t("✓ Saved — timetable rebuilt", "✓ सेव हो गया — timetable फिर से बना")); }}>{t("Save study plan", "Study plan सेव करें")}</Button>
        <span>{t(`Course: ${info.total} study days → finishes ${prettyDate(info.ends)}`, `कोर्स: ${info.total} दिन → ${prettyDate(info.ends)} तक`)}</span>
        {msg && <span className="font-semibold text-ok">{msg}</span>}
      </div>
      <p className="text-[13px] text-muted">{t(`Preparing: ${planExams(s).map((e) => EXAM[e].short).join(" + ")}. Change exams above — the daily timetable, chapters, tests and job plan all follow.`, `तैयारी: ${planExams(s).map((e) => EXAM[e].short).join(" + ")}. ऊपर exams बदलो — रोज़ का timetable, chapters, tests और job plan सब उसी हिसाब से बदलते हैं।`)}</p>
    </div>
  );
}

type ProgSettings = { programStart: string; startTime: string; dailyMinutes: number; restDay: number };
function GermanyCourseCard() {
  const t = useT();
  const r = useApi<{ settings: ProgSettings | null }>("/api/settings");
  const st = r.data?.settings;
  if (!r.data) return <Loading />;
  return (
    <div className="text-sm">
      {st ? (
        <ul className="mb-2 grid gap-1 sm:grid-cols-2">
          <li>📅 {t("Programme start", "प्रोग्राम शुरू")}: <b>{prettyDate(st.programStart)}</b></li>
          <li>⏰ {t("Daily", "रोज़")}: <b>{Math.floor(st.dailyMinutes / 60)} h{st.dailyMinutes % 60 ? ` ${st.dailyMinutes % 60} min` : ""}</b> {t("from", "से")} <b>{st.startTime}</b></li>
          <li>🛌 {t("Rest day", "छुट्टी")}: <b>{st.restDay < 0 ? t("none", "नहीं") : t(WEEKDAYS[st.restDay]!, WEEKDAYS_HI[st.restDay]!)}</b></li>
        </ul>
      ) : <p className="mb-2 text-muted">{t("No schedule yet.", "अभी कोई schedule नहीं।")}</p>}
      <div className="flex flex-wrap gap-3">
        <Link href="/settings" className="font-semibold text-accent underline">{t("Edit study schedule", "Study schedule बदलें")}</Link>
        <Link href="/profile" className="font-semibold text-accent underline">{t("Edit resume profile", "Resume profile बदलें")}</Link>
        <Link href="/dashboard" className="font-semibold text-accent underline">{t("Open dashboard", "Dashboard खोलें")}</Link>
      </div>
    </div>
  );
}

function EnglishCourseCard() {
  const t = useT();
  return (
    <div className="flex flex-wrap gap-3 text-sm">
      <Link href="/english/course/plan" className="font-semibold text-accent underline">{t("Edit English study plan", "English study plan बदलें")}</Link>
      <Link href="/english/course" className="font-semibold text-accent underline">{t("Open English course", "English course खोलें")}</Link>
    </div>
  );
}

export default function AccountPage() {
  const t = useT();
  const acc = useAccount();
  if (acc.error) return <ErrorText error={acc.error} />;
  const BODY: Record<CourseId, () => React.ReactNode> = { govt: () => <GovtCourseCard />, "germany-it": () => <GermanyCourseCard />, english: () => <EnglishCourseCard /> };
  return (
    <div className="space-y-4">
      <PageHeader title={t("My account", "मेरा अकाउंट")} subtitle={t("Your name and email, password, the courses you are doing and their study plans — all in one place.", "आपका नाम और email, पासवर्ड, आपके कोर्स और उनके study plans — सब एक जगह।")} />
      <DetailsCard />
      <CoursesCard />
      {acc.prefs.courses.map((id) => (
        <Card key={id} title={`${COURSE[id].icon} ${t(COURSE[id].name, COURSE[id].hi)} — ${t("study plan", "study plan")}${id === acc.prefs.main ? ` (★ ${t("main", "मुख्य")})` : ""}`}>
          {BODY[id]()}
        </Card>
      ))}
    </div>
  );
}
