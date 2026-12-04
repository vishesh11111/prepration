#!/usr/bin/env node
/**
 * Builds the compact map data used by the /earth page (3D globe).
 *
 * Usage:  node scripts/build-geo.mjs <raw-dir>
 *
 * <raw-dir> must contain these Natural Earth files (public domain, https://www.naturalearthdata.com),
 * downloadable from https://github.com/nvkelso/natural-earth-vector/tree/master/geojson :
 *   ne_50m_admin_0_countries.geojson
 *   ne_10m_admin_1_states_provinces.geojson
 *   ne_10m_populated_places_simple.geojson
 *
 * Writes (into public/geo/):
 *   countries.json     simplified country polygons + key facts
 *   states.json        simplified state / province polygons (loaded lazily when zoomed in)
 *   cities.json        ~7 300 cities as a compact array
 *   country-info.json  capital, languages, currencies, borders… (from the `world-countries` package)
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import mapshaper from "mapshaper";

const require = createRequire(import.meta.url);
const raw = process.argv[2];
if (!raw) {
  console.error("Usage: node scripts/build-geo.mjs <raw-dir>");
  process.exit(1);
}
const out = path.resolve("public/geo");
fs.mkdirSync(out, { recursive: true });
const read = (f) => fs.readFileSync(path.join(raw, f), "utf8");
const nn = (v) => (v === null || v === undefined || v === -99 || v === "-99" ? undefined : v);

async function simplify(input, cmd) {
  const res = await mapshaper.applyCommands(`-i in.json ${cmd} -o out.json format=geojson precision=0.001`, { "in.json": input });
  const gj = JSON.parse(res["out.json"].toString());
  // mapshaper writes RFC 7946 rings (exterior counter-clockwise); d3-geo's spherical maths needs the
  // opposite winding (exterior clockwise), otherwise every polygon "contains" the rest of the planet.
  for (const f of gj.features) {
    const g = f.geometry;
    if (!g) continue;
    const polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
    for (const poly of polys) for (const ring of poly) ring.reverse();
  }
  return gj;
}

// ---------- countries ----------
{
  const src = JSON.parse(read("ne_50m_admin_0_countries.geojson"));
  for (const f of src.features) {
    const p = f.properties;
    f.properties = {
      name: p.NAME_EN || p.NAME, long: p.NAME_LONG, formal: nn(p.FORMAL_EN), a3: p.ADM0_A3,
      iso2: nn(p.ISO_A2_EH), iso3: nn(p.ISO_A3_EH), type: p.TYPE, sov: p.SOVEREIGNT,
      cont: p.CONTINENT, sub: p.SUBREGION, pop: p.POP_EST, popY: p.POP_YEAR, gdp: p.GDP_MD, gdpY: p.GDP_YEAR,
      eco: p.ECONOMY, inc: p.INCOME_GRP, lx: p.LABEL_X, ly: p.LABEL_Y, ml: p.MIN_LABEL, mc: p.MAPCOLOR7, hi: nn(p.NAME_HI), de: nn(p.NAME_DE), wd: nn(p.WIKIDATAID),
    };
  }
  const gj = await simplify(JSON.stringify(src), "-simplify 40% keep-shapes");
  fs.writeFileSync(path.join(out, "countries.json"), JSON.stringify(gj));
}

// ---------- states / provinces ----------
{
  const src = JSON.parse(read("ne_10m_admin_1_states_provinces.geojson"));
  for (const f of src.features) {
    const p = f.properties;
    f.properties = {
      name: p.name_en || p.name, local: nn(p.name_local), type: nn(p.type_en), country: p.admin, a3: p.adm0_a3,
      iso: nn(p.iso_3166_2), region: nn(p.region), lat: p.latitude, lon: p.longitude, ml: p.min_label,
      area: nn(p.area_sqkm) || undefined, hi: nn(p.name_hi), wd: nn(p.wikidataid),
    };
  }
  const gj = await simplify(JSON.stringify(src), "-simplify 6% keep-shapes");
  fs.writeFileSync(path.join(out, "states.json"), JSON.stringify(gj));
}

// ---------- cities: [name, country, a3, admin1, lat, lon, population, capital(0|1 country|2 admin1), scalerank] ----------
{
  const src = JSON.parse(read("ne_10m_populated_places_simple.geojson"));
  const rows = src.features.map(({ properties: p }) => [
    p.name, p.adm0name, p.adm0_a3, p.adm1name ?? "", +p.latitude.toFixed(4), +p.longitude.toFixed(4), p.pop_max,
    p.adm0cap ? 1 : /Admin-1 capital/.test(p.featurecla) ? 2 : 0, p.scalerank,
  ]);
  rows.sort((a, b) => b[6] - a[6]);
  fs.writeFileSync(path.join(out, "cities.json"), JSON.stringify(rows));
}

// ---------- country facts ----------
{
  const list = require("world-countries");
  const info = {};
  for (const c of list) {
    info[c.cca3] = {
      common: c.name.common, official: c.name.official, capital: c.capital ?? [], region: c.region, subregion: c.subregion,
      languages: Object.values(c.languages ?? {}),
      currencies: Object.entries(c.currencies ?? {}).map(([code, v]) => `${v.name} (${code}${v.symbol ? `, ${v.symbol}` : ""})`),
      area: c.area, borders: c.borders ?? [], flag: c.flag, tld: c.tld ?? [],
      calling: c.idd?.root ? c.idd.root + (c.idd.suffixes?.length === 1 ? c.idd.suffixes[0] : "") : "",
      landlocked: c.landlocked, demonym: c.demonyms?.eng?.m ?? "", un: c.unMember, independent: c.independent,
    };
  }
  fs.writeFileSync(path.join(out, "country-info.json"), JSON.stringify(info));
}

for (const f of fs.readdirSync(out)) console.log(f.padEnd(20), (fs.statSync(path.join(out, f)).size / 1024).toFixed(0), "KB");
