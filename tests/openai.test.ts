import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { aiChat, aiStatus, getProvider, AIRequestError, AIUnavailableError } from "@/lib/ai/provider";

const ok = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("OpenAI provider", () => {
  const env = { ...process.env };
  beforeEach(() => { process.env.OPENAI_API_KEY = "sk-test"; delete process.env.OPENAI_MODEL; });
  afterEach(() => { process.env = { ...env }; vi.restoreAllMocks(); });

  it("is disabled without OPENAI_API_KEY (static mode)", async () => {
    process.env.OPENAI_API_KEY = "";
    expect(getProvider()).toBeNull();
    expect(aiStatus()).toEqual({ enabled: false, provider: "none", model: null });
    await expect(aiChat("s", [{ role: "user", content: "hi" }])).rejects.toBeInstanceOf(AIUnavailableError);
  });

  it("uses gpt-4o-mini by default and OPENAI_MODEL when set", () => {
    expect(aiStatus()).toEqual({ enabled: true, provider: "openai", model: "gpt-4o-mini" });
    process.env.OPENAI_MODEL = "gpt-4o";
    expect(aiStatus().model).toBe("gpt-4o");
  });

  it("sends system + messages to the Chat Completions API with the key server-side", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(ok({ choices: [{ message: { content: "Hello!" }, finish_reason: "stop" }] }));
    const out = await aiChat("You are a teacher", [{ role: "user", content: "Explain closures" }], { maxTokens: 500 });
    expect(out).toBe("Hello!");
    const [url, init] = spy.mock.calls[0]!;
    expect(String(url)).toBe("https://api.openai.com/v1/chat/completions");
    expect((init!.headers as Record<string, string>).Authorization).toBe("Bearer sk-test");
    const body = JSON.parse(String(init!.body));
    expect(body.model).toBe("gpt-4o-mini");
    expect(body.max_completion_tokens).toBe(500);
    expect(body.messages).toEqual([{ role: "system", content: "You are a teacher" }, { role: "user", content: "Explain closures" }]);
  });

  it("explains a wrong key, missing quota and an unknown model clearly", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(ok({ error: { type: "invalid_request_error" } }, 401));
    await expect(aiChat("s", [{ role: "user", content: "x" }])).rejects.toThrow(/OPENAI_API_KEY/);
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(ok({ error: { code: "insufficient_quota" } }, 429));
    await expect(aiChat("s", [{ role: "user", content: "x" }])).rejects.toThrow(/quota/);
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(ok({ error: { code: "model_not_found" } }, 404));
    await expect(aiChat("s", [{ role: "user", content: "x" }])).rejects.toThrow(/OPENAI_MODEL/);
  });

  it("reports network failures as AIRequestError", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fetch failed"));
    await expect(aiChat("s", [{ role: "user", content: "x" }])).rejects.toBeInstanceOf(AIRequestError);
  });

  it("handles refusals and cut-off answers", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(ok({ choices: [{ message: { content: null, refusal: "no" }, finish_reason: "stop" }] }));
    expect(await aiChat("s", [{ role: "user", content: "x" }])).toMatch(/can't help/);
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(ok({ choices: [{ message: { content: "partial" }, finish_reason: "length" }] }));
    expect(await aiChat("s", [{ role: "user", content: "x" }])).toMatch(/partial[\s\S]*cut off/);
  });
});
