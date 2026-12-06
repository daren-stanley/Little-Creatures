// Little Creatures v0.9: the railway. Little steam trains like a model train set: no faces on the engines, a little creature drives
// each one. A train comes out of a tunnel in your wall (or a hill on the floor, the sofa or a table), lays its track in front of it,
// the track fades away behind it, and it disappears into another tunnel. Units: metres. A vehicle faces +z, its rails at y = 0.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MASK_MAT } from './doors.js';

export const GAUGE = 0.045;           // between the rails
export const RT = 0.0105;             // rail top above the ground: ballast, sleeper, rail
const GAP = 0.012;                    // between vehicles (buffers touching)
const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
const flat = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
function box(w, h, d, m, x = 0, y = 0, z = 0) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; }
function cylX(r, len, m, seg = 18) { const g = new THREE.CylinderGeometry(r, r, len, seg); g.rotateZ(Math.PI / 2); return new THREE.Mesh(g, m); }
function cylZ(r, len, m, seg = 20) { const g = new THREE.CylinderGeometry(r, r, len, seg); g.rotateX(Math.PI / 2); return new THREE.Mesh(g, m); }
function cylY(r0, r1, h, m, seg = 14) { return new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); }
function sph(r, m, ws = 12, hs = 10) { return new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), m); }
let glowTex = null;
function glow(col, s) {
  if (!glowTex) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    glowTex = new THREE.CanvasTexture(c);
  }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  sp.scale.setScalar(s); return sp;
}
// one mesh per material: a train is built from a few hundred little shapes, far too many draw calls for the Quest with three trains
// out. Anything that moves on its own (marked userData.live: wheels, rods, the driver's eyes, the guard's arm) is left alone
function bake(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), groups = new Map(), drop = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    for (let p = o; p && p !== root; p = p.parent) if (p.userData.live) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && !(k === 'color' && o.material.vertexColors)) g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    const key = o.material.uuid; if (!groups.has(key)) groups.set(key, { m: o.material, list: [], ro: o.renderOrder }); groups.get(key).list.push(g); drop.push(o);
  });
  for (const o of drop) { o.parent.remove(o); o.geometry.dispose(); }
  for (const { m, list, ro } of groups.values()) { const g = mergeGeometries(list); for (const x of list) x.dispose(); const mesh = new THREE.Mesh(g, m); mesh.renderOrder = ro; root.add(mesh); }
  return root;
}
const STEEL = lam(0x8c8f96), BLACK = lam(0x1f1f22), HUB = lam(0x121214), GLASS = lam(0x1c2228), COAL = flat(0x18181a), BUFRED = lam(0xa8322a);

/* ---------- the engines (and what each one pulls) ---------- */
const LIVERY = {
  teak: { lower: 0x8a5a30, upper: 0x9a6638, roof: 0x5a5a5c, line: 0xd8b45a },
  crimson: { lower: 0x6e1a1e, upper: 0xe6d8b8, roof: 0x4a4a4c, line: 0xd8b45a },
  mail: { lower: 0x6e1a1e, upper: 0x6e1a1e, roof: 0x2a2a2c, line: 0xd8b45a, lit: true },
  royal: { lower: 0x4a2a5a, upper: 0xeee2c8, roof: 0xe8e0d0, line: 0xe0b84a, lit: true, big: true },
};
// len: engine length; bR: boiler radius; drivers: z of the driving axles, r their radius; small: little leading wheels; crew: the
// driver's colour (a little creature in the cab); speed: m/s
export const TRAIN_SPECS = {
  loco_wren: { body: 0x2f6b3a, trim: 0xd8b45a, wheel: 0x2f6b3a, len: 0.14, bR: 0.017, drivers: [0.024, -0.01], r: 0.014, tank: true, consist: ['coach', 'coach'], livery: 'teak', speed: 0.15, crew: 0x6f9a4a, cap: 0x2b3a5a, ears: true },
  loco_coal: { body: 0x2a2a2d, trim: 0xb8322a, wheel: 0x2a2a2d, len: 0.15, bR: 0.018, drivers: [0.04, 0.005, -0.03], r: 0.0135, tender: true, consist: ['wagon', 'wagon', 'wagon', 'van'], speed: 0.13, crew: 0xb5713c, cap: 0x1d1d1f, horns: true },
  loco_crimson: { body: 0x7a1f24, trim: 0xe0b84a, wheel: 0x7a1f24, len: 0.19, bR: 0.0185, drivers: [-0.004, -0.05], r: 0.02, small: [0.05, 0.073], tender: true, consist: ['coach', 'coach', 'coach'], livery: 'crimson', speed: 0.22, crew: 0xe0b07a, cap: 0x2a2a2c },
  loco_owl: { body: 0x1e1e22, trim: 0xc0392b, wheel: 0xa8322a, len: 0.17, bR: 0.018, drivers: [0.0, -0.042], r: 0.018, small: [0.055], tender: true, consist: ['mail', 'mail'], livery: 'mail', lamp: true, speed: 0.19, crew: 0x9fb4d0, cap: 0x1d2a4a, ears: true },
  loco_lark: { body: 0x4a2a5a, trim: 0xe0b84a, wheel: 0x4a2a5a, len: 0.19, bR: 0.0185, drivers: [-0.004, -0.05], r: 0.02, small: [0.05, 0.073], tender: true, consist: ['saloon', 'saloon'], livery: 'royal', lamp: true, gold: true, speed: 0.17, crew: 0xf3c9a8, cap: 0xc0392b },
};

