"use client";
import clsx from "clsx";
import Link from "next/link";
import { useRef } from "react";
import { ListenElementButton } from "./Speak";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Button({ variant = "primary", size = "md", className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger"; size?: "sm" | "md" }) {
  return (
    <button
      {...p}
      className={clsx(
        "inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]",
        size === "sm" ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm",
        variant === "primary" && "bg-brand shadow-brand hover:brightness-105",
        variant === "secondary" && "border border-border bg-panel shadow-sm hover:border-accent/50 hover:bg-panel-2",
        variant === "ghost" && "hover:bg-panel-2",
        variant === "danger" && "bg-bad text-white hover:opacity-90",
        className,
      )}
    />
  );
}

export function LinkButton({ href, children, variant = "secondary", className }: { href: string; children: ReactNode; variant?: "primary" | "secondary"; className?: string }) {
  return (
    <Link
      href={href}
      className={clsx(
        "inline-flex h-9 items-center gap-1.5 rounded-md px-3.5 text-sm font-medium transition",
        variant === "primary" ? "bg-accent text-accent-fg hover:opacity-90" : "border border-border bg-panel hover:bg-panel-2",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function Card({ title, actions, children, className, listen = true }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; listen?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  return (
    <section ref={ref} className={clsx("rounded-2xl border border-border bg-panel p-4 shadow-[var(--shadow-sm)] sm:p-5", className)}>
      {(title || actions) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="flex items-center gap-1 text-[15px] font-semibold">{title}{listen && <ListenElementButton target={ref} />}</h2>}
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 max-w-3xl text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const badgeTones = {
  neutral: "bg-panel-2 text-muted border-border",
  ok: "bg-ok/10 text-ok border-ok/30",
  warn: "bg-warn/10 text-warn border-warn/30",
  bad: "bg-bad/10 text-bad border-bad/30",
  info: "bg-info/10 text-info border-info/30",
  accent: "bg-accent/10 text-accent border-accent/30",
};
export function Badge({ tone = "neutral", children, className }: { tone?: keyof typeof badgeTones; children: ReactNode; className?: string }) {
  return <span className={clsx("inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap", badgeTones[tone], className)}>{children}</span>;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

const inputCls = "w-full rounded-xl border border-border bg-panel px-3 py-1.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20";
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={clsx(inputCls, "h-10", p.className)} />;
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={clsx(inputCls, "min-h-24", p.className)} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={clsx(inputCls, "h-10", p.className)} />;

export function ProgressBar({ value, tone = "accent" }: { value: number; tone?: "accent" | "ok" | "warn" }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-panel-2" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className={clsx("h-full rounded-full", tone === "ok" ? "bg-ok" : tone === "warn" ? "bg-warn" : "bg-brand")} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-panel p-3.5 shadow-[var(--shadow-sm)]">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 text-xl font-semibold tabular-nums">{value}</div>
      {hint && <div className="mt-0.5 text-xs text-muted">{hint}</div>}
    </div>
  );
}

export function Tabs<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[] }) {
  return (
    <div className="-mx-1 mb-4 flex gap-1 overflow-x-auto border-b border-border px-1 [scrollbar-width:thin]" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={clsx("-mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-2 text-sm", value === o.value ? "border-accent font-semibold text-accent" : "border-transparent text-muted hover:text-fg")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted">{children}</div>;
}

export function ErrorText({ error }: { error?: unknown }) {
  if (!error) return null;
  const msg = error instanceof Error ? error.message : String(error);
  return <p className="rounded-md border border-bad/30 bg-bad/10 px-3 py-2 text-sm text-bad">{msg}</p>;
}

/** Page / card loading: a theme-coloured spinner and shimmering placeholder cards. */
export function Loading({ label, lines = 2 }: { label?: string; lines?: number }) {
  return (
    <div role="status" aria-live="polite" className="space-y-3 py-1">
      <div className="flex items-center gap-2.5 text-sm font-medium text-muted"><span className="loader-ring" aria-hidden />{label ?? "Loading…"}</div>
      <div className="grid gap-3 sm:grid-cols-2" aria-hidden>
        {Array.from({ length: lines }, (_, i) => (
          <div key={i} className="space-y-2.5 rounded-2xl border border-border bg-panel p-4">
            <div className="skeleton h-4 w-2/5" />
            <div className="skeleton h-3 w-full" />
            <div className="skeleton h-3 w-11/12" />
            <div className="skeleton h-3 w-3/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function minutesLabel(m: number) {
  const h = Math.floor(m / 60);
  const r = m % 60;
  return h ? (r ? `${h} h ${r} min` : `${h} h`) : `${r} min`;
}
