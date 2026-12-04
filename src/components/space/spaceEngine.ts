/**
 * Three.js engine for the Galaxy explorer: a live solar system (real orbital elements, compressed distances),
 * a true-scale size comparison, and a procedural Milky Way. React owns the UI; this owns the WebGL scene.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { AU_KM, BODIES, BODY, EARTH_D, GALAXY_SPOTS, MAIN_IDS, daysSinceJ2000, heliocentric, type Body } from "./bodies";

export type SpaceMode = "solar" | "compare" | "galaxy";
export type SpaceLayers = { orbits: boolean; labels: boolean; moons: boolean; asteroids: boolean; kuiper: boolean; background: boolean };
export type SpaceHover = { id: string; x: number; y: number } | null;
export type SpaceCallbacks = {
  onSelect: (id: string | null) => void;
  onHover: (h: SpaceHover) => void;
  onTime: (days: number) => void;
  onView: (v: { atMax: boolean }) => void;
};

const DEG = Math.PI / 180;
/** Compressed distance scale: real AU → scene units (keeps the inner planets visible next to Neptune). */
export const sceneDist = (au: number) => 14 * Math.pow(Math.max(au, 0), 0.55);
/** Exaggerated, but ordered, body radius in scene units. */
const sceneRadius = (b: Body) => (b.kind === "star" ? 3.2 : 0.35 * Math.pow(b.diameterKm / EARTH_D, b.kind === "moon" ? 0.4 : 0.45) * (b.kind === "moon" ? 0.75 : 1));
const moonDist = (b: Body, parentR: number) => parentR * (2.0 + Math.sqrt(b.moonOrbit!.distKm / (BODY[b.parent!]!.diameterKm / 2)) * 0.32);

type Node = {
  body: Body;
  anchor: THREE.Object3D; // positioned on its orbit
  tilt: THREE.Object3D; // axial tilt
  mesh: THREE.Mesh; // spins
  radius: number;
  orbitLine?: THREE.Line;
  clouds?: THREE.Mesh;
  phase: number;
};
type LabelInfo = { key: string; text: string; cls: string; world: THREE.Vector3; prio: number; id: string; sub?: string };
type Placed = { x0: number; y0: number; x1: number; y1: number; id: string };

