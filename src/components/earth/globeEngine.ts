/**
 * Three.js globe engine (framework-free). React owns the UI around it; this class owns the WebGL scene,
 * camera, picking, highlight overlay and the HTML label layer.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { geoEquirectangular, geoGraticule10, geoPath } from "d3-geo";
import type { MultiLineString, MultiPolygon, Polygon, Position } from "geojson";
import { findAt, type City, type Country, type Geo, type Place, type State, placeKey } from "./geo";

export type MapStyle = "satellite" | "daynight" | "political";
export type Layers = { borders: boolean; stateBorders: boolean; countryLabels: boolean; stateLabels: boolean; cityLabels: boolean; graticule: boolean; autoRotate: boolean };
export type Hover = { place: Place | null; lat: number; lon: number; x: number; y: number } | null;
export type EngineCallbacks = {
  onHover: (h: Hover) => void;
  onSelect: (p: Place | null) => void;
  onView: (v: { altitudeKm: number; zoom: number }) => void;
};

const R = 1;
const MIN_DIST = 1.02; // ≈130 km altitude — closer than this the 4K satellite texture is just blur
const MAX_DIST = 7;
const DEG = Math.PI / 180;

/** lat/lon (deg) → point on a sphere, matching THREE.SphereGeometry's equirectangular UVs. */
export function toVec(lat: number, lon: number, r = R, out = new THREE.Vector3()) {
  const phi = (90 - lat) * DEG;
  const theta = (lon + 180) * DEG;
  return out.set(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}
export function toLatLon(v: THREE.Vector3): [number, number] {
  const n = v.clone().normalize();
  const lat = 90 - Math.acos(THREE.MathUtils.clamp(n.y, -1, 1)) / DEG;
  let lon = Math.atan2(n.z, -n.x) / DEG - 180;
  if (lon < -180) lon += 360;
  return [lat, lon];
}

/** Approximate web-map zoom level for a camera distance (used for label thresholds). */
const zoomFor = (dist: number) => Math.log2(8 / Math.max(dist - R, 0.001));

function ringsOf(g: Polygon | MultiPolygon): Position[][] {
  return g.type === "Polygon" ? g.coordinates : g.coordinates.flat();
}
/** Line segment positions for polygon rings, lifted to radius r. Long edges are subdivided so they hug the sphere. */
function segmentsFor(rings: Position[][], r: number): Float32Array {
  const out: number[] = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), m = new THREE.Vector3();
  for (const ring of rings) {
    for (let i = 0; i < ring.length - 1; i++) {
      const p = ring[i]!, q = ring[i + 1]!;
      toVec(p[1]!, p[0]!, r, a);
      toVec(q[1]!, q[0]!, r, b);
      const steps = Math.max(1, Math.ceil(a.angleTo(b) / (2 * DEG)));
      let prev = a.clone();
      for (let s = 1; s <= steps; s++) {
        m.copy(a).lerp(b, s / steps).setLength(r);
        out.push(prev.x, prev.y, prev.z, m.x, m.y, m.z);
        prev = m.clone();
      }
    }
  }
  return new Float32Array(out);
}
function lineMesh(positions: Float32Array, color: number, opacity: number) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
}

/** Subsolar point for a date (simple astronomical approximation, good to ~1°). */
function sunLatLon(d: Date): [number, number] {
  const start = Date.UTC(d.getUTCFullYear(), 0, 0);
  const doy = (d.getTime() - start) / 86400000;
  const decl = -23.44 * Math.cos(((2 * Math.PI) / 365) * (doy + 10));
  const utcH = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
  let lon = (12 - utcH) * 15;
  if (lon > 180) lon -= 360;
  if (lon < -180) lon += 360;
  return [decl, lon];
}

const POLITICAL = ["#e8d6a8", "#c9dfae", "#f2c3a7", "#b9d3e6", "#e7b9cf", "#d8c9ec", "#f1e3a0", "#cfe6d8"];

type LabelItem = { key: string; text: string; cls: string; v: THREE.Vector3; prio: number; place: Place };
type Placed = { x0: number; y0: number; x1: number; y1: number; place: Place };

