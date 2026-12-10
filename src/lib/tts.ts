/**
 * Text-to-speech for Indian learners, built on the browser's Web Speech API (no server, no AI).
 *
 * - Picks Indian voices first: en-IN for English/Hinglish, hi-IN for Devanagari text.
 *   Natural/online voices (Edge: Neerja, Prabhat, Swara, Madhur) are preferred over
 *   offline ones (Windows: Heera, Ravi, Kalpana, Hemant) and generic ones.
 * - Male/female: matched by known voice names; if the device has no voice of that gender
 *   for the language, the pitch is shifted as a fallback (and the UI says so).
 * - Long text is split into short sentence chunks (Chrome stops long utterances after ~15 s),
 *   and each chunk is spoken with the voice that fits its script.
 * - Markdown, code, URLs and symbols are cleaned so the voice reads naturally.
 */

import { speakMathIn } from "./mathSpeech";

export type Gender = "female" | "male";
export type SpeakLang = "en" | "hi";
export type SpeakOptions = { gender: Gender; rate: number; voiceEn?: string; voiceHi?: string; uiLang: SpeakLang; engine?: "ai" | "device" };

const FEMALE = /heera|neerja|swara|kalpana|aditi|raveena|lekha|veena|ananya|priya|aarohi|kajal|isha|zira|aria|jenny|sonia|libby|samantha|karen|moira|tessa|female|woman|google हिन्दी|hi-in-x-hia|hi-in-x-hic|en-in-x-ena|en-in-x-ahp/i;
const MALE = /ravi|prabhat|madhur|hemant|rishi|aarav|kunal|arjun|david|mark|guy|ryan|daniel|alex|fred|rahul|male|man\b|hi-in-x-hie|hi-in-x-hid|en-in-x-end|en-in-x-ene/i;

export function voiceGender(v: Pick<SpeechSynthesisVoice, "name" | "voiceURI">): Gender | null {
  const s = `${v.name} ${v.voiceURI}`;
  if (/female/i.test(s)) return "female";
  if (/\bmale\b/i.test(s)) return "male";
  if (FEMALE.test(s)) return "female";
  if (MALE.test(s)) return "male";
  return null;
}

const DEVANAGARI = /[ऀ-ॿ]/;
export const isHindiScript = (t: string) => DEVANAGARI.test(t);

/** Score a voice for a language (higher = better). Exported for tests. */
export function scoreVoice(v: Pick<SpeechSynthesisVoice, "name" | "lang" | "voiceURI" | "localService">, lang: SpeakLang, gender: Gender): number {
  const l = v.lang.toLowerCase().replace("_", "-");
  let s = 0;
  if (lang === "hi") {
    if (l === "hi-in" || l.startsWith("hi")) s += 100; else return -1;
  } else {
    if (l === "en-in") s += 100;
    else if (l === "en-gb") s += 40;
    else if (l.startsWith("en")) s += 30;
    else return -1;
  }
  if (/natural|online|neural|enhanced|premium/i.test(v.name)) s += 25;
  if (/google/i.test(v.name)) s += 10;
  const g = voiceGender(v);
  if (g === gender) s += 50;
  else if (g && g !== gender) s -= 30;
  return s;
}

export function pickVoice(voices: SpeechSynthesisVoice[], lang: SpeakLang, gender: Gender, preferredName?: string): { voice: SpeechSynthesisVoice | null; genderMatched: boolean } {
  if (preferredName) {
    const v = voices.find((x) => x.name === preferredName);
    if (v) return { voice: v, genderMatched: true };
  }
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of voices) {
    const sc = scoreVoice(v, lang, gender);
    if (sc > bestScore) { best = v; bestScore = sc; }
  }
  return { voice: best, genderMatched: !!best && voiceGender(best) === gender };
}

