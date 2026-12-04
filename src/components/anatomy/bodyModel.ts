/**
 * Modelled parts that the real-scan anatomy dataset does not contain: female reproductive organs, the female
 * body outline, the pregnant uterus and the fetus (metres; feet at y = 0, facing +z; the person's LEFT is +x).
 */
import * as THREE from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import type { Sex, SystemId } from "./content";

export type Part = { id: string; system: SystemId; sex?: Sex; group: THREE.Group; mats: THREE.MeshPhysicalMaterial[]; baseOpacity: number };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/* ------------------------------------------------------------------ geometry helpers */

/** Tube with a varying radius along a Catmull-Rom curve (THREE.TubeGeometry only does constant radius). */
export function tubeVar(points: THREE.Vector3[], radius: (u: number) => number, seg = 120, radial = 14, tension = 0.5) {
  const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", tension);
  const frames = curve.computeFrenetFrames(seg, false);
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, p = curve.getPointAt(u), r = radius(u);
    const N = frames.normals[i]!, B = frames.binormals[i]!;
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const n = new THREE.Vector3(c * N.x + s * B.x, c * N.y + s * B.y, c * N.z + s * B.z);
      pos.push(p.x + r * n.x, p.y + r * n.y, p.z + r * n.z);
      nor.push(n.x, n.y, n.z);
      uv.push(u, j / radial);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  // round end caps
  return { geo: g, curve };
}
const tube = (pts: THREE.Vector3[], r: number, seg = 80, radial = 10) => tubeVar(pts, () => r, seg, radial).geo;

/** Ellipsoid, optionally reshaped per vertex. */
function ell(rx: number, ry: number, rz: number, deform?: (v: THREE.Vector3) => void, detail: [number, number] = [48, 32]) {
  const g = new THREE.SphereGeometry(1, detail[0], detail[1]);
  const p = g.attributes.position!;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    deform?.(v);
    p.setXYZ(i, v.x * rx, v.y * ry, v.z * rz);
  }
  g.computeVertexNormals();
  return g;
}

function capsuleBetween(a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len), 8, 18), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}

export const organMat = (color: string, opts: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: new THREE.Color("#ffd9d0"), transparent: true, ...opts });

/* ------------------------------------------------------------------ key anatomical points (shared with the process animations) */

export const P = {
  mouth: V(0, 1.545, 0.085),
  pharynx: V(0, 1.52, 0.045),
  cardia: V(0.035, 1.11, 0),
  pylorus: V(0.005, 1.005, 0.055),
  heart: V(0.02, 1.215, 0.045),
  liver: V(-0.06, 1.1, 0.03),
  kidneyR: V(-0.07, 1.005, -0.06),
  kidneyL: V(0.07, 1.02, -0.06),
  bladder: V(0, 0.865, 0.055),
  uterus: V(0, 0.9, 0.015),
  cervix: V(0, 0.862, 0.012),
  ovaryL: V(0.065, 0.905, 0),
  ovaryR: V(-0.065, 0.905, 0),
  ampullaL: V(0.052, 0.934, 0.008),
  navel: V(0, 1.0, 0.1),
};

