"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import clsx from "clsx";
import { useAskAI } from "@/components/SelectionTools";
import { usePrefs, useT } from "@/components/Prefs";
import {
  contains, distanceKm, findAt, fmtCompact, fmtCoord, fmtInt, infoFor, placeLatLon, placeName,
  type BaseData, type City, type Country, type Place, type State,
} from "./geo";

type Wiki = { title: string; extract: string; description?: string; thumb?: string; url: string; lang: string };
const wikiCache = new Map<string, Wiki | null>();

async function summary(lang: string, title: string, near?: [number, number]): Promise<Wiki | null> {
  const r = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`);
  if (!r.ok) return null;
  const j = (await r.json()) as { type?: string; title: string; extract?: string; description?: string; thumbnail?: { source: string }; content_urls?: { desktop?: { page?: string } }; coordinates?: { lat: number; lon: number } };
  if (j.type === "disambiguation" || !j.extract) return null;
  // for name-only lookups make sure the article is actually about this place
  if (near && j.coordinates && distanceKm([near[1], near[0]], [j.coordinates.lon, j.coordinates.lat]) > 80) return null;
  if (near && !j.coordinates) return null;
  return { title: j.title, extract: j.extract, description: j.description, thumb: j.thumbnail?.source, url: j.content_urls?.desktop?.page ?? `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title)}`, lang };
}

async function sitelinks(wd: string): Promise<Record<string, string>> {
  const r = await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${wd}&props=sitelinks&sitefilter=enwiki|hiwiki&format=json&origin=*`);
  if (!r.ok) return {};
  const j = (await r.json()) as { entities?: Record<string, { sitelinks?: Record<string, { title: string }> }> };
  const s = j.entities?.[wd]?.sitelinks ?? {};
  return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v.title]));
}

async function loadWiki(p: Place, lang: "en" | "hi"): Promise<Wiki | null> {
  const wd = p.kind === "country" ? p.country.properties.wd : p.kind === "state" ? p.state.properties.wd : undefined;
  if (wd) {
    const links = await sitelinks(wd);
    if (lang === "hi" && links.hiwiki) { const w = await summary("hi", links.hiwiki); if (w) return w; }
    if (links.enwiki) { const w = await summary("en", links.enwiki); if (w) return w; }
  }
  const name = placeName(p);
  if (p.kind === "city") {
    const c = p.city;
    for (const t of [name, `${name}, ${c.admin1}`, `${name}, ${c.country}`, `${name} (city)`]) {
      const w = await summary("en", t, [c.lat, c.lon]).catch(() => null);
      if (w) return w;
    }
    return null;
  }
  const fallback = p.kind === "state" ? [name, `${name}, ${p.state.properties.country}`, `${name} ${p.state.properties.type ?? ""}`.trim()] : [p.country.properties.long ?? name, name];
  for (const t of fallback) {
    const w = await summary("en", t).catch(() => null);
    if (w) return w;
  }
  return null;
}

function useWiki(p: Place, key: string, lang: "en" | "hi") {
  const ck = `${lang}:${key}`;
  const [state, setState] = useState<{ ck: string; wiki: Wiki | null; loading: boolean }>({ ck, wiki: wikiCache.get(ck) ?? null, loading: !wikiCache.has(ck) });
  useEffect(() => {
    if (wikiCache.has(ck)) { setState({ ck, wiki: wikiCache.get(ck) ?? null, loading: false }); return; }
    let alive = true;
    setState({ ck, wiki: null, loading: true });
    loadWiki(p, lang)
      .catch(() => null)
      .then((w) => { wikiCache.set(ck, w); if (alive) setState({ ck, wiki: w, loading: false }); });
    return () => { alive = false; };
  }, [ck]); // eslint-disable-line react-hooks/exhaustive-deps
  return state.ck === ck ? state : { ck, wiki: null, loading: true };
}

