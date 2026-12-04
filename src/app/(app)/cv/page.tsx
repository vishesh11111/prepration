"use client";
import { useState } from "react";
import { useApi } from "@/lib/client";
import { cvEnglish } from "@/lib/cv";
import { DocEditor } from "@/components/DocEditor";
import { Loading, PageHeader, Tabs } from "@/components/ui";
import type { ProfileData } from "@/content/profile";

type P = ProfileData & { email: string; phone: string; linkedin: string; github: string };

export default function CvPage() {
  const { data } = useApi<P>("/api/profile");
  const [tab, setTab] = useState<"en" | "linkedin">("en");
  if (!data) return <Loading />;
  return (
    <div>
      <PageHeader title="CV generator" subtitle="Generated strictly from your profile data — keep the profile accurate and the CVs stay accurate. CVs for German employers are typically reverse-chronological, 1–2 pages; a photo and date of birth are optional and not required." />
      <Tabs value={tab} onChange={setTab} options={[{ value: "en", label: "English CV" }, { value: "linkedin", label: "LinkedIn profile" }]} />
      {tab === "en" && <DocEditor key="en" kind="cv_en" initialTitle="English CV" generate={() => cvEnglish(data)} />}
      {tab === "linkedin" && (
        <DocEditor key="li" kind="linkedin" initialTitle="LinkedIn profile" generate={() => [
          "## Headline",
          `${data.headline} | Open to software engineering roles in Germany`,
          "",
          "## About",
          data.introEn.split("\n\n").slice(0, 3).join("\n\n"),
          "",
          "## Featured",
          "- Capstone 2 (Enterprise SaaS) — repository and demo link",
          "- System design write-ups",
          "",
          "## Skills (top 10)",
          data.skills.flatMap((s) => s.items).slice(0, 10).map((s) => `- ${s}`).join("\n"),
        ].join("\n")} />
      )}
    </div>
  );
}