export const PATHS = {
  esophagus: [P.pharynx, V(0, 1.47, 0), V(0, 1.35, -0.015), V(0.01, 1.2, -0.01), V(0.025, 1.13, -0.005), P.cardia],
  stomach: [P.cardia, V(0.07, 1.125, 0.012), V(0.1, 1.08, 0.03), V(0.088, 1.035, 0.05), V(0.04, 1.01, 0.062), P.pylorus],
  duodenum: [P.pylorus, V(-0.025, 1.0, 0.045), V(-0.035, 0.978, 0.032), V(-0.012, 0.965, 0.03), V(0.03, 0.972, 0.025), V(0.05, 0.962, 0.035)],
  smallIntestine: (() => {
    const pts: THREE.Vector3[] = [V(0.05, 0.962, 0.035)];
    const rows = 7;
    for (let r = 0; r < rows; r++) {
      const y = 0.953 - r * 0.011;
      const dir = r % 2 === 0 ? -1 : 1;
      for (let k = 0; k <= 8; k++) {
        const x = dir * (0.07 - (k / 8) * 0.14);
        pts.push(V(x, y + 0.006 * Math.sin(k * 1.7 + r), 0.04 + 0.022 * Math.sin(k * 1.3 + r * 2.1)));
      }
    }
    pts.push(V(-0.085, 0.885, 0.035));
    return pts;
  })(),
  largeIntestine: [V(-0.1, 0.885, 0.03), V(-0.105, 0.95, 0.03), V(-0.1, 1.02, 0.035), V(-0.05, 1.005, 0.068), V(0, 0.995, 0.072), V(0.06, 1.01, 0.066), V(0.105, 1.035, 0.035), V(0.112, 0.96, 0.025), V(0.106, 0.892, 0.025), V(0.08, 0.862, 0.03), V(0.03, 0.86, 0.008)],
  rectum: [V(0.03, 0.86, 0.008), V(0.005, 0.84, -0.03), V(0, 0.8, -0.042), V(0, 0.772, -0.036)],
  aorta: [V(0.015, 1.24, 0.04), V(0.02, 1.29, 0.02), V(0.01, 1.3, -0.02), V(0.012, 1.22, -0.045), V(0.012, 1.05, -0.04), V(0.01, 0.95, -0.03)],
  ureterR: [V(-0.05, 1.0, -0.05), V(-0.045, 0.95, -0.035), V(-0.035, 0.9, -0.005), V(-0.022, 0.872, 0.035)],
  ureterL: [V(0.05, 1.015, -0.05), V(0.045, 0.95, -0.035), V(0.035, 0.9, -0.005), V(0.022, 0.872, 0.035)],
  urethraF: [V(0, 0.836, 0.06), V(0, 0.81, 0.064), V(0, 0.785, 0.066)],
  urethraM: [V(0, 0.836, 0.056), V(0, 0.82, 0.045), V(0, 0.8, 0.07), V(0, 0.79, 0.098), V(0, 0.735, 0.125)],
  vagina: [V(0, 0.865, 0.012), V(0, 0.835, 0.02), V(0, 0.8, 0.03), V(0, 0.776, 0.035)],
  tubeL: [V(0.026, 0.928, 0.01), V(0.045, 0.936, 0.008), V(0.065, 0.93, 0), V(0.077, 0.913, -0.008)],
  tubeR: [V(-0.026, 0.928, 0.01), V(-0.045, 0.936, 0.008), V(-0.065, 0.93, 0), V(-0.077, 0.913, -0.008)],
  spine: [V(0, 1.56, -0.03), V(0, 1.45, -0.05), V(0, 1.3, -0.085), V(0, 1.15, -0.08), V(0, 1.02, -0.06), V(0, 0.95, -0.075), V(0, 0.9, -0.09)],
};

/* ------------------------------------------------------------------ body "glass" skin */

export function glassMaterial(color: string) {
  return new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(color) }, opacity: { value: 0.35 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 color; uniform float opacity; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.3); vec3 c = mix(color, vec3(1.0), f * 0.35);
        gl_FragColor = vec4(c, clamp(opacity * (0.22 + 1.25 * f), 0.0, 1.0));
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  });
}

