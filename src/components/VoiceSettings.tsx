"use client";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { loadVoices, pickVoice, speakText, ttsSupported, voiceGender } from "@/lib/tts";
import { usePrefs, useT } from "./Prefs";
import { Button, Card } from "./ui";

const SAMPLE_EN = "Hello! Today we will learn closures in JavaScript. A closure is a function that remembers the variables from where it was created.";
const SAMPLE_HI = "नमस्ते! आज हम JavaScript में closures सीखेंगे। Closure एक ऐसा function है जो अपने बनने की जगह के variables याद रखता है।";

/** Settings card: language, voice gender, speed and (optional) exact voice per language. */
export function VoiceSettings() {
  const { prefs, setPrefs, speakOpts } = usePrefs();
  const t = useT();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [supported, setSupported] = useState(true);
  useEffect(() => {
    setSupported(ttsSupported());
    void loadVoices().then(setVoices);
  }, []);
  const en = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const hi = voices.filter((v) => v.lang.toLowerCase().startsWith("hi"));
  const autoEn = pickVoice(voices, "en", prefs.gender);
  const autoHi = pickVoice(voices, "hi", prefs.gender);
  const label = (v: SpeechSynthesisVoice) => `${v.name} (${v.lang})${voiceGender(v) ? ` · ${voiceGender(v) === "female" ? "♀" : "♂"}` : ""}`;
  const seg = (on: boolean) => clsx("rounded-md border px-3 py-1.5 text-sm", on ? "border-accent bg-accent text-accent-fg" : "border-border hover:bg-panel-2");

  return (
    <Card title={t("Language & voice (read aloud)", "भाषा और आवाज़ (पढ़कर सुनाना)")}>
      {!supported && <p className="mb-2 text-sm text-bad">{t("This browser cannot read aloud. Use Chrome or Edge.", "यह ब्राउज़र पढ़कर नहीं सुना सकता। Chrome या Edge इस्तेमाल करें।")}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-1 text-xs font-semibold uppercase text-muted">{t("Interface language", "भाषा")}</div>
          <div className="flex gap-2">
            <button className={seg(prefs.lang === "en")} onClick={() => setPrefs({ lang: "en" })}>English</button>
            <button className={seg(prefs.lang === "hi")} onClick={() => setPrefs({ lang: "hi" })}>हिंदी</button>
          </div>
        </div>
        <div>
          <div className="mb-1 text-xs font-semibold uppercase text-muted">{t("Voice", "आवाज़")}</div>
          <div className="flex gap-2">
            <button className={seg(prefs.gender === "female")} onClick={() => setPrefs({ gender: "female", voiceEn: undefined, voiceHi: undefined })}>👩 {t("Female", "महिला")}</button>
            <button className={seg(prefs.gender === "male")} onClick={() => setPrefs({ gender: "male", voiceEn: undefined, voiceHi: undefined })}>👨 {t("Male", "पुरुष")}</button>
          </div>
        </div>
        <div className="sm:col-span-2">
          <div className="mb-1 text-xs font-semibold uppercase text-muted">{t("Voice quality", "आवाज़ की quality")}</div>
          <div className="flex flex-wrap gap-2">
            <button className={seg(prefs.engine === "ai")} onClick={() => setPrefs({ engine: "ai" })}>🤖 {t("AI voice — natural Hindi & English (recommended)", "AI आवाज़ — नैचुरल हिंदी और English (सबसे अच्छी)")}</button>
            <button className={seg(prefs.engine === "device")} onClick={() => setPrefs({ engine: "device" })}>📱 {t("Device voice (offline)", "डिवाइस की आवाज़ (offline)")}</button>
          </div>
          <p className="mt-1 text-xs text-muted">{t("AI voice also makes the 🎙 Speak button understand Hindi, Hinglish and English much better. It needs OPENAI_API_KEY on the server; without it the device voice is used automatically.", "AI आवाज़ से 🎙 बोलें बटन भी हिंदी, Hinglish और English बहुत अच्छे से समझता है। इसके लिए server पर OPENAI_API_KEY चाहिए; न होने पर डिवाइस की आवाज़ अपने-आप इस्तेमाल होगी।")}</p>
        </div>
        <div>
          <div className="mb-1 text-xs font-semibold uppercase text-muted">{t("Speed", "गति")}: {prefs.rate}×</div>
          <input type="range" min={0.6} max={1.4} step={0.05} value={prefs.rate} onChange={(e) => setPrefs({ rate: Number(e.target.value) })} className="w-full" />
        </div>
        <div className="flex items-end gap-2">
          <Button size="sm" variant="secondary" onClick={() => speakText(SAMPLE_EN, speakOpts, "sample")}>🔊 {t("Test English", "English टेस्ट")}</Button>
          <Button size="sm" variant="secondary" onClick={() => speakText(SAMPLE_HI, speakOpts, "sample")}>🔊 {t("Test Hindi", "हिंदी टेस्ट")}</Button>
        </div>
        <label className="text-sm">
          <span className="mb-1 block text-xs font-semibold uppercase text-muted">{t("English voice", "English आवाज़")}</span>
          <select className="w-full rounded-md border border-border bg-panel px-2 py-1.5 text-sm" value={prefs.voiceEn ?? ""} onChange={(e) => setPrefs({ voiceEn: e.target.value || undefined })}>
            <option value="">{t("Automatic", "अपने-आप")}{autoEn.voice ? ` → ${autoEn.voice.name}` : ""}</option>
            {en.map((v) => <option key={v.name} value={v.name}>{label(v)}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-xs font-semibold uppercase text-muted">{t("Hindi voice", "हिंदी आवाज़")}</span>
          <select className="w-full rounded-md border border-border bg-panel px-2 py-1.5 text-sm" value={prefs.voiceHi ?? ""} onChange={(e) => setPrefs({ voiceHi: e.target.value || undefined })}>
            <option value="">{t("Automatic", "अपने-आप")}{autoHi.voice ? ` → ${autoHi.voice.name}` : ""}</option>
            {hi.map((v) => <option key={v.name} value={v.name}>{label(v)}</option>)}
          </select>
        </label>
      </div>
      <div className="mt-3 space-y-1 text-xs text-muted">
        {!autoEn.genderMatched && voices.length > 0 && <p>⚠️ {t(`No ${prefs.gender} English (India) voice was found on this device, so the pitch is adjusted.`, `इस डिवाइस पर ${prefs.gender === "male" ? "पुरुष" : "महिला"} English (India) आवाज़ नहीं मिली, इसलिए आवाज़ की pitch बदली गई है।`)}</p>}
        {!hi.length && voices.length > 0 && <p>⚠️ {t("No Hindi voice installed: Hindi text will be read by the English (India) voice.", "हिंदी आवाज़ इंस्टॉल नहीं है: हिंदी टेक्स्ट English (India) आवाज़ पढ़ेगी।")}</p>}
        <p>{t("Best voices for Indian learners: Microsoft Edge “Online (Natural)” voices — Neerja / Prabhat (English India), Swara / Madhur (Hindi). On Windows you can add more under Settings → Time & language → Speech. On Android, install Hindi in Google Text-to-speech.",
          "भारतीय learners के लिए सबसे अच्छी आवाज़ें: Microsoft Edge की “Online (Natural)” आवाज़ें — Neerja / Prabhat (English India), Swara / Madhur (हिंदी)। Windows में Settings → Time & language → Speech से और आवाज़ें जोड़ सकते हैं। Android पर Google Text-to-speech में हिंदी इंस्टॉल करें।")}</p>
      </div>
    </Card>
  );
}