function wheel(r, m, spokes) {
  const g = new THREE.Group();
  g.add(cylX(r, 0.005, m, 22));
  g.add(cylX(r * 0.3, 0.0064, HUB, 10));
  const n = spokes ? 4 : 1;
  for (let k = 0; k < n; k++) { const s = box(0.0063, r * (spokes ? 1.75 : 1.2), 0.0017, HUB); s.rotation.x = k * Math.PI / n; g.add(s); }
  if (spokes) { const t = new THREE.Mesh(new THREE.TorusGeometry(r * 0.93, r * 0.09, 6, 22), HUB); t.rotation.y = Math.PI / 2; t.scale.z = 1; g.add(t); }
  return g;
}
function axle(grp, z, r, m, spokes, list) {   // both wheels on one axle turn together
  const a = new THREE.Group(); a.position.set(0, RT + r, z); a.userData.live = true;
  for (const s of [-1, 1]) { const w = wheel(r, m, spokes); w.position.x = s * 0.0235; a.add(w); }
  bake(a); grp.add(a); list.push({ g: a, r });
}
function beams(grp, L, top, m = BUFRED) {   // buffer beams and buffers at both ends; buffers at the same height on every vehicle
  for (const e of [1, -1]) {
    const h = top - (RT + 0.008); grp.add(box(0.062, h, 0.005, m, 0, RT + 0.008 + h / 2, e * (L / 2 - 0.0025)));
    for (const sx of [-1, 1]) { const b = cylZ(0.003, 0.009, BLACK, 10); b.position.set(sx * 0.019, RT + 0.015, e * (L / 2 + 0.004)); grp.add(b);
      const hd = cylZ(0.0046, 0.0016, STEEL, 12); hd.position.set(sx * 0.019, RT + 0.015, e * (L / 2 + 0.0085)); grp.add(hd); }
  }
}
// the driver: a little round creature in a cap, leaning out of the cab
function driver(col, cap, o = {}) {
  const g = new THREE.Group(), skin = lam(col);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.0075, 0.01, 4, 8), lam(o.coat || 0x2b4a7a)); torso.position.y = 0.012; g.add(torso);
  const head = sph(0.0092, skin, 14, 12); head.position.y = 0.031; g.add(head);
  const eyes = new THREE.Group(); eyes.position.set(0, 0.032, 0.0078); g.add(eyes);
  for (const s of [-1, 1]) { const w = sph(0.0025, lam(0xffffff), 8, 6); w.position.x = s * 0.0036; const p = sph(0.0015, lam(0x15161a), 6, 4); p.position.z = 0.0015; w.add(p); eyes.add(w); }
  if (o.ears) for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.0035, 0.011, 8), lam(new THREE.Color(col).multiplyScalar(0.8))); e.position.set(s * 0.0085, 0.037, -0.001); e.rotation.z = -s * 0.9; e.scale.z = 0.5; g.add(e); }
  if (o.horns) for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.002, 0.007, 6), lam(0xf1e6c8)); h.position.set(s * 0.0065, 0.0405, 0.002); h.rotation.z = -s * 0.5; g.add(h); }
  const c = cylY(0.0089, 0.0089, 0.0045, lam(cap), 14); c.position.y = 0.0385; g.add(c);
  const peak = box(0.012, 0.0012, 0.007, lam(cap), 0, 0.0365, 0.0085); g.add(peak);
  eyes.userData.live = true; g.userData.eyes = eyes; return g;
}