export function buildBody(sex: Sex, mat: THREE.ShaderMaterial) {
  const g = new THREE.Group();
  const f = sex === "female";
  // torso: lathe profile (radius by height), squashed front-to-back
  const prof: [number, number][] = f
    ? [[0.8, 0.0], [0.805, 0.12], [0.84, 0.175], [0.9, 0.192], [0.97, 0.155], [1.03, 0.135], [1.1, 0.15], [1.2, 0.163], [1.3, 0.168], [1.38, 0.178], [1.43, 0.14], [1.46, 0.07], [1.47, 0.0]]
    : [[0.8, 0.0], [0.805, 0.12], [0.84, 0.16], [0.9, 0.172], [0.97, 0.158], [1.03, 0.152], [1.1, 0.16], [1.2, 0.178], [1.3, 0.188], [1.38, 0.205], [1.43, 0.15], [1.46, 0.07], [1.47, 0.0]];
  const lathe = new THREE.LatheGeometry(prof.map(([y, r]) => new THREE.Vector2(r, y)), 64);
  lathe.scale(1, 1, 0.62);
  lathe.computeVertexNormals();
  g.add(new THREE.Mesh(lathe, mat));
  g.add(capsuleBetween(V(0, 1.44, -0.005), V(0, 1.55, 0), 0.052, mat));
  const head = new THREE.Mesh(ell(0.092, 0.118, 0.108), mat);
  head.position.set(0, 1.625, 0.005);
  g.add(head);
  if (f) for (const s of [-1, 1]) { const b = new THREE.Mesh(ell(0.062, 0.058, 0.052), mat); b.position.set(s * 0.075, 1.245, 0.072); g.add(b); }
  for (const s of [-1, 1]) {
    const sh = V(s * (f ? 0.185 : 0.205), 1.405, -0.005), el = V(s * (f ? 0.225 : 0.245), 1.11, -0.01), wr = V(s * (f ? 0.255 : 0.275), 0.865, 0.01);
    g.add(capsuleBetween(sh, el, f ? 0.038 : 0.044, mat), capsuleBetween(el, wr, f ? 0.031 : 0.035, mat));
    const hand = new THREE.Mesh(ell(0.022, 0.06, 0.04), mat);
    hand.position.set(wr.x + s * 0.005, 0.8, 0.012);
    const hip = V(s * 0.09, 0.85, 0), kn = V(s * 0.1, 0.47, 0.01), an = V(s * 0.1, 0.075, -0.005);
    g.add(hand, capsuleBetween(hip, kn, f ? 0.074 : 0.07, mat), capsuleBetween(kn, an, f ? 0.05 : 0.052, mat));
    const foot = new THREE.Mesh(ell(0.04, 0.03, 0.11), mat);
    foot.position.set(s * 0.1, 0.03, 0.05);
    g.add(foot);
  }
  if (!f) { const sc = new THREE.Mesh(ell(0.04, 0.04, 0.035), mat); sc.position.set(0, 0.755, 0.075); g.add(sc); }
  g.traverse((o) => { o.renderOrder = 10; });
  return g;
}

/* ------------------------------------------------------------------ organs & skeleton */

/** Female reproductive organs (the real-scan dataset comes from a male body, so these are modelled). */
export function buildFemaleParts(): Part[] {
  const parts: Part[] = [];
  const add = (id: string, system: SystemId, meshes: THREE.Object3D[], mats: THREE.MeshPhysicalMaterial[], sex?: Sex, baseOpacity = 1) => {
    const group = new THREE.Group();
    group.name = id;
    for (const m of meshes) { group.add(m); m.traverse((o) => { o.userData.part = id; }); }
    parts.push({ id, system, sex, group, mats, baseOpacity });
  };
  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, pos?: THREE.Vector3) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.copy(pos); return m; };

  // ---- female reproductive
  {
    const um = organMat("#d9637c", { roughness: 0.45 });
    const pear = new THREE.LatheGeometry([[0, -0.036], [0.011, -0.035], [0.014, -0.02], [0.022, -0.005], [0.03, 0.015], [0.031, 0.028], [0.022, 0.038], [0, 0.042]].map(([r, y]) => new THREE.Vector2(r, y)), 40);
    pear.scale(1, 1, 0.72);
    pear.computeVertexNormals();
    add("uterus", "reproductive", [mesh(pear, um, P.uterus)], [um], "female");
    const om = organMat("#f0b2c4", { roughness: 0.65 });
    add("ovaries", "reproductive", [mesh(ell(0.016, 0.01, 0.01), om, P.ovaryR), mesh(ell(0.016, 0.01, 0.01), om, P.ovaryL)], [om], "female");
    const tm = organMat("#e889a3");
    const fimbriae: THREE.Mesh[] = [];
    for (const [s, path] of [[1, PATHS.tubeL], [-1, PATHS.tubeR]] as const) {
      const end = path[path.length - 1]!;
      for (let k = 0; k < 6; k++) { const c = mesh(new THREE.ConeGeometry(0.0022, 0.012, 6), tm, end.clone().add(V(s * 0.003, -0.004 + k * 0.0015, -0.004 + k * 0.0016))); c.rotation.z = s * (1.6 + k * 0.15); fimbriae.push(c); }
    }
    add("fallopianTubes", "reproductive", [mesh(tubeVar(PATHS.tubeL, (u) => 0.0028 + u * 0.003, 60, 10).geo, tm), mesh(tubeVar(PATHS.tubeR, (u) => 0.0028 + u * 0.003, 60, 10).geo, tm), ...fimbriae], [tm], "female");
    const cm = organMat("#c74d6b");
    add("cervix", "reproductive", [mesh(new THREE.CylinderGeometry(0.0115, 0.013, 0.014, 20), cm, P.cervix)], [cm], "female");
    const vm = organMat("#dc7790", { opacity: 0.9 });
    add("vagina", "reproductive", [mesh(tube(PATHS.vagina, 0.011, 60, 14), vm)], [vm], "female", 0.9);
    const brm = organMat("#f2c0a6", { roughness: 0.6, opacity: 0.85 });
    const lob: THREE.Mesh[] = [];
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      lob.push(mesh(ell(0.011, 0.011, 0.011), brm, V(s * 0.075 + Math.cos(a) * 0.03, 1.245 + Math.sin(a) * 0.028, 0.085)));
      lob.push(mesh(tube([V(s * 0.075 + Math.cos(a) * 0.026, 1.245 + Math.sin(a) * 0.024, 0.088), V(s * 0.075, 1.245, 0.118)], 0.0018, 8, 6), brm));
    }
    add("breasts", "reproductive", lob, [brm], "female", 0.85);
  }
  for (const p of parts) p.group.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = false; } });
  return parts;
}

