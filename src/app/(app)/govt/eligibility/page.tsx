"use client";
import { useEffect, useState } from "react";
import { Button, Card, ErrorText, Loading, PageHeader } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { useL } from "@/components/govt/GovtLang";
import { localToday, useGovt } from "@/components/govt/common";
import { DEFAULT_PROFILE, EligibilityCards, ProfileForm, RecommendedPath } from "@/components/govt/Profile";
import { JobPlan } from "@/components/govt/JobPlan";
import { OTHER_OPTIONS, eligibleExamIds, marksAdvice, type Profile } from "@/lib/govt/eligibility";
import { EXAMS } from "@/content/govt/exams";

export default function EligibilityPage() {
  const t = useT();
  const L = useL();
  const g = useGovt();
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState<unknown>();
  useEffect(() => { if (g.data?.settings?.profile) setProfile(g.data.settings.profile); }, [g.data?.settings?.profile]);
  if (!g.data) return g.error ? <ErrorText error={g.error} /> : <Loading />;
  const s = g.data.settings;

  return (
    <div className="space-y-4">
      <PageHeader title={t("Eligibility, age limit & which exam to choose", "पात्रता, आयु सीमा और कौन-सी परीक्षा चुनें")}
        subtitle={t("Enter your details once. The checker applies the OBC-NCL relaxations and tells you which exams you can take and until which year.", "एक बार अपनी जानकारी भरें। जाँच OBC-NCL छूट लगाकर बताएगी कि आप कौन-सी परीक्षाएँ किस वर्ष तक दे सकते हैं।")} />
      <JobPlan />
      <Card title={t("Your details", "आपकी जानकारी")}>
        <ProfileForm value={profile} onChange={(p) => { setProfile(p); setSaved(false); }} />
        <ErrorText error={err} />
        {s && <Button className="mt-3" onClick={async () => { setErr(undefined); try { await g.saveSettings({ ...s, profile }); setSaved(true); } catch (e) { setErr(e); } }}>{saved ? t("✓ Saved to your plan", "✓ प्लान में सेव") : t("Save to my plan", "मेरे प्लान में सेव करें")}</Button>}
        {!s && <p className="mt-3 text-xs text-muted">{t("Create your plan on the Govt exam prep page to save these details.", "इन्हें सेव करने के लिए सरकारी परीक्षा पेज पर प्लान बनाएँ।")}</p>}
      </Card>
      <Card title={t("Your marks — what they mean", "आपके अंक — इनका मतलब")}>
        <ul className="space-y-1.5 text-[13.5px]">{marksAdvice(profile).map((m, i) => <li key={i} className="flex gap-2"><span>{m.ok ? "✅" : "⚠️"}</span><span>{L(m.text)}</span></li>)}</ul>
      </Card>
      <Card title={t("Exams you can take", "जो परीक्षाएँ आप दे सकते हैं")}><EligibilityCards profile={profile} today={localToday()} /></Card>
      <Card title={t("Recommended path for you", "आपके लिए सुझाया गया रास्ता")}><RecommendedPath profile={profile} /></Card>
      <Card title={t("OBC-NCL — what you must know", "OBC-NCL — ज़रूरी बातें")}>
        <ul className="space-y-1.5 text-[13px]">
          {[
            t("Use an OBC-NCL certificate in the CENTRAL government format (for central jobs/banks/NTA) — a state-list certificate is not enough if your caste is not in the central list.", "केंद्र सरकार प्रारूप का OBC-NCL प्रमाणपत्र इस्तेमाल करें — राज्य सूची का प्रमाणपत्र काफ़ी नहीं अगर आपकी जाति केंद्र सूची में नहीं है।"),
            t("The certificate must be valid as on the date the notification asks for (often issued within the current financial year) — get a fresh one each year before applying.", "प्रमाणपत्र अधिसूचना में बताई तारीख पर वैध होना चाहिए — हर साल आवेदन से पहले नया बनवाएँ।"),
            t("Creamy layer (family income above the limit under DoPT rules, currently ₹8 lakh/year) = apply as General.", "क्रीमी लेयर (DoPT नियमों के अनुसार आय सीमा, अभी ₹8 लाख/वर्ष से अधिक) = सामान्य वर्ग में आवेदन।"),
            t("Benefits: age relaxation (+3 years for jobs, +5 for UGC NET JRF), 27% reserved vacancies, lower cut-offs, lower minimum marks for UGC NET (50%).", "लाभ: आयु छूट (नौकरी में +3, UGC NET JRF में +5), 27% आरक्षित पद, कम कट-ऑफ़, UGC NET में कम न्यूनतम अंक (50%)।"),
          ].map((x, i) => <li key={i} className="flex gap-2"><span className="text-accent">▸</span>{x}</li>)}
        </ul>
      </Card>
      <Card title={t("Other government options with an M.Sc. CS", "M.Sc. CS के साथ अन्य सरकारी विकल्प")}>
        <ul className="space-y-2 text-[13px]">{OTHER_OPTIONS.map((o) => <li key={o.name}><b>{o.name}</b><div className="text-muted">{L(o.note)}</div></li>)}</ul>
        <p className="mt-3 text-xs text-muted">{t("Rules change with every notification — always read the official one before applying:", "नियम हर अधिसूचना के साथ बदलते हैं — आवेदन से पहले आधिकारिक अधिसूचना पढ़ें:")} {EXAMS.filter((e) => eligibleExamIds(profile, localToday()).includes(e.id)).map((e) => e.short).join(", ")} — {t("links on the Syllabus page.", "लिंक सिलेबस पेज पर।")}</p>
      </Card>
    </div>
  );
}