function glowTexture(inner: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.25, outer);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** Round points whose on-screen size is capped, so belts never turn into big squares when the camera is close. */
function dotsMaterial(color: number, worldSize: number, maxPx: number, opacity = 0.85) {
  return new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(color) }, worldSize: { value: worldSize }, maxPx: { value: maxPx }, opacity: { value: opacity } },
    vertexShader: /* glsl */ `
      uniform float worldSize; uniform float maxPx;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0);
        gl_PointSize = clamp(worldSize * 600.0 / -mv.z, 1.0, maxPx); gl_Position = projectionMatrix * mv;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color; uniform float opacity;
      #include <logdepthbuf_pars_fragment>
      void main(){
        #include <logdepthbuf_fragment>
        float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
        gl_FragColor = vec4(color, opacity * smoothstep(0.5, 0.15, d));
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
}
const gauss = () => { let u = 0, v = 0; while (u === 0) u = Math.random(); while (v === 0) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

export class SpaceEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private loader = new THREE.TextureLoader();
  private textures = new Map<string, THREE.Texture>();
  private solar = new THREE.Group();
  private compare = new THREE.Group();
  private galaxy = new THREE.Group();
  private sky: THREE.Mesh;
  private sunLight: THREE.PointLight;
  private compareLight: THREE.DirectionalLight;
  private ambient: THREE.AmbientLight;
  private asteroids!: THREE.Points;
  private kuiper!: THREE.Points;
  private earthMat!: THREE.ShaderMaterial;
  private nodes = new Map<string, Node>();
  private compareMeshes = new Map<string, THREE.Object3D>();
  private galaxyPoints = new Map<string, THREE.Vector3>();
  private raf = 0;
  private ro: ResizeObserver;
  private disposed = false;
  private last = performance.now();
  private days = daysSinceJ2000(Date.now());
  private speed = 1 / 86400; // simulated days per real second (1 = 1 day per second)
  private timeTick = 0;
  private mode: SpaceMode = "solar";
  private selected: string | null = null;
  private follow: string | null = null;
  private lastFollowPos = new THREE.Vector3();
  private fly: { t0: number; ms: number; fromT: THREE.Vector3; fromOff: THREE.Vector3; toId: string | null; toT: THREE.Vector3; toOff: THREE.Vector3 } | null = null;
  private labelEls = new Map<string, HTMLDivElement>();
  private labelW = new Map<string, number>();
  private placed: Placed[] = [];
  private down: { x: number; y: number; t: number } | null = null;
  private pendingMove: PointerEvent | null = null;
  private hoverId = "";
  private atMax = false;
  layers: SpaceLayers = { orbits: true, labels: true, moons: true, asteroids: true, kuiper: true, background: true };

  constructor(private host: HTMLElement, private labelHost: HTMLElement, private cb: SpaceCallbacks) {
    const w = host.clientWidth || 800, h = host.clientHeight || 600;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.setClearColor(0x000003);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    host.appendChild(this.renderer.domElement);
    Object.assign(this.renderer.domElement.style, { display: "block", touchAction: "none" });

    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.005, 20000);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = true;
    this.controls.screenSpacePanning = true;
    this.controls.addEventListener("start", () => { this.fly = null; });

    // Milky Way sky
    const skyTex = this.tex("/textures/space/milky_way.jpg");
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(5000, 64, 32), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, depthWrite: false, color: 0x8a8a8a }));
    this.sky.rotation.x = 60 * DEG; // galactic plane is tilted ~60° to the ecliptic
    this.scene.add(this.sky);

    this.ambient = new THREE.AmbientLight(0xffffff, 0.07);
    this.scene.add(this.ambient);
    this.sunLight = new THREE.PointLight(0xfff4e0, 3.2, 0, 0);
    this.solar.add(this.sunLight);
    this.compareLight = new THREE.DirectionalLight(0xfff4e0, 2.6);
    this.compareLight.position.set(-1, 0.25, 0.6);
    this.compare.add(this.compareLight);

    this.scene.add(this.solar, this.compare, this.galaxy);
    this.buildSolar();
    this.buildCompare();
    this.buildGalaxy();
    this.compare.visible = false;
    this.galaxy.visible = false;

    const el = this.renderer.domElement;
    el.addEventListener("pointerdown", this.onDown);
    el.addEventListener("pointerup", this.onUp);
    el.addEventListener("pointermove", this.onMove);
    el.addEventListener("pointerleave", this.onLeave);
    el.addEventListener("dblclick", this.onDbl);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);

    this.setMode("solar", true);
    this.loop();
  }

  private tex(url: string, srgb = true) {
    let t = this.textures.get(url);
    if (!t) {
      t = this.loader.load(url);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      this.textures.set(url, t);
    }
    return t;
  }

  private material(b: Body): THREE.Material {
    if (b.id === "sun") return new THREE.MeshBasicMaterial({ map: this.tex(b.texture!), color: new THREE.Color(1.25, 1.1, 0.95) });
    if (b.id === "earth") return this.earthMat;
    return new THREE.MeshStandardMaterial({
      map: b.texture ? this.tex(b.texture) : null,
      color: new THREE.Color(b.tint ?? (b.texture ? "#ffffff" : b.color)),
      roughness: 1, metalness: 0,
    });
  }

  // ------------------------------------------------------------------ build: solar system

  private buildSolar() {
    this.earthMat = new THREE.ShaderMaterial({
      uniforms: { dayTex: { value: this.tex("/textures/space/earth_daymap.jpg") }, nightTex: { value: this.tex("/textures/space/earth_nightmap.jpg") }, sunPos: { value: new THREE.Vector3() } },
      vertexShader: /* glsl */ `
        varying vec2 vUv; varying vec3 vN; varying vec3 vW;
        #include <common>
        #include <logdepthbuf_pars_vertex>
        void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D dayTex; uniform sampler2D nightTex; uniform vec3 sunPos;
        varying vec2 vUv; varying vec3 vN; varying vec3 vW;
        #include <logdepthbuf_pars_fragment>
        void main(){
          #include <logdepthbuf_fragment>
          float d = dot(normalize(vN), normalize(sunPos - vW));
          float k = smoothstep(-0.15, 0.2, d);
          vec3 day = texture2D(dayTex, vUv).rgb * (0.06 + 1.15 * max(d, 0.0));
          vec3 night = texture2D(nightTex, vUv).rgb * 1.3;
          gl_FragColor = vec4(mix(night, day, k), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });

    for (const b of BODIES) {
      const radius = sceneRadius(b);
      const anchor = new THREE.Object3D();
      const tilt = new THREE.Object3D();
      tilt.rotation.z = b.tiltDeg * DEG;
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, b.kind === "moon" ? 32 : 64, b.kind === "moon" ? 24 : 48), this.material(b));
      mesh.userData.id = b.id;
      tilt.add(mesh);
      anchor.add(tilt);
      const node: Node = { body: b, anchor, tilt, mesh, radius, phase: (b.id.charCodeAt(0) * 37 + b.id.length * 11) % 360 };

      if (b.id === "sun") {
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture("rgba(255,240,200,1)", "rgba(255,170,60,0.35)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
        glow.scale.setScalar(radius * 7);
        anchor.add(glow);
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture("rgba(255,200,120,0.5)", "rgba(255,120,40,0.08)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
        halo.scale.setScalar(radius * 22);
        anchor.add(halo);
      }
      if (b.id === "earth") {
        const clouds = new THREE.Mesh(
          new THREE.SphereGeometry(radius * 1.012, 64, 48),
          new THREE.MeshStandardMaterial({ alphaMap: this.tex("/textures/space/earth_clouds.jpg", false), transparent: true, opacity: 0.85, depthWrite: false, color: 0xffffff, roughness: 1 }),
        );
        tilt.add(clouds);
        node.clouds = clouds;
      }
      if (b.id === "saturn") tilt.add(this.ring(radius * 1.24, radius * 2.27, this.tex("/textures/space/saturn_ring.png"), 1));
      if (b.id === "uranus") tilt.add(this.ring(radius * 1.6, radius * 2.0, null, 0.35, 0x9fb8c8));

      if (b.parent) {
        const parent = this.nodes.get(b.parent)!;
        // moons orbit in their planet's equatorial plane (the Moon: close to the ecliptic)
        const plane = new THREE.Object3D();
        if (b.id === "moon") plane.rotation.z = (b.moonOrbit?.inclDeg ?? 0) * DEG;
        else { plane.rotation.z = parent.body.tiltDeg * DEG; plane.rotation.x = (b.moonOrbit?.inclDeg ?? 0) * DEG; }
        parent.anchor.add(plane);
        plane.add(anchor);
        node.orbitLine = this.circle(moonDist(b, parent.radius), b.color, 0.28);
        plane.add(node.orbitLine);
      } else {
        this.solar.add(anchor);
        if (b.orbit) {
          const pts: THREE.Vector3[] = [];
          for (let k = 0; k <= 360; k++) pts.push(this.toScene(heliocentric(b.orbit, (k / 360) * b.orbit.periodD)));
          const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: b.color, transparent: true, opacity: 0.32, depthWrite: false }));
          this.solar.add(line);
          node.orbitLine = line;
        }
      }
      this.nodes.set(b.id, node);
    }

    // asteroid belt (2.1–3.3 AU) and Kuiper belt (30–50 AU)
    this.asteroids = this.belt(7000, 2.1, 3.3, 0.35, 0x9c8f80, 0.11);
    this.kuiper = this.belt(9000, 30, 50, 2.6, 0x8ea2c0, 0.22);
    this.solar.add(this.asteroids, this.kuiper);
  }

  private toScene([x, y, z]: [number, number, number], out = new THREE.Vector3()) {
    const r = Math.hypot(x, y, z);
    const s = r > 0 ? sceneDist(r) / r : 0;
    return out.set(x * s, z * s, -y * s); // ecliptic north = +Y
  }

  private ring(inner: number, outer: number, map: THREE.Texture | null, opacity: number, color = 0xffffff) {
    const g = new THREE.RingGeometry(inner, outer, 128, 1);
    const pos = g.attributes.position!, uv = g.attributes.uv!;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
    }
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, roughness: 1 }));
    if (map) (m.material as THREE.MeshStandardMaterial).alphaTest = 0.02;
    m.rotation.x = -Math.PI / 2;
    return m;
  }

  private circle(r: number, color: string, opacity: number) {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 128; k++) { const a = (k / 128) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, -Math.sin(a) * r)); }
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
  }

  private belt(n: number, a0: number, a1: number, thick: number, color: number, size: number) {
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const au = a0 + (a1 - a0) * Math.pow(Math.random(), 0.8);
      const r = sceneDist(au) + gauss() * 0.15;
      const a = Math.random() * Math.PI * 2;
      p.set([Math.cos(a) * r, gauss() * thick * 0.4, -Math.sin(a) * r], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return new THREE.Points(g, dotsMaterial(color, size, 3.2));
  }

  // ------------------------------------------------------------------ build: size comparison (true relative radii)

  private buildCompare() {
    const ids = ["mercury", "venus", "earth", "moon", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];
    const sunR = 1_392_700 / EARTH_D; // ≈ 109 Earth radii
    const sun = new THREE.Mesh(new THREE.SphereGeometry(sunR, 128, 96), this.material(BODY.sun!));
    sun.position.set(-sunR - 2, 0, 0);
    sun.userData.id = "sun";
    this.compare.add(sun);
    this.compareMeshes.set("sun", sun);
    let x = 3;
    for (const id of ids) {
      const b = BODY[id]!;
      const r = b.diameterKm / EARTH_D;
      const span = id === "saturn" ? r * 2.27 : r;
      x += span;
      const holder = new THREE.Object3D();
      holder.position.set(x, 0, 0);
      const tilt = new THREE.Object3D();
      tilt.rotation.z = b.tiltDeg * DEG;
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48), id === "earth" ? new THREE.MeshStandardMaterial({ map: this.tex("/textures/space/earth_daymap.jpg"), roughness: 1 }) : this.material(b));
      m.userData.id = id;
      tilt.add(m);
      if (id === "saturn") tilt.add(this.ring(r * 1.24, r * 2.27, this.tex("/textures/space/saturn_ring.png"), 1));
      holder.add(tilt);
      this.compare.add(holder);
      this.compareMeshes.set(id, holder);
      x += span + Math.max(1.2, r * 0.35);
    }
    this.compare.userData.width = x;
  }

  // ------------------------------------------------------------------ build: Milky Way (1 unit = 1,000 light-years)

  private buildGalaxy() {
    const N = 140_000;
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N);
    const pitch = 13 * DEG, k = 1 / Math.tan(pitch), r0 = 3.2;
    const arms = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
    const armWeight = [0.36, 0.14, 0.36, 0.14]; // Scutum-Centaurus & Perseus are the major arms
    const c = new THREE.Color();
    const warm = new THREE.Color(1.0, 0.8, 0.55), blue = new THREE.Color(0.62, 0.76, 1.0), white = new THREE.Color(1, 0.97, 0.93), pink = new THREE.Color(1.0, 0.42, 0.62);
    const barAngle = 28 * DEG;
    for (let i = 0; i < N; i++) {
      let x = 0, y = 0, z = 0;
      const u = Math.random();
      if (u < 0.11) {
        // bulge
        x = gauss() * 2.2; z = gauss() * 2.2; y = gauss() * 1.4;
        c.copy(warm).lerp(white, Math.random() * 0.25);
        size[i] = 1.4 + Math.random() * 1.6;
      } else if (u < 0.17) {
        // central bar
        const t = (Math.random() * 2 - 1) * 9, wdt = gauss() * 1.4;
        x = Math.cos(barAngle) * t - Math.sin(barAngle) * wdt; z = Math.sin(barAngle) * t + Math.cos(barAngle) * wdt; y = gauss() * 0.8;
        c.copy(warm).lerp(white, 0.2 + Math.random() * 0.2);
        size[i] = 1.2 + Math.random() * 1.2;
      } else {
        // disk: exponential radial profile, most stars hug a spiral arm
        const scale = 13;
        const r = Math.min(58, r0 + -scale * Math.log(1 - Math.random() * (1 - Math.exp(-55 / scale))));
        let theta: number;
        const inArm = Math.random() < 0.86;
        if (inArm) {
          let pick = Math.random(), a = 0;
          while (a < 3 && pick > armWeight[a]!) { pick -= armWeight[a]!; a++; }
          theta = arms[a]! + k * Math.log(r / r0) + gauss() * (armWeight[a]! < 0.2 ? 0.15 : 0.1) * (1 + r / 50);
        } else theta = Math.random() * Math.PI * 2;
        const rr = r + gauss() * 0.6;
        x = Math.cos(theta) * rr; z = Math.sin(theta) * rr;
        y = gauss() * (0.25 + 0.6 * Math.exp(-r / 10));
        const fade = Math.exp(-r / 40);
        if (inArm && Math.random() < 0.03) { c.copy(pink); size[i] = 2.2 + Math.random() * 1.5; }
        else if (inArm) { c.copy(blue).lerp(white, Math.random() * 0.55); size[i] = 1.2 + Math.random() * 1.8; c.multiplyScalar(0.8 + 0.5 * fade); }
        else { c.copy(white).lerp(warm, 0.4 + Math.random() * 0.4); size[i] = 0.6 + Math.random() * 0.8; c.multiplyScalar(0.35 + 0.3 * fade); }
      }
      pos.set([x, y, z], i * 3);
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setAttribute("size", new THREE.BufferAttribute(size, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { scale: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute float size; varying vec3 vColor; uniform float scale;
        #include <common>
        #include <logdepthbuf_pars_vertex>
        void main(){ vColor = color; vec4 mv = modelViewMatrix * vec4(position,1.0);
          gl_PointSize = clamp(size * scale * 60.0 / -mv.z, 0.6, 9.0); gl_Position = projectionMatrix * mv;
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        #include <logdepthbuf_pars_fragment>
        void main(){
          #include <logdepthbuf_fragment>
          vec2 p = gl_PointCoord - 0.5; float d = length(p); if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vColor * a, a); }`,
      vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.galaxy.add(new THREE.Points(g, mat));

    // core glow + dust-lane haze
    const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture("rgba(255,230,180,0.95)", "rgba(255,170,90,0.25)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    core.scale.setScalar(18);
    this.galaxy.add(core);
    const haze = new THREE.Mesh(new THREE.CircleGeometry(62, 96), new THREE.MeshBasicMaterial({ map: glowTexture("rgba(120,140,200,0.18)", "rgba(70,90,160,0.08)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    haze.rotation.x = -Math.PI / 2;
    this.galaxy.add(haze);

    // background stars for galaxy mode
    const bg = new Float32Array(4000 * 3);
    for (let i = 0; i < 4000; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(1500 + Math.random() * 1500); bg.set([v.x, v.y, v.z], i * 3); }
    const bgg = new THREE.BufferGeometry();
    bgg.setAttribute("position", new THREE.BufferAttribute(bg, 3));
    this.galaxy.add(new THREE.Points(bgg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.3, sizeAttenuation: false, transparent: true, opacity: 0.55 })));

    // Sun: in the Orion spur, between the Sagittarius (arm 1) and Perseus (arm 2) arms, ≈ 26 kly out
    const rs = 26;
    const thetaSun = arms[1]! + k * Math.log(rs / r0) + 0.55;
    const sunPos = new THREE.Vector3(Math.cos(thetaSun) * rs, 0, Math.sin(thetaSun) * rs);
    const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture("rgba(255,235,120,1)", "rgba(255,200,60,0.4)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    marker.position.copy(sunPos);
    marker.scale.setScalar(2.2);
    this.galaxy.add(marker);
    const ringG = new THREE.RingGeometry(1.6, 1.85, 64);
    const ringM = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
    ringM.rotation.x = -Math.PI / 2;
    ringM.position.copy(sunPos);
    this.galaxy.add(ringM);
    this.galaxyPoints.set("solar", sunPos);
    this.galaxyPoints.set("sgra", new THREE.Vector3(0, 0, 0));
    const armAt = (a: number, r: number) => { const t = arms[a]! + k * Math.log(r / r0); return new THREE.Vector3(Math.cos(t) * r, 0, Math.sin(t) * r); };
    this.galaxyPoints.set("arm:Scutum–Centaurus Arm", armAt(0, 30));
    this.galaxyPoints.set("arm:Sagittarius Arm", armAt(1, 20));
    this.galaxyPoints.set("arm:Perseus Arm", armAt(2, 34));
    this.galaxyPoints.set("arm:Norma Arm", armAt(3, 16));
    this.galaxyPoints.set("arm:Outer Arm", armAt(3, 45));
  }

  // ------------------------------------------------------------------ public API

  setMode(m: SpaceMode, instant = false) {
    this.mode = m;
    this.solar.visible = m === "solar";
    this.compare.visible = m === "compare";
    this.galaxy.visible = m === "galaxy";
    this.sky.visible = m !== "galaxy" && this.layers.background;
    this.ambient.intensity = m === "compare" ? 0.12 : 0.07;
    this.follow = null;
    this.fly = null;
    this.selected = null;
    for (const el of this.labelEls.values()) el.style.display = "none";
    if (m === "solar") {
      this.controls.minDistance = 0.3; this.controls.maxDistance = 420;
      this.setCam(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 70, 120), instant);
    } else if (m === "compare") {
      const w = this.compare.userData.width as number;
      this.controls.minDistance = 0.5; this.controls.maxDistance = 700;
      this.setCam(new THREE.Vector3(w * 0.45, 0, 0), new THREE.Vector3(0, 12, 85), instant);
    } else {
      this.controls.minDistance = 4; this.controls.maxDistance = 400;
      this.setCam(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 78, 48), instant);
    }
    this.cb.onSelect(m === "galaxy" ? "milkyway" : null);
    if (m === "galaxy") this.selected = "milkyway";
  }

  private setCam(target: THREE.Vector3, offset: THREE.Vector3, instant: boolean) {
    if (instant) { this.controls.target.copy(target); this.camera.position.copy(target).add(offset); this.controls.update(); return; }
    this.fly = { t0: performance.now(), ms: 1300, fromT: this.controls.target.clone(), fromOff: this.camera.position.clone().sub(this.controls.target), toId: null, toT: target.clone(), toOff: offset.clone() };
  }

  setLayers(l: Partial<SpaceLayers>) {
    this.layers = { ...this.layers, ...l };
    this.asteroids.visible = this.layers.asteroids;
    this.kuiper.visible = this.layers.kuiper;
    this.sky.visible = this.mode !== "galaxy" && this.layers.background;
    for (const n of this.nodes.values()) {
      if (n.orbitLine) n.orbitLine.visible = this.layers.orbits && (n.body.kind !== "moon" || this.layers.moons);
      if (n.body.kind === "moon") n.anchor.visible = this.layers.moons;
    }
    if (!this.layers.labels) for (const el of this.labelEls.values()) el.style.display = "none";
  }

  setSpeed(daysPerSecond: number) { this.speed = daysPerSecond; }
  setDays(d: number) { this.days = d; this.updateBodies(0); }
  now() { this.setDays(daysSinceJ2000(Date.now())); }

  /** Select a body (or galaxy spot) and fly the camera to it. */
  focus(id: string) {
    if (this.mode === "galaxy") {
      const local = this.galaxyPoints.get(id) ?? (id === "milkyway" ? new THREE.Vector3() : undefined);
      const p = local?.clone().applyMatrix4(this.galaxy.matrixWorld);
      this.selected = id;
      this.cb.onSelect(id);
      if (p) this.setCam(p, id === "milkyway" ? new THREE.Vector3(0, 78, 48) : id === "solar" ? new THREE.Vector3(0, 14, 16) : new THREE.Vector3(0, 30, 28), false);
      return;
    }
    if (this.mode === "compare") {
      const o = this.compareMeshes.get(id);
      this.selected = id;
      this.cb.onSelect(id);
      if (!o) return;
      const p = o.getWorldPosition(new THREE.Vector3());
      const r = BODY[id]!.diameterKm / EARTH_D;
      this.setCam(id === "sun" ? p.clone().add(new THREE.Vector3(80, 0, 0)) : p, id === "sun" ? new THREE.Vector3(0, 30, 260) : new THREE.Vector3(0, r * 0.8, r * (id === "saturn" ? 7 : 4.5) + 1), false);
      return;
    }
    const n = this.nodes.get(id);
    if (!n) return;
    if (n.body.kind === "moon" && !this.layers.moons) this.setLayers({ moons: true });
    this.selected = id;
    this.cb.onSelect(id);
    const p = n.mesh.getWorldPosition(new THREE.Vector3());
    const dist = n.radius * (id === "sun" ? 5 : id === "saturn" ? 7.5 : n.body.kind === "moon" ? 6 : 5) + 0.15;
    // view the lit side: camera between the Sun and the body, a little above the ecliptic
    const out = p.lengthSq() > 1e-6 ? p.clone().normalize() : new THREE.Vector3(0, 0, 1);
    const side = new THREE.Vector3(0, 1, 0).cross(out).normalize();
    const dir = out.clone().multiplyScalar(-0.75).add(side.multiplyScalar(0.55)).add(new THREE.Vector3(0, 0.38, 0)).normalize();
    this.fly = { t0: performance.now(), ms: 1600, fromT: this.controls.target.clone(), fromOff: this.camera.position.clone().sub(this.controls.target), toId: id, toT: p, toOff: dir.multiplyScalar(dist) };
    this.controls.minDistance = n.radius * 1.25;
  }

  select(id: string | null) {
    if (id) { this.focus(id); return; }
    this.selected = null;
    this.cb.onSelect(null);
  }

  overview() {
    this.follow = null;
    this.setMode(this.mode);
  }

  zoomBy(f: number) {
    const off = this.camera.position.clone().sub(this.controls.target);
    const d = THREE.MathUtils.clamp(off.length() * f, this.controls.minDistance, this.controls.maxDistance);
    this.fly = { t0: performance.now(), ms: 380, fromT: this.controls.target.clone(), fromOff: off.clone(), toId: this.follow, toT: this.controls.target.clone(), toOff: off.setLength(d) };
  }

  /** Live distances for the info panel (km). */
  distances(id: string): { fromSunKm?: number; fromEarthKm?: number; fromParentKm?: number } {
    const b = BODY[id];
    if (!b) return {};
    if (b.parent) return { fromParentKm: b.moonOrbit?.distKm };
    if (!b.orbit) return {};
    const p = heliocentric(b.orbit, this.days);
    const e = heliocentric(BODY.earth!.orbit!, this.days);
    return { fromSunKm: Math.hypot(...p) * AU_KM, fromEarthKm: id === "earth" ? undefined : Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]) * AU_KM };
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
    el.removeEventListener("dblclick", this.onDbl);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const mat of mats) mat.dispose();
    });
    for (const t of this.textures.values()) t.dispose();
    this.renderer.dispose();
    el.remove();
    for (const l of this.labelEls.values()) l.remove();
  }

  // ------------------------------------------------------------------ simulation

  private updateBodies(dtDays: number) {
    for (const n of this.nodes.values()) {
      const b = n.body;
      if (b.orbit) this.toScene(heliocentric(b.orbit, this.days), n.anchor.position);
      else if (b.moonOrbit && b.parent) {
        const parent = this.nodes.get(b.parent)!;
        const a = (n.phase * DEG) + (2 * Math.PI * this.days) / b.moonOrbit.periodD;
        const r = moonDist(b, parent.radius);
        n.anchor.position.set(Math.cos(a) * r, 0, -Math.sin(a) * r);
      }
      // spin (capped so fast time-lapses don't strobe)
      const spin = (2 * Math.PI * dtDays * 24) / b.rotationH;
      n.mesh.rotation.y += THREE.MathUtils.clamp(spin, -0.25, 0.25);
      if (n.clouds) n.clouds.rotation.y += THREE.MathUtils.clamp(spin * 1.1, -0.25, 0.25);
    }
    this.asteroids.rotation.y = (2 * Math.PI * this.days) / 1680;
    this.kuiper.rotation.y = (2 * Math.PI * this.days) / 110_000;
  }

  // ------------------------------------------------------------------ input

  private ndc = new THREE.Vector2();
  private ray = new THREE.Raycaster();

  private pickId(cx: number, cy: number): string | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const x = cx - rect.left, y = cy - rect.top;
    for (const p of this.placed) if (x >= p.x0 - 3 && x <= p.x1 + 3 && y >= p.y0 - 3 && y <= p.y1 + 3) return p.id;
    if (this.mode === "galaxy") return null;
    this.ndc.set((x / rect.width) * 2 - 1, -(y / rect.height) * 2 + 1);
    this.ray.setFromCamera(this.ndc, this.camera);
    const meshes: THREE.Object3D[] = [];
    if (this.mode === "solar") for (const n of this.nodes.values()) { if (n.anchor.visible && (n.body.kind !== "moon" || this.layers.moons)) meshes.push(n.mesh); }
    else this.compare.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.userData.id) meshes.push(o); });
    const hit = this.ray.intersectObjects(meshes, false)[0];
    return (hit?.object.userData.id as string | undefined) ?? null;
  }

  private onDown = (e: PointerEvent) => { this.down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  private onUp = (e: PointerEvent) => {
    const d = this.down;
    this.down = null;
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5 || performance.now() - d.t > 600) return;
    const id = this.pickId(e.clientX, e.clientY);
    if (id) this.focus(id);
  };
  private onDbl = (e: MouseEvent) => { const id = this.pickId(e.clientX, e.clientY); if (id) this.focus(id); };
  private onMove = (e: PointerEvent) => { this.pendingMove = e; };
  private onLeave = () => { this.pendingMove = null; this.hoverId = ""; this.cb.onHover(null); };

  private handleMove() {
    const e = this.pendingMove;
    if (!e) return;
    this.pendingMove = null;
    if (this.down) return;
    const id = this.pickId(e.clientX, e.clientY);
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.renderer.domElement.style.cursor = id ? "pointer" : "grab";
    if (id || this.hoverId) this.cb.onHover(id ? { id, x: e.clientX - rect.left, y: e.clientY - rect.top } : null);
    this.hoverId = id ?? "";
  }

  // ------------------------------------------------------------------ frame loop

  private resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private tmp = new THREE.Vector3();
  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;

    if (this.mode === "solar") {
      const dDays = this.speed * dt;
      this.days += dDays;
      this.updateBodies(dDays);
      this.nodes.get("sun")!.mesh.rotation.y += dt * 0.02;
      (this.earthMat.uniforms.sunPos!.value as THREE.Vector3).set(0, 0, 0);
      if (now - this.timeTick > 250) { this.timeTick = now; this.cb.onTime(this.days); }
    } else if (this.mode === "compare") {
      (this.earthMat.uniforms.sunPos!.value as THREE.Vector3).set(-1e5, 2.5e4, 6e4);
      for (const [id, o] of this.compareMeshes) if (id !== "sun") o.children[0]!.children[0]!.rotation.y += dt * 0.15;
      (this.compareMeshes.get("sun") as THREE.Mesh).rotation.y += dt * 0.01;
    } else {
      this.galaxy.rotation.y += dt * 0.004;
    }

    // camera flight / follow
    if (this.fly) {
      const f = this.fly;
      const t = Math.min(1, (now - f.t0) / f.ms);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const toT = f.toId ? this.worldPosOf(f.toId) : f.toT;
      this.controls.target.lerpVectors(f.fromT, toT, e);
      const d0 = f.fromOff.length(), d1 = f.toOff.length();
      const dist = Math.exp(THREE.MathUtils.lerp(Math.log(d0), Math.log(d1), e));
      const dir = f.fromOff.clone().normalize().lerp(f.toOff.clone().normalize(), e).normalize();
      this.camera.position.copy(this.controls.target).add(dir.multiplyScalar(dist));
      if (t >= 1) {
        this.fly = null;
        this.follow = f.toId;
        if (this.follow) this.lastFollowPos.copy(toT);
      }
    } else if (this.follow && this.mode === "solar") {
      const p = this.worldPosOf(this.follow);
      const delta = p.clone().sub(this.lastFollowPos);
      this.camera.position.add(delta);
      this.controls.target.add(delta);
      this.lastFollowPos.copy(p);
    }
    this.controls.update();

    const dist = this.camera.position.distanceTo(this.controls.target);
    const atMax = dist > this.controls.maxDistance * 0.92;
    if (atMax !== this.atMax) { this.atMax = atMax; this.cb.onView({ atMax }); }

    // highlight the selected orbit
    if (this.mode === "solar") for (const n of this.nodes.values()) if (n.orbitLine) (n.orbitLine.material as THREE.LineBasicMaterial).opacity = n.body.id === this.selected ? 0.9 : n.body.kind === "moon" ? 0.28 : 0.32;

    this.handleMove();
    this.renderer.render(this.scene, this.camera);
    this.updateLabels();
  };

  private worldPosOf(id: string) {
    const n = this.nodes.get(id);
    return n ? n.mesh.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3();
  }

  // ------------------------------------------------------------------ labels

  private labelsList(): LabelInfo[] {
    const out: LabelInfo[] = [];
    if (this.mode === "solar") {
      const camPos = this.camera.position;
      for (const n of this.nodes.values()) {
        const b = n.body;
        if (b.kind === "moon") {
          if (!this.layers.moons) continue;
          const parent = this.nodes.get(b.parent!)!;
          const pd = camPos.distanceTo(parent.mesh.getWorldPosition(this.tmp));
          if (pd > parent.radius * 40 && b.id !== this.selected) continue;
        }
        const w = n.mesh.getWorldPosition(new THREE.Vector3());
        out.push({ key: `b:${b.id}`, id: b.id, text: b.name, cls: `sp-${b.kind}`, world: w, prio: b.id === this.selected ? -10 : b.kind === "star" ? 0 : b.kind === "planet" ? 1 : b.kind === "dwarf" ? 2 : 3 });
      }
    } else if (this.mode === "compare") {
      for (const [id, o] of this.compareMeshes) {
        const b = BODY[id]!;
        const w = o.getWorldPosition(new THREE.Vector3());
        const r = b.diameterKm / EARTH_D;
        if (id === "sun") w.set(-6, 0, 0);
        else w.y -= (id === "saturn" ? r * 1.2 : r) + 0.6;
        out.push({ key: `c:${id}`, id, text: b.name, sub: `${b.diameterKm.toLocaleString("en-US")} km`, cls: "sp-compare", world: w, prio: id === this.selected ? -10 : 1 });
      }
    } else {
      for (const [id, p] of this.galaxyPoints) {
        const w = p.clone().applyMatrix4(this.galaxy.matrixWorld);
        const isArm = id.startsWith("arm:");
        out.push({ key: `g:${id}`, id: isArm ? "arms" : id, text: isArm ? id.slice(4) : GALAXY_SPOTS[id]!.name, cls: isArm ? "sp-arm" : id === "solar" ? "sp-here" : "sp-gc", world: w, prio: isArm ? 2 : 0 });
      }
    }
    return out;
  }

  private updateLabels() {
    if (!this.layers.labels) { this.placed = []; return; }
    const w = this.host.clientWidth, h = this.host.clientHeight;
    const items = this.labelsList().sort((a, b) => a.prio - b.prio);
    const placed: Placed[] = [];
    const used = new Set<string>();
    const camDir = this.camera.getWorldDirection(new THREE.Vector3());
    for (const it of items) {
      if (this.tmp.copy(it.world).sub(this.camera.position).dot(camDir) <= 0) continue;
      this.tmp.copy(it.world).project(this.camera);
      const x = (this.tmp.x * 0.5 + 0.5) * w, y = (-this.tmp.y * 0.5 + 0.5) * h;
      if (x < -40 || x > w + 40 || y < -20 || y > h + 20) continue;
      let el = this.labelEls.get(it.key);
      if (!el) {
        el = document.createElement("div");
        el.className = `sp-label ${it.cls}`;
        const b = BODY[it.id];
        if (b && this.mode !== "galaxy") { const dot = document.createElement("span"); dot.className = "sp-dot"; dot.style.background = b.color; el.appendChild(dot); }
        const tx = document.createElement("span"); tx.textContent = it.text; el.appendChild(tx);
        if (it.sub) { const s = document.createElement("small"); s.textContent = it.sub; el.appendChild(s); }
        this.labelHost.appendChild(el);
        this.labelEls.set(it.key, el);
        this.labelW.set(it.key, el.offsetWidth || it.text.length * 7);
      }
      const lw = this.labelW.get(it.key)!;
      const lh = it.sub ? 30 : 18;
      const centred = this.mode !== "solar";
      // solar labels sit just right of the body; others are centred under/over their anchor
      const ox = centred ? x - lw / 2 : x + 6;
      const oy = centred ? y - lh / 2 : y - lh / 2;
      const r = { x0: ox, y0: oy, x1: ox + lw, y1: oy + lh, id: it.id };
      if (placed.some((p) => r.x0 < p.x1 + 2 && r.x1 > p.x0 - 2 && r.y0 < p.y1 && r.y1 > p.y0)) continue;
      placed.push(r);
      used.add(it.key);
      el.style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)`;
      el.classList.toggle("sp-selected", it.id === this.selected);
      el.style.display = "";
    }
    for (const [k, el] of this.labelEls) if (!used.has(k)) el.style.display = "none";
    this.placed = placed;
  }
}

export { MAIN_IDS };
