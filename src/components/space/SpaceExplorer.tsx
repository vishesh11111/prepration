"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import clsx from "clsx";
import { usePrefs, useT } from "@/components/Prefs";
import { useAskAI } from "@/components/SelectionTools";
import { SpaceEngine, type SpaceHover, type SpaceLayers, type SpaceMode } from "./spaceEngine";
import { AU_KM, BODY, EARTH_D, EARTH_MASS, GALAXY_SPOTS, MAIN_IDS, dateFromDays, daysSinceJ2000, fmtDuration, fmtNum, fmtPeriodDays, moonsOf, type Body } from "./bodies";

const glass = "border border-white/10 bg-slate-950/60 text-white shadow-lg shadow-black/40 backdrop-blur-md";

/* ------------------------------------------------------------------ Wikipedia (summary, Hindi when available) */
type Wiki = { extract: string; description?: string; thumb?: string; url: string };
const wikiCache = new Map<string, Wiki | null>();
async function fetchWiki(title: string, lang: "en" | "hi"): Promise<Wiki | null> {
  const get = async (l: string, t: string) => {
    const r = await fetch(`https://${l}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.replace(/ /g, "_"))}`);
    if (!r.ok) return null;
    const j = (await r.json()) as { type?: string; extract?: string; description?: string; thumbnail?: { source: string }; content_urls?: { desktop?: { page?: string } } };
    if (!j.extract || j.type === "disambiguation") return null;
    return { extract: j.extract, description: j.description, thumb: j.thumbnail?.source, url: j.content_urls?.desktop?.page ?? `https://${l}.wikipedia.org/wiki/${encodeURIComponent(t)}` };
  };
  if (lang === "hi") {
    try {
      const r = await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&sites=enwiki&titles=${encodeURIComponent(title)}&props=sitelinks&sitefilter=hiwiki&format=json&origin=*`);
      const j = (await r.json()) as { entities?: Record<string, { sitelinks?: { hiwiki?: { title: string } } }> };
      const hiTitle = Object.values(j.entities ?? {})[0]?.sitelinks?.hiwiki?.title;
      if (hiTitle) { const w = await get("hi", hiTitle); if (w) return w; }
    } catch { /* fall back to English */ }
  }
  return get("en", title);
}
function useWiki(title: string, lang: "en" | "hi") {
  const key = `${lang}:${title}`;
  const [s, setS] = useState<{ key: string; wiki: Wiki | null; loading: boolean }>({ key, wiki: null, loading: true });
  useEffect(() => {
    if (wikiCache.has(key)) { setS({ key, wiki: wikiCache.get(key) ?? null, loading: false }); return; }
    let alive = true;
    setS({ key, wiki: null, loading: true });
    fetchWiki(title, lang).catch(() => null).then((w) => { wikiCache.set(key, w); if (alive) setS({ key, wiki: w, loading: false }); });
    return () => { alive = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return s.key === key ? s : { key, wiki: null, loading: true };
}

/* ------------------------------------------------------------------ small UI pieces */
function Sphere({ b, size = 44, ring }: { b: Body; size?: number; ring?: boolean }) {
  const isSun = b.id === "sun";
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      {ring && b.id === "saturn" && <span className="absolute left-1/2 top-1/2 h-[28%] w-[170%] -translate-x-1/2 -translate-y-1/2 -rotate-[18deg] rounded-[50%] border-[3px] border-amber-200/60" />}
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background: b.texture
            ? `radial-gradient(circle at 32% 30%, rgba(255,255,255,${isSun ? 0.35 : 0.18}), transparent 45%), radial-gradient(circle at 70% 70%, rgba(0,0,0,${isSun ? 0 : 0.55}), transparent 70%), url(${b.texture}) center / 220% 100%`
            : `radial-gradient(circle at 32% 30%, rgba(255,255,255,0.3), transparent 45%), radial-gradient(circle at 70% 70%, rgba(0,0,0,0.55), transparent 70%), ${b.tint ?? b.color}`,
          backgroundColor: b.tint ?? b.color,
          backgroundBlendMode: b.tint && b.texture ? "normal, normal, multiply" : undefined,
          boxShadow: isSun ? "0 0 18px 4px rgba(255,190,80,0.55)" : `inset -4px -4px 10px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)`,
        }}
      />
    </span>
  );
}
function Fact({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={clsx("rounded-lg bg-white/[0.04] px-2.5 py-2 ring-1 ring-white/[0.06]", wide && "col-span-2")}>
      <div className="text-[10.5px] font-medium uppercase tracking-wide text-white/50">{label}</div>
      <div className="mt-0.5 text-[13px] leading-snug text-white">{children}</div>
    </div>
  );
}
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-4">
      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/50">{title}</div>
      {children}
    </div>
  );
}
function WikiCard({ title }: { title: string }) {
  const t = useT();
  const { prefs } = usePrefs();
  const w = useWiki(title, prefs.lang);
  return (
    <div className="mt-3 overflow-hidden rounded-xl bg-white/[0.04] ring-1 ring-white/[0.07]">
      {w.loading ? (
        <div className="space-y-2 p-3"><div className="h-3 w-1/3 animate-pulse rounded bg-white/10" /><div className="h-3 w-full animate-pulse rounded bg-white/10" /><div className="h-3 w-5/6 animate-pulse rounded bg-white/10" /></div>
      ) : w.wiki ? (
        <div className="p-3">
          {w.wiki.description && <div className="mb-1 text-xs italic text-white/55">{w.wiki.description}</div>}
          <p className="text-[13px] leading-relaxed text-white/85">{w.wiki.extract}</p>
          <a href={w.wiki.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs text-sky-300 hover:underline">{t("Read more on Wikipedia", "विकिपीडिया पर और पढ़ें")} ↗</a>
        </div>
      ) : (
        <div className="p-3 text-xs text-white/50">{t("No Wikipedia summary (or you are offline).", "विकिपीडिया सारांश नहीं मिला (या आप ऑफ़लाइन हैं)।")}</div>
      )}
    </div>
  );
}

/** Two circles: this body vs Earth, at true relative size. */
function SizeVsEarth({ b }: { b: Body }) {
  const t = useT();
  const ratio = b.diameterKm / EARTH_D;
  const max = 70;
  const rb = ratio >= 1 ? max / 2 : Math.max(1.5, (max / 2) * ratio);
  const re = ratio >= 1 ? Math.max(1.5, max / 2 / ratio) : max / 2;
  const earth = BODY.earth!;
  return (
    <div className="flex items-end gap-4 rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/[0.07]">
      <svg width={b.id === "earth" ? rb * 2 + 4 : rb * 2 + re * 2 + 24} height={max + 4} className="shrink-0" aria-hidden>
        <defs>
          <radialGradient id="shade" cx="35%" cy="32%" r="70%"><stop offset="0%" stopColor="#fff" stopOpacity="0.35" /><stop offset="60%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#000" stopOpacity="0.55" /></radialGradient>
        </defs>
        <circle cx={rb} cy={max + 2 - rb} r={rb} fill={b.tint ?? b.color} />
        <circle cx={rb} cy={max + 2 - rb} r={rb} fill="url(#shade)" />
        {b.id !== "earth" && <circle cx={rb * 2 + 16 + re} cy={max + 2 - re} r={re} fill={earth.color} />}
        {b.id !== "earth" && <circle cx={rb * 2 + 16 + re} cy={max + 2 - re} r={re} fill="url(#shade)" />}
      </svg>
      <div className="text-xs leading-relaxed text-white/75">
        {b.id === "earth" ? t("This is home.", "यह हमारा घर है।") : (
          <>
            <div><b className="text-white">{ratio >= 1 ? `${fmtNum(ratio, 1)}×` : `${fmtNum(ratio * 100, ratio < 0.1 ? 2 : 0)}%`}</b> {t("Earth's diameter", "पृथ्वी का व्यास")}</div>
            {b.mass !== undefined && <div><b className="text-white">{b.mass / EARTH_MASS >= 1 ? `${fmtNum(b.mass / EARTH_MASS, 1)}×` : `${fmtNum((b.mass / EARTH_MASS) * 100, 2)}%`}</b> {t("Earth's mass", "पृथ्वी का द्रव्यमान")}</div>}
            {b.gravity !== undefined && <div><b className="text-white">{fmtNum(b.gravity / 9.81, 2)}×</b> {t("Earth's gravity", "पृथ्वी का गुरुत्व")} · {t(`70 kg would weigh ${fmtNum((70 * b.gravity) / 9.81)} kg`, `70 kg का वज़न ${fmtNum((70 * b.gravity) / 9.81)} kg लगेगा`)}</div>}
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ info panels */
function BodyPanel({ b, engine, mode, onPick, onClose }: { b: Body; engine: SpaceEngine | null; mode: SpaceMode; onPick: (id: string) => void; onClose: () => void }) {
  const t = useT();
  const { prefs } = usePrefs();
  const { openAsk } = useAskAI();
  const [dist, setDist] = useState(() => engine?.distances(b.id) ?? {});
  useEffect(() => {
    setDist(engine?.distances(b.id) ?? {});
    const id = setInterval(() => setDist(engine?.distances(b.id) ?? {}), 500);
    return () => clearInterval(id);
  }, [b.id, engine]);
  const parent = b.parent ? BODY[b.parent] : undefined;
  const moons = moonsOf(b.id);
  const lightMin = dist.fromSunKm ? dist.fromSunKm / 299_792.458 / 60 : undefined;
  const kind = b.kind === "star" ? t("Star", "तारा") : b.kind === "planet" ? t("Planet", "ग्रह") : b.kind === "dwarf" ? t("Dwarf planet", "बौना ग्रह") : t("Moon", "उपग्रह");

  return (
    <div className="flex h-full flex-col text-white">
      <div className="relative shrink-0 border-b border-white/10 p-4 pb-3">
        <button onClick={onClose} aria-label={t("Close", "बंद करें")} className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-white/10 text-sm hover:bg-white/20">✕</button>
        <div className="flex items-center gap-1 pr-8 text-[11px] text-white/55">
          <button className="hover:text-sky-300 hover:underline" onClick={() => onPick("sun")}>{t("Solar System", "सौर मंडल")}</button>
          {parent && <><span>›</span><button className="hover:text-sky-300 hover:underline" onClick={() => onPick(parent.id)}>{parent.name}</button></>}
        </div>
        <div className="mt-2 flex items-center gap-3">
          <Sphere b={b} size={52} ring />
          <div className="min-w-0">
            <h2 className="text-xl font-semibold leading-tight tracking-tight">{b.name}</h2>
            <div className="text-sm text-white/70">{b.hi}</div>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-amber-400/15 px-2 py-0.5 text-[11px] font-medium text-amber-200 ring-1 ring-amber-300/30">{kind}</span>
          <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] text-white/70">{b.type}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button onClick={() => onPick(b.id)} className="rounded-md bg-sky-500/90 px-2.5 py-1 text-xs font-medium hover:bg-sky-500">🎯 {t("Fly here", "यहाँ जाएँ")}</button>
          <button onClick={() => openAsk(`${b.name} (${b.type}${parent ? `, moon of ${parent.name}` : ""})`)} className="rounded-md bg-violet-500/80 px-2.5 py-1 text-xs font-medium hover:bg-violet-500">✨ {t("Ask AI", "AI से पूछें")}</button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-3 [scrollbar-width:thin]">
        {mode === "solar" && (dist.fromSunKm || dist.fromParentKm) && (
          <div className="grid grid-cols-2 gap-1.5">
            {dist.fromSunKm !== undefined && <Fact label={t("From the Sun now", "अभी सूर्य से दूरी")}>{fmtNum(dist.fromSunKm / 1e6, 1)} M km<span className="text-white/45"> · {fmtNum(dist.fromSunKm / AU_KM, 3)} AU</span></Fact>}
            {dist.fromEarthKm !== undefined && <Fact label={t("From Earth now", "अभी पृथ्वी से दूरी")}>{fmtNum(dist.fromEarthKm / 1e6, 1)} M km</Fact>}
            {lightMin !== undefined && <Fact label={t("Sunlight takes", "सूर्य का प्रकाश पहुँचने में")}>{lightMin < 60 ? `${fmtNum(lightMin, 1)} min` : `${fmtNum(lightMin / 60, 1)} h`}</Fact>}
            {dist.fromParentKm !== undefined && parent && <Fact label={t(`From ${parent.name}`, `${parent.name} से दूरी`)}>{fmtNum(dist.fromParentKm)} km</Fact>}
          </div>
        )}

        <Section title={t("Size compared to Earth", "पृथ्वी से तुलना")}><SizeVsEarth b={b} /></Section>

        <div className="mt-3 grid grid-cols-2 gap-1.5">
          <Fact label={t("Diameter", "व्यास")}>{fmtNum(b.diameterKm)} km</Fact>
          {b.mass !== undefined && <Fact label={t("Mass", "द्रव्यमान")}>{b.mass >= 1e5 ? `${fmtNum(b.mass / 1e6, 3)} × 10³⁰ kg` : `${fmtNum(b.mass, 4)} × 10²⁴ kg`}</Fact>}
          {b.gravity !== undefined && <Fact label={t("Surface gravity", "सतही गुरुत्व")}>{fmtNum(b.gravity, 2)} m/s²</Fact>}
          <Fact label={t("Day (rotation)", "दिन (घूर्णन)")}>{fmtDuration(b.rotationH)}{b.rotationH < 0 && <span className="text-white/45"> ({t("retrograde", "उल्टा")})</span>}</Fact>
          {b.orbit && <Fact label={t("Year (orbit)", "वर्ष (परिक्रमा)")}>{fmtPeriodDays(b.orbit.periodD)}</Fact>}
          {b.moonOrbit && <Fact label={t("Orbit period", "परिक्रमा समय")}>{fmtPeriodDays(b.moonOrbit.periodD)}{b.moonOrbit.periodD < 0 && <span className="text-white/45"> ({t("retrograde", "उल्टा")})</span>}</Fact>}
          {b.orbit && <Fact label={t("Average distance from Sun", "सूर्य से औसत दूरी")}>{fmtNum(b.orbit.a * AU_KM / 1e6, 1)} M km<span className="text-white/45"> · {b.orbit.a} AU</span></Fact>}
          {b.moonOrbit && <Fact label={t("Distance from planet", "ग्रह से दूरी")}>{fmtNum(b.moonOrbit.distKm)} km</Fact>}
          {b.moons !== undefined && <Fact label={t("Known moons", "ज्ञात उपग्रह")}>{b.moons}</Fact>}
          <Fact label={t("Axial tilt", "अक्षीय झुकाव")}>{fmtNum(b.tiltDeg, 2)}°</Fact>
          {b.meanTempC && <Fact label={t("Temperature", "तापमान")} wide>{b.meanTempC}</Fact>}
          {b.atmosphere && <Fact label={t("Atmosphere", "वायुमंडल")} wide>{b.atmosphere}</Fact>}
          {b.orbit && <Fact label={t("Orbit eccentricity", "कक्षा की उत्केंद्रता")}>{b.orbit.e}</Fact>}
          {b.orbit && <Fact label={t("Orbit inclination", "कक्षा का झुकाव")}>{b.orbit.i}°</Fact>}
          {b.discovered && <Fact label={t("Discovered", "खोज")} wide>{b.discovered}</Fact>}
        </div>

        {b.facts.length > 0 && (
          <Section title={t("Did you know?", "क्या आप जानते हैं?")}>
            <ul className="space-y-1.5">
              {b.facts.map((f, i) => <li key={i} className="flex gap-2 text-[13px] leading-snug text-white/85"><span className="text-amber-300">✦</span>{f}</li>)}
            </ul>
          </Section>
        )}

        {moons.length > 0 && (
          <Section title={`${t("Major moons", "प्रमुख उपग्रह")} (${moons.length}${b.moons && b.moons !== String(moons.length) ? ` ${t("of", "/")} ${b.moons}` : ""})`}>
            <div className="flex flex-wrap gap-1.5">
              {moons.map((m) => (
                <button key={m.id} onClick={() => onPick(m.id)} className="flex items-center gap-1.5 rounded-full bg-white/[0.07] py-1 pl-1 pr-2.5 text-xs ring-1 ring-white/10 hover:bg-sky-400/20">
                  <Sphere b={m} size={16} /> {prefs.lang === "hi" ? m.hi : m.name}
                </button>
              ))}
            </div>
          </Section>
        )}

        <WikiCard title={b.wiki} />
        <p className="mt-4 text-[10.5px] leading-relaxed text-white/35">
          {t("Distances in the 3D view are compressed and planets are enlarged so everything fits on screen; the numbers above are real. Data: NASA fact sheets & JPL orbital elements. Textures: Solar System Scope (CC BY 4.0). Summary: Wikipedia (CC BY-SA).", "3D दृश्य में दूरियाँ छोटी और ग्रह बड़े दिखाए गए हैं ताकि सब स्क्रीन पर आ सके; ऊपर के आँकड़े असली हैं। डेटा: NASA व JPL। टेक्सचर: Solar System Scope (CC BY 4.0)। सारांश: विकिपीडिया।")}
        </p>
      </div>
    </div>
  );
}

function GalaxyPanel({ id, onEnterSolar, onClose }: { id: string; onEnterSolar: () => void; onClose: () => void }) {
  const t = useT();
  const { openAsk } = useAskAI();
  const s = GALAXY_SPOTS[id] ?? GALAXY_SPOTS.milkyway!;
  return (
    <div className="flex h-full flex-col text-white">
      <div className="relative shrink-0 border-b border-white/10 p-4 pb-3">
        <button onClick={onClose} aria-label={t("Close", "बंद करें")} className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-white/10 text-sm hover:bg-white/20">✕</button>
        <div className="text-[11px] text-white/55">{t("Milky Way galaxy", "मिल्की वे आकाशगंगा")}</div>
        <h2 className="mt-1 pr-8 text-xl font-semibold leading-tight tracking-tight">{s.name}</h2>
        <div className="text-sm text-white/70">{s.hi}</div>
        <span className="mt-2 inline-block rounded-md bg-amber-400/15 px-2 py-0.5 text-[11px] font-medium text-amber-200 ring-1 ring-amber-300/30">{s.type}</span>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {id === "solar" && <button onClick={onEnterSolar} className="rounded-md bg-amber-500/90 px-2.5 py-1 text-xs font-medium text-slate-950 hover:bg-amber-400">☀ {t("Enter the Solar System", "सौर मंडल में जाएँ")}</button>}
          <button onClick={() => openAsk(`${s.name} (${s.type})`)} className="rounded-md bg-violet-500/80 px-2.5 py-1 text-xs font-medium hover:bg-violet-500">✨ {t("Ask AI", "AI से पूछें")}</button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-3 [scrollbar-width:thin]">
        <div className="grid grid-cols-1 gap-1.5">
          {s.facts.map(([k, v]) => <Fact key={k} label={k}>{v}</Fact>)}
        </div>
        <ul className="mt-3 space-y-1.5">
          {s.text.map((x, i) => <li key={i} className="flex gap-2 text-[13px] leading-snug text-white/85"><span className="text-amber-300">✦</span>{x}</li>)}
        </ul>
        <WikiCard title={s.wiki} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ main explorer */
const SPEEDS: { v: number; en: string; hi: string }[] = [
  { v: 1 / 86400, en: "Real time", hi: "असली समय" },
  { v: 1 / 24, en: "1 hour/s", hi: "1 घंटा/से" },
  { v: 1, en: "1 day/s", hi: "1 दिन/से" },
  { v: 7, en: "1 week/s", hi: "1 सप्ताह/से" },
  { v: 30.44, en: "1 month/s", hi: "1 महीना/से" },
  { v: 365.25, en: "1 year/s", hi: "1 वर्ष/से" },
];

export default function SpaceExplorer() {
  const t = useT();
  const { prefs } = usePrefs();
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<SpaceEngine | null>(null);
  const [error, setError] = useState("");
  const [mode, setModeState] = useState<SpaceMode>("solar");
  const [selected, setSelected] = useState<string | null>(null);
  const [hover, setHover] = useState<SpaceHover>(null);
  const [days, setDays] = useState(() => daysSinceJ2000(Date.now()));
  const [speedIdx, setSpeedIdx] = useState(2);
  const [playing, setPlaying] = useState(true);
  const [reverse, setReverse] = useState(false);
  const [atMax, setAtMax] = useState(false);
  const [fade, setFade] = useState(false);
  const [layers, setLayers] = useState<SpaceLayers>({ orbits: true, labels: true, moons: true, asteroids: true, kuiper: true, background: true });
  const [layersOpen, setLayersOpen] = useState(false);

  useEffect(() => {
    if (!hostRef.current || !labelRef.current) return;
    let e: SpaceEngine;
    try {
      e = new SpaceEngine(hostRef.current, labelRef.current, { onSelect: setSelected, onHover: setHover, onTime: setDays, onView: (v) => setAtMax(v.atMax) });
    } catch (err) {
      setError(t("WebGL is not available in this browser, so the 3D view cannot be shown.", "इस ब्राउज़र में WebGL उपलब्ध नहीं है, इसलिए 3D दृश्य नहीं दिख सकता।") + ` (${(err as Error).message})`);
      return;
    }
    setEngine(e);
    return () => { e.dispose(); setEngine(null); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { engine?.setSpeed(playing ? SPEEDS[speedIdx]!.v * (reverse ? -1 : 1) : 0); }, [engine, playing, speedIdx, reverse]);

  const switchMode = useCallback((m: SpaceMode, then?: () => void) => {
    if (!engine || m === mode) { then?.(); return; }
    setFade(true);
    setTimeout(() => {
      engine.setMode(m, true);
      setModeState(m);
      setLayersOpen(false);
      then?.();
      setTimeout(() => setFade(false), 60);
    }, 380);
  }, [engine, mode]);

  const pick = useCallback((id: string) => engine?.focus(id), [engine]);
  const close = useCallback(() => engine?.select(null), [engine]);
  const toggle = (k: keyof SpaceLayers) => setLayers((l) => { const n = { ...l, [k]: !l[k] }; engine?.setLayers({ [k]: n[k] }); return n; });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el?.tagName === "INPUT" || el?.tagName === "TEXTAREA" || el?.tagName === "SELECT" || el?.isContentEditable) return;
      if (e.key === "+" || e.key === "=") engine?.zoomBy(0.6);
      else if (e.key === "-" || e.key === "_") engine?.zoomBy(1.6);
      else if (e.key === "Escape") engine?.overview();
      else if (e.key === " " && mode === "solar") { e.preventDefault(); setPlaying((p) => !p); }
      else if (/^[0-9]$/.test(e.key) && mode !== "galaxy") pick(MAIN_IDS[Number(e.key)]!);
      else if (e.key.toLowerCase() === "g") switchMode(mode === "galaxy" ? "solar" : "galaxy");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [engine, mode, pick, switchMode]);

  const date = dateFromDays(days);
  const dateStr = date.toLocaleDateString(prefs.lang === "hi" ? "hi-IN" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const timeStr = date.toISOString().slice(11, 16) + " UTC";
  const selBody = selected ? BODY[selected] : undefined;
  const hoverName = hover ? (BODY[hover.id]?.name ?? GALAXY_SPOTS[hover.id]?.name ?? "") : "";
  const modes: { v: SpaceMode; en: string; hi: string; icon: string }[] = [
    { v: "solar", en: "Solar system", hi: "सौर मंडल", icon: "☀" },
    { v: "compare", en: "Compare sizes", hi: "आकार तुलना", icon: "⚖" },
    { v: "galaxy", en: "Milky Way", hi: "आकाशगंगा", icon: "🌌" },
  ];
  const layerRows: { k: keyof SpaceLayers; label: string }[] = [
    { k: "labels", label: t("Names", "नाम") },
    { k: "orbits", label: t("Orbit paths", "कक्षा पथ") },
    { k: "moons", label: t("Moons", "उपग्रह") },
    { k: "asteroids", label: t("Asteroid belt", "क्षुद्रग्रह पट्टी") },
    { k: "kuiper", label: t("Kuiper belt", "काइपर पट्टी") },
    { k: "background", label: t("Milky Way background", "आकाशगंगा पृष्ठभूमि") },
  ];
  const panelOpen = !!selected;

  return (
    <div className="relative h-[calc(100dvh-10.5rem)] min-h-[560px] overflow-hidden rounded-2xl border border-border bg-black select-none" data-no-read>
      <div ref={hostRef} className="absolute inset-0" />
      <div ref={labelRef} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />
      <div className={clsx("pointer-events-none absolute inset-0 z-30 bg-black transition-opacity duration-300", fade ? "opacity-100" : "opacity-0")} />

      {error && <div className="absolute inset-0 grid place-items-center p-6"><div className={clsx(glass, "max-w-md rounded-xl p-4 text-sm")}>{error}</div></div>}

      {/* top-left: mode + time */}
      <div className={clsx("absolute left-3 top-3 z-10 flex max-w-[calc(100%-1.5rem)] flex-col items-start gap-1.5", panelOpen && "md:max-w-[calc(100%-27rem)]")}>
        <div className={clsx(glass, "flex flex-wrap rounded-xl p-0.5")} role="group" aria-label={t("View", "दृश्य")}>
          {modes.map((m) => (
            <button key={m.v} onClick={() => switchMode(m.v)} aria-pressed={mode === m.v}
              className={clsx("rounded-lg px-2.5 py-1.5 text-xs transition", mode === m.v ? "bg-sky-500/80 text-white" : "text-white/75 hover:bg-white/10")}>
              <span aria-hidden>{m.icon}</span> {prefs.lang === "hi" ? m.hi : m.en}
            </button>
          ))}
        </div>
        {mode === "solar" && (
          <div className={clsx(glass, "flex flex-wrap items-center gap-1 rounded-xl p-1 text-xs")}>
            <button onClick={() => setReverse((r) => !r)} aria-pressed={reverse} title={t("Run time backwards", "समय उल्टा चलाएँ")} className={clsx("grid h-7 w-7 place-items-center rounded-lg", reverse ? "bg-amber-500/80" : "hover:bg-white/10")}>⏪</button>
            <button onClick={() => setPlaying((p) => !p)} title={playing ? t("Pause (space)", "रोकें (स्पेस)") : t("Play (space)", "चलाएँ (स्पेस)")} className="grid h-7 w-7 place-items-center rounded-lg bg-white/10 hover:bg-white/20">{playing ? "⏸" : "▶"}</button>
            <select value={speedIdx} onChange={(e) => setSpeedIdx(Number(e.target.value))} aria-label={t("Simulation speed", "सिमुलेशन गति")} className="h-7 rounded-lg bg-white/10 px-1.5 text-xs text-white outline-none [&>option]:bg-slate-900">
              {SPEEDS.map((s, i) => <option key={i} value={i}>{prefs.lang === "hi" ? s.hi : s.en}</option>)}
            </select>
            <div className="px-1.5 font-mono tabular-nums"><span className="text-white">{dateStr}</span> <span className="text-white/45">{timeStr}</span></div>
            <button onClick={() => { engine?.now(); setDays(daysSinceJ2000(Date.now())); }} className="rounded-lg px-2 py-1 hover:bg-white/10">{t("Now", "अभी")}</button>
          </div>
        )}
      </div>

      {/* top-right: layers */}
      <div className={clsx("absolute top-3 z-10 flex flex-col items-end gap-1.5", panelOpen ? "right-3 max-md:hidden md:right-[25rem]" : "right-3")}>
        {mode === "solar" && <button onClick={() => setLayersOpen((o) => !o)} aria-expanded={layersOpen} className={clsx(glass, "rounded-xl px-3 py-1.5 text-xs hover:bg-slate-900/80")}>☰ {t("Layers", "लेयर")}</button>}
        {layersOpen && mode === "solar" && (
          <div className={clsx(glass, "w-56 rounded-xl p-2")}>
            {layerRows.map((r) => (
              <label key={r.k} className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-white/5">
                <span>{r.label}</span>
                <span className={clsx("relative h-4 w-7 rounded-full transition", layers[r.k] ? "bg-sky-500" : "bg-white/20")}>
                  <span className={clsx("absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all", layers[r.k] ? "left-3.5" : "left-0.5")} />
                </span>
                <input type="checkbox" className="sr-only" checked={layers[r.k]} onChange={() => toggle(r.k)} />
              </label>
            ))}
          </div>
        )}
      </div>

      {/* zoom-out invitation */}
      {mode === "solar" && atMax && (
        <button onClick={() => switchMode("galaxy")} className={clsx(glass, "absolute left-1/2 top-16 z-10 -translate-x-1/2 animate-pulse rounded-full px-4 py-2 text-sm hover:bg-slate-900/80")}>
          🌌 {t("Zoom out further — to the Milky Way", "और ज़ूम आउट करें — आकाशगंगा तक")}
        </button>
      )}

      {/* zoom controls */}
      <div className={clsx("absolute bottom-24 z-10 flex flex-col gap-1.5", panelOpen ? "right-3 max-md:hidden md:right-[25rem]" : "right-3")}>
        {[
          { label: "+", title: t("Zoom in (+)", "ज़ूम इन (+)"), fn: () => engine?.zoomBy(0.55) },
          { label: "−", title: t("Zoom out (−)", "ज़ूम आउट (−)"), fn: () => engine?.zoomBy(1.8) },
          { label: "⟲", title: t("Overview (Esc)", "पूरा दृश्य (Esc)"), fn: () => engine?.overview() },
        ].map((b) => <button key={b.label} onClick={b.fn} title={b.title} aria-label={b.title} className={clsx(glass, "grid h-9 w-9 place-items-center rounded-xl text-lg leading-none hover:bg-slate-900/80")}>{b.label}</button>)}
      </div>

      {/* bottom dock */}
      <div className={clsx("absolute bottom-3 left-3 z-10", panelOpen ? "right-3 max-md:hidden md:right-[25rem]" : "right-3")}>
        <div className={clsx(glass, "mx-auto flex w-fit max-w-full gap-1 overflow-x-auto rounded-2xl p-1.5 [scrollbar-width:none]")}>
          {mode !== "galaxy" ? MAIN_IDS.map((id, i) => {
            const b = BODY[id]!;
            const on = selected === id;
            return (
              <button key={id} onClick={() => pick(id)} title={`${b.name} (${i})`}
                className={clsx("flex w-[62px] shrink-0 flex-col items-center gap-1 rounded-xl px-1 py-1.5 transition", on ? "bg-sky-400/20 ring-1 ring-sky-300/50" : "hover:bg-white/10")}>
                <Sphere b={b} size={id === "sun" ? 30 : 26} ring />
                <span className="w-full truncate text-center text-[10.5px] text-white/85">{prefs.lang === "hi" ? b.hi.split(" ")[0] : b.name}</span>
              </button>
            );
          }) : (
            [
              { id: "milkyway", icon: "🌌", label: t("Whole galaxy", "पूरी आकाशगंगा") },
              { id: "sgra", icon: "⚫", label: t("Galactic centre", "गैलेक्टिक केंद्र") },
              { id: "solar", icon: "☀", label: t("You are here", "आप यहाँ हैं") },
              { id: "arms", icon: "🌀", label: t("Spiral arms", "सर्पिल भुजाएँ") },
            ].map((s) => (
              <button key={s.id} onClick={() => pick(s.id)} className={clsx("flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs transition", selected === s.id ? "bg-sky-400/20 ring-1 ring-sky-300/50" : "hover:bg-white/10")}>
                <span aria-hidden>{s.icon}</span>{s.label}
              </button>
            )).concat(
              <button key="enter" onClick={() => switchMode("solar")} className="shrink-0 rounded-xl bg-amber-500/90 px-3 py-2 text-xs font-medium text-slate-950 hover:bg-amber-400">☀ {t("Enter Solar System", "सौर मंडल में जाएँ")}</button>,
            )
          )}
        </div>
      </div>

      {/* hover tooltip */}
      {hover && hoverName && hover.id !== selected && (
        <div className="pointer-events-none absolute z-20 rounded-lg bg-slate-950/85 px-2.5 py-1 text-[13px] font-medium text-white shadow-lg ring-1 ring-white/15" style={{ left: hover.x + 14, top: hover.y + 14 }}>{hoverName}</div>
      )}

      {/* hint */}
      {!selected && mode === "solar" && (
        <div className="pointer-events-none absolute bottom-28 left-3 z-10 hidden text-[11px] text-white/45 md:block">
          {t("Drag to rotate · scroll to zoom · right-drag to pan · click a planet · keys 0–9 · G = galaxy", "घुमाने के लिए खींचें · ज़ूम के लिए स्क्रॉल · ग्रह पर क्लिक करें · 0–9 कुंजियाँ · G = आकाशगंगा")}
        </div>
      )}

      {/* info panel */}
      {selected && (
        <div key={selected} className={clsx(glass, "earth-panel absolute z-20 overflow-hidden rounded-2xl", "inset-x-2 bottom-2 h-[58%] md:inset-x-auto md:bottom-3 md:right-3 md:top-3 md:h-auto md:w-[24rem]")}>
          {mode === "galaxy"
            ? <GalaxyPanel id={selected} onClose={close} onEnterSolar={() => switchMode("solar", () => setTimeout(() => engine?.focus("sun"), 50))} />
            : selBody && <BodyPanel b={selBody} engine={engine} mode={mode} onPick={pick} onClose={close} />}
        </div>
      )}
    </div>
  );
}
