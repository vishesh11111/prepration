/**
 * Solar-system data for the Galaxy explorer.
 * Orbital elements: J2000 mean elements (NASA/JPL "Approximate Positions of the Planets"), good to roughly
 * a degree for the planets over a few centuries — enough to show where each planet is "today".
 * Physical data: NASA planetary fact sheets. Textures: Solar System Scope (CC BY 4.0).
 */

export type BodyKind = "star" | "planet" | "dwarf" | "moon";

export type Orbit = {
  /** semi-major axis (AU) */ a: number;
  /** eccentricity */ e: number;
  /** inclination to the ecliptic (deg) */ i: number;
  /** mean longitude at J2000 (deg) */ L0: number;
  /** longitude of perihelion (deg) */ peri: number;
  /** longitude of ascending node (deg) */ node: number;
  /** orbital period (days) */ periodD: number;
};

export type Body = {
  id: string;
  name: string;
  hi: string;
  kind: BodyKind;
  parent?: string;
  wiki: string;
  /** label / orbit colour */
  color: string;
  texture?: string;
  /** multiplied with the texture (or used alone when there is no texture) */
  tint?: string;
  diameterKm: number;
  /** mass in units of 10^24 kg */
  mass?: number;
  /** surface gravity, m/s² */
  gravity?: number;
  /** sidereal rotation period, hours (negative = retrograde) */
  rotationH: number;
  /** axial tilt (deg) */
  tiltDeg: number;
  orbit?: Orbit;
  moonOrbit?: { distKm: number; periodD: number; inclDeg?: number };
  meanTempC?: string;
  moons?: string;
  atmosphere?: string;
  discovered?: string;
  type: string;
  facts: string[];
};

export const AU_KM = 149_597_870.7;
export const EARTH_D = 12_742;
export const EARTH_MASS = 5.972;
const T = "/textures/space/";

