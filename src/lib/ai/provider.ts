import "server-only";
import { logger } from "@/lib/logger";

/**
 * AI provider: OpenAI Chat Completions API, called server-side only with fetch.
 * Configure in .env:  OPENAI_API_KEY="sk-..."  and optionally  OPENAI_MODEL="gpt-4o-mini".
 * The key is never sent to the browser. Without a key the app runs in static (no-AI) mode.
 */
export type ChatTurn = { role: "user" | "assistant"; content: string };

export interface AIProvider {
  readonly name: string;
  readonly model: string;
  chat(system: string, messages: ChatTurn[], opts?: { maxTokens?: number; timeoutMs?: number }): Promise<string>;
}

export class AIUnavailableError extends Error {
  constructor() {
    super("No AI provider is configured. Set OPENAI_API_KEY in .env (server-side only) and restart.");
  }
}

export class AIRequestError extends Error {
  constructor(message: string, public status?: number) { super(message); }
}

const DEFAULT_MODEL = "gpt-4o-mini";
const ENDPOINT = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "") + "/chat/completions";

type CompletionResponse = {
  choices?: { message?: { content?: string | null; refusal?: string | null }; finish_reason?: string }[];
  error?: { message?: string; type?: string; code?: string };
};

class OpenAIProvider implements AIProvider {
  readonly name = "openai";
  constructor(readonly model: string, private apiKey: string) {}

  async chat(system: string, messages: ChatTurn[], opts: { maxTokens?: number; timeoutMs?: number } = {}): Promise<string> {
    let res: Response;
    try {
      res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${this.apiKey}` },
        body: JSON.stringify({
          model: this.model,
          messages: [{ role: "system", content: system }, ...messages],
          max_completion_tokens: opts.maxTokens ?? 4000,
        }),
        signal: AbortSignal.timeout(Math.max(3000, Math.min(120_000, opts.timeoutMs ?? 120_000))),
      });
    } catch (err) {
      logger.warn("ai network error", { error: err instanceof Error ? err.message : String(err) });
      const timedOut = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
      throw new AIRequestError(timedOut ? "The AI took too long to answer. Please try again (a shorter question is faster)." : "Could not reach the AI provider (network problem). Try again.", timedOut ? 504 : 502);
    }
    const data = (await res.json().catch(() => ({}))) as CompletionResponse;
    if (!res.ok) {
      logger.warn("ai http error", { status: res.status, type: data.error?.type, code: data.error?.code });
      if (res.status === 401) throw new AIRequestError("The AI provider rejected the API key. Check OPENAI_API_KEY in .env.", 401);
      if (res.status === 429) throw new AIRequestError(data.error?.code === "insufficient_quota" ? "Your OpenAI account has no credit/quota left. Check billing on platform.openai.com." : "AI rate limit reached — try again in a minute.", 429);
      if (res.status === 404) throw new AIRequestError(`The model "${this.model}" is not available for this API key. Set OPENAI_MODEL in .env.`, 404);
      throw new AIRequestError(`AI provider error (${res.status}).`, res.status);
    }
    const choice = data.choices?.[0];
    if (choice?.message?.refusal) {
      logger.warn("ai refusal");
      return "I can't help with that request. Let's continue with your lesson — ask me about the current topic.";
    }
    const text = (choice?.message?.content ?? "").trim();
    if (choice?.finish_reason === "length") return `${text}\n\n_(Response was cut off — ask me to continue.)_`;
    return text || "_(The AI returned an empty answer — please ask again.)_";
  }
}

/** Returns the configured provider, or null when AI is not configured (static mode). */
export function getProvider(): AIProvider | null {
  const key = (process.env.OPENAI_API_KEY ?? "").trim();
  if (!key) return null;
  return new OpenAIProvider(process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL, key);
}

export function aiStatus(): { enabled: boolean; provider: string; model: string | null } {
  const p = getProvider();
  return { enabled: !!p, provider: p?.name ?? "none", model: p?.model ?? null };
}

export async function aiChat(system: string, messages: ChatTurn[], opts?: { maxTokens?: number; timeoutMs?: number }): Promise<string> {
  const p = getProvider();
  if (!p) throw new AIUnavailableError();
  return p.chat(system, messages, opts);
}

/**
 * Streams the answer as plain text (UTF-8) while the model writes it. The first bytes reach the browser
 * within a second or two, so long answers show up live and the host never waits on a silent request.
 */
export async function aiStream(system: string, messages: ChatTurn[], opts: { maxTokens?: number; timeoutMs?: number } = {}): Promise<ReadableStream<Uint8Array>> {
  const key = (process.env.OPENAI_API_KEY ?? "").trim();
  if (!key) throw new AIUnavailableError();
  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL;
  let res: Response;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, stream: true, messages: [{ role: "system", content: system }, ...messages], max_completion_tokens: opts.maxTokens ?? 4000 }),
      signal: AbortSignal.timeout(Math.max(3000, Math.min(300_000, opts.timeoutMs ?? 120_000))),
    });
  } catch (err) {
    logger.warn("ai stream network error", { error: err instanceof Error ? err.message : String(err) });
    throw new AIRequestError("Could not reach the AI provider (network problem). Try again.", 502);
  }
  if (!res.ok || !res.body) {
    const data = (await res.json().catch(() => ({}))) as CompletionResponse;
    logger.warn("ai stream http error", { status: res.status, code: data.error?.code });
    if (res.status === 401) throw new AIRequestError("The AI provider rejected the API key. Check OPENAI_API_KEY.", 401);
    if (res.status === 429) throw new AIRequestError(data.error?.code === "insufficient_quota" ? "Your OpenAI account has no credit/quota left. Check billing on platform.openai.com." : "AI rate limit reached — try again in a minute.", 429);
    if (res.status === 404) throw new AIRequestError(`The model "${model}" is not available for this API key. Set OPENAI_MODEL.`, 404);
    throw new AIRequestError(`AI provider error (${res.status}).`, res.status);
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  const enc = new TextEncoder();
  let buf = "";
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      for (;;) {
        let chunk: ReadableStreamReadResult<Uint8Array>;
        try { chunk = await reader.read(); } catch (err) {
          logger.warn("ai stream broke", { error: err instanceof Error ? err.message : String(err) });
          controller.enqueue(enc.encode("\n\n_(The answer stopped early — ask me to continue.)_"));
          controller.close(); return;
        }
        if (chunk.done) { controller.close(); return; }
        buf += dec.decode(chunk.value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        let out = "";
        for (const line of lines) {
          const l = line.trim();
          if (!l.startsWith("data:")) continue;
          const payload = l.slice(5).trim();
          if (payload === "[DONE]") continue;
          try {
            const j = JSON.parse(payload) as { choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[] };
            const c = j.choices?.[0];
            if (c?.delta?.content) out += c.delta.content;
            if (c?.finish_reason === "length") out += "\n\n_(Response was cut off — ask me to continue.)_";
          } catch { /* keep-alive or partial line */ }
        }
        if (out) { controller.enqueue(enc.encode(out)); return; }
      }
    },
    cancel() { void reader.cancel(); },
  });
}
