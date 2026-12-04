#!/usr/bin/env node
/**
 * Builds the web-ready 3D anatomy models used by /science/human-body.
 *
 * Usage:  node --max-old-space-size=8192 scripts/build-anatomy.mjs <raw-dir>
 *
 * <raw-dir> must contain the Z-Anatomy FBX exports (https://github.com/LluisV/Z-Anatomy/tree/PC-Version/Resources/Models/FBX):
 *   VisceralSystem100.fbx, CardioVascular41.fbx, NervousSystem100.fbx, SkeletalSystem100.fbx,
 *   MuscularSystem100.fbx, LymphoidOrgans100.fbx, Regions_of_human_body100.fbx
 *
 * Licence of the models (must be shown wherever they are used):
 *   "BodyParts3D – The Database Center for Life Science – CC BY-SA 2.1 Japan"
 *   "Z-Anatomy – The open source atlas of anatomy – CC BY-SA 4.0"
 *
 * For every anatomical structure: bake its transform, convert cm → m, weld vertices, simplify with
 * meshoptimizer (shape-preserving) to a per-system triangle budget, recompute smooth normals, then write
 * one meshopt-compressed GLB per body system plus a small JSON index of all parts.
 */
import fs from "node:fs";
import path from "node:path";

// FBXLoader only touches the DOM for textures; these models have none, so tiny stubs are enough.
globalThis.self = globalThis;
globalThis.window = globalThis;
globalThis.document = { createElementNS: () => ({ style: {}, addEventListener() {}, removeEventListener() {} }), createElement: () => ({ style: {}, getContext: () => null }) };

const THREE = await import("three");
const { FBXLoader } = await import("three/examples/jsm/loaders/FBXLoader.js");
const { mergeVertices } = await import("three/examples/jsm/utils/BufferGeometryUtils.js");
const { MeshoptSimplifier, MeshoptEncoder } = await import("meshoptimizer");
const { Document, NodeIO } = await import("@gltf-transform/core");
const { EXTMeshoptCompression, KHRMeshQuantization } = await import("@gltf-transform/extensions");
const { quantize, meshopt, dedup, prune } = await import("@gltf-transform/functions");

const raw = process.argv[2];
if (!raw) { console.error("Usage: node scripts/build-anatomy.mjs <raw-dir>"); process.exit(1); }
const out = path.resolve("public/models/anatomy");
fs.mkdirSync(out, { recursive: true });
await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;

/** system id → source file + triangle budget for the web version */
const SYSTEMS = [
  { id: "visceral", file: "VisceralSystem100.fbx", budget: 220_000 },
  { id: "skeletal", file: "SkeletalSystem100.fbx", budget: 300_000 },
  { id: "cardio", file: "CardioVascular41.fbx", budget: 300_000 },
  { id: "muscular", file: "MuscularSystem100.fbx", budget: 320_000 },
  { id: "nervous", file: "NervousSystem100.fbx", budget: 300_000 },
  { id: "lymphoid", file: "LymphoidOrgans100.fbx", budget: 50_000 },
  { id: "skin", file: "Regions_of_human_body100.fbx", budget: 70_000 },
];

/** Z-Anatomy helper nodes: label pointers end in "j", groups in "g", text in "t". */
const isHelper = (name) => /j$/.test(name) || /^Cross_Section/.test(name) || /^(Text|Label)/i.test(name);
const cleanGroup = (n) => n.replace(/[gt]$/, "").replace(/_/g, " ").trim();