/** Flag image (Windows cannot render flag emoji, so a small PNG from flagcdn.com is used; 🌐 if unavailable). */
function Flag({ iso2, size = "sm" }: { iso2?: string; size?: "sm" | "lg" }) {
  const [failed, setFailed] = useState(false);
  const ok = !!iso2 && /^[A-Z]{2}$/.test(iso2) && !failed;
  const cls = size === "lg" ? "h-8 w-12 rounded-md" : "h-3 w-[18px] rounded-[2px]";
  if (!ok) return <span className={size === "lg" ? "text-3xl leading-none" : ""} aria-hidden>🌐</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`https://flagcdn.com/${size === "lg" ? "w160" : "w40"}/${iso2!.toLowerCase()}.png`} alt="" onError={() => setFailed(true)} className={clsx(cls, "inline-block shrink-0 object-cover align-[-2px] shadow ring-1 ring-white/20")} loading="lazy" />;
}

function Fact({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={clsx("rounded-lg bg-white/[0.04] px-2.5 py-2 ring-1 ring-white/[0.06]", wide && "col-span-2")}>
      <div className="text-[10.5px] font-medium uppercase tracking-wide text-white/50">{label}</div>
      <div className="mt-0.5 text-[13px] leading-snug text-white">{children}</div>
    </div>
  );
}
function Chip({ children, onClick, title }: { children: ReactNode; onClick?: () => void; title?: string }) {
  return (
    <button type="button" title={title} onClick={onClick} className="rounded-full bg-white/[0.07] px-2.5 py-1 text-xs text-white/90 ring-1 ring-white/10 transition hover:bg-sky-400/20 hover:ring-sky-300/40">
      {children}
    </button>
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

export function PlacePanel({ place, data, states, onPick, onFocus, onClose }: {
  place: Place; data: BaseData; states: State[]; onPick: (p: Place) => void; onFocus: (p: Place) => void; onClose: () => void;
}) {
  const t = useT();
  const { prefs } = usePrefs();
  const { openAsk } = useAskAI();
  const key = place.kind === "country" ? `c:${place.country.properties.a3}` : place.kind === "state" ? `s:${place.state.properties.iso ?? place.state.properties.name}:${place.state.properties.a3}` : `t:${place.city.id}`;
  const wiki = useWiki(place, key, prefs.lang);
  const [lat, lon] = placeLatLon(place);
  const countryOf = (a3: string) => data.countries.find((c) => c.properties.a3 === a3);

  // ----- relations (computed once per place)
  const rel = useMemo(() => {
    if (place.kind === "country") {
      const a3 = place.country.properties.a3;
      const cities = data.cities.filter((c) => c.a3 === a3).slice(0, 10);
      const sts = states.filter((s) => s.properties.a3 === a3).sort((a, b) => a.properties.name.localeCompare(b.properties.name));
      return { cities, states: sts };
    }
    if (place.kind === "state") {
      const s = place.state;
      const cities = data.cities.filter((c) => c.a3 === s.properties.a3 && contains(s, c.lon, c.lat)).slice(0, 10);
      return { cities, states: [] as State[] };
    }
    const c = place.city;
    const nearby = data.cities
      .filter((o) => o.id !== c.id && Math.abs(o.lat - c.lat) < 3 && Math.abs(o.lon - c.lon) < 4)
      .map((o) => ({ o, d: distanceKm([c.lon, c.lat], [o.lon, o.lat]) }))
      .filter((x) => x.d < 250)
      .sort((a, b) => b.o.pop - a.o.pop)
      .slice(0, 8);
    return { cities: nearby.map((x) => x.o), dists: new Map(nearby.map((x) => [x.o.id, x.d])), states: [] as State[] };
  }, [place, data, states]);

  // Natural Earth's city "admin1" field is sometimes wrong (e.g. Surat → "Dadra and Nagar Haveli"),
  // so the state is resolved from the actual state polygons whenever they are loaded.
  const statesByA3 = useMemo(() => {
    const m = new Map<string, State[]>();
    for (const s of states) m.set(s.properties.a3, [...(m.get(s.properties.a3) ?? []), s]);
    return m;
  }, [states]);
  const stateOfCity = (c: City) => findAt(statesByA3.get(c.a3) ?? [], c.lon, c.lat);
  const admin1Of = (c: City) => stateOfCity(c)?.properties.name ?? c.admin1;

  const cityState = useMemo(() => (place.kind === "city" ? stateOfCity(place.city) : undefined), [place, statesByA3]); // eslint-disable-line react-hooks/exhaustive-deps

  const name = placeName(place);
  let hiName: string | undefined, flag: string | undefined, kindLabel = "", crumbs: { label: string; place?: Place }[] = [];
  let country: Country | undefined;
  if (place.kind === "country") {
    const p = place.country.properties;
    country = place.country;
    hiName = p.hi; flag = p.iso2;
    kindLabel = p.type === "Sovereign country" || p.type === "Country" ? t("Country", "देश") : p.type ?? t("Territory", "क्षेत्र");
    crumbs = [{ label: p.cont ?? "" }, { label: p.sub ?? "" }].filter((c) => c.label);
  } else if (place.kind === "state") {
    const p = place.state.properties;
    country = countryOf(p.a3);
    hiName = p.hi; flag = country?.properties.iso2;
    kindLabel = p.type ?? t("State / province", "राज्य / प्रांत");
    crumbs = [{ label: p.country, place: country ? { kind: "country", country } : undefined }];
  } else {
    const c = place.city;
    country = countryOf(c.a3);
    flag = country?.properties.iso2;
    kindLabel = c.cap === 1 ? t("National capital", "राष्ट्रीय राजधानी") : c.cap === 2 ? t("State capital", "राज्य राजधानी") : t("City", "शहर");
    const list: { label: string; place?: Place }[] = [
      { label: c.country, place: country ? { kind: "country", country } : undefined },
      { label: cityState?.properties.name ?? c.admin1, place: cityState ? { kind: "state", state: cityState } : undefined },
    ];
    crumbs = list.filter((x) => x.label);
  }
  const askText = place.kind === "country" ? `${name} (country)` : place.kind === "state" ? `${name}, ${place.state.properties.country} (${place.state.properties.type ?? "state"})` : `${name}, ${crumbs.map((c) => c.label).reverse().join(", ")} (city)`;

  return (
    <div className="flex h-full flex-col text-white">
      {/* header */}
      <div className="relative shrink-0 border-b border-white/10 p-4 pb-3">
        <button onClick={onClose} aria-label={t("Close", "बंद करें")} className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-white/10 text-sm hover:bg-white/20">✕</button>
        <div className="flex flex-wrap items-center gap-1 pr-8 text-[11px] text-white/55">
          {crumbs.map((c, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <span aria-hidden>›</span>}
              {c.place ? <button className="hover:text-sky-300 hover:underline" onClick={() => onPick(c.place!)}>{c.label}</button> : <span>{c.label}</span>}
            </span>
          ))}
        </div>
        <div className="mt-1 flex items-start gap-3">
          <div className="mt-1 shrink-0" aria-hidden>{place.kind === "city" ? <span className="text-3xl leading-none">{place.city.cap === 1 ? "★" : "📍"}</span> : <Flag iso2={flag} size="lg" />}</div>
          <div className="min-w-0">
            <h2 className="text-xl font-semibold leading-tight tracking-tight">{name}</h2>
            {hiName && hiName !== name && <div className="text-sm text-white/70">{hiName}</div>}
            {place.kind === "country" && place.country.properties.formal && place.country.properties.formal !== name && <div className="text-xs text-white/50">{place.country.properties.formal}</div>}
            {place.kind === "state" && place.state.properties.local && place.state.properties.local !== name && <div className="text-xs text-white/50">{place.state.properties.local}</div>}
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-amber-400/15 px-2 py-0.5 text-[11px] font-medium text-amber-200 ring-1 ring-amber-300/30">{kindLabel}</span>
          <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] text-white/70">{fmtCoord(lat, lon)}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button onClick={() => onFocus(place)} className="rounded-md bg-sky-500/90 px-2.5 py-1 text-xs font-medium text-white hover:bg-sky-500">🎯 {t("Fly here", "यहाँ जाएँ")}</button>
          <button onClick={() => openAsk(askText)} className="rounded-md bg-violet-500/80 px-2.5 py-1 text-xs font-medium text-white hover:bg-violet-500">✨ {t("Ask AI", "AI से पूछें")}</button>
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.kind === "city" ? `${lat},${lon}` : name)}`} target="_blank" rel="noopener noreferrer" className="rounded-md bg-white/10 px-2.5 py-1 text-xs hover:bg-white/20">🗺 {t("Google Maps", "गूगल मैप्स")}</a>
        </div>
      </div>

      {/* body */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-3 [scrollbar-width:thin]">
        {/* Wikipedia */}
        <div className="overflow-hidden rounded-xl bg-white/[0.04] ring-1 ring-white/[0.07]">
          {wiki.loading ? (
            <div className="space-y-2 p-3">
              <div className="h-3 w-1/3 animate-pulse rounded bg-white/10" />
              <div className="h-3 w-full animate-pulse rounded bg-white/10" />
              <div className="h-3 w-5/6 animate-pulse rounded bg-white/10" />
            </div>
          ) : wiki.wiki ? (
            <div>
              {wiki.wiki.thumb && !/Flag_of|Coat_of_arms|Emblem_of/i.test(wiki.wiki.thumb) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={wiki.wiki.thumb} alt="" className="max-h-44 w-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
              )}
              <div className="p-3">
                {wiki.wiki.description && <div className="mb-1 text-xs italic text-white/55">{wiki.wiki.description}</div>}
                <p className="text-[13px] leading-relaxed text-white/85">{wiki.wiki.extract}</p>
                <a href={wiki.wiki.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs text-sky-300 hover:underline">{t("Read more on Wikipedia", "विकिपीडिया पर और पढ़ें")} ↗</a>
              </div>
            </div>
          ) : (
            <div className="p-3 text-xs text-white/50">{t("No Wikipedia summary found (or you are offline).", "विकिपीडिया सारांश नहीं मिला (या आप ऑफ़लाइन हैं)।")}</div>
          )}
        </div>

        {place.kind === "country" && <CountryFacts c={place.country} data={data} onPick={onPick} />}
        {place.kind === "state" && <StateFacts s={place.state} country={country} />}
        {place.kind === "city" && <CityFacts c={place.city} admin1={cityState?.properties.name ?? place.city.admin1} />}

        {place.kind === "country" && rel.states.length > 0 && (
          <Section title={`${t("States / provinces", "राज्य / प्रांत")} (${rel.states.length})`}>
            <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto pr-1">
              {rel.states.map((s, i) => <Chip key={i} onClick={() => onPick({ kind: "state", state: s })}>{(prefs.lang === "hi" && s.properties.hi) || s.properties.name}</Chip>)}
            </div>
          </Section>
        )}
        {rel.cities.length > 0 && (
          <Section title={place.kind === "city" ? t("Nearby cities", "आस-पास के शहर") : t("Largest cities", "सबसे बड़े शहर")}>
            <ul className="divide-y divide-white/[0.06] overflow-hidden rounded-lg ring-1 ring-white/[0.07]">
              {rel.cities.map((c) => (
                <li key={c.id}>
                  <button className="flex w-full items-center justify-between gap-2 bg-white/[0.02] px-3 py-1.5 text-left text-[13px] hover:bg-sky-400/10" onClick={() => onPick({ kind: "city", city: c })}>
                    <span className="truncate">{c.cap === 1 ? "★ " : c.cap === 2 ? "◆ " : ""}{c.name}{place.kind !== "state" && admin1Of(c) ? <span className="text-white/45"> · {admin1Of(c)}</span> : null}</span>
                    <span className="shrink-0 text-xs tabular-nums text-white/55">
                      {"dists" in rel && rel.dists ? `${Math.round(rel.dists.get(c.id) ?? 0)} km · ` : ""}{fmtCompact(c.pop)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Section>
        )}
        <p className="mt-4 text-[10.5px] leading-relaxed text-white/35">
          {t("Map data: Natural Earth (public domain). Population/GDP are estimates from the year shown. Summaries: Wikipedia (CC BY-SA). Borders follow Natural Earth's de-facto view and do not imply endorsement.", "मैप डेटा: Natural Earth (पब्लिक डोमेन)। जनसंख्या/GDP दिखाए गए वर्ष के अनुमान हैं। सारांश: विकिपीडिया (CC BY-SA)। सीमाएँ Natural Earth के de-facto दृश्य के अनुसार हैं।")}
        </p>
      </div>
    </div>
  );
}

function CountryFacts({ c, data, onPick }: { c: Country; data: BaseData; onPick: (p: Place) => void }) {
  const t = useT();
  const p = c.properties;
  const info = infoFor(data.info, p);
  const area = info?.area;
  const density = area && p.pop ? p.pop / area : undefined;
  const perCap = p.gdp && p.pop ? (p.gdp * 1e6) / p.pop : undefined;
  const capitalCity = info?.capital[0] ? data.cities.find((x) => x.a3 === p.a3 && x.cap === 1) : undefined;
  const neighbours = (info?.borders ?? []).map((b) => data.countries.find((x) => x.properties.iso3 === b || x.properties.a3 === b)).filter((x): x is Country => !!x);
  return (
    <>
      <div className="mt-3 grid grid-cols-2 gap-1.5">
        <Fact label={t("Capital", "राजधानी")}>
          {capitalCity ? <button className="text-sky-300 hover:underline" onClick={() => onPick({ kind: "city", city: capitalCity })}>{info!.capital.join(", ")}</button> : info?.capital.join(", ") || "—"}
        </Fact>
        <Fact label={t("Population", "जनसंख्या")}>{fmtInt(p.pop)}{p.popY ? <span className="text-white/45"> ({p.popY})</span> : null}</Fact>
        <Fact label={t("Area", "क्षेत्रफल")}>{area ? `${fmtInt(area)} km²` : "—"}</Fact>
        <Fact label={t("Density", "घनत्व")}>{density ? `${density.toFixed(density < 10 ? 1 : 0)} / km²` : "—"}</Fact>
        <Fact label={t("GDP (nominal)", "GDP (नाममात्र)")}>{p.gdp ? `$${fmtCompact(p.gdp * 1e6)}` : "—"}{p.gdpY ? <span className="text-white/45"> ({p.gdpY})</span> : null}</Fact>
        <Fact label={t("GDP per person", "प्रति व्यक्ति GDP")}>{perCap ? `$${fmtInt(perCap)}` : "—"}</Fact>
        <Fact label={t("Region", "क्षेत्र")}>{info?.subregion || p.sub || "—"}</Fact>
        <Fact label={t("Income group", "आय समूह")}>{p.inc?.replace(/^\d\.\s*/, "") ?? "—"}</Fact>
        <Fact label={t("Languages", "भाषाएँ")} wide>{info?.languages.join(", ") || "—"}</Fact>
        <Fact label={t("Currency", "मुद्रा")} wide>{info?.currencies.join(", ") || "—"}</Fact>
        <Fact label={t("Calling code", "कॉलिंग कोड")}>{info?.calling || "—"}</Fact>
        <Fact label={t("Internet domain", "इंटरनेट डोमेन")}>{info?.tld.join(" ") || "—"}</Fact>
        <Fact label={t("People", "लोग")}>{info?.demonym || "—"}</Fact>
        <Fact label={t("ISO codes", "ISO कोड")}><span className="font-mono">{[p.iso2, p.iso3].filter(Boolean).join(" / ") || p.a3}</span></Fact>
        <Fact label={t("UN member", "UN सदस्य")}>{info ? (info.un ? t("Yes", "हाँ") : t("No", "नहीं")) : "—"}</Fact>
        <Fact label={t("Landlocked", "भू-आबद्ध")}>{info ? (info.landlocked ? t("Yes", "हाँ") : t("No", "नहीं")) : "—"}</Fact>
        {p.sov && p.sov !== p.name && p.type !== "Sovereign country" && <Fact label={t("Sovereignty", "संप्रभुता")} wide>{p.sov}</Fact>}
      </div>
      {neighbours.length > 0 && (
        <Section title={`${t("Neighbouring countries", "पड़ोसी देश")} (${neighbours.length})`}>
          <div className="flex flex-wrap gap-1.5">
            {neighbours.map((n) => <Chip key={n.properties.a3} onClick={() => onPick({ kind: "country", country: n })}><Flag iso2={n.properties.iso2} /> {n.properties.name}</Chip>)}
          </div>
        </Section>
      )}
    </>
  );
}

function StateFacts({ s, country }: { s: State; country?: Country }) {
  const t = useT();
  const p = s.properties;
  return (
    <div className="mt-3 grid grid-cols-2 gap-1.5">
      <Fact label={t("Type", "प्रकार")}>{p.type ?? "—"}</Fact>
      <Fact label={t("Country", "देश")}><Flag iso2={country?.properties.iso2} /> {p.country}</Fact>
      <Fact label={t("ISO 3166-2 code", "ISO 3166-2 कोड")}><span className="font-mono">{p.iso ?? "—"}</span></Fact>
      <Fact label={t("Region", "क्षेत्र")}>{p.region ?? country?.properties.sub ?? "—"}</Fact>
      {p.area ? <Fact label={t("Area", "क्षेत्रफल")}>{fmtInt(p.area)} km²</Fact> : null}
      <Fact label={t("Size on map", "मैप पर आकार")}>{t(`≈ ${s.span.toFixed(1)}° across`, `≈ ${s.span.toFixed(1)}° चौड़ा`)}</Fact>
    </div>
  );
}

function CityFacts({ c, admin1 }: { c: City; admin1: string }) {
  const t = useT();
  // solar time from longitude (time-zone data is not bundled, so this is an honest approximation)
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(id); }, []);
  const solar = new Date(now + (c.lon / 15) * 3600000);
  const hh = String(solar.getUTCHours()).padStart(2, "0"), mm = String(solar.getUTCMinutes()).padStart(2, "0");
  return (
    <div className="mt-3 grid grid-cols-2 gap-1.5">
      <Fact label={t("Population (metro)", "जनसंख्या (महानगर)")}>{fmtInt(c.pop)}</Fact>
      <Fact label={t("Status", "स्थिति")}>{c.cap === 1 ? t("National capital", "राष्ट्रीय राजधानी") : c.cap === 2 ? t("State / province capital", "राज्य राजधानी") : t("City", "शहर")}</Fact>
      <Fact label={t("State / province", "राज्य / प्रांत")}>{admin1 || "—"}</Fact>
      <Fact label={t("Country", "देश")}>{c.country}</Fact>
      <Fact label={t("Solar time (approx.)", "सौर समय (लगभग)")}>{hh}:{mm}</Fact>
      <Fact label={t("Hemisphere", "गोलार्ध")}>{c.lat >= 0 ? t("Northern", "उत्तरी") : t("Southern", "दक्षिणी")} · {c.lon >= 0 ? t("Eastern", "पूर्वी") : t("Western", "पश्चिमी")}</Fact>
    </div>
  );
}