export const BODIES: Body[] = [
  {
    id: "sun", name: "Sun", hi: "सूर्य", kind: "star", wiki: "Sun", color: "#ffcc4d", texture: T + "sun.jpg",
    diameterKm: 1_392_700, mass: 1_989_000, gravity: 274, rotationH: 609.1, tiltDeg: 7.25,
    meanTempC: "≈ 5,500 °C surface · ≈ 15 million °C core", type: "G-type main-sequence star (G2V)", discovered: "—",
    atmosphere: "Hydrogen ≈ 73%, helium ≈ 25% (plasma)",
    facts: [
      "Holds about 99.86% of all the mass in the Solar System.",
      "Sunlight takes about 8 minutes 20 seconds to reach Earth.",
      "About 1.3 million Earths would fit inside it.",
      "It is about 4.6 billion years old — roughly halfway through its life as a main-sequence star.",
    ],
  },
  {
    id: "mercury", name: "Mercury", hi: "बुध", kind: "planet", wiki: "Mercury (planet)", color: "#b5a89a", texture: T + "mercury.jpg",
    diameterKm: 4_879, mass: 0.330, gravity: 3.7, rotationH: 1407.6, tiltDeg: 0.03,
    orbit: { a: 0.38710, e: 0.20563, i: 7.005, L0: 252.2503, peri: 77.4577, node: 48.3308, periodD: 87.969 },
    meanTempC: "167 °C (−173 to 427 °C)", moons: "0", atmosphere: "Almost none (thin exosphere)", type: "Terrestrial planet", discovered: "Known since antiquity",
    facts: [
      "Smallest planet and closest to the Sun.",
      "One Mercury solar day (sunrise to sunrise) lasts about 176 Earth days — two of its years.",
      "Despite being closest to the Sun it is not the hottest planet — Venus is.",
    ],
  },
  {
    id: "venus", name: "Venus", hi: "शुक्र", kind: "planet", wiki: "Venus", color: "#e8c27a", texture: T + "venus.jpg",
    diameterKm: 12_104, mass: 4.87, gravity: 8.9, rotationH: -5832.5, tiltDeg: 177.4,
    orbit: { a: 0.72333, e: 0.00677, i: 3.3947, L0: 181.9798, peri: 131.6025, node: 76.6799, periodD: 224.701 },
    meanTempC: "464 °C", moons: "0", atmosphere: "Carbon dioxide ≈ 96.5%, nitrogen ≈ 3.5% — 92× Earth's pressure", type: "Terrestrial planet", discovered: "Known since antiquity",
    facts: [
      "Hottest planet: its thick CO₂ atmosphere traps heat (runaway greenhouse effect).",
      "It spins backwards (retrograde), so the Sun rises in the west there.",
      "A day on Venus (243 Earth days) is longer than its year (225 days).",
      "Brightest natural object in the night sky after the Moon.",
    ],
  },
  {
    id: "earth", name: "Earth", hi: "पृथ्वी", kind: "planet", wiki: "Earth", color: "#4da3ff", texture: T + "earth_daymap.jpg",
    diameterKm: 12_756, mass: 5.97, gravity: 9.8, rotationH: 23.93, tiltDeg: 23.44,
    orbit: { a: 1.00000, e: 0.01671, i: 0.0, L0: 100.4645, peri: 102.9373, node: 0, periodD: 365.256 },
    meanTempC: "15 °C", moons: "1", atmosphere: "Nitrogen ≈ 78%, oxygen ≈ 21%, argon ≈ 0.9%", type: "Terrestrial planet", discovered: "—",
    facts: [
      "The only known world with liquid water on its surface and life.",
      "About 71% of the surface is covered by oceans.",
      "Its 23.4° axial tilt causes the seasons.",
    ],
  },
  {
    id: "mars", name: "Mars", hi: "मंगल", kind: "planet", wiki: "Mars", color: "#e0694a", texture: T + "mars.jpg",
    diameterKm: 6_792, mass: 0.642, gravity: 3.7, rotationH: 24.62, tiltDeg: 25.19,
    orbit: { a: 1.52368, e: 0.09340, i: 1.8497, L0: 355.4533, peri: 336.0408, node: 49.5581, periodD: 686.980 },
    meanTempC: "−65 °C", moons: "2", atmosphere: "Carbon dioxide ≈ 95% (very thin, ≈ 0.6% of Earth's pressure)", type: "Terrestrial planet", discovered: "Known since antiquity",
    facts: [
      "Red because of iron oxide (rust) in its dust.",
      "Home to Olympus Mons, the tallest volcano in the Solar System (≈ 22 km high).",
      "A Martian day (sol) is only about 40 minutes longer than an Earth day.",
    ],
  },
  {
    id: "jupiter", name: "Jupiter", hi: "बृहस्पति", kind: "planet", wiki: "Jupiter", color: "#d9a066", texture: T + "jupiter.jpg",
    diameterKm: 142_984, mass: 1898, gravity: 23.1, rotationH: 9.93, tiltDeg: 3.13,
    orbit: { a: 5.20260, e: 0.04849, i: 1.3033, L0: 34.3964, peri: 14.7539, node: 100.4644, periodD: 4332.59 },
    meanTempC: "−110 °C (cloud tops)", moons: "95+", atmosphere: "Hydrogen ≈ 90%, helium ≈ 10%", type: "Gas giant", discovered: "Known since antiquity",
    facts: [
      "Largest planet — more than twice as massive as all the other planets combined.",
      "The Great Red Spot is a storm wider than Earth that has raged for centuries.",
      "Shortest day of any planet: under 10 hours.",
    ],
  },
  {
    id: "saturn", name: "Saturn", hi: "शनि", kind: "planet", wiki: "Saturn", color: "#e3cf8f", texture: T + "saturn.jpg",
    diameterKm: 120_536, mass: 568, gravity: 9.0, rotationH: 10.66, tiltDeg: 26.73,
    orbit: { a: 9.55491, e: 0.05551, i: 2.4889, L0: 49.9543, peri: 92.4319, node: 113.6655, periodD: 10759.22 },
    meanTempC: "−140 °C (cloud tops)", moons: "274", atmosphere: "Hydrogen ≈ 96%, helium ≈ 3%", type: "Gas giant", discovered: "Known since antiquity",
    facts: [
      "Its rings are mostly ice chunks, spanning ≈ 280,000 km but often only ≈ 10 m thick.",
      "Least dense planet — on average less dense than water.",
      "Has the most known moons of any planet.",
    ],
  },
  {
    id: "uranus", name: "Uranus", hi: "अरुण (यूरेनस)", kind: "planet", wiki: "Uranus", color: "#8fd8e8", texture: T + "uranus.jpg",
    diameterKm: 51_118, mass: 86.8, gravity: 8.7, rotationH: -17.24, tiltDeg: 97.77,
    orbit: { a: 19.21845, e: 0.04630, i: 0.7732, L0: 313.2381, peri: 170.9642, node: 74.0954, periodD: 30688.5 },
    meanTempC: "−195 °C", moons: "29", atmosphere: "Hydrogen ≈ 83%, helium ≈ 15%, methane ≈ 2%", type: "Ice giant", discovered: "William Herschel, 1781",
    facts: [
      "Rolls around the Sun on its side — its axis is tilted about 98°.",
      "Methane in its atmosphere absorbs red light, giving the blue-green colour.",
      "Each pole gets about 42 years of continuous sunlight, then 42 years of darkness.",
    ],
  },
  {
    id: "neptune", name: "Neptune", hi: "वरुण (नेपच्यून)", kind: "planet", wiki: "Neptune", color: "#5b7cff", texture: T + "neptune.jpg",
    diameterKm: 49_528, mass: 102, gravity: 11.0, rotationH: 16.11, tiltDeg: 28.32,
    orbit: { a: 30.11039, e: 0.00899, i: 1.7700, L0: 304.8800, peri: 44.9714, node: 131.7217, periodD: 60195 },
    meanTempC: "−200 °C", moons: "16", atmosphere: "Hydrogen ≈ 80%, helium ≈ 19%, methane ≈ 1.5%", type: "Ice giant", discovered: "Le Verrier, Adams & Galle, 1846",
    facts: [
      "First planet found by mathematical prediction rather than by looking.",
      "Strongest winds in the Solar System — over 2,000 km/h.",
      "It completed its first full orbit since discovery in 2011.",
    ],
  },
  {
    id: "pluto", name: "Pluto", hi: "प्लूटो", kind: "dwarf", wiki: "Pluto", color: "#d9b38c", texture: T + "moon.jpg", tint: "#e8c9a8",
    diameterKm: 2_377, mass: 0.0130, gravity: 0.62, rotationH: -153.3, tiltDeg: 122.5,
    orbit: { a: 39.48168, e: 0.24883, i: 17.1417, L0: 238.9288, peri: 224.0668, node: 110.3035, periodD: 90560 },
    meanTempC: "−225 °C", moons: "5", atmosphere: "Thin nitrogen, methane, carbon monoxide", type: "Dwarf planet (Kuiper belt)", discovered: "Clyde Tombaugh, 1930",
    facts: [
      "Reclassified from planet to dwarf planet in 2006.",
      "NASA's New Horizons flew past in 2015 and found a heart-shaped nitrogen-ice plain (Tombaugh Regio).",
      "Its orbit is so eccentric that it is sometimes closer to the Sun than Neptune.",
    ],
  },

  // ---------------- moons (texture: Moon map tinted; real sizes, distances & periods)
  {
    id: "moon", name: "Moon", hi: "चंद्रमा", kind: "moon", parent: "earth", wiki: "Moon", color: "#d6d6d6", texture: T + "moon.jpg",
    diameterKm: 3_474, mass: 0.0735, gravity: 1.62, rotationH: 655.7, tiltDeg: 6.7, moonOrbit: { distKm: 384_400, periodD: 27.322, inclDeg: 5.1 },
    meanTempC: "−20 °C (−173 to 127 °C)", type: "Natural satellite", discovered: "—",
    facts: ["Always shows the same face to Earth (tidal locking).", "It is slowly moving away from Earth, about 3.8 cm per year.", "Twelve people walked on it between 1969 and 1972."],
  },
  { id: "phobos", name: "Phobos", hi: "फोबोस", kind: "moon", parent: "mars", wiki: "Phobos (moon)", color: "#a89a8a", texture: T + "moon.jpg", tint: "#b8a48f", diameterKm: 22.5, rotationH: 7.65, tiltDeg: 0, moonOrbit: { distKm: 9_376, periodD: 0.319 }, type: "Moon of Mars", discovered: "Asaph Hall, 1877", facts: ["Orbits Mars three times a day.", "It is spiralling inward and will break apart in about 50 million years."] },
  { id: "deimos", name: "Deimos", hi: "डीमोस", kind: "moon", parent: "mars", wiki: "Deimos (moon)", color: "#b3a493", texture: T + "moon.jpg", tint: "#c4b39c", diameterKm: 12.4, rotationH: 30.3, tiltDeg: 0, moonOrbit: { distKm: 23_463, periodD: 1.263 }, type: "Moon of Mars", discovered: "Asaph Hall, 1877", facts: ["One of the smallest known moons in the Solar System."] },
  { id: "io", name: "Io", hi: "आयो", kind: "moon", parent: "jupiter", wiki: "Io (moon)", color: "#f2d64b", texture: T + "moon.jpg", tint: "#f5dd6a", diameterKm: 3_643, rotationH: 42.5, tiltDeg: 0, moonOrbit: { distKm: 421_700, periodD: 1.769 }, type: "Galilean moon of Jupiter", discovered: "Galileo Galilei, 1610", facts: ["The most volcanically active body in the Solar System."] },
  { id: "europa", name: "Europa", hi: "यूरोपा", kind: "moon", parent: "jupiter", wiki: "Europa (moon)", color: "#e8dcc0", texture: T + "moon.jpg", tint: "#f0e4cc", diameterKm: 3_122, rotationH: 85.2, tiltDeg: 0, moonOrbit: { distKm: 671_034, periodD: 3.551 }, type: "Galilean moon of Jupiter", discovered: "Galileo Galilei, 1610", facts: ["A global salt-water ocean is thought to lie under its icy crust — a top target in the search for life."] },
  { id: "ganymede", name: "Ganymede", hi: "गैनिमीड", kind: "moon", parent: "jupiter", wiki: "Ganymede (moon)", color: "#bfb2a0", texture: T + "moon.jpg", tint: "#c8b9a6", diameterKm: 5_268, rotationH: 171.7, tiltDeg: 0, moonOrbit: { distKm: 1_070_412, periodD: 7.155 }, type: "Galilean moon of Jupiter", discovered: "Galileo Galilei, 1610", facts: ["Largest moon in the Solar System — bigger than the planet Mercury.", "The only moon known to have its own magnetic field."] },
  { id: "callisto", name: "Callisto", hi: "कैलिस्टो", kind: "moon", parent: "jupiter", wiki: "Callisto (moon)", color: "#8f8577", texture: T + "moon.jpg", tint: "#8c8070", diameterKm: 4_821, rotationH: 400.5, tiltDeg: 0, moonOrbit: { distKm: 1_882_709, periodD: 16.689 }, type: "Galilean moon of Jupiter", discovered: "Galileo Galilei, 1610", facts: ["One of the most heavily cratered surfaces in the Solar System."] },
  { id: "mimas", name: "Mimas", hi: "माइमस", kind: "moon", parent: "saturn", wiki: "Mimas (moon)", color: "#cfcfcf", texture: T + "moon.jpg", diameterKm: 396, rotationH: 22.6, tiltDeg: 0, moonOrbit: { distKm: 185_539, periodD: 0.942 }, type: "Moon of Saturn", discovered: "William Herschel, 1789", facts: ["Its giant Herschel crater makes it look like the Death Star."] },
  { id: "enceladus", name: "Enceladus", hi: "एन्सेलाडस", kind: "moon", parent: "saturn", wiki: "Enceladus", color: "#f4f8ff", texture: T + "moon.jpg", tint: "#f2f6ff", diameterKm: 504, rotationH: 32.9, tiltDeg: 0, moonOrbit: { distKm: 237_948, periodD: 1.370 }, type: "Moon of Saturn", discovered: "William Herschel, 1789", facts: ["Shoots geysers of water ice from a hidden ocean out of its south pole.", "One of the most reflective bodies in the Solar System."] },
  { id: "rhea", name: "Rhea", hi: "रिया", kind: "moon", parent: "saturn", wiki: "Rhea (moon)", color: "#d0cbc4", texture: T + "moon.jpg", diameterKm: 1_527, rotationH: 108.4, tiltDeg: 0, moonOrbit: { distKm: 527_108, periodD: 4.518 }, type: "Moon of Saturn", discovered: "Giovanni Cassini, 1672", facts: ["Saturn's second-largest moon."] },
  { id: "titan", name: "Titan", hi: "टाइटन", kind: "moon", parent: "saturn", wiki: "Titan (moon)", color: "#e8a64a", tint: "#e0a24e", diameterKm: 5_150, rotationH: 382.7, tiltDeg: 0, moonOrbit: { distKm: 1_221_870, periodD: 15.945 }, type: "Moon of Saturn", discovered: "Christiaan Huygens, 1655", facts: ["The only moon with a thick atmosphere.", "Has lakes and seas of liquid methane and ethane.", "The Huygens probe landed there in 2005."] },
  { id: "iapetus", name: "Iapetus", hi: "आयपेटस", kind: "moon", parent: "saturn", wiki: "Iapetus (moon)", color: "#a3968a", texture: T + "moon.jpg", tint: "#b0a090", diameterKm: 1_469, rotationH: 1903.9, tiltDeg: 0, moonOrbit: { distKm: 3_560_820, periodD: 79.32, inclDeg: 15 }, type: "Moon of Saturn", discovered: "Giovanni Cassini, 1671", facts: ["Two-toned: one hemisphere is dark as coal, the other bright as snow."] },
  { id: "miranda", name: "Miranda", hi: "मिरांडा", kind: "moon", parent: "uranus", wiki: "Miranda (moon)", color: "#c9c9c9", texture: T + "moon.jpg", diameterKm: 472, rotationH: 33.9, tiltDeg: 0, moonOrbit: { distKm: 129_390, periodD: 1.413 }, type: "Moon of Uranus", discovered: "Gerard Kuiper, 1948", facts: ["Has Verona Rupes, a cliff roughly 20 km high — among the tallest in the Solar System."] },
  { id: "ariel", name: "Ariel", hi: "एरियल", kind: "moon", parent: "uranus", wiki: "Ariel (moon)", color: "#d3d3d3", texture: T + "moon.jpg", diameterKm: 1_158, rotationH: 60.5, tiltDeg: 0, moonOrbit: { distKm: 191_020, periodD: 2.520 }, type: "Moon of Uranus", discovered: "William Lassell, 1851", facts: ["The brightest of Uranus's large moons."] },
  { id: "titania", name: "Titania", hi: "टाइटेनिया", kind: "moon", parent: "uranus", wiki: "Titania (moon)", color: "#c4bdb3", texture: T + "moon.jpg", diameterKm: 1_578, rotationH: 208.9, tiltDeg: 0, moonOrbit: { distKm: 435_910, periodD: 8.706 }, type: "Moon of Uranus", discovered: "William Herschel, 1787", facts: ["Largest moon of Uranus."] },
  { id: "oberon", name: "Oberon", hi: "ओबेरॉन", kind: "moon", parent: "uranus", wiki: "Oberon (moon)", color: "#b3a79a", texture: T + "moon.jpg", diameterKm: 1_523, rotationH: 323.1, tiltDeg: 0, moonOrbit: { distKm: 583_520, periodD: 13.463 }, type: "Moon of Uranus", discovered: "William Herschel, 1787", facts: ["Outermost of Uranus's major moons."] },
  { id: "triton", name: "Triton", hi: "ट्राइटन", kind: "moon", parent: "neptune", wiki: "Triton (moon)", color: "#e8d4d0", texture: T + "moon.jpg", tint: "#ecd8d4", diameterKm: 2_707, rotationH: 141.0, tiltDeg: 0, moonOrbit: { distKm: 354_759, periodD: -5.877, inclDeg: 157 }, type: "Moon of Neptune", discovered: "William Lassell, 1846", facts: ["Orbits backwards (retrograde) — probably a captured Kuiper-belt object.", "Has nitrogen geysers."] },
  { id: "charon", name: "Charon", hi: "शेरॉन", kind: "moon", parent: "pluto", wiki: "Charon (moon)", color: "#b8b0a8", texture: T + "moon.jpg", tint: "#bdb5ac", diameterKm: 1_212, rotationH: 153.3, tiltDeg: 0, moonOrbit: { distKm: 19_591, periodD: 6.387 }, type: "Moon of Pluto", discovered: "James Christy, 1978", facts: ["Half Pluto's size: Pluto and Charon orbit a point in the space between them."] },
];