export function buildEngine(id) {
  const S = TRAIN_SPECS[id], root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const L = S.len, col = lam(S.body), trim = lam(S.trim), wheelM = lam(S.wheel), brass = lam(S.gold ? 0xe8c35a : 0xc9a24a);
  const wheels = [], rods = [], fy = RT + Math.max(0.026, 2 * S.r + 0.003);   // the footplate: above the driving wheels
  body.add(box(0.036, fy - RT - 0.006, L * 0.9, BLACK, 0, RT + 0.006 + (fy - RT - 0.006) / 2, 0));   // frames
  body.add(box(0.064, 0.004, L, S.tank ? col : BLACK, 0, fy - 0.002, 0));   // footplate
  body.add(box(0.0646, 0.0014, L + 0.0004, trim, 0, fy - 0.0045, 0));   // its lining
  beams(body, L, fy - 0.004);
  for (const z of S.drivers) axle(body, z, S.r, wheelM, true, wheels);
  for (const z of S.small || []) axle(body, z, 0.0095, wheelM, true, wheels);
  if (S.drivers.length > 1) for (const s of [-1, 1]) {   // coupling rods, going round with the wheels
    const z0 = Math.min(...S.drivers), z1 = Math.max(...S.drivers), rod = box(0.0016, 0.0028, z1 - z0 + 0.006, STEEL);
    const base = new THREE.Vector3(s * 0.0272, RT + S.r, (z0 + z1) / 2); rod.position.copy(base); rod.userData.live = true; body.add(rod);
    rods.push({ m: rod, base, cr: S.r * 0.45, ph: s > 0 ? 0 : Math.PI / 2, r: S.r });
  }
  const cz0 = Math.max(...S.drivers) + S.r + 0.012;
  for (const s of [-1, 1]) { const c = cylZ(0.0068, 0.024, col, 14); c.position.set(s * 0.029, RT + Math.max(0.02, S.r), Math.min(cz0, L / 2 - 0.016)); body.add(c); }   // cylinders
  // the cab (and a coal bunker behind it on a tank engine)
  const cabL = 0.044, back = -L / 2 + (S.tank ? 0.022 : 0.003), cz = back + cabL / 2, cabH = 0.056;
  for (const s of [-1, 1]) {
    body.add(box(0.003, 0.028, cabL, col, s * 0.0305, fy + 0.014, cz));
    for (const e of [-1, 1]) body.add(box(0.003, cabH - 0.028, 0.006, col, s * 0.0305, fy + 0.028 + (cabH - 0.028) / 2, cz + e * (cabL / 2 - 0.003)));
    body.add(box(0.0006, 0.007, 0.016, brass, s * 0.0322, fy + 0.016, cz));   // a brass number plate
  }
  body.add(box(0.064, cabH, 0.003, col, 0, fy + cabH / 2, cz + cabL / 2));   // the front of the cab, with two round windows
  for (const s of [-1, 1]) { const w = cylZ(0.0058, 0.0036, GLASS, 14); w.position.set(s * 0.016, fy + cabH - 0.017, cz + cabL / 2); body.add(w);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0062, 0.0009, 6, 16), brass); ring.position.set(s * 0.016, fy + cabH - 0.017, cz + cabL / 2 + 0.002); body.add(ring); }
  if (S.tank) {
    body.add(box(0.064, cabH, 0.003, col, 0, fy + cabH / 2, back));
    body.add(box(0.058, 0.03, 0.019, col, 0, fy + 0.015, -L / 2 + 0.011)); body.add(box(0.05, 0.007, 0.015, COAL, 0, fy + 0.033, -L / 2 + 0.011));
  }
  body.add(box(0.07, 0.004, cabL + 0.014, BLACK, 0, fy + cabH + 0.002, cz)); body.add(box(0.05, 0.003, cabL + 0.014, BLACK, 0, fy + cabH + 0.005, cz));
  // the boiler, smokebox (a plain round door: no face), chimney, dome
  const b0 = cz + cabL / 2, b1 = L / 2 - 0.005, bl = b1 - b0, by = fy + S.bR + 0.001;
  const boiler = cylZ(S.bR, bl, col, 22); boiler.position.set(0, by, (b0 + b1) / 2); body.add(boiler);
  for (const k of [0.08, 0.45]) { const band = cylZ(S.bR + 0.0007, 0.0024, S.gold ? brass : BLACK, 22); band.position.set(0, by, b0 + bl * k); body.add(band); }
  const sbz = b1 - 0.013, sb = cylZ(S.bR + 0.0012, 0.026, BLACK, 22); sb.position.set(0, by, sbz); body.add(sb);
  const door = cylZ(S.bR * 0.8, 0.003, lam(0x2c2c30), 22); door.position.set(0, by, b1 + 0.0005); body.add(door);
  body.add(box(0.009, 0.0016, 0.003, STEEL, 0, by, b1 + 0.003)); body.add(box(0.0016, 0.006, 0.0025, STEEL, 0.004, by, b1 + 0.0025));
  body.add(box(0.026, by - fy, 0.018, BLACK, 0, fy + (by - fy) / 2, sbz));
  const ch = 0.024, chim = cylY(0.0058, 0.0072, ch, BLACK, 14); chim.position.set(0, by + S.bR + ch / 2 - 0.004, sbz); body.add(chim);
  const lip = cylY(0.0086, 0.0074, 0.004, S.gold ? brass : lam(0xb87333), 14); lip.position.set(0, by + S.bR + ch - 0.004, sbz); body.add(lip);
  const chimney = new THREE.Vector3(0, by + S.bR + ch, sbz);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.0088, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), brass); dome.scale.y = 1.15; dome.position.set(0, by + S.bR - 0.001, b0 + bl * 0.52); body.add(dome);
  const db = cylY(0.0088, 0.0096, 0.006, brass, 14); db.position.set(0, by + S.bR - 0.003, b0 + bl * 0.52); body.add(db);
  const sv = cylY(0.0028, 0.0038, 0.009, brass, 10); sv.position.set(0, by + S.bR + 0.003, b0 + 0.008); body.add(sv);
  const wh = cylY(0.0016, 0.0016, 0.012, brass, 8); wh.position.set(0.006, fy + cabH + 0.01, cz + cabL / 2 + 0.004); body.add(wh);   // the whistle
  if (S.tank) for (const s of [-1, 1]) {   // side tanks, lined out
    const tl = bl * 0.68, tz = b0 + tl / 2 + 0.002, tx = s * (S.bR + 0.0065), th = S.bR * 1.55;
    body.add(box(0.012, th, tl, col, tx, fy + th / 2, tz));
    const ox = tx + s * 0.0062;
    for (const y of [fy + 0.004, fy + th - 0.004]) body.add(box(0.0006, 0.0012, tl - 0.008, trim, ox, y, tz));
    for (const e of [-1, 1]) body.add(box(0.0006, th - 0.008, 0.0012, trim, ox, fy + th / 2, tz + e * (tl / 2 - 0.004)));
  } else for (const s of [-1, 1]) body.add(box(0.0006, 0.0015, bl - 0.01, trim, s * (S.bR + 0.0003), by - S.bR * 0.6, (b0 + b1) / 2));
  // lamps on the front
  const lampM = new THREE.MeshBasicMaterial({ color: 0xfff2c8 });
  for (const x of S.lamp ? [-0.018, 0.018] : [0]) { const l = box(0.006, 0.007, 0.004, lampM, x, fy + 0.003, L / 2 + 0.001); body.add(l); if (S.lamp) { const gl = glow(0xffd890, 0.035); gl.position.set(x, fy + 0.003, L / 2 + 0.006); body.add(gl); } }
  const drv = driver(S.crew, S.cap, S); drv.position.set(0.013, fy + 0.014, cz - 0.003); drv.rotation.y = 0.7; body.add(drv);
  bake(body);
  return { root, body, eyes: drv.userData.eyes, ears: [], feet: [], wings: [], glow: null, wheels, rods, chimney, L, kind: 'engine' };
}

