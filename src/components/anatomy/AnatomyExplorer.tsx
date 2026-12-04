"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import clsx from "clsx";
import { usePrefs, useT } from "@/components/Prefs";
import { useAskAI } from "@/components/SelectionTools";
import { AnatomyEngine, type Mode, type Pick, type Region } from "./anatomyEngine";
import { LAYER, LAYERS, displayName, kindOf, type FileId, type Layer } from "./anatomyData";
import { CONCEPTION_STEPS, DELIVERY, FOOD_STEPS, ORGAN, ORGANS, SYSTEMS, WATER_STEPS, trimester, weekData, type Bi, type Organ, type Sex, type Step, type SystemId } from "./content";

const glass = "border border-white/10 bg-slate-950/60 text-white shadow-lg shadow-black/30 backdrop-blur-md";
const MODES: { id: Mode; icon: string; name: Bi }[] = [
  { id: "explore", icon: "🧍", name: ["Body explorer", "शरीर अन्वेषक"] },
  { id: "food", icon: "🍽", name: ["Food journey", "भोजन की यात्रा"] },
  { id: "water", icon: "💧", name: ["Water journey", "पानी की यात्रा"] },
  { id: "conception", icon: "🧬", name: ["How pregnancy begins", "गर्भ कैसे ठहरता है"] },
  { id: "pregnancy", icon: "🤰", name: ["Pregnancy month by month", "महीने-दर-महीने गर्भावस्था"] },
  { id: "delivery", icon: "👶", name: ["Delivery (birth)", "प्रसव (जन्म)"] },
];
const PREG_INFO: Record<string, { name: Bi; text: Bi; points: string[] }> = {
  fetus: { name: ["Baby (embryo → fetus)", "शिशु (भ्रूण)"], text: ["Called an embryo for the first ~10 weeks of pregnancy, then a fetus until birth.", "गर्भावस्था के पहले ~10 सप्ताह भ्रूण (एम्ब्रियो), फिर जन्म तक गर्भस्थ शिशु (फ़ीटस) कहलाता है।"], points: ["Gets oxygen and food from the mother's blood through the placenta and cord — its lungs fill with fluid, not air, until birth.", "Its heart pumps its own blood, which never mixes directly with the mother's."] },
  placenta: { name: ["Placenta", "अपरा (प्लेसेंटा)"], text: ["A temporary organ that feeds the baby and removes its waste.", "एक अस्थायी अंग जो शिशु को पोषण देता है और उसका अपशिष्ट हटाता है।"], points: ["Grows from the outer cells of the blastocyst and attaches to the uterus wall.", "Oxygen and nutrients pass from the mother's blood to the baby's; carbon dioxide and waste pass back — the two blood supplies stay separate.", "Makes pregnancy hormones (hCG, progesterone, oestrogen).", "Weighs ≈ 0.5 kg at term and is delivered after the baby (stage 3 of labour)."] },
  cord: { name: ["Umbilical cord", "गर्भनाल"], text: ["The lifeline joining the baby to the placenta.", "शिशु को प्लेसेंटा से जोड़ने वाली जीवनरेखा।"], points: ["Contains 2 arteries (carry blood from the baby) and 1 vein (brings oxygen-rich blood to the baby).", "≈ 50–60 cm long at birth, protected by a jelly (Wharton's jelly).", "Clamped and cut after birth; the stump falls off in 1–2 weeks, leaving the navel."] },
  amnion: { name: ["Amniotic sac & fluid", "एमनियोटिक थैली और द्रव"], text: ["A fluid-filled bag that cushions and protects the baby.", "द्रव से भरी थैली जो शिशु की रक्षा करती है।"], points: ["Protects from bumps, keeps temperature steady and lets the baby move freely.", "The baby swallows and 'breathes' the fluid, which helps its gut and lungs develop.", "Peaks at ≈ 0.8–1 L around 34–36 weeks.", "'Waters breaking' is this sac rupturing, often at the start of labour."] },
};
/** Which layer must be visible to see an organ article's structures. */
const LAYER_FOR_SYSTEM: Record<SystemId, Layer> = { skeletal: "skeletal", nervous: "nervous", respiratory: "respiratory", circulatory: "circulatory", digestive: "digestive", urinary: "urinary", endocrine: "endocrine", reproductive: "reproductive" };
const layerForOrgan = (o: Organ): Layer => (o.id === "spleen" ? "lymphatic" : o.id === "diaphragm" ? "muscular" : LAYER_FOR_SYSTEM[o.system]);
const FEMALE_MODELLED = new Set(["uterus", "ovaries", "fallopianTubes", "cervix", "vagina", "breasts"]);