/** Turns Markdown/UI text into something pleasant to listen to. */
export function cleanForSpeech(text: string, uiLang: SpeakLang = "en"): string {
  const codeNote = uiLang === "hi" ? " कोड का उदाहरण स्क्रीन पर देखें. " : " See the code example on screen. ";
  return speakMathIn(text)                                    // formulas → words first
    .replace(/(```|~~~)[\s\S]*?(\1|$)/g, codeNote)           // fenced code
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")                  // links → text
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/`([^`]+)`/g, "$1")                              // inline code
    .replace(/^\s{0,3}#{1,6}\s+(.*)$/gm, "$1.")               // headings → sentence
    .replace(/^\s*[-*+]\s+/gm, "")                            // bullets
    .replace(/^\s*(\d+)[.)]\s+/gm, "$1. ")
    .replace(/^\s*>\s?/gm, "")
    .replace(/\|/g, ", ")
    .replace(/\*\*|__|~~|\*/g, "")
    .replace(/(^|\s)_([^_]+)_(?=\s|$)/g, "$1$2")
    .replace(/→|⇒|->/g, uiLang === "hi" ? " फिर " : " then ")
    .replace(/←/g, " ")
    .replace(/[✓✔✅]/g, uiLang === "hi" ? " पूरा. " : " done. ")
    .replace(/[✗✕❌]/g, uiLang === "hi" ? " छूटा. " : " missed. ")
    .replace(/↪/g, uiLang === "hi" ? " आगे आया: " : " moved: ")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{2B50}\u{23F0}-\u{23FF}◔•·]/gu, " ")
    .replace(/\be\.g\./gi, "for example")
    .replace(/\bi\.e\./gi, "that is")
    .replace(/\bvs\.?\b/gi, "versus")
    .replace(/&/g, uiLang === "hi" ? " और " : " and ")
    .replace(/\s*\n\s*\n\s*/g, ". ")
    .replace(/\s*\n\s*/g, ", ")
    .replace(/\s{2,}/g, " ")
    .replace(/([.,!?।])\s*[.,]+/g, "$1")
    .trim();
}

/** Splits into chunks of at most `max` characters on sentence (then comma, then word) boundaries. */
export function chunkText(text: string, max = 180): string[] {
  const out: string[] = [];
  const sentences = text.match(/[^.!?।]+[.!?।]+["')\]]*\s*|[^.!?।]+$/g) ?? [text];
  for (const raw of sentences) {
    let s = raw.trim();
    if (!s) continue;
    while (s.length > max) {
      let cut = s.lastIndexOf(", ", max);
      if (cut < max * 0.4) cut = s.lastIndexOf(" ", max);
      if (cut < max * 0.4) cut = max;
      out.push(s.slice(0, cut + 1).trim());
      s = s.slice(cut + 1).trim();
    }
    if (s) {
      const last = out[out.length - 1];
      // merge very short sentences so the voice doesn't pause after every two words
      if (last && last.length < 60 && last.length + s.length + 1 <= max) out[out.length - 1] = `${last} ${s}`;
      else out.push(s);
    }
  }
  return out.filter((c) => /[\p{L}\p{N}]/u.test(c));
}

// ------------------------------------------------------------------ player (browser only)

type Listener = (s: PlayerState) => void;
export type PlayerState = { speaking: boolean; paused: boolean; id: string | null; voiceNote: string | null };

let state: PlayerState = { speaking: false, paused: false, id: null, voiceNote: null };
const listeners = new Set<Listener>();
let session = 0;
function set(p: Partial<PlayerState>) { state = { ...state, ...p }; listeners.forEach((l) => l(state)); }
export function subscribe(l: Listener) { listeners.add(l); l(state); return () => { listeners.delete(l); }; }
export function getState() { return state; }
const deviceTts = () => typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
/** Something can read aloud: the AI voice (plain <audio>) or the device's speech engine. */
export const ttsSupported = () => typeof window !== "undefined" && (deviceTts() || typeof Audio !== "undefined");

// ── AI voice (natural OpenAI TTS via /api/ai/speech) ──
let cloudOff = false;               // server has no AI configured → use the device voice this session
let currentAudio: HTMLAudioElement | null = null;
const clipUrls = new Set<string>();

// Ask the server once whether AI is configured, so no voice request (and no 503 in the console) is made without a key.
let aiStatus: Promise<boolean> | null = null;
function aiConfigured(): Promise<boolean> {
  aiStatus ??= fetch("/api/ai/status", { credentials: "same-origin" })
    .then((r) => (r.ok ? r.json() : { enabled: false }))
    .then((s: { enabled?: boolean }) => !!s.enabled)
    .catch(() => false);
  return aiStatus;
}

async function fetchClip(text: string, lang: SpeakLang, gender: Gender): Promise<string | null> {
  if (!(await aiConfigured())) { cloudOff = true; return null; }
  try {
    const r = await fetch("/api/ai/speech", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, lang, gender }),
      credentials: "same-origin",
    });
    if (r.status === 503) { cloudOff = true; return null; }
    if (!r.ok) return null;
    const url = URL.createObjectURL(await r.blob());
    clipUrls.add(url);
    return url;
  } catch {
    return null;
  }
}

