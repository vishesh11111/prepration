import { describe, it, expect } from "vitest";
import { chunkText, cleanForSpeech, isHindiScript, pickVoice, scoreVoice, voiceGender } from "@/lib/tts";
import { calendarDaySpeech } from "@/lib/daySpeech";

const v = (name: string, lang: string) => ({ name, lang, voiceURI: name, localService: true, default: false }) as SpeechSynthesisVoice;
const VOICES = [
  v("Microsoft Zira - English (United States)", "en-US"),
  v("Microsoft Heera - English (India)", "en-IN"),
  v("Microsoft Ravi - English (India)", "en-IN"),
  v("Microsoft Neerja Online (Natural) - English (India)", "en-IN"),
  v("Microsoft Prabhat Online (Natural) - English (India)", "en-IN"),
  v("Microsoft Swara Online (Natural) - Hindi (India)", "hi-IN"),
  v("Microsoft Madhur Online (Natural) - Hindi (India)", "hi-IN"),
  v("Google Deutsch", "de-DE"),
];

describe("voice selection", () => {
  it("detects gender from known Indian voice names", () => {
    expect(voiceGender(VOICES[1]!)).toBe("female");
    expect(voiceGender(VOICES[2]!)).toBe("male");
    expect(voiceGender(VOICES[5]!)).toBe("female");
    expect(voiceGender(VOICES[6]!)).toBe("male");
  });
  it("prefers natural en-IN / hi-IN voices of the chosen gender", () => {
    expect(pickVoice(VOICES, "en", "female").voice!.name).toContain("Neerja");
    expect(pickVoice(VOICES, "en", "male").voice!.name).toContain("Prabhat");
    expect(pickVoice(VOICES, "hi", "female").voice!.name).toContain("Swara");
    expect(pickVoice(VOICES, "hi", "male").voice!.name).toContain("Madhur");
  });
  it("never picks a voice of another language", () => {
    expect(scoreVoice(VOICES[7]!, "en", "female")).toBe(-1);
    expect(pickVoice([VOICES[7]!], "hi", "male").voice).toBeNull();
  });
  it("reports when no voice of the requested gender exists", () => {
    const r = pickVoice([VOICES[1]!], "en", "male");
    expect(r.voice!.name).toContain("Heera");
    expect(r.genderMatched).toBe(false);
  });
  it("respects an explicitly chosen voice", () => {
    expect(pickVoice(VOICES, "en", "female", "Microsoft Ravi - English (India)").voice!.name).toContain("Ravi");
  });
});

describe("speech text", () => {
  it("removes code, markdown and links", () => {
    const out = cleanForSpeech("## Title\n**Bold** and `code` see [docs](https://x.y)\n~~~js\nconst a = 1;\n~~~\n- item → next");
    expect(out).not.toMatch(/const a|\*\*|`|https|##/);
    expect(out).toContain("Title.");
    expect(out).toContain("code example");
    expect(out).toContain("then next");
  });
  it("uses Hindi words for symbols in Hindi mode", () => {
    expect(cleanForSpeech("A → B ✓", "hi")).toContain("फिर");
  });
  it("splits long text into short chunks on sentence boundaries", () => {
    const text = Array.from({ length: 30 }, (_, i) => `This is sentence number ${i} about closures and scope.`).join(" ");
    const chunks = chunkText(text, 180);
    expect(chunks.length).toBeGreaterThan(5);
    expect(chunks.every((c) => c.length <= 180)).toBe(true);
    expect(chunks.join(" ").replace(/\s+/g, " ")).toBe(text);
  });
  it("splits Hindi on the danda and keeps very long sentences under the limit", () => {
    expect(chunkText("पहला वाक्य है यह। दूसरा वाक्य है यह।", 20).length).toBe(2);
    expect(chunkText("word ".repeat(100), 50).every((c) => c.length <= 50)).toBe(true);
  });
  it("detects Devanagari", () => {
    expect(isHindiScript("आज का प्लान")).toBe(true);
    expect(isHindiScript("aaj ka plan")).toBe(false);
  });
});

describe("day speech (aaj ka topic)", () => {
  const day = {
    date: "2026-11-27", status: "today",
    topics: [{ title: "Execution context", done: false, movedFrom: "2026-11-24", minutes: 110 }, { title: "Call stack", done: false, minutes: 40 }],
    revisions: [{ round: 1, title: "R1", topicIds: ["a", "b"] }], english: [{ title: "English speaking drill 4/48: Experience sentences", minutes: 20 }],
    assessments: [] as string[], planned: [] as { title: string; status: "done" | "late" | "moved"; when?: string }[], minutes: { mandatory: 240, optional: 60 },
  };
  it("English summary names topics, moved topics, revision and the English drill", () => {
    const s = calendarDaySpeech(day, "en", "2026-11-27");
    expect(s).toMatch(/^Today you have 4 hours/);
    expect(s).toContain("Execution context and Call stack");
    expect(s).toContain("moved here from an earlier day");
    expect(s).toContain("Revision round 1");
    expect(s).toContain("Experience sentences");
  });
  it("Hindi summary is in Devanagari with English topic names", () => {
    const s = calendarDaySpeech(day, "hi", "2026-11-27");
    expect(s).toMatch(/^आज आपको 4 घंटे/);
    expect(s).toContain("Execution context और Call stack");
    expect(isHindiScript(s)).toBe(true);
  });
  it("past day says where missed topics moved", () => {
    const s = calendarDaySpeech({ ...day, status: "past", planned: [{ title: "Call stack", status: "moved", when: "2026-11-27" }] }, "en", "2026-11-28");
    expect(s).toContain("Call stack was not ticked, so it moved to");
  });
});

describe("read-along words", () => {
  it("splits spoken text into Hindi and English words with their positions", async () => {
    const { spokenWords } = await import("@/lib/tts");
    const w = spokenWords("Subject और verb का number, 2 rules.");
    expect(w.map((x) => x.w)).toEqual(["Subject", "और", "verb", "का", "number", "2", "rules"]);
    expect(w[1]!.at).toBe(8);
  });
});