function tender(S) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const L = 0.09, col = lam(S.body), trim = lam(S.trim), wheels = [], fy = RT + 0.02, top = RT + Math.max(0.026, 2 * S.r + 0.003) + 0.032;
  body.add(box(0.036, fy - RT - 0.006, L * 0.9, BLACK, 0, RT + 0.006 + (fy - RT - 0.006) / 2, 0));
  beams(body, L, fy);
  for (const z of [-0.028, 0, 0.028]) axle(body, z, 0.0095, lam(S.wheel), true, wheels);
  body.add(box(0.06, top - fy, L - 0.006, col, 0, (fy + top) / 2, 0));
  body.add(box(0.064, 0.003, L - 0.004, col, 0, top + 0.0005, 0));
  for (const s of [-1, 1]) { body.add(box(0.0006, 0.0013, L - 0.016, trim, s * 0.0303, fy + 0.005, 0)); body.add(box(0.0006, 0.0013, L - 0.016, trim, s * 0.0303, top - 0.005, 0)); }
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.008 + (i % 3) * 0.002, 0), COAL); c.position.set(((i % 3) - 1) * 0.016, top + 0.004, 0.025 - Math.floor(i / 3) * 0.014); c.rotation.set(i, i * 2, 0); c.scale.y = 0.6; body.add(c); }
  bake(body); return { root, body, wheels, rods: [], L };
}
function coach(S, kind) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const V = LIVERY[kind === 'mail' ? 'mail' : kind === 'saloon' ? 'royal' : S.livery || 'teak'], L = 0.15, wheels = [], fy = RT + 0.02;
  body.add(box(0.036, 0.008, L * 0.9, BLACK, 0, RT + 0.012, 0));
  beams(body, L, fy, BLACK);
  for (const z of [-0.06, -0.042, 0.042, 0.06]) axle(body, z, 0.0085, BLACK, false, wheels);
  const lo = lam(V.lower), hi = lam(V.upper), line = lam(V.line);
  body.add(box(0.056, 0.022, L - 0.004, lo, 0, fy + 0.011, 0));
  body.add(box(0.056, 0.019, L - 0.004, hi, 0, fy + 0.0315, 0));
  body.add(box(0.0566, 0.0016, L - 0.003, line, 0, fy + 0.022, 0));
  const roof = cylZ(0.03, L + 0.002, lam(V.roof), 22); roof.scale.y = 0.3; roof.position.set(0, fy + 0.041, 0); body.add(roof);
  const n = V.big ? 4 : 6, win = V.lit ? new THREE.MeshBasicMaterial({ color: 0xffd27a }) : GLASS;
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const z = -L / 2 + (i + 0.5) * (L / n), w = box(0.0008, 0.012, V.big ? 0.024 : 0.013, win, s * 0.0283, fy + 0.031, z); body.add(w);
  }
  if (kind === 'mail') for (const s of [-1, 1]) { const c = cylX(0.005, 0.0008, lam(0xe0b84a), 14); c.position.set(s * 0.0285, fy + 0.011, 0); body.add(c); }
  if (V.big) for (const s of [-1, 1]) { const c = cylX(0.0055, 0.0008, lam(0xe0b84a), 14); c.position.set(s * 0.0285, fy + 0.011, 0); body.add(c); body.add(box(0.0006, 0.0012, L - 0.02, line, s * 0.0284, fy + 0.004, 0)); }
  bake(body); return { root, body, wheels, rods: [], L };
}
function wagon(S) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const L = 0.1, wheels = [], fy = RT + 0.018, side = flat(0x7a4a30), plank = lam(0x4a2c1c);
  body.add(box(0.036, 0.008, L * 0.9, BLACK, 0, RT + 0.012, 0)); beams(body, L, fy, BLACK);
  for (const z of [-0.028, 0.028]) axle(body, z, 0.0085, BLACK, false, wheels);
  body.add(box(0.058, 0.003, L - 0.004, side, 0, fy + 0.0015, 0));
  for (const s of [-1, 1]) { body.add(box(0.003, 0.026, L - 0.004, side, s * 0.0275, fy + 0.013, 0)); body.add(box(0.058, 0.026, 0.003, side, 0, fy + 0.013, s * (L / 2 - 0.0035)));
    for (const y of [0.009, 0.018]) body.add(box(0.0006, 0.0008, L - 0.006, plank, s * 0.0293, fy + y, 0)); body.add(box(0.0008, 0.024, 0.004, BLACK, s * 0.0293, fy + 0.013, 0)); }
  for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.009 + (i % 3) * 0.002, 0), COAL); c.position.set(((i % 2) - 0.5) * 0.024, fy + 0.023 + (i % 3) * 0.002, 0.036 - Math.floor(i / 2) * 0.018); c.rotation.set(i, i * 1.7, 0); c.scale.y = 0.7; body.add(c); }
  bake(body); return { root, body, wheels, rods: [], L };
}
function van(S) {   // the brake van at the back of the goods train, with the guard on its veranda
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const L = 0.11, wheels = [], fy = RT + 0.018, wood = flat(0x6a5a48), roofM = lam(0x3a3a3c);
  body.add(box(0.036, 0.008, L * 0.9, BLACK, 0, RT + 0.012, 0)); beams(body, L, fy, BLACK);
  for (const z of [-0.032, 0.032]) axle(body, z, 0.0085, BLACK, false, wheels);
  body.add(box(0.06, 0.003, L - 0.004, BLACK, 0, fy + 0.0015, 0));
  body.add(box(0.054, 0.046, 0.066, wood, 0, fy + 0.026, 0.014));
  for (const s of [-1, 1]) { const w = box(0.0008, 0.01, 0.012, GLASS, s * 0.0274, fy + 0.034, 0.014); body.add(w); }
  body.add(box(0.062, 0.003, L, roofM, 0, fy + 0.05, 0));
  for (const s of [-1, 1]) body.add(box(0.003, 0.048, 0.003, BLACK, s * 0.028, fy + 0.026, -L / 2 + 0.006));
  body.add(box(0.056, 0.002, 0.002, BLACK, 0, fy + 0.016, -L / 2 + 0.006));
  const g = driver(0xa0622f, 0x1d1d1f, { coat: 0x3a3a40 }); g.position.set(0.0, fy + 0.002, -L / 2 + 0.018); g.rotation.y = Math.PI - 0.6; body.add(g);
  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.0025, 0.012, 4, 6), lam(0x3a3a40)); arm.position.set(-0.006, 0.026, 0.002); arm.rotation.z = 2.4; g.add(arm);
  const hand = sph(0.003, lam(0xa0622f), 8, 6); hand.position.set(-0.0075, 0.0, 0); arm.add(hand); arm.userData.live = true;
  bake(body); return { root, body, wheels, rods: [], L, wave: arm };
}
// the whole train, engine first; short: a short one for a sofa or a table
export function buildTrain(id, short) {
  const S = TRAIN_SPECS[id], cars = [buildEngine(id)];
  if (S.tender) cars.push(tender(S));
  const list = short ? S.consist.slice(0, S.consist[0] === 'wagon' ? 2 : 1) : S.consist;
  for (const k of list) cars.push(k === 'wagon' ? wagon(S) : k === 'van' ? van(S) : coach(S, k));
  if (short && S.consist.includes('van')) cars.push(van(S));
  const last = cars[cars.length - 1], tl = glow(0xff3a2a, 0.026); tl.position.set(0.0, RT + 0.03, -last.L / 2 - 0.004); last.body.add(tl);   // a red tail lamp
  const red = box(0.005, 0.006, 0.003, new THREE.MeshBasicMaterial({ color: 0xff3a2a }), 0, RT + 0.03, -last.L / 2 - 0.0015); last.body.add(red);
  let len = 0; for (const c of cars) len += c.L; len += GAP * (cars.length - 1);
  return { cars, len, spec: S };
}
export const TRAIN_GAP = GAP;
export const TRAIN_BUILD = {}; for (const id of Object.keys(TRAIN_SPECS)) TRAIN_BUILD[id] = () => buildEngine(id);

