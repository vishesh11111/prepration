/**
 * Three.js engine for the human-body explorer, built on real anatomical meshes (Z-Anatomy / BodyParts3D, ≈ 3,400
 * structures) loaded per body system. Adds the animated processes: digestion and water journeys traced through
 * the real organs, plus modelled conception, pregnancy growth and delivery.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { P, PATHS, buildBody, buildFemaleParts, buildFetus, glassMaterial, organMat, tubeVar, type Part } from "./bodyModel";
import { LAYERS, MALE_ONLY, colorOf, layerOf, organOf, type FileId, type Layer } from "./anatomyData";
import { weekData, type Sex } from "./content";

export type Mode = "explore" | "food" | "water" | "conception" | "pregnancy" | "delivery";
export type Region = "full" | "head" | "chest" | "abdomen" | "pelvis";
export type Pick = { kind: "part"; key: string; raw: string; file: FileId; layer: Layer; organ: string | null } | { kind: "organ"; id: string };
export type AnatomyCallbacks = {
  onSelect: (p: Pick | null) => void;
  onHover: (h: { label: string; x: number; y: number } | null) => void;
  onProgress: (t: number) => void;
  onLoad: (status: Partial<Record<FileId, number>>) => void;
};
type Entry = { mesh: THREE.Mesh; key: string; raw: string; file: FileId; layer: Layer; organ: string | null; base: THREE.Material };

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const smooth = (a: number, b: number, x: number) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** The modelled female organs sit behind the real (male-scan) bladder: shift them into the real pelvis. */
const FEMALE_OFFSET = V(0, 0.005, -0.048);
const REGIONS: Record<Region, { target: THREE.Vector3; offset: THREE.Vector3 }> = {
  full: { target: V(0, 0.88, 0), offset: V(0.75, 0.3, 3.0) },
  head: { target: V(0, 1.6, 0.01), offset: V(0.2, 0.05, 0.55) },
  chest: { target: V(0, 1.28, 0.02), offset: V(0.25, 0.08, 0.75) },
  abdomen: { target: V(0, 1.06, 0.02), offset: V(0.25, 0.08, 0.72) },
  pelvis: { target: V(0, 0.87, 0.0), offset: V(0.16, 0.06, 0.5) },
};
const MODE_CAM: Record<Mode, { target: THREE.Vector3; offset: THREE.Vector3 }> = {
  explore: REGIONS.full,
  food: { target: V(0, 1.18, 0.02), offset: V(0.32, 0.08, 1.0) },
  water: { target: V(0, 1.12, 0), offset: V(0.32, 0.08, 1.1) },
  conception: { target: V(0, 0.885, -0.035), offset: V(0.05, 0.08, 0.32) },
  pregnancy: { target: V(0, 0.98, 0.02), offset: V(0.65, 0.1, 0.75) },
  delivery: { target: V(0, 0.93, 0.04), offset: V(0.8, 0.12, 0.9) },
};

/** Ordered path segments with global time ranges. */
class Track {
  private segs: { t0: number; t1: number; curve: THREE.CatmullRomCurve3 }[] = [];
  add(t0: number, t1: number, pts: THREE.Vector3[]) { if (pts.length >= 2) this.segs.push({ t0, t1, curve: new THREE.CatmullRomCurve3(pts) }); return this; }
  get ok() { return this.segs.length > 0; }
  at(t: number, out = new THREE.Vector3()) {
    const s = this.segs.find((x) => t <= x.t1) ?? this.segs[this.segs.length - 1];
    if (!s) return out.set(0, 1, 0);
    return s.curve.getPointAt(THREE.MathUtils.clamp((t - s.t0) / (s.t1 - s.t0), 0, 1), out);
  }
}

/* ------------------------------------------------------------------ paths through real meshes */

function worldPoints(m: THREE.Mesh, maxN = 6000) {
  const p = m.geometry.attributes.position!;
  const step = Math.max(1, Math.floor(p.count / maxN));
  const out: THREE.Vector3[] = [];
  m.updateWorldMatrix(true, false);
  for (let i = 0; i < p.count; i += step) out.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld));
  return out;
}
const centerOf = (m: THREE.Object3D) => new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());
const nearest = (pts: THREE.Vector3[], q: THREE.Vector3) => pts.reduce((b, p) => (p.distanceToSquared(q) < b.distanceToSquared(q) ? p : b), pts[0]!).clone();

/** Centre line of a roughly straight tube: mean of vertices in slices along one axis. */
function centerline(m: THREE.Mesh, axis: "x" | "y", descending: boolean, slices = 14) {
  const pts = worldPoints(m);
  let lo = Infinity, hi = -Infinity;
  for (const p of pts) { lo = Math.min(lo, p[axis]); hi = Math.max(hi, p[axis]); }
  const acc = Array.from({ length: slices }, () => ({ s: new THREE.Vector3(), n: 0 }));
  for (const p of pts) { const i = Math.min(slices - 1, Math.floor(((p[axis] - lo) / (hi - lo + 1e-9)) * slices)); acc[i]!.s.add(p); acc[i]!.n++; }
  const line = acc.filter((a) => a.n > 3).map((a) => a.s.divideScalar(a.n));
  return descending ? line.reverse() : line;
}

/** Path through a coiled/curved organ: voxel centroids chained from start to end, then smoothed. */
function wander(m: THREE.Mesh, start: THREE.Vector3, end: THREE.Vector3, voxel = 0.022) {
  const cells = new Map<string, { s: THREE.Vector3; n: number }>();
  for (const p of worldPoints(m, 9000)) {
    const k = `${Math.floor(p.x / voxel)},${Math.floor(p.y / voxel)},${Math.floor(p.z / voxel)}`;
    const c = cells.get(k) ?? { s: new THREE.Vector3(), n: 0 };
    c.s.add(p); c.n++; cells.set(k, c);
  }
  const nodes = [...cells.values()].map((c) => c.s.divideScalar(c.n));
  const used = new Array(nodes.length).fill(false);
  const path = [start.clone()];
  let cur = start.clone();
  for (let step = 0; step < nodes.length; step++) {
    let bi = -1, bd = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      if (used[i]) continue;
      const d = nodes[i]!.distanceTo(cur) + 0.15 * nodes[i]!.distanceTo(end); // near neighbours, gently biased to the exit
      if (d < bd) { bd = d; bi = i; }
    }
    if (bi < 0) break;
    used[bi] = true;
    cur = nodes[bi]!;
    path.push(cur.clone());
    if (cur.distanceTo(end) < voxel * 1.2 && step > nodes.length * 0.6) break;
  }
  path.push(end.clone());
  for (let k = 0; k < 2; k++) for (let i = 1; i < path.length - 1; i++) path[i] = path[i - 1]!.clone().add(path[i]!).add(path[i + 1]!).multiplyScalar(1 / 3);
  return path;
}

