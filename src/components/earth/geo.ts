/**
 * Data model + geometry helpers for the 3D Earth explorer.
 * Map data comes from Natural Earth (public domain), pre-built into /public/geo by scripts/build-geo.mjs.
 */
import { geoArea, geoBounds, geoContains, geoDistance, type GeoPermissibleObjects } from "d3-geo";
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from "geojson";

export type CountryProps = {
  name: string; long?: string; formal?: string; a3: string; iso2?: string; iso3?: string; type?: string; sov?: string;
  cont?: string; sub?: string; pop?: number; popY?: number; gdp?: number; gdpY?: number; eco?: string; inc?: string;
  lx: number; ly: number; ml: number; mc?: number; hi?: string; de?: string; wd?: string;
};
export type StateProps = {
  name: string; local?: string; type?: string; country: string; a3: string; iso?: string; region?: string;
  lat: number; lon: number; ml: number; area?: number; hi?: string; wd?: string;
};
export type Geo<P> = Feature<Polygon | MultiPolygon, P> & {
  /** bounding box [west, south, east, north] (west > east when it crosses the antimeridian) */
  bbox2: [number, number, number, number];
  /** angular span of the main landmass, in degrees (used to pick a camera distance) */
  span: number;
  /** label anchor [lon, lat] */
  anchor: [number, number];
};
export type Country = Geo<CountryProps>;
export type State = Geo<StateProps>;
export type City = {
  id: number; name: string; country: string; a3: string; admin1: string; lat: number; lon: number; pop: number;
  /** 0 = none, 1 = national capital, 2 = state / province capital */
  cap: 0 | 1 | 2; rank: number;
};
export type CountryInfo = {
  common: string; official: string; capital: string[]; region: string; subregion: string; languages: string[]; currencies: string[];
  area: number; borders: string[]; flag: string; tld: string[]; calling: string; landlocked: boolean; demonym: string; un: boolean; independent: boolean;
};

export type Place =
  | { kind: "country"; country: Country }
  | { kind: "state"; state: State }
  | { kind: "city"; city: City };

export const placeKey = (p: Place) =>
  p.kind === "country" ? `c:${p.country.properties.a3}` : p.kind === "state" ? `s:${p.state.properties.iso ?? p.state.properties.name}:${p.state.properties.a3}` : `t:${p.city.id}`;
export const placeName = (p: Place) => (p.kind === "country" ? p.country.properties.name : p.kind === "state" ? p.state.properties.name : p.city.name);
export const placeLatLon = (p: Place): [number, number] =>
  p.kind === "country" ? [p.country.anchor[1], p.country.anchor[0]] : p.kind === "state" ? [p.state.anchor[1], p.state.anchor[0]] : [p.city.lat, p.city.lon];

const g = (f: unknown) => f as GeoPermissibleObjects;

function prepare<P>(f: Feature<Polygon | MultiPolygon, P>, anchor: [number, number]): Geo<P> {
  const b = geoBounds(g(f));
  // span of the largest polygon only, so overseas territories don't push the camera out to space
  let main: Polygon = f.geometry.type === "Polygon" ? f.geometry : { type: "Polygon", coordinates: [] };
  if (f.geometry.type === "MultiPolygon") {
    let best = -1;
    for (const coords of f.geometry.coordinates) {
      const poly: Polygon = { type: "Polygon", coordinates: coords };
      const a = geoArea(poly);
      if (a > best) { best = a; main = poly; }
    }
  }
  const mb = geoBounds(main);
  const lonSpan = mb[1][0] >= mb[0][0] ? mb[1][0] - mb[0][0] : mb[1][0] + 360 - mb[0][0];
  const latSpan = mb[1][1] - mb[0][1];
  const midLat = ((mb[0][1] + mb[1][1]) / 2) * (Math.PI / 180);
  const span = Math.max(latSpan, lonSpan * Math.cos(midLat), 0.05);
  return Object.assign(f, { bbox2: [b[0][0], b[0][1], b[1][0], b[1][1]] as [number, number, number, number], span, anchor });
}

const inBox = (b: [number, number, number, number], lon: number, lat: number) =>
  lat >= b[1] - 0.01 && lat <= b[3] + 0.01 && (b[0] <= b[2] ? lon >= b[0] - 0.01 && lon <= b[2] + 0.01 : lon >= b[0] || lon <= b[2]);

/** Finds the feature containing [lon, lat] (bbox pre-filter, then exact spherical test). */
export function findAt<T extends Geo<unknown>>(list: T[], lon: number, lat: number): T | undefined {
  for (const f of list) if (inBox(f.bbox2, lon, lat) && geoContains(g(f), [lon, lat])) return f;
  return undefined;
}

export const contains = (f: Geo<unknown>, lon: number, lat: number) => inBox(f.bbox2, lon, lat) && geoContains(g(f), [lon, lat]);

/** Great-circle distance in km. */
export const distanceKm = (a: [number, number], b: [number, number]) => geoDistance(a, b) * 6371;

async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return (await r.json()) as T;
}

export type BaseData = { countries: Country[]; cities: City[]; info: Record<string, CountryInfo> };

export async function loadBaseData(): Promise<BaseData> {
  const [cgj, rows, info] = await Promise.all([
    getJson<FeatureCollection<Polygon | MultiPolygon, CountryProps>>("/geo/countries.json"),
    getJson<[string, string, string, string, number, number, number, 0 | 1 | 2, number][]>("/geo/cities.json"),
    getJson<Record<string, CountryInfo>>("/geo/country-info.json"),
  ]);
  const countries = cgj.features.filter((f) => f.geometry).map((f) => prepare(f, [f.properties.lx, f.properties.ly]));
  const cities = rows.map(([name, country, a3, admin1, lat, lon, pop, cap, rank], id) => ({ id, name, country, a3, admin1, lat, lon, pop, cap, rank }));
  return { countries, cities, info };
}

export async function loadStates(): Promise<State[]> {
  const gj = await getJson<FeatureCollection<Polygon | MultiPolygon, StateProps>>("/geo/states.json");
  return gj.features.filter((f) => f.geometry).map((f) => prepare(f, [f.properties.lon, f.properties.lat]));
}

/** Natural Earth uses a few non-ISO codes (France = "FRA" in ADM0_A3 but -99 in ISO_A3, Kosovo = "KOS"…). */
export const infoFor = (info: Record<string, CountryInfo>, c: CountryProps): CountryInfo | undefined =>
  info[c.iso3 ?? ""] ?? info[c.a3] ?? (c.a3 === "KOS" ? info.UNK : c.a3 === "SDS" ? info.SSD : c.a3 === "PSX" ? info.PSE : undefined);

export const fmtInt = (n: number | undefined) => (n === undefined || !isFinite(n) ? "—" : Math.round(n).toLocaleString("en-US"));
export function fmtCompact(n: number | undefined) {
  if (n === undefined || !isFinite(n) || n <= 0) return "—";
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}
export function fmtCoord(lat: number, lon: number) {
  return `${Math.abs(lat).toFixed(3)}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(lon).toFixed(3)}° ${lon >= 0 ? "E" : "W"}`;
}
