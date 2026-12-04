"use client";
import { useState } from "react";
import { useApi } from "@/lib/client";
import { coverLetter } from "@/lib/cv";
import { DocEditor } from "@/components/DocEditor";
import { Card, Field, Input, Loading, PageHeader, Tabs, Textarea } from "@/components/ui";
import type { ProfileData } from "@/content/profile";

type P = ProfileData & { email: string; phone: string; linkedin: string; github: string };

export default function CoverLetterPage() {
  const { data } = useApi<P>("/api/profile");
  const [tab, setTab] = useState<"letter" | "recruiter">("letter");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("Full-Stack Developer");
  const [contact, setContact] = useState("");
  const [reason, setReason] = useState("");
  if (!data) return <Loading />;
  return (
    <div>
      <PageHeader title="Cover letters & recruiter messages" subtitle="Tailor every letter: name the company, the role and one specific, true reason. Drafts use only your profile data." />
      <Tabs value={tab} onChange={setTab} options={[{ value: "letter", label: "Cover letter" }, { value: "recruiter", label: "Recruiter message" }]} />
      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Company"><Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company name" /></Field>
          <Field label="Role"><Input value={role} onChange={(e) => setRole(e.target.value)} /></Field>
          <Field label="Contact person (optional)"><Input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Ms Müller" /></Field>
          <div className="sm:col-span-2"><Field label="Why this company (specific and true)"><Textarea className="min-h-16" value={reason} onChange={(e) => setReason(e.target.value)} /></Field></div>
        </div>
      </Card>
      {tab === "letter" ? (
        <DocEditor key={`cl-${company}-${role}`} kind="cover_letter" initialTitle={`Cover letter — ${company || "company"} — ${role}`} generate={() => coverLetter(data, { company: company || "[Company]", role, contact, reason })} />
      ) : (
        <DocEditor key={`rm-${company}`} kind="recruiter_message" initialTitle={`Recruiter message — ${company || "company"}`} generate={() => `Hi ${contact || "there"},\n\nI'm a Full Stack Developer (React, Next.js, Node.js, TypeScript) with over four years of experience, and I'm interested in the ${role} role at ${company || "[Company]"}. ${reason}\n\nWould you be open to a short call this week?\n\nBest regards,\n${data.fullName}`} />
      )}
    </div>
  );
}