export class AnatomyEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private loader = new GLTFLoader();
  private raf = 0;
  private ro: ResizeObserver;
  private disposed = false;
  private last = performance.now();
  private time = 0;

  // real meshes
  private entries: Entry[] = [];
  private byKey = new Map<string, Entry>();
  private byRaw = new Map<string, Entry>();
  private loaded = new Set<FileId>();
  private loading = new Set<FileId>();
  private status: Partial<Record<FileId, number>> = {};
  private mats = new Map<string, THREE.MeshStandardMaterial>();
  private ghosts = new Map<THREE.Material, THREE.MeshStandardMaterial>();
  private hlStrong = new Map<THREE.Material, THREE.MeshStandardMaterial>();
  private hlSoft = new Map<THREE.Material, THREE.MeshStandardMaterial>();
  private skinMat = glassMaterial("#e9b896");
  private organCenters = new Map<string, THREE.Vector3>();
  private heartPivot = new THREE.Group();
  private lungPivot = new THREE.Group();
  private bladderPivot: THREE.Group | null = null;

  // modelled parts (female organs, female outline, pregnancy)
  private femaleRoot = new THREE.Group();
  private fem: Part[] = [];
  private femById = new Map<string, Part>();
  private femaleBody: THREE.Group;
  private femaleGlass = glassMaterial("#f2c2aa");
  private belly: THREE.Mesh;

  // state
  private sex: Sex = "male";
  private mode: Mode = "explore";
  private layers = new Set<Layer>(LAYERS.filter((l) => l.on).map((l) => l.id));
  private skin = 0.25;
  private isolate = false;
  private selected: Pick | null = null;
  private hoverKey: string | null = null;
  private fly: { t0: number; fromT: THREE.Vector3; fromP: THREE.Vector3; toT: THREE.Vector3; toP: THREE.Vector3; ms: number } | null = null;

  // processes
  private t = 0;
  private playing = false;
  private speed = 1;
  private progressTick = 0;
  private fx = new THREE.Group();
  private bolus: THREE.Mesh;
  private trail: THREE.Mesh[] = [];
  private nutrients: { m: THREE.Mesh; from: THREE.Vector3; born: number }[] = [];
  private drops: THREE.Mesh[] = [];
  private foodTrack: Track | null = null;
  private waterTracks: Track[] | null = null;
  private waterSex: Sex | null = null;
  private liverPoint = V(-0.02, 1.19, 0.03);
  private concFx = new THREE.Group();
  private egg: THREE.Mesh;
  private sperm: { g: THREE.Group; speed: number; cut: number; phase: number; track: Track }[] = [];
  private zygote = new THREE.Group();
  private zygoteHalo: THREE.Sprite;
  private flash: THREE.Sprite;

  // pregnancy
  private preg = new THREE.Group();
  private pUterus: THREE.Mesh;
  private pSac: THREE.Mesh;
  private placenta: THREE.Mesh;
  private cord: THREE.Mesh | null = null;
  private fetus: THREE.Group | null = null;
  private fetusWeek = -1;
  private week = 20;
  private fetusScale = 1;
  private dilRing: THREE.Mesh;
  private incision: THREE.Mesh;
  private stage = 0;
  private uterusR = V(0.04, 0.04, 0.03);
  private uterusC = V(0, 0.9, 0.015);
  private frame = 0;

  // labels
  private labelEls = new Map<string, HTMLDivElement>();
  private labelNames: Record<string, string> = {};
  private partLabel = "";
  private labelsOn = true;
  /** Set by the UI: readable name for a hovered structure. */
  hoverLabel: (key: string | null, id: string | null) => string = () => "";

  constructor(private host: HTMLElement, private labelHost: HTMLElement, private cb: AnatomyCallbacks) {
    const w = host.clientWidth || 800, h = host.clientHeight || 600;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // thousands of meshes: keep fill-rate sane
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    host.appendChild(this.renderer.domElement);
    Object.assign(this.renderer.domElement.style, { display: "block", touchAction: "none" });
    this.loader.setMeshoptDecoder(MeshoptDecoder);

    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.005, 50);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 0.05;
    this.controls.maxDistance = 6;
    this.controls.screenSpacePanning = true;
    this.controls.addEventListener("start", () => { this.fly = null; });
    this.controls.target.copy(REGIONS.full.target);
    this.camera.position.copy(REGIONS.full.target).add(REGIONS.full.offset);

    // studio lighting: soft key, cool rim, warm fill (reads wet organ surfaces well)
    this.scene.add(new THREE.HemisphereLight(0xe8eeff, 0x2a2026, 1.0));
    const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(1.5, 2.5, 2.5); this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x9cc0ff, 1.6); rim.position.set(-2, 1.6, -2.2); this.scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffe0cc, 0.8); fill.position.set(-1.6, 0.4, 1.6); this.scene.add(fill);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(0.75, 64), new THREE.MeshBasicMaterial({ color: 0x6fa8ff, transparent: true, opacity: 0.07 }));
    floor.rotation.x = -Math.PI / 2; this.scene.add(floor);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.73, 0.75, 96), new THREE.MeshBasicMaterial({ color: 0x8fc0ff, transparent: true, opacity: 0.35 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.001; this.scene.add(ring);
    this.scene.add(this.heartPivot, this.lungPivot);

    // modelled female parts live in an offset group so they sit inside the real pelvis
    this.femaleRoot.position.copy(FEMALE_OFFSET);
    this.scene.add(this.femaleRoot);
    this.fem = buildFemaleParts();
    for (const p of this.fem) { this.femaleRoot.add(p.group); this.femById.set(p.id, p); }
    this.femaleBody = buildBody("female", this.femaleGlass);
    this.scene.add(this.femaleBody);
    this.belly = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), this.femaleGlass);
    this.belly.renderOrder = 10;
    this.femaleBody.add(this.belly);

    // food & water fx (drawn on top so they stay visible inside the organs)
    this.scene.add(this.fx);
    this.bolus = new THREE.Mesh(new THREE.SphereGeometry(0.01, 20, 14), new THREE.MeshStandardMaterial({ color: 0xb8793a, roughness: 0.7, emissive: 0x4a2200, depthTest: false }));
    this.bolus.renderOrder = 20;
    this.fx.add(this.bolus);
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffb36b, transparent: true, opacity: 0.6, depthTest: false })); m.renderOrder = 19; this.trail.push(m); this.fx.add(m); }
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 8), new THREE.MeshStandardMaterial({ color: 0x3aa8ff, emissive: 0x0b5bd0, emissiveIntensity: 0.8, roughness: 0.1, depthTest: false })); m.renderOrder = 20; this.drops.push(m); this.fx.add(m); }

    // conception fx (inside the offset female group)
    this.femaleRoot.add(this.concFx);
    this.egg = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 24, 16), new THREE.MeshStandardMaterial({ color: 0xfff1e8, emissive: 0xff9fb8, emissiveIntensity: 0.6, roughness: 0.3, depthTest: false }));
    this.egg.renderOrder = 21;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex("255,190,210"), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(0.016); this.egg.add(halo);
    this.concFx.add(this.egg);
    const spermMat = new THREE.MeshStandardMaterial({ color: 0xe8f4ff, emissive: 0x6aa8ff, emissiveIntensity: 0.6, depthTest: false });
    const tailMat = new THREE.LineBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.85, depthTest: false });
    const spermTrack = (side: number) => new Track().add(0, 1, [V(0, 0.778, 0.034), V(0, 0.81, 0.026), V(0, 0.84, 0.018), P.cervix, V(0, 0.885, 0.012), V(side * 0.012, 0.915, 0.01), ...(side > 0 ? PATHS.tubeL : PATHS.tubeR).slice(0, 2), side > 0 ? P.ampullaL : V(-0.052, 0.934, 0.008)]);
    const tracks = [spermTrack(-1), spermTrack(1)];
    for (let i = 0; i < 110; i++) {
      const g = new THREE.Group();
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.0011, 8, 6), spermMat); head.scale.set(1, 1, 1.5); head.renderOrder = 21; g.add(head);
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 8 }, (_, k) => V(0, 0, -0.0012 - k * 0.0011))), tailMat);
      line.renderOrder = 21; g.add(line);
      const side = i === 0 ? 1 : Math.random() < 0.5 ? 1 : -1;
      const cut = i === 0 ? 1 : Math.random() < 0.12 ? 0.9 + Math.random() * 0.1 : 0.15 + Math.random() * 0.7;
      this.sperm.push({ g, speed: i === 0 ? 1 : 0.7 + Math.random() * 0.55, cut, phase: Math.random() * 10, track: tracks[side > 0 ? 1 : 0]! });
      this.concFx.add(g);
    }
    this.concFx.add(this.zygote);
    this.zygoteHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex("255,190,215"), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    this.zygoteHalo.scale.setScalar(0.02);
    this.concFx.add(this.zygoteHalo);
    this.flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex("255,240,160"), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    this.concFx.add(this.flash);

    // pregnancy
    this.pUterus = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), organMat("#d9637c", { opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, roughness: 0.5 }));
    this.pUterus.userData.part = "pregUterus";
    this.pSac = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0x9fd6ff, transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false }));
    this.pSac.userData.part = "amnion";
    this.placenta = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40), organMat("#9a2236", { roughness: 0.6 }));
    this.placenta.userData.part = "placenta";
    this.dilRing = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 10, 40), new THREE.MeshBasicMaterial({ color: 0xffd34d }));
    this.dilRing.rotation.x = Math.PI / 2;
    this.dilRing.position.copy(P.cervix);
    this.incision = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 40, 1.0), new THREE.MeshBasicMaterial({ color: 0xff3355 }));
    this.preg.add(this.pUterus, this.pSac, this.placenta, this.dilRing, this.incision);
    this.femaleRoot.add(this.preg);

    const el = this.renderer.domElement;
    el.addEventListener("pointerdown", this.onDown);
    el.addEventListener("pointerup", this.onUp);
    el.addEventListener("pointermove", this.onMove);
    el.addEventListener("pointerleave", this.onLeave);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);
    this.ensureFiles();
    this.applyVisibility();
    this.loop();
  }

  private glowTex(rgb: string) {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d")!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.35, `rgba(${rgb},0.35)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  // ------------------------------------------------------------------ materials & loading

  private material(layer: Layer, raw: string): THREE.Material {
    if (layer === "skin") return this.skinMat;
    const color = colorOf(layer, raw);
    const k = `${layer}:${color}`;
    let m = this.mats.get(k);
    if (!m) {
      // MeshStandard (not Physical): with ~3,400 meshes on screen, clearcoat/sheen cost too much on ordinary GPUs.
      // Low roughness gives organs their moist sheen; bone and cartilage stay matte.
      const membrane = layer === "membranes";
      m = new THREE.MeshStandardMaterial({
        color, metalness: 0,
        roughness: layer === "skeletal" ? 0.68 : layer === "joints" ? 0.55 : layer === "muscular" ? 0.48 : layer === "fascia" ? 0.6 : layer === "nerves" ? 0.5 : 0.34,
        transparent: membrane, opacity: membrane ? 0.35 : 1, depthWrite: !membrane,
      });
      this.mats.set(k, m);
    }
    return m;
  }
  private ghostOf(m: THREE.Material, op: number) {
    let g = this.ghosts.get(m);
    if (!g) { g = (m as THREE.MeshStandardMaterial).clone(); g.transparent = true; g.depthWrite = false; this.ghosts.set(m, g); }
    g.opacity = op;
    return g;
  }
  private hlOf(m: THREE.Material, strong: boolean) {
    const map = strong ? this.hlStrong : this.hlSoft;
    let h = map.get(m);
    if (!h) { h = (m as THREE.MeshStandardMaterial).clone(); h.emissive = new THREE.Color(strong ? 0x7a4210 : 0x3a2a18); map.set(m, h); }
    return h;
  }

  private filesNeeded(): FileId[] {
    if (this.mode === "explore") return [...new Set(LAYERS.filter((l) => this.layers.has(l.id)).map((l) => l.file))];
    const base: FileId[] = ["visceral", "skeletal", "skin"];
    if (this.mode === "water" || this.mode === "food") base.push("cardio");
    return base;
  }
  private ensureFiles() { for (const f of this.filesNeeded()) this.loadFile(f); }

  private loadFile(file: FileId) {
    if (this.loaded.has(file) || this.loading.has(file)) return;
    this.loading.add(file);
    this.status[file] = 0;
    this.cb.onLoad({ ...this.status });
    this.loader.load(`/models/anatomy/${file}.glb`, (gltf) => {
      if (this.disposed) return;
      const root = gltf.scene;
      root.updateMatrixWorld(true);
      const meshes: THREE.Mesh[] = [];
      root.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh); });
      for (const mesh of meshes) {
        const holder = mesh.userData.c ? mesh : mesh.parent ?? mesh;
        const raw = (holder.name || mesh.name || "part").replace(/_\d+$/, "");
        const chain = ((holder.userData.c ?? []) as string[]);
        const layer = layerOf(file, raw, chain);
        const organ = organOf(file, layer, raw, chain);
        const base = this.material(layer, raw);
        mesh.material = base;
        if (layer === "skin") mesh.renderOrder = 10;
        const key = `${file}:${holder.name || raw}`;
        const e: Entry = { mesh, key, raw, file, layer, organ, base };
        mesh.userData.key = key;
        this.entries.push(e);
        this.byKey.set(key, e);
        if (!this.byRaw.has(raw)) this.byRaw.set(raw, e);
      }
      this.scene.add(root);
      // living body: heart and lungs get pivots so they can beat / breathe
      if (file === "cardio") this.makePivot(this.heartPivot, (e) => e.organ === "heart");
      if (file === "visceral") {
        this.makePivot(this.lungPivot, (e) => e.organ === "lungs");
        const liver = this.byRaw.get("Liver");
        if (liver) this.liverPoint = centerOf(liver.mesh);
        const bladder = this.byRaw.get("Urinary_bladder");
        if (bladder) { this.bladderPivot = new THREE.Group(); this.bladderPivot.position.copy(centerOf(bladder.mesh)); this.scene.add(this.bladderPivot); this.bladderPivot.updateMatrixWorld(true); this.bladderPivot.attach(bladder.mesh); }
      }
      this.recomputeCenters();
      this.loaded.add(file);
      this.loading.delete(file);
      this.status[file] = 1;
      this.cb.onLoad({ ...this.status });
      this.foodTrack = null;
      this.waterTracks = null;
      this.applyVisibility();
    }, (ev) => {
      if (ev.total) { this.status[file] = Math.min(0.99, ev.loaded / ev.total); this.cb.onLoad({ ...this.status }); }
    }, () => { this.loading.delete(file); this.status[file] = -1; this.cb.onLoad({ ...this.status }); });
  }

  private makePivot(pivot: THREE.Group, pick: (e: Entry) => boolean) {
    const list = this.entries.filter(pick);
    if (!list.length) return;
    const box = new THREE.Box3();
    for (const e of list) box.expandByObject(e.mesh);
    pivot.position.copy(box.getCenter(new THREE.Vector3()));
    pivot.updateMatrixWorld(true);
    for (const e of list) pivot.attach(e.mesh);
  }

  /** Label anchor per organ: per-axis median of its parts' centres (robust to outlying sub-structures). */
  private recomputeCenters() {
    const pts = new Map<string, THREE.Vector3[]>();
    for (const e of this.entries) {
      if (!e.organ) continue;
      const list = pts.get(e.organ) ?? [];
      list.push(centerOf(e.mesh));
      pts.set(e.organ, list);
    }
    const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]!; };
    for (const [k, list] of pts) this.organCenters.set(k, V(med(list.map((p) => p.x)), med(list.map((p) => p.y)), med(list.map((p) => p.z))));
  }

  // ------------------------------------------------------------------ public API

  setSex(s: Sex) { this.sex = s; this.waterTracks = null; this.applyVisibility(); }
  setLayers(l: Layer[]) { this.layers = new Set(l); this.ensureFiles(); this.applyVisibility(); }
  setSkin(v: number) { this.skin = v; this.applyVisibility(); }
  setIsolate(b: boolean) { this.isolate = b; this.applyVisibility(); }
  setLabels(on: boolean, names: Record<string, string>, partLabel = "") { this.labelsOn = on; this.labelNames = names; this.partLabel = partLabel; }
  setPlaying(b: boolean) { this.playing = b; }
  setSpeed(s: number) { this.speed = s; }
  setProgress(t: number) { this.t = THREE.MathUtils.clamp(t, 0, 1); }
  setWeek(w: number) { this.week = w; this.updatePregnancy(); }
  setStage(i: number) { this.stage = i; this.t = 0; this.updatePregnancy(); }
  fetusInfo() { return { scale: this.fetusScale }; }
  /** All loaded structures (for search). */
  parts() { return this.entries.map((e) => ({ key: e.key, raw: e.raw, layer: e.layer, organ: e.organ })); }

  setMode(m: Mode) {
    this.mode = m;
    this.t = 0;
    this.playing = m !== "explore" && m !== "pregnancy";
    if (m === "conception" || m === "pregnancy" || m === "delivery") this.sex = "female";
    if (m === "delivery") this.week = 40;
    this.selected = null;
    this.cb.onSelect(null);
    this.ensureFiles();
    this.applyVisibility();
    this.updatePregnancy();
    this.flyTo(MODE_CAM[m].target, MODE_CAM[m].offset, 1300);
  }

  focusRegion(r: Region) { this.flyTo(REGIONS[r].target, REGIONS[r].offset, 1100); }
  reset() { this.flyTo(MODE_CAM[this.mode].target, MODE_CAM[this.mode].offset, 1100); }
  zoomBy(f: number) { const off = this.camera.position.clone().sub(this.controls.target); this.flyTo(this.controls.target.clone(), off.multiplyScalar(f), 350); }

  /** Select one real structure by key. */
  selectPart(key: string, focus = true) {
    const e = this.byKey.get(key);
    if (!e) return;
    this.selected = { kind: "part", key, raw: e.raw, file: e.file, layer: e.layer, organ: e.organ };
    this.cb.onSelect(this.selected);
    this.applyVisibility();
    if (focus) this.focusObjects([e.mesh], 2.6);
  }
  /** Select a whole organ (all of its structures) or a modelled part. */
  selectOrgan(id: string, focus = true) {
    this.selected = { kind: "organ", id };
    this.cb.onSelect(this.selected);
    this.applyVisibility();
    if (!focus) return;
    const real = this.entries.filter((e) => e.organ === id && e.mesh.visible).map((e) => e.mesh as THREE.Object3D);
    const obj = real.length ? real : ([this.femById.get(id)?.group ?? this.pregObject(id)].filter(Boolean) as THREE.Object3D[]);
    if (obj.length) this.focusObjects(obj, 2.2);
  }
  clearSelection() { this.selected = null; this.cb.onSelect(null); this.applyVisibility(); }

  private focusObjects(objs: THREE.Object3D[], k: number) {
    const box = new THREE.Box3();
    for (const o of objs) box.expandByObject(o);
    if (box.isEmpty()) return;
    const c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()).length();
    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
    if (dir.z < 0.25) dir.set(0.35, 0.12, 0.93).normalize();
    this.flyTo(c, dir.multiplyScalar(Math.max(0.12, size * k)), 1100);
  }

  private pregObject(id: string): THREE.Object3D | null {
    return id === "fetus" ? this.fetus : id === "placenta" ? this.placenta : id === "cord" ? this.cord : id === "amnion" ? this.pSac : id === "pregUterus" ? this.pUterus : null;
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
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const mat of mats) { for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose(); mat.dispose(); }
    });
    for (const m of [...this.mats.values(), ...this.ghosts.values(), ...this.hlStrong.values(), ...this.hlSoft.values()]) m.dispose();
    this.renderer.dispose();
    el.remove();
    for (const l of this.labelEls.values()) l.remove();
  }

  // ------------------------------------------------------------------ visibility

  private focusOrgans(): Set<string> | null {
    if (this.mode === "food") return new Set(["esophagus", "stomach", "liver", "gallbladder", "pancreas", "smallIntestine", "largeIntestine"]);
    if (this.mode === "water") return new Set(["esophagus", "stomach", "smallIntestine", "heart", "vessels", "kidneys", "ureters", "bladder", "penis"]);
    return null;
  }

  private currentStepOrgan(): string | null {
    const t = this.t;
    if (this.mode === "food") return t < 0.07 ? null : t < 0.16 ? "esophagus" : t < 0.34 ? "stomach" : t < 0.42 ? "pancreas" : t < 0.7 ? "smallIntestine" : "largeIntestine";
    if (this.mode === "water") return t < 0.1 ? "esophagus" : t < 0.22 ? "stomach" : t < 0.42 ? "smallIntestine" : t < 0.55 ? "heart" : t < 0.72 ? "kidneys" : t < 0.84 ? "ureters" : "bladder";
    return null;
  }

  private applyVisibility() {
    const explore = this.mode === "explore";
    const female = this.sex === "female";
    const focus = this.focusOrgans();
    const sel = this.selected;
    const selOrgan = sel ? (sel.kind === "organ" ? sel.id : sel.organ) : null;
    const selKey = sel?.kind === "part" ? sel.key : null;
    const stepOrgan = this.currentStepOrgan();
    const hoverOrgan = this.hoverKey ? this.byKey.get(this.hoverKey)?.organ ?? null : null;
    // an internal organ is selected: fade the layers that would hide it (bones, muscles, cartilage)
    const selLayer = sel?.kind === "part" ? sel.layer : selOrgan ? this.entries.find((x) => x.organ === selOrgan)?.layer : undefined;
    const reveal = explore && !!sel && !this.isolate && !!selLayer;
    const selIsFrame = !!selLayer && ["skeletal", "joints", "muscular", "fascia"].includes(selLayer);
    for (const e of this.entries) {
      let vis = !(female && (MALE_ONLY.test(e.raw) || e.layer === "skin"));
      let ghost = 0;
      if (explore) {
        if (!this.layers.has(e.layer)) vis = false;
        // muscles on: the bony skeleton and skin sit underneath / over them — show muscles cleanly
        if (vis && this.layers.has("muscular") && e.layer === "skin") vis = false;
        if (vis && this.isolate && sel && !(selKey ? e.key === selKey : e.organ === selOrgan)) ghost = 0.05;
        // something is selected: everything else fades so the selection is never hidden (bones/muscles fade more)
        else if (vis && reveal && !(selKey ? e.key === selKey : e.organ === selOrgan)) ghost = ["skeletal", "joints", "muscular", "fascia"].includes(e.layer) && !selIsFrame ? 0.12 : 0.28;
      } else if (["muscular", "fascia", "nerves", "joints", "lymphatic", "membranes"].includes(e.layer)) vis = false;
      else if (this.mode === "conception") vis = vis && e.organ === "pelvis";
      else if (e.layer === "skeletal") ghost = 0.14;
      else if (e.layer !== "skin") ghost = focus ? (e.organ && focus.has(e.organ) ? 0 : 0.06) : 0.07;
      e.mesh.visible = vis;
      if (!vis) continue;
      if (e.layer === "skin") { e.mesh.material = this.skinMat; continue; }
      const strong = selKey ? e.key === selKey : (!!selOrgan && e.organ === selOrgan) || (!explore && !!stepOrgan && e.organ === stepOrgan);
      const hover = !strong && (this.hoverKey === e.key || (!!hoverOrgan && e.organ === hoverOrgan && hoverOrgan !== "vessels" && hoverOrgan !== "limbs"));
      e.mesh.material = strong ? this.hlOf(e.base, true) : ghost > 0 ? this.ghostOf(e.base, ghost) : hover ? this.hlOf(e.base, false) : e.base;
    }
    const skinOp = explore ? (this.layers.has("skin") ? this.skin : 0) : this.mode === "conception" ? 0 : Math.min(this.skin, 0.18);
    this.skinMat.uniforms.opacity!.value = skinOp;
    this.femaleGlass.uniforms.opacity!.value = skinOp;
    this.femaleBody.visible = female && skinOp > 0.01;
    // modelled female organs
    const femOn = female && (explore ? this.layers.has("reproductive") : true);
    const concOp: Record<string, number> = { uterus: 0.42, fallopianTubes: 0.45, cervix: 0.55, vagina: 0.42 };
    for (const p of this.fem) {
      p.group.visible = femOn && !((this.mode === "pregnancy" || this.mode === "delivery") && p.id === "uterus") && !(p.id === "breasts" && !explore);
      const strong = selOrgan === p.id;
      for (const m of p.mats) {
        m.opacity = explore && this.isolate && sel && !strong ? 0.06 : this.mode === "conception" ? concOp[p.id] ?? p.baseOpacity : p.baseOpacity;
        m.depthWrite = m.opacity > 0.9;
        m.emissive.set(strong ? 0x4a2a10 : 0x000000);
      }
    }
    const proc = this.mode;
    this.bolus.visible = proc === "food";
    for (const m of this.trail) m.visible = proc === "food";
    for (const n of this.nutrients) n.m.visible = proc === "food";
    for (const d of this.drops) d.visible = proc === "water";
    this.concFx.visible = proc === "conception";
    this.preg.visible = proc === "pregnancy" || proc === "delivery";
    this.belly.visible = this.preg.visible && this.week >= 13;
    if (this.bladderPivot && proc !== "water") this.bladderPivot.scale.setScalar(1);
  }

  // ------------------------------------------------------------------ tracks through the real organs

  private buildFoodTrack() {
    const g = (n: string) => this.byRaw.get(n)?.mesh;
    const tongue = g("Tongue"), oro = g("Oropharynx"), eso = g("Oesophagus"), stom = g("Stomach"), duo = g("Duodenum"), jej = g("Jejunum");
    const asc = g("Ascending_colon"), trans = g("Transverse_colon"), desc = g("Descending_colon"), sig = g("Sigmoid_colon");
    if (!tongue || !eso || !stom || !duo || !jej || !asc || !trans || !desc || !sig) return null;
    const mouth = centerOf(tongue).add(V(0, 0.01, 0.025));
    const esoLine = centerline(eso, "y", true, 16);
    const duoPts = worldPoints(duo, 2000), jejPts = worldPoints(jej, 4000), ascPts = worldPoints(asc, 3000), sigPts = worldPoints(sig, 3000);
    const pylorus = nearest(duoPts, centerOf(stom));
    let duoEnd = duoPts[0]!, best = Infinity;
    for (let i = 0; i < duoPts.length; i += 4) { const p = duoPts[i]!; const d = nearest(jejPts, p).distanceTo(p); if (d < best && p.distanceTo(pylorus) > 0.04) { best = d; duoEnd = p; } }
    const caecum = ascPts.reduce((b, p) => (p.y < b.y ? p : b), ascPts[0]!).clone();
    const jejEnd = nearest(jejPts, caecum);
    const ascLine = centerline(asc, "y", false, 12), transLine = centerline(trans, "x", false, 14), descLine = centerline(desc, "y", true, 14);
    const sigEnd = nearest(sigPts, V(0, 0.82, -0.07));
    const t = new Track()
      .add(0, 0.07, [mouth, centerOf(tongue), oro ? centerOf(oro) : esoLine[0]!])
      .add(0.07, 0.16, esoLine)
      .add(0.16, 0.34, wander(stom, esoLine[esoLine.length - 1]!, pylorus, 0.03))
      .add(0.34, 0.42, wander(duo, pylorus, duoEnd, 0.018))
      .add(0.42, 0.7, wander(jej, duoEnd, jejEnd, 0.024))
      .add(0.7, 0.93, [...ascLine, ...transLine, ...descLine, ...wander(sig, descLine[descLine.length - 1]!, sigEnd, 0.02).slice(1)])
      .add(0.93, 1, [sigEnd, V(0, 0.8, -0.065), V(0, 0.775, -0.055)]);
    return t.ok ? t : null;
  }

  private buildWaterTracks(): Track[] | null {
    const g = (n: string) => this.byRaw.get(n)?.mesh;
    const tongue = g("Tongue"), eso = g("Oesophagus"), stom = g("Stomach"), jej = g("Jejunum"), duo = g("Duodenum");
    const aorta = g("Abdominal_aorta"), heart = this.organCenters.get("heart");
    if (!tongue || !eso || !stom || !jej || !duo || !aorta || !heart) return null;
    const mouth = centerOf(tongue).add(V(0, 0.01, 0.025));
    const esoLine = centerline(eso, "y", true, 16);
    const pylorus = nearest(worldPoints(duo, 2000), centerOf(stom));
    const jejPath = wander(jej, centerOf(duo), centerOf(jej), 0.03);
    const aortaLine = centerline(aorta, "y", true, 10);
    const ivc = g("Inferior_vena_cava");
    const bladder = g("Urinary_bladder");
    const bc = bladder ? centerOf(bladder) : V(0, 0.86, -0.01);
    const ure = g("Urethra");
    const urethra = this.sex === "male" && ure ? centerline(ure, "y", true, 10) : PATHS.urethraF.map((p) => p.clone().add(FEMALE_OFFSET));
    const tracks: Track[] = [];
    for (const side of ["r", "l"]) {
      const kid = g(`Kidney${side}`), u = g(`Ureter${side}`);
      if (!kid || !u) return null;
      const kc = centerOf(kid);
      tracks.push(new Track()
        .add(0, 0.1, [mouth, centerOf(tongue), ...esoLine])
        .add(0.1, 0.22, wander(stom, esoLine[esoLine.length - 1]!, pylorus, 0.03))
        .add(0.22, 0.42, jejPath)
        .add(0.42, 0.55, [jejPath[jejPath.length - 1]!, ...(ivc ? centerline(ivc, "y", false, 8) : [V(-0.02, 1.1, 0)]), heart])
        .add(0.55, 0.72, [heart, ...aortaLine.filter((p) => p.y > kc.y - 0.02), kc])
        .add(0.72, 0.84, centerline(u, "y", true, 10))
        .add(0.84, 1, [bc, ...urethra]));
    }
    return tracks;
  }

  // ------------------------------------------------------------------ pregnancy geometry (modelled)

  private fundusY(w: number) {
    const tbl: [number, number][] = [[4, 0.94], [8, 0.945], [12, 0.955], [16, 0.98], [20, 1.0], [24, 1.04], [28, 1.08], [32, 1.12], [36, 1.16], [40, 1.135]];
    for (let i = 1; i < tbl.length; i++) if (w <= tbl[i]![0]) { const [a, ya] = tbl[i - 1]!, [b, yb] = tbl[i]!; return ya + ((yb - ya) * (w - a)) / (b - a); }
    return 1.135;
  }

  private layoutUterus(w: number, shrink = 0) {
    const fy = THREE.MathUtils.lerp(this.fundusY(w), this.fundusY(20), shrink);
    const ry = (fy - 0.852) / 2;
    const rx = Math.max(0.034, ry * 0.86), rz = Math.max(0.026, ry * 0.82);
    const cz = 0.014 + Math.max(0, ry - 0.04) * 1.15;
    this.uterusR.set(rx, ry, rz);
    this.uterusC.set(0, 0.852 + ry, cz);
    this.pUterus.position.copy(this.uterusC);
    this.pUterus.scale.copy(this.uterusR);
    this.pSac.position.copy(this.uterusC);
    this.pSac.scale.copy(this.uterusR).multiplyScalar(0.9);
    const dir = V(0, 0.55, -0.83).normalize();
    this.placenta.position.copy(V(dir.x * rx, dir.y * ry, dir.z * rz).multiplyScalar(0.86).add(this.uterusC));
    this.placenta.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
    const pr = Math.max(0.012, rx * 0.42), th = Math.max(0.003, ry * 0.1);
    this.placenta.scale.set(pr, th, pr);
    this.belly.position.copy(this.uterusC).add(FEMALE_OFFSET).add(V(0, 0, 0.006));
    this.belly.scale.set(rx + 0.035, ry + 0.03, rz + 0.04);
    this.belly.visible = this.preg.visible && w >= 13 && shrink < 0.95;
  }

  private updatePregnancy() {
    if (this.mode !== "pregnancy" && this.mode !== "delivery") return;
    const w = this.mode === "delivery" ? 40 : this.week;
    this.layoutUterus(w);
    const wk = Math.round(w);
    if (wk !== this.fetusWeek) {
      if (this.fetus) { this.preg.remove(this.fetus); this.fetus.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); }
      this.fetus = buildFetus(wk);
      this.fetus.traverse((o) => { o.userData.part = "fetus"; });
      this.preg.add(this.fetus);
      this.fetusWeek = wk;
    }
    const d = weekData(w);
    const crl = (w <= 20 ? d.lengthCm : d.lengthCm * 0.7) / 100;
    const display = Math.min(Math.max(crl, 0.012), this.uterusR.y * 2 * 0.82);
    this.fetusScale = display / Math.max(crl, 1e-4);
    this.fetus!.scale.setScalar(display);
    this.fetus!.position.copy(this.uterusC);
    this.fetus!.rotation.set(smooth(29, 35, w) * Math.PI, Math.PI, 0);
    this.rebuildCord();
    this.dilRing.visible = this.mode === "delivery" && this.stage <= 1;
    this.incision.visible = this.mode === "delivery" && this.stage === 5;
    this.applyVisibility();
  }

  private rebuildCord() {
    if (this.cord) { this.preg.remove(this.cord); this.cord.geometry.dispose(); }
    if (!this.fetus || (this.week < 6 && this.mode === "pregnancy")) { this.cord = null; return; }
    this.preg.updateMatrixWorld(true);
    const a = this.placenta.position.clone();
    const b = this.preg.worldToLocal(this.fetus.localToWorld(V(0, -0.02, 0.12)));
    const mid = a.clone().lerp(b, 0.5).add(V(this.uterusR.x * 0.35, 0, this.uterusR.z * 0.2));
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 30; i++) { const p = curve.getPoint(i / 30); const k = Math.sin(i * 1.4) * this.uterusR.x * 0.04; pts.push(p.add(V(k, 0, k))); }
    const r = Math.max(0.0012, this.uterusR.x * 0.035);
    this.cord = new THREE.Mesh(tubeVar(pts, () => r, 90, 8).geo, organMat("#d8c1d6", { roughness: 0.4 }));
    this.cord.userData.part = "cord";
    this.preg.add(this.cord);
  }

  // ------------------------------------------------------------------ animation steps

  private stepFood() {
    if (!this.foodTrack) { if (this.loaded.has("visceral")) this.foodTrack = this.buildFoodTrack(); if (!this.foodTrack) return; }
    const t = this.t;
    const p = this.foodTrack.at(t);
    if (t < 0.07) p.add(V(Math.sin(this.time * 18) * 0.004, Math.sin(this.time * 9) * 0.002, 0));
    if (t > 0.16 && t < 0.34) p.add(V(Math.sin(this.time * 4) * 0.005, Math.cos(this.time * 3) * 0.004, 0));
    this.bolus.position.copy(p);
    const stage = t < 0.16 ? 0 : t < 0.42 ? 1 : t < 0.7 ? 2 : 3;
    (this.bolus.material as THREE.MeshStandardMaterial).color.set([0xc68a45, 0xe6c27a, 0xd9b45a, 0x6b4423][stage]!);
    this.bolus.scale.setScalar([1, 0.85, 0.7, 0.8][stage]!);
    this.trail.forEach((m, i) => { m.position.copy(this.foodTrack!.at(Math.max(0, t - (i + 1) * 0.0025))); (m.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - i / this.trail.length); m.visible = t > 0.005; });
    if (this.playing && t > 0.42 && t < 0.7 && Math.random() < 0.35) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.003, 8, 6), new THREE.MeshBasicMaterial({ color: 0xc8ff5a, transparent: true, depthTest: false }));
      m.renderOrder = 20; m.position.copy(p); this.fx.add(m);
      this.nutrients.push({ m, from: p.clone(), born: this.time });
    }
    this.nutrients = this.nutrients.filter((n) => {
      const age = this.time - n.born;
      if (age > 1.6 || this.mode !== "food") { this.fx.remove(n.m); n.m.geometry.dispose(); (n.m.material as THREE.Material).dispose(); return false; }
      n.m.position.lerpVectors(n.from, this.liverPoint, smooth(0, 1.4, age));
      (n.m.material as THREE.MeshBasicMaterial).opacity = 1 - age / 1.6;
      return true;
    });
  }

  private stepWater() {
    if (!this.waterTracks || this.waterSex !== this.sex) {
      this.waterTracks = this.loaded.has("visceral") && this.loaded.has("cardio") ? this.buildWaterTracks() : null;
      this.waterSex = this.sex;
      if (!this.waterTracks) return;
    }
    const t = this.t;
    this.drops.forEach((d, i) => {
      const tt = t - i * 0.006;
      d.visible = tt > 0 && tt < 1;
      if (!d.visible) return;
      d.position.copy(this.waterTracks![i % 2]!.at(tt)).add(V(Math.sin(this.time * 3 + i) * 0.002, 0, Math.cos(this.time * 2 + i) * 0.002));
    });
    if (this.bladderPivot) this.bladderPivot.scale.setScalar(0.75 + smooth(0.72, 0.86, t) * (1 - smooth(0.93, 1, t)) * 0.55);
  }

  private stepConception() {
    const t = this.t;
    const eggTrack = new THREE.CatmullRomCurve3([P.ovaryL.clone().add(V(0.004, 0.006, 0.006)), PATHS.tubeL[3]!, PATHS.tubeL[2]!, P.ampullaL]);
    this.egg.position.copy(eggTrack.getPointAt(smooth(0.08, 0.18, t)));
    this.egg.visible = t < 0.55;
    this.egg.scale.setScalar(t < 0.08 ? 0.6 + 0.4 * (1 + 0.15 * Math.sin(this.time * 6)) * (t / 0.08) : 1);
    const fert = t >= 0.47;
    (this.egg.material as THREE.MeshStandardMaterial).emissive.set(fert ? 0xffd34d : 0xff9fb8);
    const sp = (t - 0.18) / 0.27;
    for (const s of this.sperm) {
      const prog = THREE.MathUtils.clamp(sp * s.speed, 0, s.cut);
      const alive = sp > 0 && t < 0.55 && (prog < s.cut || s.cut >= 0.98) && !(fert && s !== this.sperm[0]);
      s.g.visible = alive;
      if (!alive) continue;
      const p = s.track.at(prog), ahead = s.track.at(Math.min(1, prog + 0.01));
      const wig = 0.0025 * Math.sin(this.time * 14 + s.phase);
      p.add(V(wig, wig * 0.5, -wig * 0.6));
      if (s === this.sperm[0] && t >= 0.4) p.copy(this.egg.position).add(V(0, 0, 0.0045 * (1 - smooth(0.4, 0.47, t))));
      s.g.position.copy(p);
      s.g.lookAt(this.concFx.localToWorld(ahead.clone()));
    }
    const f = smooth(0.46, 0.5, t) * (1 - smooth(0.5, 0.56, t));
    this.flash.position.copy(this.egg.position);
    this.flash.scale.setScalar(0.005 + f * 0.04);
    (this.flash.material as THREE.SpriteMaterial).opacity = f;
    const cl = THREE.MathUtils.clamp((t - 0.55) / 0.2, 0, 1);
    this.zygote.visible = this.zygoteHalo.visible = t >= 0.55;
    if (this.zygote.visible) {
      const cells = t < 0.75 ? Math.min(32, 2 ** Math.floor(1 + cl * 5)) : 40;
      if (this.zygote.children.length !== cells) {
        this.zygote.clear();
        const m = new THREE.MeshStandardMaterial({ color: 0xffe0ea, emissive: 0xff8fb0, emissiveIntensity: 0.35, roughness: 0.4, depthTest: false });
        const r = 0.0045 * Math.pow(1 / cells, 1 / 3) * 1.25;
        for (let i = 0; i < cells; i++) {
          const s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m);
          s.renderOrder = 21;
          s.position.copy(cells === 1 ? V(0, 0, 0) : new THREE.Vector3().randomDirection().multiplyScalar(cells >= 32 ? 0.0045 : 0.0045 - r));
          this.zygote.add(s);
        }
      }
      const path = new THREE.CatmullRomCurve3([P.ampullaL, PATHS.tubeL[1]!, PATHS.tubeL[0]!, V(0.01, 0.925, 0.012), V(0.002, 0.932, 0.008)]);
      const pos = path.getPointAt(cl);
      pos.lerp(V(0.0, 0.937, 0.004), smooth(0.75, 0.88, t));
      this.zygote.position.copy(pos);
      this.zygoteHalo.position.copy(pos);
      this.zygote.rotation.y += 0.01;
      this.zygote.scale.setScalar(1 + smooth(0.75, 0.88, t) * 0.4);
    }
    const um = this.femById.get("uterus")?.mats[0];
    if (um) { const glow = smooth(0.75, 0.85, t) * (0.6 + 0.4 * Math.sin(this.time * 3)); um.emissive.setRGB(0.35 * glow, 0.05 * glow, 0.12 * glow); }
  }

  private stepDelivery() {
    const t = this.t, st = this.stage;
    const contraction = st <= 1 ? Math.max(0, Math.sin(this.time * (st === 0 ? 1.4 : 2.2))) ** 3 : 0;
    const dil = st === 0 ? t * 6 : st === 1 ? 6 + t * 4 : 10;
    this.dilRing.scale.setScalar(0.004 + (dil / 10) * 0.03);
    if (!this.fetus) return;
    const inside = this.uterusC.clone();
    let shrink = 0;
    if (st <= 1) {
      this.fetus.position.copy(inside).add(V(0, -(st === 0 ? t * 0.3 : 0.3 + t * 0.7) * 0.03, 0));
      this.fetus.rotation.set(Math.PI, Math.PI, 0);
    } else if (st === 2) {
      const path = new THREE.CatmullRomCurve3([inside.clone().add(V(0, -0.03, 0)), V(0, 0.84, 0.03), V(0, 0.78, 0.06), V(0, 0.68, 0.24), V(0, 0.66, 0.4)]);
      const k = smooth(0, 0.8, t);
      this.fetus.position.copy(path.getPointAt(k));
      this.fetus.rotation.set(Math.PI - k * Math.PI * 0.55, Math.PI + k * Math.PI * 0.5, 0);
      shrink = smooth(0.55, 1, t);
    } else if (st === 5) {
      const k = smooth(0.15, 0.85, t);
      this.fetus.position.copy(inside).lerp(V(0, 1.02, 0.46), k);
      this.fetus.rotation.set(Math.PI * (1 - k * 0.5), Math.PI, 0);
      shrink = smooth(0.6, 1, t);
      this.incision.position.set(0, 0.875, this.uterusC.z + this.uterusR.z + 0.035);
      this.incision.scale.setScalar(0.07);
      this.incision.rotation.set(0, 0, Math.PI * 0.5 - 0.5);
    } else {
      shrink = 1;
      this.fetus.position.set(0, 1.08, 0.2 + 0.004 * Math.sin(this.time * 4)); // skin-to-skin on the mother's chest/belly
      this.fetus.rotation.set(-Math.PI / 2 + 0.3, Math.PI, 0);
    }
    this.layoutUterus(40, shrink);
    this.pUterus.scale.copy(this.uterusR).multiply(V(1 - contraction * 0.03, 1 - contraction * 0.05, 1 - contraction * 0.03));
    (this.pUterus.material as THREE.MeshPhysicalMaterial).emissive.setRGB(contraction * 0.4, contraction * 0.05, contraction * 0.08);
    if (st === 3) this.placenta.position.lerp(V(0, 0.7, 0.17), smooth(0.1, 0.9, t));
    const out = st >= 3 || (st === 2 && t > 0.75) || (st === 5 && t > 0.7);
    this.placenta.visible = st !== 4;
    this.pSac.visible = !out;
    this.belly.visible = shrink < 0.95;
    const cordOn = !(st === 3 || st === 4) && !(st === 5 && t > 0.7) && !(st === 2 && t > 0.6);
    if (cordOn && (st === 1 || st === 2 || st === 5) && this.frame % 4 === 0) this.rebuildCord();
    if (this.cord) this.cord.visible = cordOn;
  }

  // ------------------------------------------------------------------ input

  private ndc = new THREE.Vector2();
  private ray = new THREE.Raycaster();
  private down: { x: number; y: number; t: number } | null = null;
  private pendingMove: PointerEvent | null = null;

  private pick(cx: number, cy: number): { key?: string; id?: string } | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    this.ray.setFromCamera(this.ndc, this.camera);
    const targets: THREE.Object3D[] = [];
    for (const e of this.entries) {
      if (!e.mesh.visible || e.layer === "skin") continue;
      if (((e.mesh.material as THREE.MeshStandardMaterial).opacity ?? 1) < 0.2) continue;
      targets.push(e.mesh);
    }
    for (const p of this.fem) if (p.group.visible) targets.push(p.group);
    if (this.preg.visible) targets.push(this.preg);
    const hit = this.ray.intersectObjects(targets, true)[0];
    if (!hit) return null;
    if (hit.object.userData.key) return { key: hit.object.userData.key as string };
    let o: THREE.Object3D | null = hit.object;
    while (o && !o.userData.part) o = o.parent;
    return o ? { id: o.userData.part as string } : null;
  }

  private onDown = (e: PointerEvent) => { this.down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  private onUp = (e: PointerEvent) => {
    const d = this.down; this.down = null;
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5 || performance.now() - d.t > 600) return;
    const p = this.pick(e.clientX, e.clientY);
    if (!p) { this.clearSelection(); return; }
    if (p.key) this.selectPart(p.key); else if (p.id) this.selectOrgan(p.id);
  };
  private onMove = (e: PointerEvent) => { this.pendingMove = e; };
  private onLeave = () => { this.pendingMove = null; if (this.hoverKey) { this.hoverKey = null; this.applyVisibility(); } this.cb.onHover(null); };

  // ------------------------------------------------------------------ loop

  private flyTo(target: THREE.Vector3, offset: THREE.Vector3, ms: number) {
    this.fly = { t0: performance.now(), fromT: this.controls.target.clone(), fromP: this.camera.position.clone(), toT: target.clone(), toP: target.clone().add(offset), ms };
  }

  private resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private lastStepOrgan: string | null = null;
  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    this.frame++;
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.time += dt;

    // living body: heartbeat (~72/min) and breathing (~14/min)
    this.heartPivot.scale.setScalar(1 + Math.max(0, Math.sin(this.time * 7.5)) ** 4 * 0.035);
    const br = Math.sin(this.time * 1.45) * 0.5 + 0.5;
    this.lungPivot.scale.set(1 + br * 0.025, 1 + br * 0.02, 1 + br * 0.03);

    if (this.mode !== "explore" && this.mode !== "pregnancy") {
      const dur = this.mode === "food" ? 48 : this.mode === "water" ? 34 : this.mode === "conception" ? 50 : 14;
      if (this.playing) { this.t = Math.min(1, this.t + (dt * this.speed) / dur); if (this.t >= 1) this.playing = false; }
      if (now - this.progressTick > 120) { this.progressTick = now; this.cb.onProgress(this.t); }
      if (this.mode === "food") this.stepFood();
      else if (this.mode === "water") this.stepWater();
      else if (this.mode === "conception") this.stepConception();
      else this.stepDelivery();
      const so = this.currentStepOrgan();
      if (so !== this.lastStepOrgan) { this.lastStepOrgan = so; this.applyVisibility(); }
    }
    if (this.mode === "pregnancy" && this.fetus) this.fetus.rotation.z = Math.sin(this.time * 0.6) * 0.04;

    if (this.fly) {
      const k = Math.min(1, (now - this.fly.t0) / this.fly.ms);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      this.controls.target.lerpVectors(this.fly.fromT, this.fly.toT, e);
      this.camera.position.lerpVectors(this.fly.fromP, this.fly.toP, e);
      if (k >= 1) this.fly = null;
    }
    this.controls.update();

    // hover (every other frame — thousands of meshes)
    if (this.pendingMove && !this.down && (this.frame & 1) === 0) {
      const ev = this.pendingMove; this.pendingMove = null;
      const p = this.pick(ev.clientX, ev.clientY);
      const key = p?.key ?? null;
      if (key !== this.hoverKey) { this.hoverKey = key; this.applyVisibility(); }
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.renderer.domElement.style.cursor = p ? "pointer" : "grab";
      const label = p ? this.hoverLabel(p.key ?? null, p.id ?? null) : "";
      this.cb.onHover(label ? { label, x: ev.clientX - rect.left, y: ev.clientY - rect.top } : null);
    }
    this.renderer.render(this.scene, this.camera);
    this.updateLabels();
  };

  // ------------------------------------------------------------------ labels

  private labelTargets(): { id: string; p: THREE.Vector3; name?: string }[] {
    const out: { id: string; p: THREE.Vector3; name?: string }[] = [];
    if (this.selected?.kind === "part" && this.partLabel) {
      const e = this.byKey.get(this.selected.key);
      if (e?.mesh.visible) out.push({ id: "__part", p: centerOf(e.mesh), name: this.partLabel });
    }
    if (!this.labelsOn) return out;
    if (this.mode === "pregnancy" || this.mode === "delivery") {
      const off = (v: THREE.Vector3) => v.clone().add(FEMALE_OFFSET);
      if (this.fetus?.visible) out.push({ id: "fetus", p: off(this.fetus.position.clone().add(V(0, this.uterusR.y * 0.25, this.uterusR.z * 0.5))) });
      if (this.placenta.visible) out.push({ id: "placenta", p: off(this.placenta.position) });
      if (this.cord?.visible) out.push({ id: "cord", p: centerOf(this.cord) });
      if (this.pSac.visible) out.push({ id: "amnion", p: off(this.uterusC.clone().add(V(this.uterusR.x * 0.75, -this.uterusR.y * 0.45, this.uterusR.z * 0.3))) });
      out.push({ id: "pregUterus", p: off(this.uterusC.clone().add(V(-this.uterusR.x, this.uterusR.y * 0.4, 0))) });
      out.push({ id: "cervix", p: off(P.cervix) });
      if (this.dilRing.visible) out.push({ id: "dilation", p: off(P.cervix.clone().add(V(0.03, -0.01, 0.02))) });
      return out;
    }
    if (this.mode === "conception") {
      for (const p of this.fem) if (p.group.visible) out.push({ id: p.id, p: centerOf(p.group) });
      if (this.egg.visible) out.push({ id: "egg", p: this.concFx.localToWorld(this.egg.position.clone()) });
      if (this.zygote.visible) out.push({ id: "zygote", p: this.concFx.localToWorld(this.zygote.position.clone()) });
      return out;
    }
    const step = this.currentStepOrgan();
    const visible = new Set<string>();
    for (const e of this.entries) if (e.organ && e.mesh.visible && ((e.mesh.material as THREE.MeshStandardMaterial).opacity ?? 1) > 0.5) visible.add(e.organ);
    for (const id of visible) {
      if (this.mode !== "explore" && id !== step) continue;
      if (this.mode === "explore" && (id === "limbs" || id === "vessels")) continue;
      const c = this.organCenters.get(id);
      if (c) out.push({ id, p: c });
    }
    if (this.mode === "explore") for (const p of this.fem) if (p.group.visible) out.push({ id: p.id, p: centerOf(p.group) });
    return out;
  }

  private tmp = new THREE.Vector3();
  private updateLabels() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    const items = this.labelTargets();
    const placed: [number, number, number, number][] = [];
    const used = new Set<string>();
    const selId = this.selected?.kind === "organ" ? this.selected.id : this.selected?.organ;
    for (const it of items) {
      const name = it.name ?? this.labelNames[it.id];
      if (!name) continue;
      this.tmp.copy(it.p).project(this.camera);
      if (this.tmp.z > 1) continue;
      const x = (this.tmp.x * 0.5 + 0.5) * w, y = (-this.tmp.y * 0.5 + 0.5) * h;
      if (x < -60 || x > w + 60 || y < -20 || y > h + 20) continue;
      const lw = name.length * 6.4 + 18, lh = 22;
      const r: [number, number, number, number] = [x - lw / 2, y - lh - 6, x + lw / 2, y - 6];
      if (it.id !== "__part" && placed.some((p) => r[0] < p[2] && r[2] > p[0] && r[1] < p[3] && r[3] > p[1])) continue;
      let el = this.labelEls.get(it.id);
      if (!el) { el = document.createElement("div"); el.className = "an-label"; this.labelHost.appendChild(el); this.labelEls.set(it.id, el); }
      if (el.textContent !== name) el.textContent = name;
      placed.push(r);
      used.add(it.id);
      el.style.display = "";
      el.classList.toggle("an-selected", it.id === "__part" || it.id === selId);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, calc(-100% - 6px))`;
    }
    for (const [id, el] of this.labelEls) if (!used.has(id)) el.style.display = "none";
  }
}