export const BODY = Object.fromEntries(BODIES.map((b) => [b.id, b])) as Record<string, Body>;
export const MAIN_IDS = ["sun", "mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];
export const moonsOf = (id: string) => BODIES.filter((b) => b.parent === id);

/* ------------------------------------------------------------- Milky Way (galaxy mode) */

export type GalaxySpot = { id: string; name: string; hi: string; wiki: string; type: string; facts: [string, string][]; text: string[] };
export const GALAXY_SPOTS: Record<string, GalaxySpot> = {
  milkyway: {
    id: "milkyway", name: "Milky Way", hi: "आकाशगंगा (मिल्की वे)", wiki: "Milky Way", type: "Barred spiral galaxy",
    facts: [["Diameter", "≈ 100,000 light-years (disk)"], ["Stars", "≈ 100–400 billion"], ["Age", "≈ 13.6 billion years"], ["Thickness (thin disk)", "≈ 1,000 light-years"], ["Central black hole", "Sagittarius A* (≈ 4 million Suns)"], ["Nearest large galaxy", "Andromeda, ≈ 2.5 million light-years"]],
    text: ["We see it from inside, as a pale band across the night sky — that is the disk seen edge-on.", "The spiral-arm layout shown here is a simplified artist-style model: we cannot photograph our own galaxy from outside."],
  },
  sgra: {
    id: "sgra", name: "Galactic Center · Sagittarius A*", hi: "गैलेक्टिक केंद्र · सैजिटेरियस A*", wiki: "Sagittarius A*", type: "Supermassive black hole",
    facts: [["Mass", "≈ 4.3 million Suns"], ["Distance from the Sun", "≈ 26,000 light-years"], ["First image", "Event Horizon Telescope, 2022"]],
    text: ["Stars near the centre whip around it at thousands of km/s — that is how its mass was measured (Nobel Prize in Physics 2020)."],
  },
  solar: {
    id: "solar", name: "Sun — you are here", hi: "सूर्य — आप यहाँ हैं", wiki: "Solar System", type: "Our star, in the Orion Arm",
    facts: [["Distance from galactic centre", "≈ 26,000 light-years"], ["Speed around the galaxy", "≈ 230 km/s"], ["One galactic orbit ('galactic year')", "≈ 230 million years"], ["Location", "Orion–Cygnus Arm (a minor arm / spur)"]],
    text: ["The whole Solar System — out to Neptune — would be far smaller than a single pixel at this scale."],
  },
  arms: {
    id: "arms", name: "Spiral arms", hi: "सर्पिल भुजाएँ", wiki: "Spiral arm", type: "Star-forming regions",
    facts: [["Major arms", "Scutum–Centaurus and Perseus"], ["Minor arms", "Norma, Sagittarius, Orion spur…"]],
    text: ["Arms are density waves: regions where gas piles up and new, hot blue stars are born — that is why they look brighter and bluer."],
  },
};

/* ------------------------------------------------------------- orbital mechanics */

const J2000 = Date.UTC(2000, 0, 1, 12);
export const daysSinceJ2000 = (ms: number) => (ms - J2000) / 86_400_000;
export const dateFromDays = (d: number) => new Date(J2000 + d * 86_400_000);
const RAD = Math.PI / 180;

/** Heliocentric ecliptic position (AU) of a body with an `orbit`, `days` after J2000. */
export function heliocentric(o: Orbit, days: number): [number, number, number] {
  const n = 360 / o.periodD;
  const L = o.L0 + n * days;
  const M = ((L - o.peri) % 360) * RAD;
  const w = (o.peri - o.node) * RAD;
  const Om = o.node * RAD;
  const inc = o.i * RAD;
  let E = M + o.e * Math.sin(M);
  for (let k = 0; k < 6; k++) E -= (E - o.e * Math.sin(E) - M) / (1 - o.e * Math.cos(E));
  const xp = o.a * (Math.cos(E) - o.e);
  const yp = o.a * Math.sqrt(1 - o.e * o.e) * Math.sin(E);
  const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(Om), sO = Math.sin(Om), ci = Math.cos(inc), si = Math.sin(inc);
  const x = (cw * cO - sw * sO * ci) * xp + (-sw * cO - cw * sO * ci) * yp;
  const y = (cw * sO + sw * cO * ci) * xp + (-sw * sO + cw * cO * ci) * yp;
  const z = sw * si * xp + cw * si * yp;
  return [x, y, z];
}

export const fmtNum = (n: number, digits = 0) => n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: 0 });
export function fmtDuration(hours: number) {
  const h = Math.abs(hours);
  if (h < 48) return `${fmtNum(h, 1)} hours`;
  const d = h / 24;
  if (d < 800) return `${fmtNum(d, 1)} Earth days`;
  return `${fmtNum(d / 365.25, 1)} Earth years`;
}
export function fmtPeriodDays(days: number) {
  const d = Math.abs(days);
  if (d < 2) return `${fmtNum(d * 24, 1)} hours`;
  if (d < 800) return `${fmtNum(d, 1)} Earth days`;
  return `${fmtNum(d / 365.25, 1)} Earth years`;
}
