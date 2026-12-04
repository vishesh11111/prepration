"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";
import { Button, Card, ErrorText, Field, Input } from "@/components/ui";

function nextMonday(): string {
  const d = new Date();
  const add = ((8 - d.getDay()) % 7) || 7;
  d.setDate(d.getDate() + add);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function SetupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [start, setStart] = useState(nextMonday());
  const [error, setError] = useState<unknown>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ needsSetup: boolean }>("/api/auth/status").then((s) => { if (!s.needsSetup) router.replace("/login"); }).catch(() => {});
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      await api("/api/auth/setup", { body: { email, password, programStart: start } });
      router.push("/profile?welcome=1");
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        <h1 className="mb-1 text-xl font-semibold">Set up your academy</h1>
        <p className="mb-4 text-sm text-muted">Creates your private account. Your profile is pre-filled from your resume — you can edit everything and add evidence afterwards.</p>
        <Card>
          <form onSubmit={submit} className="space-y-3">
            <Field label="Email"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
            <Field label="Password" hint="At least 10 characters. Stored as a bcrypt hash."><Input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={10} required /></Field>
            <Field label="Programme start date" hint="Day 1 of the 10-month programme. You can change it later in Settings."><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} required /></Field>
            <ErrorText error={error} />
            <Button type="submit" disabled={busy} className="w-full">{busy ? "Creating…" : "Create account"}</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
