"use client";
import useSWR, { type SWRConfiguration } from "swr";

export class ApiError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
  }
}

export async function api<T = unknown>(url: string, init: { method?: string; body?: unknown; timeoutMs?: number } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: init.method ?? (init.body !== undefined ? "POST" : "GET"),
      headers: init.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      credentials: "same-origin",
      signal: init.timeoutMs ? AbortSignal.timeout(init.timeoutMs) : undefined,
    });
  } catch (err) {
    const timedOut = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
    throw new ApiError(0, timedOut ? "The server took too long to answer. Please try again." : "No connection to the server. Check your internet and try again.");
  }
  const text = await res.text();
  let json: { error?: string; details?: { fieldErrors?: Record<string, string[]> } } | null = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = null; } // e.g. an HTML error page from the host
  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined") window.location.href = "/login";
    const details = json?.details?.fieldErrors ? Object.entries(json.details.fieldErrors).map(([k, v]) => `${k}: ${v.join(", ")}`).join("; ") : "";
    const fallback = res.status === 502 || res.status === 504 ? "The server took too long to answer (time limit). Please try again." : res.status >= 500 ? `Server error (${res.status}). Please try again.` : res.statusText || `Request failed (${res.status}).`;
    throw new ApiError(res.status, `${json?.error ?? fallback}${details ? ` — ${details}` : ""}`, json?.details);
  }
  if (text && json === null) throw new ApiError(res.status, "The server sent an unreadable answer. Please try again.");
  return json as T;
}

/**
 * POSTs and reads a plain-text stream, calling onText with the text so far. Errors become readable
 * ApiErrors; the request is stopped if nothing arrives for `idleMs` (default 45 s).
 */
export async function streamText(url: string, body: unknown, onText: (soFar: string) => void, opts: { idleMs?: number; signal?: AbortSignal } = {}): Promise<string> {
  const ctrl = new AbortController();
  const idleMs = opts.idleMs ?? 45_000;
  let idle: ReturnType<typeof setTimeout> | undefined;
  let idleHit = false;
  const arm = () => { clearTimeout(idle); idle = setTimeout(() => { idleHit = true; ctrl.abort(); }, idleMs); };
  opts.signal?.addEventListener("abort", () => ctrl.abort(), { once: true });
  arm();
  try {
    let res: Response;
    try {
      res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), credentials: "same-origin", signal: ctrl.signal });
    } catch {
      throw new ApiError(0, idleHit ? "The server took too long to answer. Please try again." : opts.signal?.aborted ? "Stopped." : "No connection to the server. Check your internet and try again.");
    }
    if (!res.ok || !res.body) {
      const text = await res.text().catch(() => "");
      let msg: string | undefined;
      try { msg = (JSON.parse(text) as { error?: string }).error; } catch { /* HTML error page */ }
      if (res.status === 401 && typeof window !== "undefined") window.location.href = "/login";
      throw new ApiError(res.status, msg ?? (res.status === 502 || res.status === 504 ? "The server took too long to answer (time limit). Please try again." : `Server error (${res.status}). Please try again.`));
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let out = "";
    for (;;) {
      let r: ReadableStreamReadResult<Uint8Array>;
      try { r = await reader.read(); } catch {
        if (out.trim()) return out; // keep what arrived; the caller can ask to continue
        throw new ApiError(0, idleHit ? "The answer stopped coming (time limit). Please try again." : "The connection broke. Please try again.");
      }
      if (r.done) break;
      out += dec.decode(r.value, { stream: true });
      arm();
      onText(out);
    }
    out += dec.decode();
    return out;
  } finally { clearTimeout(idle); }
}

export function useApi<T>(url: string | null, config?: SWRConfiguration) {
  return useSWR<T>(url, (u: string) => api<T>(u), { revalidateOnFocus: false, ...config });
}