/* ------------------------------------------------------------------ fetus */

/** Smooth blend of spheres/capsules into one organic surface (signed-distance metaball, marching cubes). */

type Blob = { p: THREE.Vector3; r: number };
/** Capsule as a chain of overlapping blobs so it blends smoothly into neighbours. */
const limbBlobs = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, n = 6): Blob[] =>
  Array.from({ length: n + 1 }, (_, i) => ({ p: a.clone().lerp(b, i / n), r: r0 + (r1 - r0) * (i / n) }));

/**
 * A curled fetus whose proportions change with gestational week, built as one smooth skin (metaballs) instead of
 * separate primitives. Units: crown–rump length = 1 (scaled by the caller). Faces +z; head at +y.
 */
export function buildFetus(week: number) {
  const g = new THREE.Group();
  const early = week < 10;
  const fat = THREE.MathUtils.clamp((week - 20) / 20, 0, 1);
  const skin = new THREE.MeshPhysicalMaterial({
    color: early ? "#f0a19b" : week < 24 ? "#eda393" : "#f0b49c", roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.5,
    sheen: 0.8, sheenColor: new THREE.Color("#ffd2c4"), sheenRoughness: 0.6, transparent: early, opacity: early ? 0.9 : 1,
  });
  if (week < 6) {
    for (let i = 0; i < 18; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), skin); s.position.copy(new THREE.Vector3().randomDirection().multiplyScalar(0.3)); g.add(s); }
    return g;
  }
  const headFrac = early ? 0.52 : THREE.MathUtils.lerp(0.48, 0.34, (week - 10) / 30);
  const hr = headFrac / 2;
  const blobs: Blob[] = [];
  const head = V(0, 0.5 - hr, 0.05);
  // skull + face: cranium, slightly flattened sides, forehead, cheeks, chin
  blobs.push({ p: head, r: hr }, { p: head.clone().add(V(0, -hr * 0.35, hr * 0.42)), r: hr * 0.62 }, { p: head.clone().add(V(0, -hr * 0.72, hr * 0.42)), r: hr * 0.36 });
  if (!early) for (const s of [-1, 1]) blobs.push({ p: head.clone().add(V(s * hr * 0.42, -hr * 0.42, hr * 0.5)), r: hr * 0.3 * (1 + fat * 0.3) });
  if (early) {
    // C-shaped embryo with tail and limb buds
    const spine = [V(0, 0.5 - hr * 1.7, -0.08), V(0, 0.12, -0.17), V(0, -0.15, -0.12), V(0, -0.36, 0.04), V(0, -0.44, 0.18)];
    spine.forEach((p, i) => blobs.push({ p, r: 0.17 * (1 - i * 0.17) }));
    for (const s of [-1, 1]) blobs.push({ p: V(s * 0.12, 0.04, 0.02), r: 0.06 }, { p: V(s * 0.11, -0.27, 0.06), r: 0.065 });
  } else {
    const ty = 0.5 - headFrac - 0.17;
    // neck, chest, round belly, back curved forward (fetal position)
    blobs.push({ p: V(0, ty + 0.2, 0.0), r: 0.1 + fat * 0.02 }, { p: V(0, ty + 0.08, -0.02), r: 0.17 + fat * 0.04 }, { p: V(0, ty - 0.08, 0.02), r: 0.17 + fat * 0.05 }, { p: V(0, ty - 0.2, -0.02), r: 0.14 + fat * 0.04 });
    for (const s of [-1, 1]) {
      // arms folded to the chest, hands near the face
      const sh = V(s * 0.14, ty + 0.15, 0.0), el = V(s * 0.16, ty - 0.03, 0.15), hand = V(s * 0.05, ty + 0.14, 0.2);
      blobs.push(...limbBlobs(sh, el, 0.055 + fat * 0.015, 0.045 + fat * 0.012), ...limbBlobs(el, hand, 0.045 + fat * 0.012, 0.038 + fat * 0.008));
      blobs.push({ p: hand.clone().add(V(0, 0.02, 0.015)), r: 0.042 });
      // legs tucked up: thigh to knee, shin to crossed feet
      const hip = V(s * 0.09, ty - 0.18, 0.03), knee = V(s * 0.12, ty + 0.03, 0.25), foot = V(s * 0.04, ty - 0.16, 0.28);
      blobs.push(...limbBlobs(hip, knee, 0.08 + fat * 0.025, 0.06 + fat * 0.018), ...limbBlobs(knee, foot, 0.058 + fat * 0.016, 0.042 + fat * 0.01));
      blobs.push({ p: foot.clone().add(V(0, -0.01, 0.04)), r: 0.045 }, { p: foot.clone().add(V(0, -0.015, 0.075)), r: 0.035 });
    }
  }
  // marching cubes over the blob field (domain −0.6..0.6 → MarchingCubes local −1..1)
  const res = 56;
  const mc = new MarchingCubes(res, skin, false, false, 120000);
  // compact Wyvill kernel (1 − d²/R²)³ with R = 1.8·r: zero beyond R, value 0.33 at d = r → iso 0.33 gives radius r
  mc.isolation = 0.33;
  const S = 0.6;
  const field = mc.field as Float32Array;
  for (let z = 0; z < res; z++) for (let y = 0; y < res; y++) for (let x = 0; x < res; x++) {
    const px = ((x / (res - 1)) * 2 - 1) * S, py = ((y / (res - 1)) * 2 - 1) * S, pz = ((z / (res - 1)) * 2 - 1) * S;
    let v = 0;
    for (const b of blobs) {
      const dx = px - b.p.x, dy = py - b.p.y, dz = pz - b.p.z;
      const R2 = b.r * b.r * 3.24, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < R2) { const k = 1 - d2 / R2; v += k * k * k; }
    }
    field[x + y * res + z * res * res] = v;
  }
  mc.update();
  // bake into a normal mesh (MarchingCubes keeps a large dynamic buffer)
  const geo = new THREE.BufferGeometry();
  const n = mc.count;
  geo.setAttribute("position", new THREE.BufferAttribute((mc.geometry.attributes.position!.array as Float32Array).slice(0, n * 3), 3));
  geo.setAttribute("normal", new THREE.BufferAttribute((mc.geometry.attributes.normal!.array as Float32Array).slice(0, n * 3), 3));
  geo.scale(S, S, S);
  mc.geometry.dispose();
  const body = new THREE.Mesh(geo, skin);
  g.add(body);
  if (!early) {
    // closed eyes, tiny ears, nose
    const lid = new THREE.MeshStandardMaterial({ color: "#b8726a", roughness: 0.6 });
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.1, 12, 8), lid);
      e.scale.set(1.4, 0.45, 0.6);
      e.position.copy(head).add(V(s * hr * 0.32, -hr * 0.18, hr * 0.86));
      g.add(e);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.17, 12, 8), skin);
      ear.scale.set(0.45, 1, 0.8);
      ear.position.copy(head).add(V(s * hr * 0.96, -hr * 0.2, -hr * 0.05));
      g.add(ear);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.1, 12, 8), skin);
    nose.position.copy(head).add(V(0, -hr * 0.4, hr * 0.98));
    g.add(nose);
  } else {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0x331111 }));
    eye.position.copy(head).add(V(0.1, 0.02, hr * 0.7));
    g.add(eye);
  }
  return g;
}