export class GlobeEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private earth: THREE.Mesh;
  private phong: THREE.MeshPhongMaterial;
  private dayNight: THREE.ShaderMaterial;
  private politicalMat: THREE.MeshPhongMaterial | null = null;
  private overlayCanvas = document.createElement("canvas");
  private overlayTex: THREE.CanvasTexture;
  private borders: THREE.LineSegments | null = null;
  private stateBorders: THREE.LineSegments | null = null;
  private graticule: THREE.LineSegments;
  private selOutline: LineSegments2 | null = null;
  private selMat = new LineMaterial({ color: 0xffd34d, linewidth: 2.2, transparent: true, depthTest: true });
  private light: THREE.DirectionalLight;
  private atmo: THREE.Mesh;
  private raf = 0;
  private ro: ResizeObserver;
  private disposed = false;
  private fly: { from: THREE.Vector3; to: THREE.Vector3; d0: number; d1: number; t0: number; ms: number } | null = null;
  private labelEls = new Map<string, HTMLDivElement>();
  private labelW = new Map<string, number>();
  private placed: Placed[] = [];
  private lastCam = new THREE.Matrix4();
  private labelsDirty = true;
  private hoverKey = "";
  private selected: Place | null = null;
  private hovered: Place | null = null;
  private down: { x: number; y: number; t: number } | null = null;
  private pendingMove: PointerEvent | null = null;
  private countries: Country[] = [];
  private states: State[] = [];
  private cities: City[] = [];
  private countryVecs: THREE.Vector3[] = [];
  private stateVecs: THREE.Vector3[] = [];
  private cityVecs: THREE.Vector3[] = [];
  private lang: "en" | "hi" = "en";
  private style: MapStyle = "satellite";
  layers: Layers = { borders: true, stateBorders: true, countryLabels: true, stateLabels: true, cityLabels: true, graticule: false, autoRotate: true };

  constructor(private host: HTMLElement, private labelHost: HTMLElement, private cb: EngineCallbacks) {
    const w = host.clientWidth || 800, h = host.clientHeight || 600;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, logarithmicDepthBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.setClearColor(0x02040a);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.touchAction = "none";

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.001, 100);
    this.camera.position.copy(toVec(30, 40, 3.2)); // start over Europe / India

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = MIN_DIST;
    this.controls.maxDistance = MAX_DIST;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.35;
    this.controls.addEventListener("start", () => { this.fly = null; this.setAutoRotate(false, true); });

    const loader = new THREE.TextureLoader();
    const day = loader.load("/textures/earth-day.jpg", () => (this.labelsDirty = true));
    day.colorSpace = THREE.SRGBColorSpace;
    day.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    const night = loader.load("/textures/earth-night.jpg");
    night.colorSpace = THREE.SRGBColorSpace;
    const bump = loader.load("/textures/earth-bump.png");

    this.phong = new THREE.MeshPhongMaterial({ map: day, bumpMap: bump, bumpScale: 2.5, specular: new THREE.Color(0x222833), shininess: 12 });
    this.dayNight = new THREE.ShaderMaterial({
      uniforms: { dayTex: { value: day }, nightTex: { value: night }, sunDir: { value: new THREE.Vector3(1, 0, 0) } },
      vertexShader: /* glsl */ `
        varying vec2 vUv; varying vec3 vNormal;
        #include <common>
        #include <logdepthbuf_pars_vertex>
        void main() { vUv = uv; vNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D dayTex; uniform sampler2D nightTex; uniform vec3 sunDir;
        varying vec2 vUv; varying vec3 vNormal;
        #include <logdepthbuf_pars_fragment>
        void main() {
          #include <logdepthbuf_fragment>
          float d = dot(normalize(vNormal), normalize(sunDir));
          float k = smoothstep(-0.12, 0.18, d);
          vec3 dayC = texture2D(dayTex, vUv).rgb * (0.35 + 0.75 * max(d, 0.0));
          vec3 nightC = texture2D(nightTex, vUv).rgb * 1.4 + vec3(0.01, 0.015, 0.03);
          gl_FragColor = vec4(mix(nightC, dayC, k), 1.0);
          #include <colorspace_fragment>
        }`,
    });

    this.earth = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 96), this.phong);
    this.scene.add(this.earth);

    // highlight overlay (hover + selection fill), redrawn on a 2D canvas only when they change
    this.overlayCanvas.width = 2048;
    this.overlayCanvas.height = 1024;
    this.overlayTex = new THREE.CanvasTexture(this.overlayCanvas);
    this.overlayTex.colorSpace = THREE.SRGBColorSpace;
    this.overlayTex.anisotropy = 8;
    const overlay = new THREE.Mesh(new THREE.SphereGeometry(R * 1.0006, 128, 96), new THREE.MeshBasicMaterial({ map: this.overlayTex, transparent: true, depthWrite: false }));
    overlay.renderOrder = 2;
    this.scene.add(overlay);

    // atmosphere glow
    const atmo = (this.atmo = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.12, 96, 64),
      new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vP;
          #include <common>
          #include <logdepthbuf_pars_vertex>
          void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vP = mv.xyz; gl_Position = projectionMatrix * mv;
          #include <logdepthbuf_vertex>
          }`,
        fragmentShader: /* glsl */ `varying vec3 vN; varying vec3 vP;
          #include <logdepthbuf_pars_fragment>
          void main(){
            #include <logdepthbuf_fragment>
            // back faces: 0 at the outer silhouette, rising towards the Earth's limb → soft halo
            float d = -dot(normalize(vN), normalize(-vP));
            float i = pow(clamp(d * 2.1, 0.0, 1.0), 3.0);
            gl_FragColor = vec4(0.35, 0.62, 1.0, 1.0) * i * 0.85; }`,
        side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
      }),
    ));
    this.scene.add(atmo);

    // stars
    const starPos = new Float32Array(4000 * 3);
    for (let i = 0; i < 4000; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(40 + Math.random() * 30);
      starPos.set([v.x, v.y, v.z], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    this.scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, sizeAttenuation: true, transparent: true, opacity: 0.8 })));

    // graticule
    const grat = geoGraticule10() as MultiLineString;
    this.graticule = lineMesh(segmentsFor(grat.coordinates, R * 1.001), 0x9fc3ff, 0.18);
    this.graticule.visible = false;
    this.scene.add(this.graticule);

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    this.light = new THREE.DirectionalLight(0xffffff, 1.7);
    this.scene.add(this.light);
    this.scene.add(this.light.target);

    const el = this.renderer.domElement;
    el.addEventListener("pointerdown", this.onDown);
    el.addEventListener("pointerup", this.onUp);
    el.addEventListener("pointermove", this.onMove);
    el.addEventListener("pointerleave", this.onLeave);
    el.addEventListener("dblclick", this.onDblClick);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.resize();
    this.updateSun();
    this.loop();
  }

  // ---------------------------------------------------------------- data

  setBase(countries: Country[], cities: City[]) {
    this.countries = countries;
    this.cities = cities;
    this.countryVecs = countries.map((c) => toVec(c.anchor[1], c.anchor[0]));
    this.cityVecs = cities.map((c) => toVec(c.lat, c.lon));
    const rings = countries.flatMap((c) => ringsOf(c.geometry));
    this.borders = lineMesh(segmentsFor(rings, R * 1.0012), 0xffffff, 0.55);
    this.borders.renderOrder = 3;
    this.borders.visible = this.layers.borders;
    this.scene.add(this.borders);
    if (this.style === "political") this.applyStyle();
    this.labelsDirty = true;
  }

  setStates(states: State[]) {
    this.states = states;
    this.stateVecs = states.map((s) => toVec(s.anchor[1], s.anchor[0]));
    const rings = states.flatMap((s) => ringsOf(s.geometry));
    this.stateBorders = lineMesh(segmentsFor(rings, R * 1.0009), 0xffd9a0, 0.4);
    this.stateBorders.renderOrder = 3;
    this.scene.add(this.stateBorders);
    this.labelsDirty = true;
  }

  // ---------------------------------------------------------------- public controls

  setLang(lang: "en" | "hi") {
    if (lang === this.lang) return;
    this.lang = lang;
    for (const el of this.labelEls.values()) el.remove();
    this.labelEls.clear();
    this.labelW.clear();
    this.labelsDirty = true;
  }

  setLayers(l: Partial<Layers>) {
    this.layers = { ...this.layers, ...l };
    if (this.borders) this.borders.visible = this.layers.borders;
    this.graticule.visible = this.layers.graticule;
    this.controls.autoRotate = this.layers.autoRotate;
    this.labelsDirty = true;
  }

  private setAutoRotate(on: boolean, fromUser = false) {
    if (this.layers.autoRotate === on) return;
    this.layers.autoRotate = on;
    this.controls.autoRotate = on;
    if (fromUser) this.onAutoRotateChange?.(on);
  }
  onAutoRotateChange?: (on: boolean) => void;

  setStyle(s: MapStyle) {
    this.style = s;
    this.applyStyle();
  }

  private applyStyle() {
    if (this.style === "satellite") this.earth.material = this.phong;
    else if (this.style === "daynight") { this.updateSun(); this.earth.material = this.dayNight; }
    else {
      if (!this.politicalMat && this.countries.length) this.politicalMat = new THREE.MeshPhongMaterial({ map: this.buildPolitical(), shininess: 4, specular: new THREE.Color(0x111111) });
      if (this.politicalMat) this.earth.material = this.politicalMat;
    }
  }

  private buildPolitical() {
    const c = document.createElement("canvas");
    c.width = 4096; c.height = 2048;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, c.height);
    g.addColorStop(0, "#1d4f7a"); g.addColorStop(0.5, "#2c6e9e"); g.addColorStop(1, "#1d4f7a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
    const path = geoPath(geoEquirectangular().scale(c.width / (2 * Math.PI)).translate([c.width / 2, c.height / 2]).precision(0.1), ctx);
    for (const f of this.countries) {
      ctx.beginPath();
      path(f);
      ctx.fillStyle = POLITICAL[((f.properties.mc ?? 1) - 1) % POLITICAL.length]!;
      ctx.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  private updateSun() {
    const [lat, lon] = sunLatLon(new Date());
    (this.dayNight.uniforms.sunDir!.value as THREE.Vector3).copy(toVec(lat, lon));
  }

  zoomBy(factor: number) {
    const d = this.camera.position.length();
    const nd = THREE.MathUtils.clamp(R + (d - R) * factor, MIN_DIST, MAX_DIST);
    this.flyTo(this.camera.position.clone().normalize(), nd, 450);
  }

  reset() {
    this.flyTo(toVec(30, 40).normalize(), 3.2, 1200);
  }

  /** Flies the camera to a place and (optionally) selects it. */
  focus(p: Place, select = true) {
    let lat: number, lon: number, dist: number;
    if (p.kind === "city") { lat = p.city.lat; lon = p.city.lon; dist = R + (p.city.pop > 3e6 ? 0.2 : 0.14); }
    else {
      const g: Geo<unknown> = p.kind === "country" ? p.country : p.state;
      [lon, lat] = g.anchor;
      dist = R + THREE.MathUtils.clamp((g.span / 50) * 1.35, p.kind === "state" ? 0.035 : 0.06, 2.3);
    }
    this.flyTo(toVec(lat, lon).normalize(), dist, 1400);
    if (select) this.select(p);
  }

  private flyTo(dir: THREE.Vector3, dist: number, ms: number) {
    this.setAutoRotate(false, true);
    const d0 = this.camera.position.length();
    this.fly = { from: this.camera.position.clone().normalize(), to: dir.clone().normalize(), d0, d1: dist, t0: performance.now(), ms };
  }

  select(p: Place | null) {
    this.selected = p;
    this.drawOverlay();
    if (this.selOutline) { this.scene.remove(this.selOutline); this.selOutline.geometry.dispose(); this.selOutline = null; }
    if (p && p.kind !== "city") {
      const g = p.kind === "country" ? p.country : p.state;
      const geo = new LineSegmentsGeometry().setPositions(segmentsFor(ringsOf(g.geometry), R * 1.0018));
      this.selOutline = new LineSegments2(geo, this.selMat);
      this.selOutline.renderOrder = 4;
      this.scene.add(this.selOutline);
    }
    this.labelsDirty = true;
    this.cb.onSelect(p);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.controls.dispose();
    const el = this.renderer.domElement;
    el.removeEventListener("pointerdown", this.onDown);
    el.removeEventListener("pointerup", this.onUp);
    el.removeEventListener("pointermove", this.onMove);
    el.removeEventListener("pointerleave", this.onLeave);
    el.removeEventListener("dblclick", this.onDblClick);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const mat of mats) {
        for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose();
        mat.dispose();
      }
    });
    this.selMat.dispose();
    this.renderer.dispose();
    el.remove();
    for (const l of this.labelEls.values()) l.remove();
  }

  // ---------------------------------------------------------------- picking

  private ndc = new THREE.Vector2();
  private ray = new THREE.Raycaster();
  private sphere = new THREE.Sphere(new THREE.Vector3(), R);

  private latLonAt(x: number, y: number): [number, number] | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.ndc.set(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
    this.ray.setFromCamera(this.ndc, this.camera);
    const hit = this.ray.ray.intersectSphere(this.sphere, new THREE.Vector3());
    return hit ? toLatLon(hit) : null;
  }

  private zoom() { return zoomFor(this.camera.position.length()); }
  private statesActive() { return this.states.length > 0 && this.zoom() >= 3.3; }

  /** What is under the cursor: a city label, else a state (when zoomed in), else a country. */
  private pick(clientX: number, clientY: number): { place: Place | null; lat: number; lon: number } | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const x = clientX - rect.left, y = clientY - rect.top;
    for (const p of this.placed) if (p.place.kind === "city" && x >= p.x0 - 4 && x <= p.x1 + 4 && y >= p.y0 - 4 && y <= p.y1 + 4) {
      return { place: p.place, lat: p.place.city.lat, lon: p.place.city.lon };
    }
    const ll = this.latLonAt(clientX, clientY);
    if (!ll) return null;
    const [lat, lon] = ll;
    if (this.statesActive()) {
      const s = findAt(this.states, lon, lat);
      if (s) return { place: { kind: "state", state: s }, lat, lon };
    }
    const c = findAt(this.countries, lon, lat);
    return { place: c ? { kind: "country", country: c } : null, lat, lon };
  }

  private onDown = (e: PointerEvent) => { this.down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  private onUp = (e: PointerEvent) => {
    const d = this.down;
    this.down = null;
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5 || performance.now() - d.t > 600) return;
    const hit = this.pick(e.clientX, e.clientY);
    this.select(hit?.place ?? null);
  };
  private onDblClick = (e: MouseEvent) => {
    const hit = this.pick(e.clientX, e.clientY);
    if (hit?.place) this.focus(hit.place);
  };
  private onMove = (e: PointerEvent) => { this.pendingMove = e; };
  private onLeave = () => {
    this.pendingMove = null;
    this.setHover(null);
    this.cb.onHover(null);
  };

  private handleMove() {
    const e = this.pendingMove;
    if (!e) return;
    this.pendingMove = null;
    if (this.down && Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 5) { this.cb.onHover(null); this.setHover(null); return; }
    const hit = this.pick(e.clientX, e.clientY);
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.setHover(hit?.place ?? null);
    this.renderer.domElement.style.cursor = hit?.place ? "pointer" : "grab";
    this.cb.onHover(hit ? { place: hit.place, lat: hit.lat, lon: hit.lon, x: e.clientX - rect.left, y: e.clientY - rect.top } : null);
  }

  private setHover(p: Place | null) {
    const k = p ? placeKey(p) : "";
    if (k === this.hoverKey) return;
    this.hoverKey = k;
    this.hovered = p;
    this.drawOverlay();
  }

  private drawOverlay() {
    const c = this.overlayCanvas, ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);
    const path = geoPath(geoEquirectangular().scale(c.width / (2 * Math.PI)).translate([c.width / 2, c.height / 2]).precision(0.1), ctx);
    const paint = (p: Place | null, fill: string, stroke: string | null) => {
      if (!p || p.kind === "city") return;
      ctx.beginPath();
      path(p.kind === "country" ? p.country : p.state);
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
    };
    const sameAsSel = this.selected && this.hovered && placeKey(this.selected) === placeKey(this.hovered);
    paint(this.selected, "rgba(255, 196, 0, 0.30)", null);
    if (!sameAsSel) paint(this.hovered, "rgba(120, 190, 255, 0.28)", "rgba(190, 225, 255, 0.9)");
    this.overlayTex.needsUpdate = true;
  }

  // ---------------------------------------------------------------- frame loop

  private resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.selMat.resolution.set(w, h);
    this.labelsDirty = true;
  }

  private sunTick = 0;
  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();

    if (this.fly) {
      const f = this.fly;
      const t = Math.min(1, (now - f.t0) / f.ms);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const dir = new THREE.Vector3().copy(f.from);
      const ang = f.from.angleTo(f.to);
      if (ang > 1e-5) {
        const axis = new THREE.Vector3().crossVectors(f.from, f.to).normalize();
        if (axis.lengthSq() < 1e-8) axis.set(0, 1, 0);
        dir.applyAxisAngle(axis, ang * e);
      }
      // rise up a little in the middle of long flights
      const hop = Math.sin(Math.PI * e) * Math.min(ang, 1.5) * 0.6;
      const dist = THREE.MathUtils.lerp(f.d0, f.d1, e) + hop;
      this.camera.position.copy(dir.multiplyScalar(dist));
      this.camera.lookAt(0, 0, 0);
      if (t >= 1) this.fly = null;
    }

    // slower, finer rotation near the surface
    const dist = this.camera.position.length();
    this.controls.rotateSpeed = THREE.MathUtils.clamp((dist - R) * 0.55, 0.03, 1);
    this.controls.zoomSpeed = THREE.MathUtils.clamp((dist - R) * 0.6 + 0.4, 0.5, 1.2);
    this.controls.update();
    this.atmo.visible = this.camera.position.length() > R * 1.16;

    // light follows the camera (slightly offset) so the side you look at is always lit
    this.light.position.copy(this.camera.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.5).add(new THREE.Vector3(0, 1.2, 0));

    if (now - this.sunTick > 30000) { this.sunTick = now; this.updateSun(); }

    if (this.stateBorders) {
      const z = this.zoom();
      this.stateBorders.visible = this.layers.stateBorders && z >= 2.6;
      (this.stateBorders.material as THREE.LineBasicMaterial).opacity = THREE.MathUtils.clamp((z - 2.6) * 0.35, 0, 0.55);
    }

    this.handleMove();
    this.renderer.render(this.scene, this.camera);

    if (this.labelsDirty || !this.lastCam.equals(this.camera.matrixWorld)) {
      this.lastCam.copy(this.camera.matrixWorld);
      this.labelsDirty = false;
      this.updateLabels();
      this.cb.onView({ altitudeKm: (dist - R) * 6371, zoom: this.zoom() });
    }
  };

  // ---------------------------------------------------------------- labels

  private tmp = new THREE.Vector3();

  private updateLabels() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    const camDist = this.camera.position.length();
    const camDir = this.camera.position.clone().normalize();
    const horizon = R / camDist + 0.015;
    const z = this.zoom();
    const items: LabelItem[] = [];
    const hi = this.lang === "hi";
    const selKey = this.selected ? placeKey(this.selected) : "";

    if (this.layers.countryLabels) {
      this.countries.forEach((c, i) => {
        const v = this.countryVecs[i]!;
        if (v.dot(camDir) < horizon) return;
        const p = c.properties;
        const key = `c:${p.a3}`;
        if (p.ml > z + 1.4 && key !== selKey) return;
        const big = p.ml <= 3;
        items.push({ key, text: (hi && p.hi) || p.name, cls: big ? "gl-country gl-big" : "gl-country", v, prio: p.ml - (key === selKey ? 100 : 0) + (z > 5.5 ? 2.5 : 0), place: { kind: "country", country: c } });
      });
    }
    if (this.layers.stateLabels && this.states.length && z >= 3) {
      // Natural Earth's per-country min_label is inconsistent (India 4.6, Germany 6.6, France 8+), so a state
      // is labelled once it is big enough on screen; larger states win label collisions.
      const pxPerRad = h / (2 * Math.tan((this.camera.fov * DEG) / 2)) / Math.max(camDist - R, 0.001);
      this.states.forEach((s, i) => {
        const v = this.stateVecs[i]!;
        const p = s.properties;
        const key = `s:${p.iso ?? p.name}:${p.a3}`;
        const spanPx = s.span * DEG * pxPerRad;
        if (spanPx < 55 && key !== selKey) return;
        if (v.dot(camDir) < horizon) return;
        items.push({ key, text: (hi && p.hi) || p.name, cls: "gl-state", v, prio: 6.2 - Math.min(3.2, spanPx / 120) - (key === selKey ? 100 : 0), place: { kind: "state", state: s } });
      });
    }
    if (this.layers.cityLabels) {
      const maxRank = (z - 1.6) * 1.6;
      this.cities.forEach((c, i) => {
        const effRank = c.rank - (c.cap === 1 ? 2.5 : c.cap === 2 ? 0.8 : 0);
        const key = `t:${c.id}`;
        if (effRank > maxRank && key !== selKey) return;
        const v = this.cityVecs[i]!;
        if (v.dot(camDir) < horizon) return;
        items.push({ key, text: c.name, cls: c.cap === 1 ? "gl-city gl-cap" : c.cap === 2 ? "gl-city gl-cap2" : "gl-city", v, prio: effRank + 1.2 - Math.log10(c.pop + 10) * 0.15 - (key === selKey ? 100 : 0), place: { kind: "city", city: c } });
      });
    }

    items.sort((a, b) => a.prio - b.prio);
    if (items.length > 1500) items.length = 1500;
    const placed: Placed[] = [];
    const used = new Set<string>();
    const MAX = 260;
    for (const it of items) {
      if (placed.length >= MAX) break;
      this.tmp.copy(it.v).project(this.camera);
      const x = (this.tmp.x * 0.5 + 0.5) * w, y = (-this.tmp.y * 0.5 + 0.5) * h;
      if (x < -50 || x > w + 50 || y < -20 || y > h + 20) continue;
      const el = this.labelEl(it);
      const lw = this.labelW.get(it.key) ?? it.text.length * 7;
      const isCity = it.place.kind === "city";
      // city labels sit to the right of their dot; others are centred on the anchor
      const x0 = isCity ? x - 5 : x - lw / 2, x1 = isCity ? x + lw : x + lw / 2;
      const lh = it.cls.includes("gl-big") ? 18 : 15;
      const y0 = y - lh / 2, y1 = y + lh / 2;
      if (placed.some((p) => x0 < p.x1 + 3 && x1 > p.x0 - 3 && y0 < p.y1 + 1 && y1 > p.y0 - 1)) continue;
      placed.push({ x0, y0, x1, y1, place: it.place });
      used.add(it.key);
      const facing = it.v.dot(camDir);
      el.style.opacity = String(THREE.MathUtils.clamp((facing - horizon) * 12, 0, 1));
      el.style.transform = isCity ? `translate(${(x - 4).toFixed(1)}px, ${(y - lh / 2).toFixed(1)}px)` : `translate(${(x - lw / 2).toFixed(1)}px, ${(y - lh / 2).toFixed(1)}px)`;
      el.classList.toggle("gl-selected", it.key === selKey);
      el.style.display = "";
    }
    for (const [k, el] of this.labelEls) if (!used.has(k)) el.style.display = "none";
    this.placed = placed;
  }

  private labelEl(it: LabelItem) {
    let el = this.labelEls.get(it.key);
    if (!el) {
      el = document.createElement("div");
      el.className = `gl-label ${it.cls}`;
      if (it.place.kind === "city") {
        const dot = document.createElement("span");
        dot.className = "gl-dot";
        el.appendChild(dot);
      }
      el.appendChild(document.createTextNode(it.text));
      this.labelHost.appendChild(el);
      this.labelEls.set(it.key, el);
      this.labelW.set(it.key, el.offsetWidth || it.text.length * 7);
    }
    return el;
  }
}