function playClip(url: string, rate: number, onProgress?: (fraction: number) => void): Promise<boolean> {
  return new Promise((resolve) => {
    const a = new Audio(url);
    a.playbackRate = Math.min(2, Math.max(0.5, rate));
    currentAudio = a;
    // the AI voice has no word timings: report how far the clip has played (for the read-along highlight)
    const tick = onProgress ? setInterval(() => { if (a.duration > 0 && !a.paused) onProgress(Math.min(1, a.currentTime / a.duration)); }, 90) : undefined;
    const done = (ok: boolean) => { clearInterval(tick); if (currentAudio === a) currentAudio = null; URL.revokeObjectURL(url); clipUrls.delete(url); resolve(ok); };
    a.onended = () => done(true);
    a.onerror = () => done(false);
    a.play().catch(() => done(false));
  });
}

function speakDeviceChunk(c: string, lang: SpeakLang, opts: SpeakOptions, pick: ReturnType<typeof pickBoth>, onChar?: (charIndex: number) => void): Promise<void> {
  return new Promise<void>((resolve) => {
    if (!deviceTts()) return resolve();
    const p = lang === "hi" && pick.hi.voice ? pick.hi : pick.en;
    const u = new SpeechSynthesisUtterance(c);
    if (p.voice) { u.voice = p.voice; u.lang = p.voice.lang; } else u.lang = lang === "hi" ? "hi-IN" : "en-IN";
    u.rate = opts.rate;
    u.pitch = p.genderMatched ? 1 : opts.gender === "male" ? 0.75 : 1.2;
    const t = setTimeout(resolve, 30000 + c.length * 120);          // never hang if the engine drops an event
    u.onend = () => { clearTimeout(t); resolve(); };
    u.onerror = () => { clearTimeout(t); resolve(); };
    if (onChar) u.onboundary = (e) => { if (!e.name || e.name === "word") onChar(e.charIndex); };
    window.speechSynthesis.speak(u);
  });
}

function pickBoth(voices: SpeechSynthesisVoice[], opts: SpeakOptions) {
  return { en: pickVoice(voices, "en", opts.gender, opts.voiceEn), hi: pickVoice(voices, "hi", opts.gender, opts.voiceHi) };
}

let voicesCache: SpeechSynthesisVoice[] = [];
/** Characters in the first AI clip: short, so speaking starts fast. */
const FIRST_CLIP = 140;
export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!ttsSupported()) return Promise.resolve([]);
  const now = window.speechSynthesis.getVoices();
  if (now.length) { voicesCache = now; return Promise.resolve(now); }
  return new Promise((resolve) => {
    const done = () => { voicesCache = window.speechSynthesis.getVoices(); resolve(voicesCache); };
    window.speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });
}

export function stop() {
  session++;
  if (deviceTts()) window.speechSynthesis.cancel();
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  for (const u of clipUrls) URL.revokeObjectURL(u);
  clipUrls.clear();
  set({ speaking: false, paused: false, id: null });
}
export function pause() {
  if (!state.speaking) return;
  if (currentAudio) currentAudio.pause(); else if (deviceTts()) window.speechSynthesis.pause();
  set({ paused: true });
}
export function resume() {
  if (!state.paused) return;
  if (currentAudio) void currentAudio.play(); else if (deviceTts()) window.speechSynthesis.resume();
  set({ paused: false });
}

/**
 * Speaks a list of segments in order. Each segment may carry a callback that runs when it starts
 * (used by the page reader to highlight the element being read).
 */
/** Words of a spoken chunk with their start position (letters, marks and digits — Hindi and English). */
export function spokenWords(text: string): { w: string; at: number }[] {
  return Array.from(text.matchAll(/[\p{L}\p{M}\p{N}]+/gu), (m) => ({ w: m[0], at: m.index ?? 0 }));
}

