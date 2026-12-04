"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { usePrefs, useT } from "@/components/Prefs";
import { GlobeEngine, type Hover, type Layers, type MapStyle } from "./globeEngine";
import { PlacePanel } from "./PlacePanel";
import { fmtCompact, fmtCoord, loadBaseData, loadStates, placeKey, placeName, type BaseData, type Place, type State } from "./geo";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
type SearchHit = { place: Place; label: string; sub: string; icon: string; score: number };

const glass = "border border-white/10 bg-slate-950/60 text-white shadow-lg shadow-black/40 backdrop-blur-md";

export default function EarthExplorer() {
  const t = useT();
  const { prefs } = usePrefs();
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GlobeEngine | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [data, setData] = useState<BaseData | null>(null);
  const [states, setStates] = useState<State[]>([]);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Place | null>(null);
  const [hover, setHover] = useState<Hover>(null);
  const [view, setView] = useState({ altitudeKm: 0, zoom: 0 });
  const [style, setStyle] = useState<MapStyle>("satellite");
  const [layers, setLayers] = useState<Layers>({ borders: true, stateBorders: true, countryLabels: true, stateLabels: true, cityLabels: true, graticule: false, autoRotate: true });
  const [layersOpen, setLayersOpen] = useState(false);
  const [q, setQ] = useState("");
  const [qOpen, setQOpen] = useState(false);
  const [qIdx, setQIdx] = useState(0);

  // ---- engine lifecycle
  useEffect(() => {
    if (!hostRef.current || !labelRef.current) return;
    let engine: GlobeEngine;
    try {
      engine = new GlobeEngine(hostRef.current, labelRef.current, {
        onHover: setHover,
        onSelect: setSelected,
        onView: (v) => setView((o) => (Math.abs(o.altitudeKm - v.altitudeKm) < 1 ? o : v)),
      });
    } catch (e) {
      setError(t("WebGL is not available in this browser, so the 3D globe cannot be shown.", "इस ब्राउज़र में WebGL उपलब्ध नहीं है, इसलिए 3D ग्लोब नहीं दिख सकता।") + ` (${(e as Error).message})`);
      return;
    }
    engine.onAutoRotateChange = (on) => setLayers((l) => ({ ...l, autoRotate: on }));
    engineRef.current = engine;
    let alive = true;
    loadBaseData()
      .then((d) => {
        if (!alive) return;
        engine.setBase(d.countries, d.cities);
        setData(d);
        // states are big: load them right after the globe is interactive
        return loadStates().then((s) => { if (alive) { engine.setStates(s); setStates(s); } });
      })
      .catch((e: Error) => alive && setError(t("Could not load map data: ", "मैप डेटा लोड नहीं हो सका: ") + e.message));
    return () => { alive = false; engine.dispose(); engineRef.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { engineRef.current?.setLang(prefs.lang); }, [prefs.lang]);
  useEffect(() => { engineRef.current?.setStyle(style); }, [style]);
  const toggle = (k: keyof Layers) => setLayers((l) => { const n = { ...l, [k]: !l[k] }; engineRef.current?.setLayers({ [k]: n[k] }); return n; });

  const pick = useCallback((p: Place) => engineRef.current?.focus(p), []);
  const focus = useCallback((p: Place) => engineRef.current?.focus(p, false), []);
  const close = useCallback(() => engineRef.current?.select(null), []);

  // ---- keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement)?.isContentEditable) return;
      if (e.key === "/") { e.preventDefault(); searchRef.current?.focus(); }
      else if (e.key === "+" || e.key === "=") engineRef.current?.zoomBy(0.6);
      else if (e.key === "-" || e.key === "_") engineRef.current?.zoomBy(1.6);
      else if (e.key === "Escape") engineRef.current?.select(null);
      else if (e.key.toLowerCase() === "r" && !e.ctrlKey && !e.metaKey) engineRef.current?.reset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // ---- search
  const index = useMemo(() => {
    if (!data) return [];
    const rows: { keys: string[]; hit: Omit<SearchHit, "score">; weight: number }[] = [];
    for (const c of data.countries) {
      const p = c.properties;
      rows.push({ keys: [p.name, p.long, p.formal, p.hi, p.de, p.iso3, p.iso2].filter(Boolean).map((s) => norm(s!)), hit: { place: { kind: "country", country: c }, label: p.name, sub: p.cont ?? "", icon: "🏳️" }, weight: 3 });
    }
    for (const s of states) {
      const p = s.properties;
      rows.push({ keys: [p.name, p.local, p.hi].filter(Boolean).map((x) => norm(x!)), hit: { place: { kind: "state", state: s }, label: p.name, sub: `${p.type ?? t("State", "राज्य")} · ${p.country}`, icon: "🗺" }, weight: 2 });
    }
    for (const c of data.cities) {
      rows.push({ keys: [norm(c.name)], hit: { place: { kind: "city", city: c }, label: c.name, sub: `${c.admin1 ? c.admin1 + ", " : ""}${c.country} · ${fmtCompact(c.pop)}`, icon: c.cap === 1 ? "★" : "📍" }, weight: 1 + Math.min(1.5, Math.log10(c.pop + 1) / 5) });
    }
    return rows;
  }, [data, states, t]);

  const results = useMemo<SearchHit[]>(() => {
    const n = norm(q);
    if (n.length < 2) return [];
    const out: SearchHit[] = [];
    for (const r of index) {
      let best = 0;
      for (const k of r.keys) {
        const s = k === n ? 10 : k.startsWith(n) ? 6 : k.includes(" " + n) ? 4 : k.includes(n) ? 2 : 0;
        if (s > best) best = s;
      }
      if (best) out.push({ ...r.hit, score: best + r.weight });
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 12);
  }, [q, index]);

  const choose = (h: SearchHit) => { pick(h.place); setQ(""); setQOpen(false); searchRef.current?.blur(); };

  const hoverLabel = hover?.place ? (() => {
    const p = hover.place;
    if (p.kind === "country") return { name: (prefs.lang === "hi" && p.country.properties.hi) || p.country.properties.name, sub: t("Country", "देश") };
    if (p.kind === "state") return { name: (prefs.lang === "hi" && p.state.properties.hi) || p.state.properties.name, sub: `${p.state.properties.type ?? ""} · ${p.state.properties.country}` };
    return { name: p.city.name, sub: `${p.city.country} · ${fmtCompact(p.city.pop)}` };
  })() : null;

  const altitude = view.altitudeKm >= 1000 ? `${(view.altitudeKm / 1000).toFixed(1)}k km` : `${Math.round(view.altitudeKm)} km`;
  const styles: { v: MapStyle; label: string; icon: string }[] = [
    { v: "satellite", label: t("Satellite", "सैटेलाइट"), icon: "🛰" },
    { v: "daynight", label: t("Day / night", "दिन / रात"), icon: "🌗" },
    { v: "political", label: t("Political", "राजनीतिक"), icon: "🗺" },
  ];
  const layerRows: { k: keyof Layers; label: string }[] = [
    { k: "countryLabels", label: t("Country names", "देशों के नाम") },
    { k: "stateLabels", label: t("State / province names", "राज्यों के नाम") },
    { k: "cityLabels", label: t("City names", "शहरों के नाम") },
    { k: "borders", label: t("Country borders", "देशों की सीमाएँ") },
    { k: "stateBorders", label: t("State borders", "राज्यों की सीमाएँ") },
    { k: "graticule", label: t("Latitude / longitude grid", "अक्षांश / देशांतर ग्रिड") },
    { k: "autoRotate", label: t("Auto-rotate", "अपने-आप घूमना") },
  ];

  return (
    <div className="earth-explorer relative h-[calc(100dvh-10.5rem)] min-h-[540px] overflow-hidden rounded-2xl border border-border bg-[#02040a] select-none" data-no-read>
      <div ref={hostRef} className="absolute inset-0" />
      <div ref={labelRef} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />

      {/* loading / error */}
      {!data && !error && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className={clsx(glass, "flex items-center gap-2 rounded-full px-4 py-2 text-sm")}>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-sky-300 border-t-transparent" />
            {t("Loading the world…", "दुनिया लोड हो रही है…")}
          </div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 grid place-items-center p-6">
          <div className={clsx(glass, "max-w-md rounded-xl p-4 text-sm")}>{error}</div>
        </div>
      )}

      {/* left column: search, then map style + layers (kept on the left so it never collides with the place panel) */}
      <div className={clsx("absolute left-3 top-3 z-10 flex w-[min(22rem,calc(100%-1.5rem))] flex-col items-start gap-1.5", selected && "md:max-w-[calc(100%-27rem)]")}>
      <div className="relative w-full">
        <div className={clsx(glass, "flex items-center gap-2 rounded-xl px-3")}>
          <span aria-hidden className="text-white/60">⌕</span>
          <input
            ref={searchRef}
            value={q}
            onChange={(e) => { setQ(e.target.value); setQOpen(true); setQIdx(0); }}
            onFocus={() => setQOpen(true)}
            onBlur={() => setTimeout(() => setQOpen(false), 150)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setQIdx((i) => Math.min(i + 1, results.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setQIdx((i) => Math.max(i - 1, 0)); }
              else if (e.key === "Enter" && results[qIdx]) choose(results[qIdx]!);
              else if (e.key === "Escape") { setQ(""); (e.target as HTMLInputElement).blur(); }
            }}
            placeholder={t("Search country, state or city…  ( / )", "देश, राज्य या शहर खोजें…  ( / )")}
            aria-label={t("Search places", "जगह खोजें")}
            className="h-10 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/45"
          />
          {q && <button className="text-white/50 hover:text-white" onClick={() => setQ("")} aria-label={t("Clear", "साफ़ करें")}>✕</button>}
        </div>
        {qOpen && results.length > 0 && (
          <ul className={clsx(glass, "absolute inset-x-0 top-full z-30 mt-1.5 max-h-[50vh] overflow-y-auto rounded-xl bg-slate-950/90 py-1")} role="listbox">
            {results.map((r, i) => (
              <li key={placeKey(r.place)} role="option" aria-selected={i === qIdx}>
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(r)}
                  onMouseEnter={() => setQIdx(i)}
                  className={clsx("flex w-full items-center gap-2.5 px-3 py-1.5 text-left", i === qIdx ? "bg-sky-400/15" : "hover:bg-white/5")}
                >
                  <span className="w-5 text-center" aria-hidden>{r.icon}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm">{r.label}</span>
                    <span className="block truncate text-[11px] text-white/50">{r.sub}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {qOpen && q.length >= 2 && results.length === 0 && data && (
          <div className={clsx(glass, "absolute inset-x-0 top-full z-30 mt-1.5 rounded-xl px-3 py-2 text-xs text-white/60")}>{t("No matches", "कुछ नहीं मिला")}{!states.length && ` — ${t("states still loading", "राज्य अभी लोड हो रहे हैं")}`}</div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <div className={clsx(glass, "flex overflow-hidden rounded-xl p-0.5")} role="group" aria-label={t("Map style", "मैप स्टाइल")}>
          {styles.map((s) => (
            <button key={s.v} onClick={() => setStyle(s.v)} aria-pressed={style === s.v} title={s.label}
              className={clsx("rounded-lg px-2.5 py-1.5 text-xs transition", style === s.v ? "bg-sky-500/80 text-white" : "text-white/75 hover:bg-white/10")}>
              <span aria-hidden>{s.icon}</span><span className="ml-1">{s.label}</span>
            </button>
          ))}
        </div>
        <button onClick={() => setLayersOpen((o) => !o)} aria-expanded={layersOpen} className={clsx(glass, "rounded-xl px-3 py-1.5 text-xs hover:bg-slate-900/80")}>
          ☰ {t("Layers", "लेयर")}
        </button>
      </div>
        {layersOpen && (
          <div className={clsx(glass, "w-60 rounded-xl p-2")}>
            {layerRows.map((r) => (
              <label key={r.k} className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-white/5">
                <span>{r.label}</span>
                <span className={clsx("relative h-4 w-7 rounded-full transition", layers[r.k] ? "bg-sky-500" : "bg-white/20")}>
                  <span className={clsx("absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all", layers[r.k] ? "left-3.5" : "left-0.5")} />
                </span>
                <input type="checkbox" className="sr-only" checked={layers[r.k]} onChange={() => toggle(r.k)} />
              </label>
            ))}
            <div className="mt-1 border-t border-white/10 px-2 pt-2 text-[10.5px] leading-relaxed text-white/45">
              {t("States and more cities appear as you zoom in.", "ज़ूम करने पर राज्य और ज़्यादा शहर दिखते हैं।")}
            </div>
          </div>
        )}
      </div>

      {/* zoom controls */}
      <div className={clsx("absolute bottom-3 z-10 flex flex-col gap-1.5", selected ? "right-3 max-md:bottom-[calc(58%+0.75rem)] md:right-[25rem]" : "right-3")}>
        {[
          { label: "+", title: t("Zoom in (+)", "ज़ूम इन (+)"), fn: () => engineRef.current?.zoomBy(0.55) },
          { label: "−", title: t("Zoom out (−)", "ज़ूम आउट (−)"), fn: () => engineRef.current?.zoomBy(1.7) },
          { label: "⟲", title: t("Reset view (R)", "व्यू रीसेट (R)"), fn: () => engineRef.current?.reset() },
        ].map((b) => (
          <button key={b.label} onClick={b.fn} title={b.title} aria-label={b.title} className={clsx(glass, "grid h-9 w-9 place-items-center rounded-xl text-lg leading-none hover:bg-slate-900/80")}>{b.label}</button>
        ))}
      </div>

      {/* status bar */}
      <div className={clsx(glass, "pointer-events-none absolute bottom-3 left-3 z-10 hidden rounded-xl px-3 py-1.5 font-mono text-[11px] text-white/75 sm:block", selected && "max-md:hidden")}>
        <span>{t("Altitude", "ऊँचाई")} {altitude}</span>
        <span className="mx-2 text-white/30">|</span>
        <span>{hover ? fmtCoord(hover.lat, hover.lon) : t("Drag · scroll · click · double-click to fly", "खींचें · स्क्रॉल · क्लिक · डबल-क्लिक से उड़ें")}</span>
      </div>

      {/* hover tooltip */}
      {hoverLabel && hover && (!selected || placeKey(selected) !== placeKey(hover.place!)) && (
        <div className="pointer-events-none absolute z-20 rounded-lg bg-slate-950/85 px-2.5 py-1.5 text-white shadow-lg ring-1 ring-white/15" style={{ left: hover.x + 14, top: hover.y + 14 }}>
          <div className="text-[13px] font-medium leading-tight">{hoverLabel.name}</div>
          <div className="text-[10.5px] text-white/55">{hoverLabel.sub}</div>
        </div>
      )}

      {/* place panel */}
      {selected && data && (
        <div key={placeKey(selected)} className={clsx(glass, "earth-panel absolute z-20 overflow-hidden rounded-2xl", "inset-x-2 bottom-2 h-[58%] md:inset-x-auto md:bottom-3 md:right-3 md:top-3 md:h-auto md:w-[24rem]")} aria-label={placeName(selected)}>
          <PlacePanel place={selected} data={data} states={states} onPick={pick} onFocus={focus} onClose={close} />
        </div>
      )}
    </div>
  );
}