/* ------------------------------------------------------------------ Wikipedia summary for any structure */
type Wiki = { extract: string; url: string } | null;
const wikiCache = new Map<string, Wiki>();
async function fetchWiki(titles: string[]): Promise<Wiki> {
  for (const t of [...new Set(titles.filter(Boolean))]) {
    try {
      const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.replace(/ /g, "_"))}`);
      if (!r.ok) continue;
      const j = (await r.json()) as { type?: string; extract?: string; content_urls?: { desktop?: { page?: string } } };
      if (!j.extract || j.type === "disambiguation") continue;
      return { extract: j.extract, url: j.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(t)}` };
    } catch { /* offline */ }
  }
  return null;
}
function WikiBox({ titles }: { titles: string[] }) {
  const t = useT();
  const key = titles.join("|");
  const [s, setS] = useState<{ key: string; w: Wiki; loading: boolean }>({ key, w: null, loading: true });
  useEffect(() => {
    if (wikiCache.has(key)) { setS({ key, w: wikiCache.get(key)!, loading: false }); return; }
    let alive = true;
    setS({ key, w: null, loading: true });
    fetchWiki(titles).then((w) => { wikiCache.set(key, w); if (alive) setS({ key, w, loading: false }); });
    return () => { alive = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const cur = s.key === key ? s : { w: null, loading: true };
  if (cur.loading) return <div className="space-y-2 rounded-xl border border-border p-3"><div className="h-3 w-1/3 animate-pulse rounded bg-panel-2" /><div className="h-3 w-full animate-pulse rounded bg-panel-2" /><div className="h-3 w-4/5 animate-pulse rounded bg-panel-2" /></div>;
  if (!cur.w) return null;
  return (
    <section className="rounded-xl border border-border p-3">
      <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">📖 {t("Encyclopedia", "विश्वकोश")}</h3>
      <p className="text-[13px] leading-relaxed">{cur.w.extract}</p>
      <a href={cur.w.url} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-block text-xs text-accent hover:underline">{t("Read more on Wikipedia", "विकिपीडिया पर और पढ़ें")} ↗</a>
    </section>
  );
}

/* ------------------------------------------------------------------ small pieces */
function Section({ title, children, tone }: { title: string; children: ReactNode; tone?: "accent" }) {
  return (
    <section className={clsx("rounded-xl border p-3", tone === "accent" ? "border-accent/30 bg-accent/5" : "border-border")}>
      <h3 className={clsx("mb-1.5 text-[11px] font-semibold uppercase tracking-wider", tone === "accent" ? "text-accent" : "text-muted")}>{title}</h3>
      {children}
    </section>
  );
}
const Bullets = ({ items }: { items: string[] }) => (
  <ul className="space-y-1.5">{items.map((x, i) => <li key={i} className="flex gap-2 text-[13px] leading-snug"><span className="mt-0.5 text-accent">▸</span><span>{x}</span></li>)}</ul>
);
const monthOf = (w: number) => (w <= 4 ? 1 : w <= 8 ? 2 : w <= 13 ? 3 : w <= 17 ? 4 : w <= 22 ? 5 : w <= 27 ? 6 : w <= 31 ? 7 : w <= 35 ? 8 : 9);
const MONTH_END = [4, 8, 13, 17, 22, 27, 31, 35, 40];
const fmtLen = (cm: number) => (cm < 1 ? `${(cm * 10).toFixed(1)} mm` : `${cm.toFixed(cm < 10 ? 1 : 0)} cm`);
const fmtW = (g: number) => (g < 1 ? "< 1 g" : g < 1000 ? `${Math.round(g)} g` : `${(g / 1000).toFixed(1)} kg`);
const FILE_NAMES: Record<FileId, Bi> = { skin: ["Skin", "त्वचा"], visceral: ["Organs", "अंग"], skeletal: ["Skeleton", "कंकाल"], cardio: ["Heart & vessels", "हृदय व वाहिकाएँ"], nervous: ["Brain & nerves", "मस्तिष्क व तंत्रिकाएँ"], muscular: ["Muscles", "मांसपेशियाँ"], lymphoid: ["Lymphatic", "लसीका"] };

/* ------------------------------------------------------------------ main */
export default function AnatomyExplorer() {
  const t = useT();
  const { prefs } = usePrefs();
  const { openAsk } = useAskAI();
  const L = useCallback((b: Bi) => (prefs.lang === "hi" ? b[1] : b[0]), [prefs.lang]);
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<AnatomyEngine | null>(null);
  const [error, setError] = useState("");
  const [mode, setModeS] = useState<Mode>("explore");
  const [sex, setSexS] = useState<Sex>("male");
  const [layers, setLayers] = useState<Layer[]>(LAYERS.filter((l) => l.on).map((l) => l.id));
  const [skin, setSkin] = useState(0.25);
  const [labels, setLabels] = useState(true);
  const [isolate, setIsolate] = useState(false);
  const [pick, setPick] = useState<Pick | null>(null);
  const [hover, setHover] = useState<{ label: string; x: number; y: number } | null>(null);
  const [load, setLoad] = useState<Partial<Record<FileId, number>>>({});
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [week, setWeek] = useState(20);
  const [stage, setStage] = useState(0);
  const [query, setQuery] = useState("");
  const [allNames, setAllNames] = useState<Set<string>>(new Set());
  const [ctrlOpen, setCtrlOpen] = useState(() => typeof window === "undefined" || window.innerWidth >= 640);

  // every part name (used to tell left/right suffixes apart from real word endings)
  useEffect(() => {
    fetch("/models/anatomy/index.json").then((r) => r.json()).then((rows: { n: string }[]) => setAllNames(new Set(rows.map((x) => x.n.replace(/#\d+$/, ""))))).catch(() => {});
  }, []);
  const nice = useCallback((raw: string) => { const d = displayName(raw, allNames); return d.side ? `${d.name} (${d.side === "left" ? t("left", "बायाँ") : t("right", "दायाँ")})` : d.name; }, [allNames, t]);

  useEffect(() => {
    if (!hostRef.current || !labelRef.current) return;
    try {
      const e = new AnatomyEngine(hostRef.current, labelRef.current, { onSelect: setPick, onHover: setHover, onProgress: (p) => { setProgress(p); if (p >= 1) setPlaying(false); }, onLoad: setLoad });
      engineRef.current = e;
      return () => { e.dispose(); engineRef.current = null; };
    } catch (err) {
      setError(t("WebGL is not available in this browser, so the 3D body cannot be shown.", "इस ब्राउज़र में WebGL उपलब्ध नहीं है, इसलिए 3D शरीर नहीं दिख सकता।") + ` (${(err as Error).message})`);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const E = () => engineRef.current;
  useEffect(() => { E()?.setLayers(layers); }, [layers]);
  useEffect(() => { E()?.setSkin(skin); }, [skin]);
  useEffect(() => { E()?.setIsolate(isolate); }, [isolate]);
  useEffect(() => { E()?.setSpeed(speed); }, [speed]);
  useEffect(() => { E()?.setPlaying(playing); }, [playing]);

  const labelNames = useMemo(() => {
    const m: Record<string, string> = {};
    for (const o of ORGANS) m[o.id] = L(o.name);
    for (const [k, v] of Object.entries(PREG_INFO)) m[k] = L(v.name);
    m.pregUterus = L(ORGAN.uterus!.name);
    m.egg = t("Egg (ovum)", "अंडाणु");
    m.zygote = progress < 0.75 ? t("Zygote → dividing cells", "युग्मनज → विभाजित कोशिकाएँ") : t("Blastocyst implanting", "ब्लास्टोसिस्ट प्रत्यारोपण");
    const dil = stage === 0 ? progress * 6 : stage === 1 ? 6 + progress * 4 : 10;
    m.dilation = t(`Cervix open ${dil.toFixed(1)} cm`, `ग्रीवा ${dil.toFixed(1)} cm खुली`);
    return m;
  }, [L, t, progress, stage]);
  const partLabel = pick?.kind === "part" ? nice(pick.raw) : "";
  useEffect(() => {
    const e = E();
    if (!e) return;
    e.setLabels(labels, labelNames, partLabel);
    e.hoverLabel = (key, id) => (key ? nice(key.slice(key.indexOf(":") + 1)) : id ? labelNames[id] ?? "" : "");
  }, [labels, labelNames, partLabel, nice]);

  const changeMode = (m: Mode) => {
    setModeS(m); setPick(null); setProgress(0);
    const auto = m !== "explore" && m !== "pregnancy";
    setPlaying(auto);
    if (m === "conception" || m === "pregnancy" || m === "delivery") setSexS("female");
    if (m === "delivery") setStage(0);
    E()?.setMode(m);
    if (m === "pregnancy") E()?.setWeek(week);
    if (m === "delivery") E()?.setStage(0);
    E()?.setPlaying(auto);
  };
  const changeSex = (s: Sex) => { setSexS(s); E()?.setSex(s); };
  const goStep = (s: Step) => { E()?.setProgress(s.t[0] + 0.001); setProgress(s.t[0]); setPlaying(true); };
  const changeWeek = (w: number) => { setWeek(w); E()?.setWeek(w); };
  const changeStage = (i: number) => { setStage(i); setProgress(0); E()?.setStage(i); setPlaying(true); E()?.setPlaying(true); };
  const toggleLayer = (id: Layer) => setLayers((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const ensureLayer = (l: Layer) => setLayers((s) => (s.includes(l) ? s : [...s, l]));
  const openOrgan = (o: Organ) => {
    if (FEMALE_MODELLED.has(o.id) && sex !== "female") changeSex("female");
    if (o.sex === "male" && sex !== "male") changeSex("male");
    ensureLayer(layerForOrgan(o));
    setTimeout(() => E()?.selectOrgan(o.id), 60);
    setTimeout(() => E()?.selectOrgan(o.id, false), 2500); // re-highlight once a just-requested system has loaded
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el?.tagName === "INPUT" || el?.tagName === "TEXTAREA" || el?.isContentEditable) return;
      if (e.key === "Escape") E()?.clearSelection();
      else if (e.key === "+" || e.key === "=") E()?.zoomBy(0.7);
      else if (e.key === "-") E()?.zoomBy(1.4);
      else if (e.key === " " && mode !== "explore" && mode !== "pregnancy") { e.preventDefault(); setPlaying((p) => !p); }
      else if (mode === "pregnancy" && e.key === "ArrowRight") changeWeek(Math.min(40, week + 1));
      else if (mode === "pregnancy" && e.key === "ArrowLeft") changeWeek(Math.max(4, week - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const steps: Step[] = mode === "food" ? FOOD_STEPS : mode === "water" ? WATER_STEPS : mode === "conception" ? CONCEPTION_STEPS : [];
  const stepIdx = Math.max(0, steps.findIndex((s) => progress <= s.t[1] + 1e-6));
  const curStep = steps[stepIdx];
  const procMode = mode === "food" || mode === "water" || mode === "conception";
  const wd = weekData(week);
  const fetusInfo = E()?.fetusInfo();
  const enlarged = fetusInfo && fetusInfo.scale > 1.4 ? Math.round(fetusInfo.scale) : 0;
  const loadingFiles = (Object.entries(load) as [FileId, number][]).filter(([, v]) => v >= 0 && v < 1);
  const loadedKey = Object.values(load).join(",");

  // search across organ articles + every loaded structure
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const organs = ORGANS.filter((o) => (!o.sex || o.sex === sex) && (o.name[0].toLowerCase().includes(q) || o.name[1].includes(q)))
      .map((o) => ({ kind: "organ" as const, id: o.id, label: L(o.name), color: SYSTEMS.find((s) => s.id === o.system)!.color, layer: layerForOrgan(o) }));
    const parts = (E()?.parts() ?? [])
      .filter((p) => !(sex === "female" && /penis|glans|corpus_c|corpus_s|testis|prostate|epididym|seminal|ductus_deferens|ejaculatory/i.test(p.raw)))
      .map((p) => ({ p, label: nice(p.raw) }))
      .filter((x) => x.label.toLowerCase().includes(q))
      .slice(0, 40)
      .map((x) => ({ kind: "part" as const, id: x.p.key, label: x.label, color: LAYER[x.p.layer].color, layer: x.p.layer }));
    return [...organs, ...parts].slice(0, 45);
  }, [query, sex, nice, L, loadedKey]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------- panel */
  const organId = pick ? (pick.kind === "organ" ? pick.id : pick.organ) : null;
  const organ = organId ? (organId === "pregUterus" ? ORGAN.uterus : ORGAN[organId]) : undefined;
  const pregInfo = pick?.kind === "organ" ? PREG_INFO[pick.id] : undefined;
  const closeBtn = <button onClick={() => E()?.clearSelection()} className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-panel-2 text-sm hover:bg-border" aria-label={t("Close", "बंद करें")}>✕</button>;

  const organDetails = organ && (
    <>
      <Section title={t("In simple words", "आसान शब्दों में")} tone="accent"><p className="text-sm leading-relaxed">{L(organ.simple)}</p></Section>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg bg-panel-2 p-2"><div className="text-muted">{t("Where", "कहाँ")}</div><div className="mt-0.5 font-medium">{organ.where}</div></div>
        <div className="rounded-lg bg-panel-2 p-2"><div className="text-muted">{t("Size", "आकार")}</div><div className="mt-0.5 font-medium">{organ.size}</div></div>
      </div>
      <Section title={t("What it does — in depth", "यह क्या करता है — विस्तार से")}><Bullets items={organ.functions} /></Section>
      <Section title={t("Interesting facts", "रोचक तथ्य")}><Bullets items={organ.facts} /></Section>
      {organ.problems && <Section title={t("Common problems", "आम समस्याएँ")}><Bullets items={organ.problems} /></Section>}
    </>
  );
  const actions = (subject: string) => (
    <div className="flex flex-wrap gap-2">
      {mode === "explore" && <button onClick={() => setIsolate((v) => !v)} className={clsx("rounded-md px-3 py-1.5 text-xs font-medium ring-1", isolate ? "bg-accent text-accent-fg ring-accent" : "ring-border hover:bg-panel-2")}>{isolate ? t("Show everything", "सब दिखाएँ") : t("Isolate", "सिर्फ़ यही दिखाएँ")}</button>}
      {pick?.kind === "part" && pick.organ && <button onClick={() => E()?.selectOrgan(pick.organ!)} className="rounded-md px-3 py-1.5 text-xs font-medium ring-1 ring-border hover:bg-panel-2">{t("Select the whole organ", "पूरा अंग चुनें")}</button>}
      <button onClick={() => openAsk(`${subject} — human anatomy`)} className="rounded-md bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-600 ring-1 ring-violet-400/30 hover:bg-violet-500/15 dark:text-violet-300">✨ {t("Ask AI", "AI से पूछें")}</button>
    </div>
  );

  let panel: ReactNode = null;
  if (pick?.kind === "part") {
    const dn = displayName(pick.raw, allNames);
    const k = kindOf(pick.layer, pick.raw);
    const plain = dn.name.replace(/\b(left|right)\b\s*/gi, "").replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();
    panel = (
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted"><span className="h-2 w-2 rounded-full" style={{ background: LAYER[pick.layer].color }} />{L(LAYER[pick.layer].name)} · {L(k.kind)}</span>
            <h2 className="text-xl font-semibold leading-tight">{dn.name}</h2>
            {dn.side && <div className="text-sm text-muted">{dn.side === "left" ? t("Left side of the body", "शरीर का बायाँ भाग") : t("Right side of the body", "शरीर का दायाँ भाग")}</div>}
          </div>
          {closeBtn}
        </div>
        <Section title={t("What this is", "यह क्या है")} tone="accent"><p className="text-sm leading-relaxed">{L(k.about)}</p></Section>
        <WikiBox titles={[dn.name, plain, ...(organ ? [organ.name[0].replace(/\s*\(.*\)/, "")] : [])]} />
        {actions(dn.name)}
        {organ && (
          <>
            <div className="border-t border-border pt-3">
              <div className="text-[11px] uppercase tracking-wider text-muted">{t("Part of", "इसका भाग")}</div>
              <h3 className="text-lg font-semibold">{organ.name[0]} <span className="text-sm font-normal text-muted">· {organ.name[1]}</span></h3>
            </div>
            {organDetails}
          </>
        )}
      </div>
    );
  } else if (organ || pregInfo) {
    const name = organ ? organ.name : pregInfo!.name;
    panel = (
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            {organ && <span className="inline-flex items-center gap-1.5 text-[11px] text-muted"><span className="h-2 w-2 rounded-full" style={{ background: SYSTEMS.find((s) => s.id === organ.system)!.color }} />{L(SYSTEMS.find((s) => s.id === organ.system)!.name)}</span>}
            <h2 className="text-xl font-semibold leading-tight">{name[0]}</h2>
            <div className="text-sm text-muted">{name[1]}</div>
          </div>
          {closeBtn}
        </div>
        {organ ? organDetails : (
          <>
            <Section title={t("In simple words", "आसान शब्दों में")} tone="accent"><p className="text-sm">{L(pregInfo!.text)}</p></Section>
            <Section title={t("In depth", "विस्तार से")}><Bullets items={pregInfo!.points} /></Section>
          </>
        )}
        {organ && FEMALE_MODELLED.has(organ.id) && <p className="text-[11px] text-muted">{t("This organ is a modelled illustration (the real-scan dataset comes from a male body).", "यह अंग एक मॉडल चित्रण है (असली स्कैन डेटा पुरुष शरीर से है)।")}</p>}
        <WikiBox titles={[name[0].replace(/\s*\(.*\)/, "")]} />
        {actions(name[0])}
      </div>
    );
  } else if (mode === "explore") {
    panel = (
      <div className="space-y-3">
        <Section title={t("Real human anatomy", "असली मानव शरीर रचना")} tone="accent">
          <p className="text-sm leading-relaxed">{t("These are real anatomical 3D models made from scans of a human body — about 3,400 separate structures: every bone, muscle, heart chamber and valve, artery, vein, nerve, brain fold and organ. Click anything to identify it, switch body systems on the left, or search for any structure.", "ये मानव शरीर के स्कैन से बने असली 3D मॉडल हैं — लगभग 3,400 अलग संरचनाएँ: हर हड्डी, मांसपेशी, हृदय का कक्ष और वाल्व, धमनी, शिरा, तंत्रिका, मस्तिष्क की सिलवट और अंग। किसी भी चीज़ पर क्लिक करें, बाईं ओर तंत्र चालू करें, या कोई भी संरचना खोजें।")}</p>
        </Section>
        <div>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Search any structure… (e.g. femur, aorta, liver)", "कोई भी संरचना खोजें… (जैसे femur, aorta, liver)")} className="h-9 w-full rounded-md border border-border bg-panel px-3 text-sm outline-none focus:border-accent" aria-label={t("Search anatomy", "शरीर रचना खोजें")} />
          {results.length > 0 && (
            <ul className="mt-1 max-h-72 overflow-y-auto rounded-md border border-border">
              {results.map((r) => (
                <li key={r.kind + r.id}>
                  <button onClick={() => {
                    setQuery("");
                    if (r.kind === "organ") openOrgan(ORGAN[r.id]!);
                    else { ensureLayer(r.layer); setTimeout(() => E()?.selectPart(r.id), 60); }
                  }} className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[13px] hover:bg-panel-2">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: r.color }} />
                    <span className="truncate">{r.label}</span>
                    <span className="ml-auto shrink-0 text-[10.5px] text-muted">{r.kind === "organ" ? t("organ article", "अंग लेख") : L(LAYER[r.layer].name).split(" (")[0]}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {query.trim().length >= 2 && results.length === 0 && <p className="mt-1 text-xs text-muted">{t("Nothing found in the loaded systems — switch on more body systems (e.g. Muscles) to search them too.", "लोड हुए तंत्रों में कुछ नहीं मिला — और तंत्र (जैसे मांसपेशियाँ) चालू करें।")}</p>}
        </div>
        {SYSTEMS.map((s) => {
          const list = ORGANS.filter((o) => o.system === s.id && (!o.sex || o.sex === sex));
          if (!list.length) return null;
          return (
            <div key={s.id}>
              <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{L(s.name)}</div>
              <div className="flex flex-wrap gap-1.5">
                {list.map((o) => <button key={o.id} onClick={() => openOrgan(o)} className="rounded-full border border-border px-2.5 py-1 text-xs hover:border-accent hover:bg-accent/5">{L(o.name)}</button>)}
              </div>
            </div>
          );
        })}
      </div>
    );
  } else if (procMode && curStep) {
    panel = (
      <div className="space-y-3">
        <div>
          <div className="text-[11px] text-muted">{t("Step", "चरण")} {stepIdx + 1} / {steps.length} · ⏱ {curStep.time}</div>
          <h2 className="text-lg font-semibold leading-snug">{L(curStep.title)}</h2>
        </div>
        <Section title={t("What is happening", "क्या हो रहा है")} tone="accent"><p className="text-sm leading-relaxed">{L(curStep.simple)}</p></Section>
        <Section title={t("The science, in depth", "विज्ञान, विस्तार से")}><Bullets items={curStep.detail} /></Section>
        <p className="text-[11px] text-muted">{mode === "conception"
          ? t("Egg, sperm and cells are drawn hugely enlarged so you can see them — an egg is ≈ 0.1 mm and a sperm ≈ 0.05 mm long. Female organs are modelled illustrations.", "अंडाणु, शुक्राणु और कोशिकाएँ बहुत बड़ी करके दिखाई गई हैं — अंडाणु ≈ 0.1 mm और शुक्राणु ≈ 0.05 mm लंबा होता है। महिला अंग मॉडल चित्रण हैं।")
          : t("The glowing path is traced through the real organs of the 3D scan.", "चमकता रास्ता 3D स्कैन के असली अंगों से होकर बनाया गया है।")}</p>
        <div>
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">{t("All steps", "सभी चरण")}</div>
          <ol className="space-y-0.5">
            {steps.map((s, i) => (
              <li key={s.id}>
                <button onClick={() => goStep(s)} className={clsx("flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px]", i === stepIdx ? "bg-accent/10 font-medium text-accent" : "hover:bg-panel-2")}>
                  <span className={clsx("grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px]", i < stepIdx ? "bg-ok/20 text-ok" : i === stepIdx ? "bg-accent text-accent-fg" : "bg-panel-2 text-muted")}>{i < stepIdx ? "✓" : i + 1}</span>
                  <span className="truncate">{L(s.title).replace(/^\d+\.\s*/, "")}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <button onClick={() => openAsk(`${L(curStep.title)} (${mode === "food" ? "digestion" : mode === "water" ? "water balance & urine" : "conception"})`)} className="w-full rounded-lg bg-violet-500/10 px-3 py-2 text-left text-xs font-medium text-violet-600 ring-1 ring-violet-400/30 hover:bg-violet-500/15 dark:text-violet-300">✨ {t("Ask AI about this step", "इस चरण के बारे में AI से पूछें")}</button>
      </div>
    );
  } else if (mode === "pregnancy") {
    panel = (
      <div className="space-y-3">
        <div>
          <div className="text-[11px] text-muted">{t(`Trimester ${trimester(week)} · Month ${monthOf(week)}`, `तिमाही ${trimester(week)} · महीना ${monthOf(week)}`)}</div>
          <h2 className="text-xl font-semibold">{t(`Week ${week}`, `सप्ताह ${week}`)}</h2>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-panel-2 p-2"><div className="text-[10.5px] text-muted">{t("Length", "लंबाई")}</div><div className="text-sm font-semibold tabular-nums">{fmtLen(wd.lengthCm)}</div></div>
          <div className="rounded-lg bg-panel-2 p-2"><div className="text-[10.5px] text-muted">{t("Weight", "वज़न")}</div><div className="text-sm font-semibold tabular-nums">{fmtW(wd.weightG)}</div></div>
          <div className="rounded-lg bg-panel-2 p-2"><div className="text-[10.5px] text-muted">{t("About the size of", "लगभग इतना")}</div><div className="text-sm font-semibold">{L(wd.like)}</div></div>
        </div>
        <p className="text-[11px] text-muted">{week <= 20 ? t("Length = crown to rump (head to bottom).", "लंबाई = सिर से नितंब तक।") : t("Length = crown to heel (head to foot).", "लंबाई = सिर से एड़ी तक।")} {t("Typical averages; sizes between milestone weeks are interpolated.", "सामान्य औसत; बीच के सप्ताहों के माप अनुमानित हैं।")} {enlarged ? t(`Baby drawn ${enlarged}× larger so it is visible.`, `दिखाने के लिए शिशु ${enlarged}× बड़ा बनाया गया है।`) : ""}</p>
        <Section title={t("👶 Baby's development", "👶 शिशु का विकास")} tone="accent"><Bullets items={wd.baby} /></Section>
        <Section title={t("🤰 Mother's body", "🤰 माँ का शरीर")}><Bullets items={wd.mother} /></Section>
        <Section title={t("🩺 Care & check-ups", "🩺 देखभाल और जाँच")}><Bullets items={wd.care} /></Section>
        <p className="text-[11px] text-muted">{t("Click the baby, placenta, cord or amniotic sac for details. The uterus and baby are modelled illustrations placed inside the real-scan skeleton and organs.", "विवरण के लिए शिशु, प्लेसेंटा, गर्भनाल या एमनियोटिक थैली पर क्लिक करें। गर्भाशय और शिशु मॉडल चित्रण हैं, जो असली स्कैन के कंकाल और अंगों के अंदर रखे गए हैं।")}</p>
      </div>
    );
  } else {
    const s = DELIVERY[stage]!;
    panel = (
      <div className="space-y-3">
        <div><div className="text-[11px] text-muted">⏱ {s.time}</div><h2 className="text-lg font-semibold leading-snug">{L(s.title)}</h2></div>
        {s.dilation && s.dilation[1] > 0 && <div className="rounded-lg bg-panel-2 p-2 text-xs">{t("Cervix dilation", "ग्रीवा का खुलना")}: <b className="tabular-nums">{s.dilation[0]} → {s.dilation[1]} cm</b><div className="mt-1.5 h-2 overflow-hidden rounded-full bg-border"><div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${((stage === 0 ? progress * 6 : stage === 1 ? 6 + progress * 4 : 10) / 10) * 100}%` }} /></div></div>}
        <Section title={t("What is happening", "क्या हो रहा है")} tone="accent"><p className="text-sm leading-relaxed">{L(s.simple)}</p></Section>
        <Section title={t("In depth", "विस्तार से")}><Bullets items={s.detail} /></Section>
        <div className="rounded-lg border border-amber-400/40 bg-amber-400/10 p-2.5 text-xs leading-relaxed">{t("Go to hospital for: regular painful contractions (every ~5 min), waters breaking, any bleeding, severe headache or blurred vision, or the baby moving less.", "अस्पताल जाएँ यदि: नियमित दर्दनाक संकुचन (~5 मिनट पर), पानी की थैली फटना, कोई भी रक्तस्राव, तेज़ सिरदर्द या धुँधला दिखना, या शिशु का कम हिलना।")}</div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="relative h-[66vh] min-h-[520px] overflow-hidden rounded-2xl border border-border select-none xl:h-[calc(100dvh-10.5rem)]" style={{ background: "radial-gradient(ellipse at 50% 35%, #1b2a4a 0%, #0b1222 55%, #060a14 100%)" }} data-no-read>
        <div ref={hostRef} className="absolute inset-0" />
        <div ref={labelRef} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />
        {error && <div className="absolute inset-0 grid place-items-center p-6"><div className={clsx(glass, "max-w-md rounded-xl p-4 text-sm")}>{error}</div></div>}

        {/* mode tabs */}
        <div className={clsx(glass, "absolute inset-x-3 top-3 z-10 flex gap-0.5 overflow-x-auto rounded-xl p-0.5 [scrollbar-width:none]")} role="tablist">
          {MODES.map((m) => (
            <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => changeMode(m.id)} className={clsx("shrink-0 rounded-lg px-2.5 py-1.5 text-xs transition", mode === m.id ? "bg-sky-500/85 text-white" : "text-white/80 hover:bg-white/10")}>
              <span aria-hidden>{m.icon}</span> {L(m.name)}
            </button>
          ))}
        </div>

        {/* loading */}
        {loadingFiles.length > 0 && (
          <div className={clsx(glass, "absolute left-1/2 top-[3.6rem] z-20 w-64 -translate-x-1/2 rounded-xl p-2.5 text-[11.5px]")} role="status">
            <div className="mb-1.5 font-medium">{t("Loading real anatomy models…", "असली शरीर-रचना मॉडल लोड हो रहे हैं…")}</div>
            {loadingFiles.map(([f, v]) => (
              <div key={f} className="mb-1">
                <div className="flex justify-between text-white/70"><span>{L(FILE_NAMES[f])}</span><span>{Math.round(v * 100)}%</span></div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-sky-400 transition-all" style={{ width: `${v * 100}%` }} /></div>
              </div>
            ))}
          </div>
        )}

        {/* left controls */}
        <button onClick={() => setCtrlOpen((o) => !o)} aria-expanded={ctrlOpen} className={clsx(glass, "absolute left-3 top-[3.6rem] z-10 rounded-xl px-3 py-1.5 text-xs sm:hidden")}>{ctrlOpen ? "✕" : "☰"} {t("Controls", "नियंत्रण")}</button>
        <div className={clsx("absolute left-3 top-[3.6rem] z-10 flex max-h-[calc(100%-8.5rem)] w-52 flex-col gap-1.5 overflow-y-auto [scrollbar-width:none] max-sm:top-[6.2rem] max-sm:w-48", !ctrlOpen && "max-sm:hidden")}>
          <div className={clsx(glass, "flex overflow-hidden rounded-xl p-0.5")} role="group" aria-label={t("Body", "शरीर")}>
            {(["male", "female"] as Sex[]).map((s) => (
              <button key={s} disabled={mode === "conception" || mode === "pregnancy" || mode === "delivery"} onClick={() => changeSex(s)} aria-pressed={sex === s}
                className={clsx("flex-1 rounded-lg px-2 py-1.5 text-xs transition disabled:cursor-not-allowed", sex === s ? "bg-sky-500/85 text-white" : "text-white/75 hover:bg-white/10 disabled:opacity-40")}>
                {s === "male" ? `♂ ${t("Male", "पुरुष")}` : `♀ ${t("Female", "महिला")}`}
              </button>
            ))}
          </div>
          {mode === "explore" && (
            <div className={clsx(glass, "rounded-xl p-2")}>
              <div className="mb-1 px-1 text-[10.5px] uppercase tracking-wide text-white/55">{t("Body systems", "शरीर तंत्र")}</div>
              {LAYERS.map((l) => {
                const on = layers.includes(l.id);
                return (
                  <label key={l.id} className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-xs hover:bg-white/5">
                    <input type="checkbox" checked={on} onChange={() => toggleLayer(l.id)} className="sr-only" />
                    <span className={clsx("grid h-4 w-4 shrink-0 place-items-center rounded border text-[10px]", on ? "border-transparent" : "border-white/30")} style={on ? { background: l.color, color: "#111" } : undefined}>{on ? "✓" : ""}</span>
                    <span className="leading-tight">{L(l.name)}</span>
                  </label>
                );
              })}
            </div>
          )}
          <div className={clsx(glass, "space-y-2 rounded-xl p-2 text-xs")}>
            {mode === "explore" && (
              <label className="block">
                <span className="flex justify-between text-white/70"><span>{t("Skin opacity", "त्वचा की अपारदर्शिता")}</span><span>{Math.round(skin * 100)}%</span></span>
                <input type="range" min={0} max={0.9} step={0.05} value={skin} onChange={(e) => setSkin(Number(e.target.value))} className="w-full accent-sky-400" aria-label={t("Skin opacity", "त्वचा की अपारदर्शिता")} />
              </label>
            )}
            <label className="flex cursor-pointer items-center justify-between">
              <span className="text-white/80">{t("Labels", "नाम")}</span>
              <input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} className="accent-sky-400" />
            </label>
            {mode === "explore" && (
              <div>
                <div className="mb-1 text-white/55">{t("Focus on", "फ़ोकस करें")}</div>
                <div className="grid grid-cols-2 gap-1">
                  {([["full", t("Whole body", "पूरा शरीर")], ["head", t("Head", "सिर")], ["chest", t("Chest", "छाती")], ["abdomen", t("Abdomen", "पेट")], ["pelvis", t("Pelvis", "श्रोणि")]] as [Region, string][]).map(([r, n]) => (
                    <button key={r} onClick={() => E()?.focusRegion(r)} className="rounded-md bg-white/10 px-1.5 py-1 hover:bg-white/20">{n}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
          {sex === "female" && <div className={clsx(glass, "rounded-xl p-2 text-[10.5px] leading-snug text-white/70")}>{t("Skeleton & organs are real scans of a male body; female reproductive organs and body outline are modelled.", "कंकाल और अंग पुरुष शरीर के असली स्कैन हैं; महिला प्रजनन अंग और शरीर की रूपरेखा मॉडल हैं।")}</div>}
        </div>

        {/* zoom */}
        <div className={clsx("absolute right-3 z-10 flex flex-col gap-1.5", mode === "explore" ? "bottom-3" : "bottom-[5.4rem]")}>
          {[
            { l: "+", tt: t("Zoom in", "ज़ूम इन"), f: () => E()?.zoomBy(0.65) },
            { l: "−", tt: t("Zoom out", "ज़ूम आउट"), f: () => E()?.zoomBy(1.5) },
            { l: "⟲", tt: t("Reset view", "व्यू रीसेट"), f: () => E()?.reset() },
          ].map((b) => <button key={b.l} onClick={b.f} title={b.tt} aria-label={b.tt} className={clsx(glass, "grid h-9 w-9 place-items-center rounded-xl text-lg hover:bg-slate-900/80")}>{b.l}</button>)}
        </div>

        {/* bottom bars */}
        {procMode && (
          <div className={clsx(glass, "absolute inset-x-3 bottom-3 z-10 rounded-2xl px-3 py-2")}>
            <div className="flex items-center gap-2">
              <button onClick={() => { if (progress >= 1) { E()?.setProgress(0); setProgress(0); } setPlaying((p) => !p || progress >= 1); }} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-sky-500/85 text-sm" aria-label={playing ? t("Pause", "रोकें") : t("Play", "चलाएँ")}>{playing ? "⏸" : progress >= 1 ? "↺" : "▶"}</button>
              <div className="relative flex-1">
                <input type="range" min={0} max={1} step={0.001} value={progress} onChange={(e) => { const v = Number(e.target.value); setProgress(v); E()?.setProgress(v); }} className="w-full accent-sky-400" aria-label={t("Progress", "प्रगति")} />
                <div className="pointer-events-none flex justify-between text-[10px] text-white/55">{steps.map((s, i) => <span key={s.id} className={clsx(i === stepIdx && "font-semibold text-sky-300")}>{i + 1}</span>)}</div>
              </div>
              <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label={t("Speed", "गति")} className="h-8 rounded-lg bg-white/10 px-1 text-xs [&>option]:bg-slate-900">
                {[0.5, 1, 2, 4].map((v) => <option key={v} value={v}>{v}×</option>)}
              </select>
            </div>
            {curStep && <div className="mt-0.5 truncate text-[11.5px] text-white/85">{L(curStep.title)} <span className="text-white/50">· {curStep.time}</span></div>}
          </div>
        )}
        {mode === "pregnancy" && (
          <div className={clsx(glass, "absolute inset-x-3 bottom-3 z-10 rounded-2xl px-3 py-2")}>
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-semibold">{t(`Week ${week} · Month ${monthOf(week)} · Trimester ${trimester(week)}`, `सप्ताह ${week} · महीना ${monthOf(week)} · तिमाही ${trimester(week)}`)}</span>
              <span className="tabular-nums text-white/70">{fmtLen(wd.lengthCm)} · {fmtW(wd.weightG)}</span>
            </div>
            <input type="range" min={4} max={40} step={1} value={week} onChange={(e) => changeWeek(Number(e.target.value))} className="w-full accent-pink-400" aria-label={t("Week of pregnancy", "गर्भावस्था का सप्ताह")} />
            <div className="flex justify-between gap-0.5">
              {MONTH_END.map((w, i) => <button key={i} onClick={() => changeWeek(w)} className={clsx("flex-1 rounded px-0.5 py-0.5 text-[10.5px]", monthOf(week) === i + 1 ? "bg-pink-500/70 text-white" : "text-white/65 hover:bg-white/10")}>{t(`M${i + 1}`, `म${i + 1}`)}</button>)}
            </div>
          </div>
        )}
        {mode === "delivery" && (
          <div className={clsx(glass, "absolute inset-x-3 bottom-3 z-10 rounded-2xl px-3 py-2")}>
            <div className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
              {DELIVERY.map((s, i) => <button key={s.id} onClick={() => changeStage(i)} className={clsx("shrink-0 rounded-lg px-2 py-1 text-[11px]", stage === i ? "bg-pink-500/75 text-white" : "bg-white/5 text-white/75 hover:bg-white/10")}>{L(s.title).split("—")[0]!.trim()}</button>)}
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <button onClick={() => { if (progress >= 1) { E()?.setProgress(0); setProgress(0); } setPlaying((p) => !p || progress >= 1); }} className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-pink-500/80 text-xs" aria-label={playing ? t("Pause", "रोकें") : t("Play", "चलाएँ")}>{playing ? "⏸" : progress >= 1 ? "↺" : "▶"}</button>
              <input type="range" min={0} max={1} step={0.001} value={progress} onChange={(e) => { const v = Number(e.target.value); setProgress(v); E()?.setProgress(v); }} className="flex-1 accent-pink-400" aria-label={t("Progress", "प्रगति")} />
            </div>
          </div>
        )}

        {hover && <div className="pointer-events-none absolute z-20 rounded-lg bg-slate-950/85 px-2.5 py-1 text-[12.5px] font-medium text-white shadow-lg ring-1 ring-white/15" style={{ left: hover.x + 14, top: hover.y + 14 }}>{hover.label}</div>}
      </div>

      <aside className="flex min-h-0 flex-col rounded-2xl border border-border bg-panel xl:h-[calc(100dvh-10.5rem)]">
        <div className="min-h-0 flex-1 overflow-y-auto p-4">{panel}</div>
        <div className="shrink-0 space-y-1 border-t border-border px-4 py-2 text-[10.5px] leading-relaxed text-muted">
          <p>{t("3D anatomy: BodyParts3D © The Database Center for Life Science (CC BY-SA 2.1 JP) and Z-Anatomy (CC BY-SA 4.0), simplified for the web. Female organs, pregnancy and the baby are modelled illustrations.", "3D शरीर रचना: BodyParts3D © The Database Center for Life Science (CC BY-SA 2.1 JP) और Z-Anatomy (CC BY-SA 4.0), वेब के लिए सरलीकृत। महिला अंग, गर्भावस्था और शिशु मॉडल चित्रण हैं।")}</p>
          <p>{t("Educational only — not medical advice. For health or pregnancy concerns, consult a doctor.", "केवल शैक्षिक — चिकित्सीय सलाह नहीं। स्वास्थ्य या गर्भावस्था संबंधी चिंता के लिए डॉक्टर से मिलें।")}</p>
        </div>
      </aside>
    </div>
  );
}
