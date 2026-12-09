"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/client";
import { Button, Card, ErrorText, Field, Input } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<unknown>();
  const [busy, setBusy] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
// 
  useEffect(() => {
    api<{ needsSetup: boolean; authenticated: boolean }>("/api/auth/status").then((s) => {
      if (s.needsSetup) router.replace("/setup");
      else if (s.authenticated) router.replace("/");
      setNeedsSetup(s.needsSetup);
    }).catch(() => {});
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      await api("/api/auth/login", { body: { email, password } });
      const returnTo = new URLSearchParams(window.location.search).get("returnTo");
      router.push(returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/");
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-brand-soft flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-5 text-center">
          <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-brand text-2xl shadow-brand">🎓</span>
          <h1 className="text-2xl font-bold">Germany IT Career Academy</h1>
          <p className="mt-1 text-sm text-muted">Sign in to continue your preparation.</p>
        </div>
        <Card>
          <form onSubmit={submit} className="space-y-3">
            <Field label="Email"><Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
            <Field label="Password"><Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></Field>
            <ErrorText error={error} />
            <Button type="submit" disabled={busy} className="w-full">{busy ? "Signing in…" : "Sign in"}</Button>
          </form>
        </Card>
        {!needsSetup && <p className="mt-3 text-center text-sm text-muted">No account yet? Ask the admin to create one for you.</p>}
        {needsSetup && <p className="mt-3 text-sm"><Link className="text-accent underline" href="/setup">First run? Create your account</Link></p>}
      </div>
    </div>
  );
}