const index = [];
for (const sys of SYSTEMS) {
  const t0 = Date.now();
  const buf = fs.readFileSync(path.join(raw, sys.file));
  const root = new FBXLoader().parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), "");
  root.updateMatrixWorld(true);

  const parts = [];
  let total = 0;
  root.traverse((o) => {
    if (!o.isMesh || isHelper(o.name)) return;
    const g0 = o.geometry;
    const tris = g0.index ? g0.index.count / 3 : g0.attributes.position.count / 3;
    if (tris < 40) return;
    // group chain, e.g. ["Heart", "Left ventricle"] — used to map structures to organs and systems
    const chain = [];
    for (let p = o.parent; p && p !== root; p = p.parent) if (p.name && !isHelper(p.name)) chain.unshift(cleanGroup(p.name));
    parts.push({ o, tris, chain });
    total += tris;
  });
  const ratio = Math.min(1, sys.budget / total);

  const doc = new Document();
  const buffer = doc.createBuffer();
  const scene = doc.createScene(sys.id);
  const used = new Map();
  let outTris = 0;
  let flipped = 0;

  for (const { o, tris, chain } of parts) {
    let g = new THREE.BufferGeometry();
    g.setAttribute("position", o.geometry.attributes.position.clone());
    if (o.geometry.index) g.setIndex(o.geometry.index.clone());
    g.applyMatrix4(o.matrixWorld);
    g.scale(0.01, 0.01, 0.01); // centimetres → metres
    g = mergeVertices(g, 1e-5);
    const pos = g.attributes.position.array;
    let idx = new Uint32Array(g.index.array);
    // Some source meshes are inside-out (faces wound inwards — e.g. mirrored left/right copies). The signed volume
    // of a closed mesh is negative in that case; flip those so normals and back-face culling work.
    {
      let cx = 0, cy = 0, cz = 0; const nv = pos.length / 3;
      for (let i = 0; i < pos.length; i += 3) { cx += pos[i]; cy += pos[i + 1]; cz += pos[i + 2]; }
      cx /= nv; cy /= nv; cz /= nv;
      let vol = 0;
      for (let i = 0; i < idx.length; i += 3) {
        const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
        const ax = pos[a] - cx, ay = pos[a + 1] - cy, az = pos[a + 2] - cz;
        const bx = pos[b] - cx, by = pos[b + 1] - cy, bz = pos[b + 2] - cz;
        const qx = pos[c] - cx, qy = pos[c + 1] - cy, qz = pos[c + 2] - cz;
        vol += ax * (by * qz - bz * qy) - ay * (bx * qz - bz * qx) + az * (bx * qy - by * qx);
      }
      if (vol < 0) { flipped++; for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } }
    }

    // shape-preserving simplification; small structures keep more detail so nothing collapses
    const want = Math.max(60, Math.min(tris, Math.round(tris * ratio * (tris < 2000 ? 2.2 : 1))));
    if (want < tris * 0.95) {
      const [simplified] = MeshoptSimplifier.simplify(idx, pos, 3, want * 3, 0.02, ["LockBorder"]);
      if (simplified.length >= 36) idx = simplified;
    }
    // compact unused vertices
    const remap = new Int32Array(pos.length / 3).fill(-1);
    const newPos = [];
    const newIdx = new Uint32Array(idx.length);
    for (let i = 0; i < idx.length; i++) {
      const v = idx[i];
      if (remap[v] < 0) { remap[v] = newPos.length / 3; newPos.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); }
      newIdx[i] = remap[v];
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.Float32BufferAttribute(newPos, 3));
    sg.setIndex(new THREE.BufferAttribute(newIdx, 1));
    sg.computeVertexNormals();
    outTris += newIdx.length / 3;

    // unique node names (Z-Anatomy repeats some names)
    let name = o.name;
    const n = used.get(name) ?? 0;
    used.set(name, n + 1);
    if (n) name = `${name}#${n}`;

    const prim = doc.createPrimitive()
      .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(sg.attributes.position.array)).setBuffer(buffer))
      .setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(new Float32Array(sg.attributes.normal.array)).setBuffer(buffer))
      .setIndices(doc.createAccessor().setType("SCALAR").setArray(newPos.length / 3 < 65535 ? new Uint16Array(newIdx) : newIdx).setBuffer(buffer));
    const mesh = doc.createMesh(name).addPrimitive(prim);
    const node = doc.createNode(name).setMesh(mesh).setExtras({ c: chain });
    scene.addChild(node);
    index.push({ n: name, s: sys.id, c: chain });
  }

  doc.createExtension(KHRMeshQuantization).setRequired(true);
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  await doc.transform(dedup(), prune(), quantize({ quantizePosition: 14, quantizeNormal: 10 }), meshopt({ encoder: MeshoptEncoder, level: "medium" }));
  const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ "meshopt.encoder": MeshoptEncoder });
  const file = path.join(out, `${sys.id}.glb`);
  await io.write(file, doc);
  console.log(`${sys.id.padEnd(9)} ${parts.length} parts (${flipped} inside-out fixed)  ${Math.round(total)} → ${Math.round(outTris)} tris  ${(fs.statSync(file).size / 1e6).toFixed(1)} MB  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
fs.writeFileSync(path.join(out, "index.json"), JSON.stringify(index));
fs.writeFileSync(path.join(out, "LICENSE.txt"), [
  "3D anatomy models in this folder are derived from:",
  "  BodyParts3D – The Database Center for Life Science – CC BY-SA 2.1 Japan (https://lifesciencedb.jp/bp3d/)",
  "  Z-Anatomy – The open source atlas of anatomy – CC BY-SA 4.0 (https://www.z-anatomy.com)",
  "Modified (simplified and compressed for the web) by scripts/build-anatomy.mjs. Licensed CC BY-SA 4.0.",
  "",
].join("\n"));
console.log("index.json", index.length, "parts");
