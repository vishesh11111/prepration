"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "./ui";
import { collapseFinals, deltaText } from "@/lib/dictation";
import { usePrefs, useT } from "./Prefs";

export function speak(text: string, lang = "en-IN", rate = 0.9) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = rate;
  window.speechSynthesis.speak(u);
  return true;
}

export function SpeakButton({ text, lang = "en-IN", rate = 0.9, label }: { text: string; lang?: string; rate?: number; label?: string }) {
  const [supported, setSupported] = useState(true);
  useEffect(() => {
    setSupported("speechSynthesis" in window);
  }, []);
  if (!supported) return <span className="text-xs text-muted">Audio not supported in this browser.</span>;
  return <Button size="sm" variant="secondary" onClick={() => speak(text, lang, rate)}>🔊 {label ?? `Listen (${lang})`}</Button>;
}

type Result = ArrayLike<{ transcript: string }> & { isFinal: boolean };
type Recognition = {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<Result> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};
type RecCtor = new () => Recognition;
const getCtor = (): RecCtor | undefined => {
  const W = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return W.SpeechRecognition ?? W.webkitSpeechRecognition;
};

let aiStatusCache: Promise<boolean> | null = null;
/** Is OpenAI configured on the server? (checked once per page load) */
function aiAvailable(): Promise<boolean> {
  aiStatusCache ??= fetch("/api/ai/status", { credentials: "same-origin" })
    .then((r) => (r.ok ? r.json() : { enabled: false }))
    .then((j: { enabled?: boolean }) => !!j.enabled)
    .catch(() => false);
  return aiStatusCache;
}
const voiceLangOf = (lang: string): "en" | "hi" => (lang.toLowerCase().startsWith("hi") ? "hi" : "en");
const pickMime = () => {
  if (typeof MediaRecorder === "undefined") return "";
  for (const m of ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"]) if (MediaRecorder.isTypeSupported?.(m)) return m;
  return "";
};

/**
 * 🎙 Speak button (speech-to-text). `onText` receives ONLY newly spoken words, so callers append.
 *  - AI mode (OpenAI configured + "AI voice" preference): records, then OpenAI transcribes —
 *    understands Hindi, Hinglish and English much better than the browser.
 *  - Otherwise the browser's recognition (Chrome/Edge) in the right language (hi-IN / en-IN).
 * `lang`: "en-*" or "hi-IN".
 */
export function Dictation({ lang, onText }: { lang: string; onText: (t: string) => void }) {
  const { prefs } = usePrefs();
  const [ai, setAi] = useState(false);
  useEffect(() => {
    let alive = true;
    if (prefs.engine === "ai" && pickMime()) void aiAvailable().then((ok) => alive && setAi(ok));
    else setAi(false);
    return () => { alive = false; };
  }, [prefs.engine]);
  return ai ? <AiDictation lang={lang} onText={onText} onUnavailable={() => setAi(false)} /> : <BrowserDictation lang={lang} onText={onText} />;
}

function AiDictation({ lang, onText, onUnavailable }: { lang: string; onText: (t: string) => void; onUnavailable: () => void }) {
  const t = useT();
  const [state, setState] = useState<"idle" | "recording" | "transcribing">("idle");
  const [secs, setSecs] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const onTextRef = useRef(onText);
  onTextRef.current = onText;
  const vlang = voiceLangOf(lang);

  useEffect(() => () => { timer.current && clearInterval(timer.current); stream.current?.getTracks().forEach((x) => x.stop()); }, []);

  async function start() {
    setError(null);
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      setError(t("Microphone permission was blocked. Allow the microphone for this site and try again.", "माइक की अनुमति नहीं मिली। इस साइट के लिए माइक allow करें और फिर कोशिश करें।"));
      return;
    }
    const mime = pickMime();
    const chunks: Blob[] = [];
    const r = new MediaRecorder(stream.current, mime ? { mimeType: mime } : undefined);
    r.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    r.onstop = async () => {
      stream.current?.getTracks().forEach((x) => x.stop());
      if (timer.current) clearInterval(timer.current);
      const blob = new Blob(chunks, { type: r.mimeType || mime || "audio/webm" });
      setState("transcribing");
      try {
        const form = new FormData();
        form.append("audio", blob, "speech");
        form.append("lang", vlang);
        const res = await fetch("/api/ai/transcribe", { method: "POST", body: form, credentials: "same-origin" });
        const j = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
        if (res.status === 503) { onUnavailable(); return; }
        if (!res.ok) throw new Error(j.error || `Transcription failed (${res.status})`);
        if (j.text) onTextRef.current(j.text);
        else setError(t("Didn't catch that — please speak a little louder and try again.", "आवाज़ साफ़ नहीं आई — थोड़ा ज़ोर से बोलकर फिर कोशिश करें।"));
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setState("idle");
      }
    };
    rec.current = r;
    r.start(1000);
    setSecs(0);
    setState("recording");
    timer.current = setInterval(() => setSecs((s) => {
      if (s + 1 >= 180) rec.current?.state === "recording" && rec.current.stop(); // 3-minute limit per clip
      return s + 1;
    }), 1000);
  }

  const mmss = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  return (
    <span className="inline-flex flex-col gap-1">
      <Button size="sm" variant={state === "recording" ? "danger" : "secondary"} disabled={state === "transcribing"}
        onClick={() => (state === "recording" ? rec.current?.stop() : void start())}>
        {state === "recording" ? `■ ${t("Stop", "रोकें")} (${mmss})` : state === "transcribing" ? t("Writing what you said…", "आपकी बात लिख रहे हैं…") : `🎙 ${t("Speak", "बोलें")}`}
      </Button>
      {state === "recording" && (
        <span className="text-xs text-muted" aria-live="polite">
          <span className="mr-1 inline-block h-2 w-2 animate-pulse rounded-full bg-bad" />
          {vlang === "hi" ? "बोलिए — हिंदी, English या Hinglish, सब समझ आएगा। रुकने पर Stop दबाएँ।" : "Speak now — English, Hindi or Hinglish all work. Press Stop when done."}
        </span>
      )}
      {error && <span className="text-xs text-bad">{error}</span>}
    </span>
  );
}