export type Segment = { text: string; onStart?: () => void; onEnd?: () => void; /** each word as it is spoken (read-along) */ onWord?: (word: string) => void };

export async function speakSegments(segments: Segment[], opts: SpeakOptions, id: string): Promise<void> {
  if (!ttsSupported()) return;
  stop();
  const my = ++session;
  const useAi = (opts.engine ?? "ai") === "ai" && !cloudOff;
  if (useAi) void aiConfigured();
  // the AI voice does not need the device voices — don't wait for them before starting
  const voicesP = deviceTts() ? (voicesCache.length ? Promise.resolve(voicesCache) : loadVoices()) : Promise.resolve([] as SpeechSynthesisVoice[]);
  let pick = pickBoth(useAi ? voicesCache : await voicesP, opts);
  if (my !== session) return;
  const noteFor = (p: typeof pick) => (!p.en.voice && !p.hi.voice ? "No speech voices installed on this device." : !(p.en.genderMatched) ? `No ${opts.gender} Indian voice on this device — using ${p.en.voice?.name ?? "default"} with adjusted pitch.` : null);
  set({ speaking: true, paused: false, id, voiceNote: useAi ? null : noteFor(pick) });

  // Flatten into chunks; the AI voice handles mixed Hindi + English in one clip, so chunks are longer.
  const items: { text: string; lang: SpeakLang; seg: number; first: boolean; last: boolean }[] = [];
  segments.forEach((seg, si) => {
    let chunks = chunkText(cleanForSpeech(seg.text, opts.uiLang), useAi ? 600 : 180);
    // the very first AI clip is short, so the voice starts within about a second; the rest comes while it plays
    if (useAi && !items.length && chunks[0] && chunks[0].length > FIRST_CLIP) {
      const head = chunkText(chunks[0], FIRST_CLIP);
      chunks = [head[0]!, ...(head.length > 1 ? [head.slice(1).join(" ")] : []), ...chunks.slice(1)];
    }
    chunks.forEach((c, ci) => items.push({ text: c, lang: isHindiScript(c) ? "hi" : "en", seg: si, first: ci === 0, last: ci === chunks.length - 1 }));
  });

  let aiOk = useAi;
  const clips: Promise<string | null>[] = [];
  const clip = (i: number) => (clips[i] ??= fetchClip(items[i]!.text, items[i]!.lang, opts.gender));
  if (aiOk && items.length) { void clip(0); if (items.length > 1) void clip(1); }
  for (let i = 0; i < items.length; i++) {
    if (my !== session) return;
    const it = items[i]!;
    if (it.first) segments[it.seg]!.onStart?.();
    let spoken = false;
    if (aiOk) {
      const url = await clip(i);
      for (let k = i + 1; k <= i + 2 && k < items.length; k++) void clip(k);   // pre-load the next parts while this one plays
      if (my !== session) return;
      if (url) {
        const seg = segments[it.seg]!;
        const words = seg.onWord ? spokenWords(it.text) : [];
        let next = 0;
        // play position → words reached so far (by characters, so long words take longer)
        spoken = await playClip(url, opts.rate, seg.onWord ? (f) => { const upto = f * it.text.length; while (next < words.length && words[next]!.at <= upto) seg.onWord!(words[next++]!.w); } : undefined);
      }
      if (!url && i === 0) {
        aiOk = false;
        pick = pickBoth(await voicesP, opts);
        if (my !== session) return;
        set({ voiceNote: cloudOff ? noteFor(pick) : "AI voice unavailable right now — using the device voice." });
      }
    }
    if (!spoken && my === session) {
      if (!pick.en.voice && !pick.hi.voice && deviceTts()) pick = pickBoth(await voicesP, opts);
      const seg = segments[it.seg]!;
      const words = seg.onWord ? spokenWords(it.text) : [];
      await speakDeviceChunk(it.text, it.lang, opts, pick, seg.onWord ? (ci) => { const w = [...words].reverse().find((x) => x.at <= ci); if (w) seg.onWord!(w.w); } : undefined);
    }
    if (it.last) segments[it.seg]!.onEnd?.();
  }
  if (my === session) set({ speaking: false, paused: false, id: null });
}

export function speakText(text: string, opts: SpeakOptions, id = "text") {
  return speakSegments([{ text }], opts, id);
}