/* ---------- tunnels ---------- */
export const ARCH = { w: 0.13, h: 0.175 };
function archShape(w, h) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - w / 2); sh.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); sh.lineTo(-w / 2, 0); return sh; }
// a stone portal face with the arch through it: pilasters, a keystone, a parapet, some ivy. Faces +z, its back at z = 0
function facade(W, H, rec) {
  const g = new THREE.Group(), stone = flat(0x958b7c), stoneD = flat(0x7d7466), joint = lam(0x5e574e);
  const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, H); sh.lineTo(-W / 2, H); sh.lineTo(-W / 2, 0);
  sh.holes.push(new THREE.Path(archShape(ARCH.w + 0.004, ARCH.h + 0.002).getPoints(24)));
  const face = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false, curveSegments: 16 }), stone); g.add(face);
  for (const s of [-1, 1]) g.add(box(0.022, H, 0.018, stoneD, s * (W / 2 - 0.011), H / 2, 0.009));
  g.add(box(W + 0.014, 0.012, 0.022, stoneD, 0, H + 0.006, 0.011)); g.add(box(W + 0.02, 0.006, 0.026, stone, 0, H + 0.015, 0.011));
  const ks = box(0.018, 0.024, 0.016, stoneD, 0, ARCH.h + 0.006, 0.008); g.add(ks);
  const ring = archShape(ARCH.w + 0.004, ARCH.h + 0.002);   // voussoirs: a ring of blocks round the arch
  ring.getSpacedPoints(16).forEach((p, i) => {
    if (p.y < 0.01 || p.y < ARCH.h - ARCH.w / 2 - 0.02) return;
    const cy = ARCH.h - ARCH.w / 2, a = Math.atan2(p.y - cy, p.x), b = box(0.012, 0.016, 0.014, i % 2 ? stoneD : stone, p.x + Math.cos(a) * 0.008, p.y + Math.sin(a) * 0.008, 0.008); b.rotation.z = a - Math.PI / 2; g.add(b);
  });
  for (let y = 0.035; y < H - 0.01; y += 0.035) for (const s of [-1, 1]) { const x0 = ARCH.w / 2 + 0.004, x1 = W / 2 - 0.022; if (x1 > x0 + 0.005) g.add(box(x1 - x0, 0.0012, 0.001, joint, s * (x0 + x1) / 2, y, 0.0125)); }
  const ivy = flat(0x3f6e2e), ivy2 = flat(0x5a8a3a);
  for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.006 + (i % 3) * 0.002, 0), i % 2 ? ivy : ivy2); l.position.set(-W / 2 + 0.004 + (i % 3) * 0.006, 0.02 + i * (H / 10), 0.018 + (i % 2) * 0.003); l.scale.z = 0.5; g.add(l); }
  return g;
}
const TUN_D = 0.95;
function tunnelBox(depth) {
  const geo = new THREE.BoxGeometry(ARCH.w + 0.03, ARCH.h + 0.02, depth, 4, 4, 10); geo.translate(0, (ARCH.h + 0.02) / 2, -depth / 2);
  const p = geo.attributes.position, col = [], a = new THREE.Color(0x4e463c), b = new THREE.Color(0x060504), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const f = Math.min(1, Math.max(0, -p.getZ(i) / depth)); c.copy(a).lerp(b, Math.pow(f, 0.5)); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }));
}
// in a wall: a stencil hole (like the creatures' doorways) with a long dark tunnel behind it. Local +z into the room
export function wallPortal() {
  const root = new THREE.Group();
  const mask = new THREE.Mesh(new THREE.ShapeGeometry(archShape(ARCH.w, ARCH.h), 16), MASK_MAT); mask.position.z = 0.004; mask.renderOrder = -3; root.add(mask);
  root.add(tunnelBox(TUN_D));
  root.add(facade(0.25, 0.235));
  return { root: bake(root), kind: 'wall' };
}
// on the floor, the sofa or a table: a little grassy hill with the portal in its face. A train going in disappears into the hill
// (the hill hides it). Local +z out of the tunnel; the hill reaches HILL_BACK behind the portal
export const HILL_BACK = 0.3, HILL_W = 0.3;
let treeN = 0;
export function hillPortal() {
  const root = new THREE.Group(), H = 0.28, Rx = HILL_W / 2, Rz = 0.2, zc = -0.1;
  const g = new THREE.SphereGeometry(1, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(Rx, H, Rz); g.translate(0, 0, zc);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setZ(i, 0);   // cut flat at the front
  g.computeVertexNormals();
  const grass = flat(0x5f8f3e); root.add(new THREE.Mesh(g, grass));
  const dark = new THREE.Mesh(new THREE.ShapeGeometry(archShape(ARCH.w + 0.004, ARCH.h + 0.002), 16), new THREE.MeshBasicMaterial({ color: 0x0b0907 })); dark.position.z = 0.0015; root.add(dark);
  const f = facade(0.19, 0.2); f.position.z = 0.002; root.add(f);
  const trunk = lam(0x5a3d25), leaves = [flat(0x2f5a2a), flat(0x3d6e30), flat(0x4a7a36)], n = treeN++;
  [[-0.07, -0.16], [0.06, -0.2], [0.02, -0.08], [-0.03, -0.24]].forEach(([x, z], i) => {
    const h = H * Math.sqrt(Math.max(0, 1 - (x / Rx) ** 2 - ((z - zc) / Rz) ** 2)) - 0.006; if (h < 0.05) return;
    const t = cylY(0.003, 0.004, 0.02, trunk, 6); t.position.set(x, h + 0.008, z); root.add(t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.018 + ((i + n) % 3) * 0.004, 0.05 + ((i + n) % 2) * 0.012, 8), leaves[(i + n) % 3]); c.position.set(x, h + 0.04, z); root.add(c);
  });
  for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(0.008 + (i % 2) * 0.004, 0), flat(0x8a8072)); r.position.set((i - 2) * 0.045, 0.006, 0.012 + (i % 2) * 0.008); r.scale.y = 0.6; if (Math.abs(r.position.x) > 0.075) root.add(r); }
  return { root: bake(root), kind: 'hill' };
}