/** Browser speech recognition (no AI). Keeps listening through short pauses until Stop. */
function BrowserDictation({ lang, onText }: { lang: string; onText: (t: string) => void }) {
  const [state, setState] = useState<"idle" | "listening" | "unsupported">("idle");
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Recognition | null>(null);
  const wantOn = useRef(false);
  const emitted = useRef("");             // final text already sent in the current recognition session
  const onTextRef = useRef(onText);
  onTextRef.current = onText;
  const v = voiceLangOf(lang);
  const recLang = v === "en" ? "en-IN" : v === "hi" ? "hi-IN" : lang;

  useEffect(() => {
    if (!getCtor()) setState("unsupported");
    return () => { wantOn.current = false; rec.current?.abort(); };
  }, []);

  function startSession() {
    const R = getCtor();
    if (!R) return;
    const r = new R();
    r.lang = recLang;
    r.interimResults = true;              // live preview; only final text is written into the answer
    r.continuous = true;
    r.maxAlternatives = 1;
    emitted.current = "";
    r.onresult = (e) => {
      const finals: string[] = [];
      const live: string[] = [];
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i]!;
        const t = res[0]?.transcript ?? "";
        if (res.isFinal) finals.push(t); else if (i >= e.resultIndex) live.push(t);
      }
      const full = collapseFinals(finals);
      const add = deltaText(emitted.current, full);
      if (add) { emitted.current = full; onTextRef.current(add); }
      setInterim(live.join(" ").trim());
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        wantOn.current = false;
        setError("Microphone permission was blocked. Allow the microphone for this site and try again.");
      } else if (e.error === "audio-capture") {
        wantOn.current = false;
        setError("No microphone found.");
      }
      // "no-speech" / "network" / "aborted": onend decides whether to restart
    };
    r.onend = () => {
      setInterim("");
      if (wantOn.current) {
        // Chrome ends the session after a pause; start a fresh one (fresh results list → no repeats)
        setTimeout(() => { if (wantOn.current) { try { startSession(); } catch { wantOn.current = false; setState("idle"); } } }, 250);
      } else setState("idle");
    };
    rec.current = r;
    r.start();
  }

  if (state === "unsupported") return <span className="text-xs text-muted">Speech recognition is not supported here (use Chrome or Edge) — type your answer instead.</span>;
  return (
    <span className="inline-flex flex-col gap-1">
      <Button size="sm" variant={state === "listening" ? "danger" : "secondary"} onClick={() => {
        setError(null);
        if (state === "listening") { wantOn.current = false; rec.current?.stop(); setState("idle"); setInterim(""); return; }
        wantOn.current = true;
        try { startSession(); setState("listening"); } catch { wantOn.current = false; setError("Could not start the microphone."); }
      }}>{state === "listening" ? "■ Stop recording" : "🎙 Speak"}</Button>
      {state === "listening" && (
        <span className="text-xs text-muted" aria-live="polite">
          <span className="mr-1 inline-block h-2 w-2 animate-pulse rounded-full bg-bad" />
          {interim ? <em>{interim}</em> : "Listening… speak now (short pauses are fine)"}
        </span>
      )}
      {error && <span className="text-xs text-bad">{error}</span>}
    </span>
  );
}