/* ---------- the path: a smooth curve, sampled every centimetre ---------- */
export function makePath(points) {
  const c = new THREE.CatmullRomCurve3(points, false, 'centripetal'); c.arcLengthDivisions = 600;
  const L = c.getLength(), n = Math.max(2, Math.ceil(L / 0.01) + 1), P = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { c.getPointAt(i / (n - 1), v); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
  const step = L / (n - 1);
  function at(s, out = new THREE.Vector3()) {
    const f = Math.min(n - 1.0001, Math.max(0, s / step)), i = Math.floor(f), k = f - i, a = i * 3, b = a + 3;
    return out.set(P[a] + (P[b] - P[a]) * k, P[a + 1] + (P[b + 1] - P[a + 1]) * k, P[a + 2] + (P[b + 2] - P[a + 2]) * k);
  }
  function yaw(s) { const a = at(s - 0.015), b = at(s + 0.015); return Math.atan2(b.x - a.x, b.z - a.z); }
  function nearest(x, z, s0 = 0, s1 = L) { let best = s0, bd = 1e9; for (let s = s0; s <= s1; s += 0.01) { const p = at(s), d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = s; } } return best; }
  return { L, at, yaw, nearest, P, n, step };
}

/* ---------- the track: ballast, sleepers and rails, laid a piece at a time in front of the train and faded away behind it ---------- */
function fadeMat(c) {
  const m = new THREE.MeshLambertMaterial({ color: c, transparent: true, depthWrite: false });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute float aFade;\nvarying float vFade;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vFade = aFade;');
    sh.fragmentShader = 'varying float vFade;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.a *= vFade;');
  };
  m.customProgramCacheKey = () => 'lcFade'; return m;
}
const SP = 0.022, LEAD = 0.42, IN_T = 0.3, OUT_T = 2.5;
export function createTrack(path, s0, s1, lift = 0) {
  const n = Math.max(1, Math.floor((s1 - s0) / SP)), group = new THREE.Group();
  const parts = [
    { geo: new THREE.BoxGeometry(0.068, 0.004, SP * 1.02), col: 0x8e877a, per: [[0, 0.002]], ro: 1 },
    { geo: new THREE.BoxGeometry(0.06, 0.0035, 0.0095), col: 0x5e4330, per: [[0, 0.0057]], ro: 2 },
    { geo: new THREE.BoxGeometry(0.0034, 0.0032, SP + 0.0006), col: 0x9a9ca4, per: [[-GAUGE / 2, RT - 0.0016], [GAUGE / 2, RT - 0.0016]], ro: 3 },
  ];
  for (const q of parts) {
    q.mesh = new THREE.InstancedMesh(q.geo, fadeMat(q.col), n * q.per.length); q.fade = new Float32Array(n * q.per.length);
    q.geo.setAttribute('aFade', new THREE.InstancedBufferAttribute(q.fade, 1)); q.mesh.renderOrder = q.ro; q.mesh.frustumCulled = false; group.add(q.mesh);
    const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n * q.per.length; i++) q.mesh.setMatrixAt(i, z);
  }
  const tIn = new Float32Array(n).fill(-1), tOut = new Float32Array(n).fill(-1), done = new Uint8Array(n);
  const pos = [], yaws = []; for (let i = 0; i < n; i++) { const s = s0 + (i + 0.5) * SP; pos.push(path.at(s)); yaws.push(path.yaw(s)); }
  const m = new THREE.Matrix4(), q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  let left = n;
  function write(i, y, f) {
    q4.setFromAxisAngle(up, yaws[i]); const c = Math.cos(yaws[i]), s = Math.sin(yaws[i]), sc = f < 0.01 ? 0 : 1;
    for (const q of parts) q.per.forEach(([dx, dy], k) => {
      v.set(pos[i].x + c * dx, pos[i].y + dy + y + lift, pos[i].z - s * dx); m.compose(v, q4, one); if (!sc) m.makeScale(0, 0, 0);
      const j = i * q.per.length + k; q.mesh.setMatrixAt(j, m); q.fade[j] = f;
    });
  }
  // head: the front of the train (track appears LEAD ahead of it); tail: its back (track fades behind it); now: seconds
  function update(head, tail, now) {
    let dirty = false;
    for (let i = 0; i < n; i++) {
      if (done[i] === 2) continue;
      const s = s0 + (i + 0.5) * SP;
      if (tIn[i] < 0) { if (s < head + LEAD) tIn[i] = now; else continue; }
      if (tOut[i] < 0 && tail != null && s < tail - 0.04) tOut[i] = now;
      const e = Math.min(1, (now - tIn[i]) / IN_T), o = tOut[i] < 0 ? 1 : Math.max(0, 1 - (now - tOut[i]) / OUT_T);
      if (e >= 1 && tOut[i] < 0) { if (done[i] !== 1) { write(i, 0, 1); done[i] = 1; dirty = true; } continue; }
      const f = e * o; write(i, 0.03 * (1 - e) * (1 - e) - 0.002 * (1 - o), f); dirty = true;
      if (o <= 0) { done[i] = 2; left--; write(i, 0, 0); }
    }
    if (dirty) for (const q of parts) { q.mesh.instanceMatrix.needsUpdate = true; q.mesh.geometry.attributes.aFade.needsUpdate = true; }
  }
  function fadeAll(now) { for (let i = 0; i < n; i++) if (tIn[i] >= 0 && tOut[i] < 0) tOut[i] = now; else if (tIn[i] < 0) { done[i] = 2; left--; } }
  function dispose() { for (const q of parts) { q.geo.dispose(); q.mesh.material.dispose(); q.mesh.dispose && q.mesh.dispose(); } }
  return { group, update, fadeAll, dispose, get gone() { return left <= 0; } };
}
