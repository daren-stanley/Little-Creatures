// Little Creatures v0.4: the Fantasy Forest's new folk (elves, dwarves, gnomes), the dryad and the wild things (wisp, moth, hob, barkling, puffball). Same conventions as lib/creatures.js:
// faces +z, feet at y = 0, returns { root, body, eyes, ears, feet, wings, glow }.
import * as THREE from 'three';

const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
const glowM = (c) => new THREE.MeshBasicMaterial({ color: c });
function sph(r, c, ws = 14, hs = 10) { return new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), typeof c === 'number' ? lam(c) : c); }
function cap(r, c, cut = 0.55) { return new THREE.Mesh(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI * cut), typeof c === 'number' ? lam(c) : c); }
function cone(r, h, c, seg = 12) { return new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), typeof c === 'number' ? lam(c) : c); }
function cyl(rt, rb, h, c, seg = 14) { return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === 'number' ? lam(c) : c); }
function caps(r, l, c) { return new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 8), typeof c === 'number' ? lam(c) : c); }
const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
function eyePair(sep, y, z, r) {
  const g = new THREE.Group(), white = lam(0xffffff), black = lam(0x15161a), shine = glowM(0xffffff);
  for (const s of [-1, 1]) {
    const w = sph(r, white, 10, 8); w.position.set(s * sep, 0, 0);
    const p = sph(r * 0.56, black, 8, 6); p.position.set(0, 0, r * 0.56); w.add(p);
    const h = sph(r * 0.2, shine, 6, 4); h.position.set(r * 0.22, r * 0.3, r * 0.98); w.add(h);
    g.add(w);
  }
  g.position.set(0, y, z); return g;
}
const pivot = (x, y, z, child, cy) => { const p = new THREE.Group(); p.position.set(x, y, z); child.position.y = cy; p.add(child); return p; };
let glowTex = null;
export function glowSprite(col, s) {
  if (!glowTex) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,240,190,.6)'); r.addColorStop(1, 'rgba(255,220,150,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); glowTex = new THREE.CanvasTexture(c);
  }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  sp.scale.setScalar(s); return sp;
}
export function star(r, c) {   // a little five-point star, flat
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  return new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
}

/* ---------- the shared little person ----------
   B: body proportions; O: the outfit (colours and what's on top) */
function folk(B, O) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const k = B.k;   // overall scale (1 = an elf about 13 cm tall)
  // legs and boots
  for (const s of [-1, 1]) body.add(at(caps(0.0065 * k * B.leg, 0.018 * k, O.legs), s * 0.0085 * k * B.wide, 0.022 * k, 0));
  const feet = [-1, 1].map((s) => { const f = sph(0.0095 * k * B.boot, O.boots, 10, 8); f.scale.set(1, 0.6, 1.5); f.position.set(s * 0.0095 * k * B.wide, 0.006 * k, 0.004 * k); root.add(f); return f; });
  // the tunic or coat: a flared cylinder (or a round belly)
  const ty = B.tunicY * k, th = B.tunicH * k;
  if (B.round) { const b = sph(B.belly * k, O.tunic, 16, 12); b.scale.set(1, 1.05, 0.95); b.position.y = ty; body.add(b); }
  else body.add(at(cyl(B.top * k, B.bot * k, th, O.tunic), 0, ty, 0));
  if (O.trim) { const hem = new THREE.Mesh(new THREE.TorusGeometry(B.bot * k * 0.98, 0.0022 * k, 6, 20), lam(O.trim)); hem.rotation.x = Math.PI / 2; hem.position.y = ty - th / 2 + 0.002 * k; if (!B.round) body.add(hem); }
  if (O.belt) { const bt = cyl(B.top * k * 1.22, B.top * k * 1.3, 0.005 * k, O.belt); bt.position.y = ty - (B.round ? 0 : th * 0.12); if (B.round) bt.scale.setScalar(B.belly / B.top * 0.82); body.add(bt);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.006 * k, 0.006 * k, 0.002 * k), lam(0xd8b45a)); bk.position.set(0, bt.position.y, (B.round ? B.belly * 0.93 : B.top * 1.28) * k); body.add(bk); }
  // arms
  const sh = B.round ? B.belly * 0.92 : B.top * 1.15;
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * sh * k, ty + (B.round ? 0.006 : th * 0.3) * k, 0); arm.rotation.z = s * 0.28; arm.rotation.x = -0.15;
    const a = caps(0.0048 * k * B.arm, 0.017 * k, O.sleeve || O.tunic); a.position.y = -0.011 * k; arm.add(a);
    const h = sph(0.0047 * k * B.arm, O.skin, 8, 6); h.position.y = -0.024 * k; arm.add(h);
    body.add(arm); if (s > 0) body.userData.rhand = h;
  }
  // head
  const hy = B.headY * k, hr = B.head * k;
  const head = sph(hr, O.skin, 18, 14); head.scale.set(1, 1.04, 0.98); head.position.y = hy; body.add(head);
  const eyes = eyePair(hr * 0.38, hy + hr * 0.08, hr * 0.8, hr * 0.26); body.add(eyes);
  if (O.sleepy) for (const s of [-1, 1]) { const lid = cap(hr * 0.28, O.skin, 0.5); lid.position.set(s * hr * 0.38, hy + hr * 0.09, hr * 0.8); lid.rotation.x = 0.5; body.add(lid); }
  body.add(at(sph(hr * B.nose, O.nose || O.skin, 10, 8), 0, hy - hr * 0.1, hr * 0.97));
  if (O.beard == null) { const mo = new THREE.Mesh(new THREE.TorusGeometry(hr * 0.17, hr * 0.035, 4, 10, Math.PI), lam(0x7a3a30)); mo.rotation.z = Math.PI; mo.position.set(0, hy - hr * 0.3, hr * 0.94); body.add(mo); }   // a small smile
  for (const s of [-1, 1]) { const ch = sph(hr * 0.16, 0xe79a8c, 8, 6); ch.scale.z = 0.4; ch.position.set(s * hr * 0.62, hy - hr * 0.18, hr * 0.78); body.add(ch); }
  if (B.brows) for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(hr * 0.5, hr * 0.14, hr * 0.15), lam(O.beard || O.hair)); b.position.set(s * hr * 0.4, hy + hr * 0.42, hr * 0.85); b.rotation.z = -s * 0.2; body.add(b); }
  // ears: long and pointed (elves), small and round (the rest)
  const ears = [-1, 1].map((s) => {
    let e, p;
    if (B.ear === 'point') { e = cone(hr * 0.22, hr * 1.25, O.skin, 8); e.scale.z = 0.5; p = pivot(s * hr * 0.9, hy + hr * 0.08, -hr * 0.1, e, hr * 0.55); p.rotation.z = -s * 1.05; }
    else { e = sph(hr * 0.24, O.skin, 8, 6); e.scale.set(0.55, 1, 0.8); p = pivot(s * hr * 0.97, hy, 0, e, 0); p.rotation.z = -s * 0.2; }
    p.userData.base = p.rotation.z; body.add(p); return p;
  });
  // hair
  if (O.hair != null && !O.bald) { const hc = cap(hr * 1.06, O.hair, 0.42); hc.position.set(0, hy + hr * 0.04, -hr * 0.06); hc.rotation.x = -0.35; body.add(hc);
    if (O.longHair) { const back = sph(hr * 0.9, O.hair, 12, 10); back.scale.set(1.05, 1.25, 0.6); back.position.set(0, hy - hr * 0.45, -hr * 0.55); body.add(back); } }
  // beard (dwarves, gnomes)
  if (O.beard != null) {
    const bd = cone(hr * B.beardW, hr * B.beardL, O.beard, 14); bd.rotation.x = Math.PI; bd.scale.z = 0.55; bd.position.set(0, hy - hr * (0.45 + B.beardL * 0.42), hr * 0.62); body.add(bd);
    const mo = sph(hr * 0.42, O.beard, 12, 8); mo.scale.set(1.25, 0.55, 0.6); mo.position.set(0, hy - hr * 0.34, hr * 0.86); body.add(mo);
    const jaw = sph(hr * 0.82, O.beard, 14, 10); jaw.scale.set(1.08, 0.7, 0.75); jaw.position.set(0, hy - hr * 0.48, hr * 0.32); body.add(jaw);
  }
  const ctx = { body, root, k, hy, hr, ty, th, B, O };
  if (O.hat) O.hat(ctx);
  if (O.extra) O.extra(ctx);
  return { root, body, eyes, ears, feet, wings: [], glow: ctx.glow || null };
}

/* ---------- hats and extras ---------- */
const H = {
  leafCap: (c, tip) => ({ body, hy, hr }) => {
    const h = cap(hr * 1.1, c, 0.48); h.position.y = hy + hr * 0.08; h.rotation.x = -0.15; body.add(h);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, l = cone(hr * 0.28, hr * 0.7, i % 2 ? c : tip, 6); l.scale.z = 0.3; l.position.set(Math.cos(a) * hr * 0.95, hy + hr * 0.25, Math.sin(a) * hr * 0.95); l.rotation.set(Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3); body.add(l); }
    const st = cyl(hr * 0.05, hr * 0.07, hr * 0.5, 0x5a3d25, 5); st.position.set(0, hy + hr * 1.3, -hr * 0.05); st.rotation.z = 0.3; body.add(st);
  },
  hood: (c, cape) => ({ body, hy, hr, ty, th, k }) => {
    const h = sph(hr * 1.18, c, 16, 12); h.scale.set(1, 1.05, 1); h.position.set(0, hy + hr * 0.08, -hr * 0.2); body.add(h);
    // open the face: a skin-coloured nothing would look odd, so the hood sits behind and over the head only
    h.geometry = new THREE.SphereGeometry(hr * 1.18, 16, 12, Math.PI * 0.82, Math.PI * 1.36, 0, Math.PI * 0.72); h.material.side = THREE.DoubleSide;
    const pt = cone(hr * 0.5, hr * 1.0, c, 10); pt.position.set(0, hy + hr * 0.7, -hr * 0.95); pt.rotation.x = -1.2; body.add(pt);
    if (cape) { const cp = cone(hr * 1.25, (hy - ty + th / 2) * 0.98, cape, 16, 1, true); cp.geometry = new THREE.ConeGeometry(hr * 1.6, hy - 0.006 * k, 16, 1, true, Math.PI * 0.45, Math.PI * 1.1);
      cp.material.side = THREE.DoubleSide; cp.position.set(0, (hy + 0.006 * k) / 2 - hr * 0.2, -hr * 0.25); cp.scale.set(1, 1, 0.75); body.add(cp); }
  },
  pointHood: (c, tipCol) => ({ body, hy, hr }) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(hr * 1.16, 16, 12, Math.PI * 0.8, Math.PI * 1.4, 0, Math.PI * 0.7), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })); h.position.set(0, hy + hr * 0.06, -hr * 0.12); body.add(h);
    const p1 = cone(hr * 0.75, hr * 1.1, c, 12); p1.position.set(0, hy + hr * 1.1, -hr * 0.2); p1.rotation.x = -0.35; body.add(p1);
    if (tipCol) { const s = star(hr * 0.42, tipCol); s.position.set(0, hy + hr * 1.72, -hr * 0.45); body.add(s); const g = glowSprite(0xfff1a0, hr * 1.8); g.position.copy(s.position); body.add(g); }
  },
  acorn: (c) => ({ body, hy, hr }) => {
    const h = cap(hr * 1.14, c, 0.45); h.position.y = hy + hr * 0.12; body.add(h);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + r * 0.3, el = (0.25 + r * 0.22), b = sph(hr * 0.16, 0x5a3a20, 5, 4); b.position.set(Math.cos(a) * Math.cos(el) * hr * 1.14, hy + hr * 0.12 + Math.sin(el) * hr * 1.14, Math.sin(a) * Math.cos(el) * hr * 1.14); body.add(b); }
    const st = cyl(hr * 0.09, hr * 0.12, hr * 0.45, 0x5a3a20, 6); st.position.y = hy + hr * 1.35; body.add(st);
  },
  antennae: (hair, band) => ({ body, hy, hr }) => {   // feathery moth antennae: a thin curved stalk with a soft frond
    for (const s of [-1, 1]) {
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * hr * 0.3, hy + hr * 0.85, hr * 0.3), new THREE.Vector3(s * hr * 0.45, hy + hr * 1.6, hr * 0.5), new THREE.Vector3(s * hr * 1.0, hy + hr * 1.9, hr * 0.1));
      body.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, hr * 0.045, 5), lam(0x5d5478)));
      const f = sph(hr * 0.32, band, 8, 6); f.scale.set(0.5, 1.2, 0.25); f.position.set(s * hr * 0.85, hy + hr * 1.75, hr * 0.2); f.rotation.z = -s * 0.9; body.add(f);
    }
  },
  helmet: (c, lamp) => ({ body, hy, hr }, ctx) => {
    const h = cap(hr * 1.13, c, 0.5); h.position.y = hy + hr * 0.08; body.add(h);
    const br = new THREE.Mesh(new THREE.TorusGeometry(hr * 1.13, hr * 0.1, 6, 24), lam(c)); br.rotation.x = Math.PI / 2; br.position.y = hy + hr * 0.1; body.add(br);
    if (lamp) { const l = cyl(hr * 0.25, hr * 0.3, hr * 0.25, 0x3a3a3a, 10); l.rotation.x = Math.PI / 2; l.position.set(0, hy + hr * 0.62, hr * 0.98); body.add(l);
      const g = sph(hr * 0.2, glowM(0xfff3b0), 8, 6); g.position.set(0, hy + hr * 0.62, hr * 1.12); body.add(g); const sp = glowSprite(0xffe9a0, hr * 1.6); sp.position.copy(g.position); body.add(sp); }
  },
  headband: (c) => ({ body, hy, hr }) => { const b = new THREE.Mesh(new THREE.TorusGeometry(hr * 1.02, hr * 0.12, 6, 24), lam(c)); b.position.y = hy + hr * 0.38; b.rotation.x = Math.PI / 2 - 0.15; body.add(b); },
  straw: (c, band) => ({ body, hy, hr }) => {
    const brim = cyl(hr * 1.9, hr * 1.9, hr * 0.08, c, 22); brim.position.y = hy + hr * 0.55; brim.rotation.x = -0.12; body.add(brim);
    const crown = cyl(hr * 0.8, hr * 1.0, hr * 0.6, c, 16); crown.position.y = hy + hr * 0.85; body.add(crown);
    const bd = cyl(hr * 1.01, hr * 1.01, hr * 0.15, band, 16); bd.position.y = hy + hr * 0.62; body.add(bd);
  },
  gnomeHat: (c, bend = 0.4, tip) => ({ body, hy, hr }) => {   // tall, floppy at the top
    const low = cyl(hr * 0.62, hr * 1.08, hr * 1.6, c, 16); low.position.y = hy + hr * 1.15; body.add(low);
    const up = cone(hr * 0.62, hr * 1.5, c, 16); const p = pivot(0, hy + hr * 1.95, 0, up, hr * 0.7); p.rotation.x = -bend; body.add(p);
    const brim = new THREE.Mesh(new THREE.TorusGeometry(hr * 1.04, hr * 0.12, 6, 24), lam(c)); brim.rotation.x = Math.PI / 2; brim.position.y = hy + hr * 0.38; body.add(brim);
    const joint = sph(hr * 0.62, c, 14, 10); joint.position.y = hy + hr * 1.95; body.add(joint);   // hides the seam at the fold
    if (tip) { const t = tip(); t.position.y = hr * 0.78; up.add(t); }
    return p;
  },
  mushroom: (c, spot) => ({ body, hy, hr }) => {
    const h = cap(hr * 1.75, c, 0.45); h.scale.y = 0.85; h.position.y = hy + hr * 0.45; body.add(h);
    const under = cyl(hr * 1.65, hr * 1.2, hr * 0.12, 0xf0e6cf, 20); under.position.y = hy + hr * 0.45; body.add(under);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, el = 0.35 + (i % 3) * 0.33, s = sph(hr * (0.22 + (i % 2) * 0.08), spot, 8, 6); s.scale.y = 0.4;
      s.position.set(Math.cos(a) * Math.cos(el) * hr * 1.74, hy + hr * 0.45 + Math.sin(el) * hr * 1.74 * 0.85, Math.sin(a) * Math.cos(el) * hr * 1.74); s.lookAt(0, hy + hr * 0.45, 0); s.rotateX(Math.PI / 2); body.add(s); }
  },
};
const daisy = () => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const p = sph(0.0018, 0xffffff, 6, 4); p.scale.set(1, 0.4, 0.5); const a = i / 6 * Math.PI * 2; p.position.set(Math.cos(a) * 0.0024, Math.sin(a) * 0.0024, 0); p.rotation.z = a; g.add(p); } g.add(sph(0.0013, 0xf2c230, 6, 4)); return g; };
const X = {
  pick: ({ body }) => { const h = body.userData.rhand, g = new THREE.Group(); g.position.copy(h.position); h.parent.add(g);
    const st = cyl(0.0012, 0.0012, 0.03, 0x7a5230, 5); st.position.y = 0.006; g.add(st); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.0016, 4, 10, Math.PI * 0.9), lam(0x9aa0a6)); hd.position.y = 0.019; hd.rotation.z = Math.PI * 0.05; g.add(hd); g.rotation.x = 0.9; },
  hammer: ({ body }) => { const h = body.userData.rhand, g = new THREE.Group(); g.position.copy(h.position); h.parent.add(g);
    g.add(at(cyl(0.0012, 0.0012, 0.022, 0x5a3a20, 5), 0, 0.006, 0)); g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.006, 0.006), lam(0x55595e)), 0, 0.017, 0)); g.rotation.x = 1.0; },
  axe: ({ body }) => { const h = body.userData.rhand, g = new THREE.Group(); g.position.copy(h.position); h.parent.add(g);
    g.add(at(cyl(0.0013, 0.0013, 0.03, 0x8a5a30, 5), 0, 0.008, 0)); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.002, 12, 1, false, 0, Math.PI), lam(0xaab0b6)); b.rotation.z = Math.PI / 2; b.position.set(0.003, 0.02, 0); g.add(b); g.rotation.x = 0.8; },
  lantern: (ctx) => { const { body } = ctx, h = body.userData.rhand, g = new THREE.Group(); g.position.copy(h.position); g.position.y -= 0.01; h.parent.add(g);
    g.add(at(cyl(0.004, 0.005, 0.0015, 0x3a3a3a, 8), 0, 0.006, 0)); g.add(at(cyl(0.005, 0.005, 0.0015, 0x3a3a3a, 8), 0, -0.006, 0));
    g.add(at(cyl(0.0042, 0.0042, 0.011, glowM(0xffd36b), 8), 0, 0, 0)); const sp = glowSprite(0xffd890, 0.05); g.add(sp); ctx.glow = sp; },
  apron: ({ body, k, ty, th, B }) => { const a = new THREE.Mesh(new THREE.CylinderGeometry(B.top * k * 1.06, B.bot * k * 1.04, th * 0.95, 14, 1, true, -0.9, 1.8), lam(0x5a3a22)); a.material.side = THREE.DoubleSide; a.position.y = ty - th * 0.02; body.add(a); },
  basket: ({ body, k, ty, B }) => { const b = cyl(0.012 * k, 0.009 * k, 0.016 * k, 0xa8814a, 10); b.position.set(0, ty + 0.01 * k, -B.top * k * 1.5); body.add(b);
    for (const [x, c] of [[-0.004, 0xd8b37a], [0.004, 0xb5452e]]) { const m = cap(0.005 * k, c, 0.5); m.position.set(x * k, ty + 0.02 * k, -B.top * k * 1.5); body.add(m); } },
  scarf: (c) => ({ body, hy, hr }) => { const s = new THREE.Mesh(new THREE.TorusGeometry(hr * 0.62, hr * 0.2, 6, 18), lam(c)); s.rotation.x = Math.PI / 2; s.position.y = hy - hr * 0.95; body.add(s);
    const t = new THREE.Mesh(new THREE.BoxGeometry(hr * 0.3, hr * 0.8, hr * 0.12), lam(c)); t.position.set(hr * 0.3, hy - hr * 1.4, hr * 0.55); t.rotation.z = 0.2; body.add(t); },
  mothCape: (c, c2) => ({ body, hy, hr, k }) => { for (const s of [-1, 1]) { const g = new THREE.CircleGeometry(0.02 * k, 16, 0, Math.PI); const w = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }));
    w.position.set(s * 0.002, hy - hr * 1.5, -hr * 0.75); w.rotation.set(0.1, s * 0.5, -s * Math.PI / 2 + s * 0.35); body.add(w);
    const d = sph(0.004 * k, c2, 8, 6); d.scale.z = 0.3; d.position.set(s * 0.013 * k, hy - hr * 1.6, -hr * 0.9); body.add(d); } },
  daisy: ({ body }) => { const h = body.userData.rhand, d = daisy(); d.scale.setScalar(1.2); d.position.copy(h.position); d.position.y += 0.012; h.parent.add(d); h.parent.add(at(cyl(0.0006, 0.0006, 0.012, 0x4f8a3a, 4), h.position.x, h.position.y + 0.006, h.position.z)); },
};
const both = (...f) => (c) => f.forEach((fn) => fn(c));

/* ---------- bodies ---------- */
const ELF = { k: 1, leg: 1, wide: 1, boot: 1, tunicY: 0.055, tunicH: 0.046, top: 0.012, bot: 0.021, arm: 1, headY: 0.098, head: 0.021, nose: 0.13, ear: 'point' };
const DWARF = { k: 1, leg: 1.35, wide: 1.35, boot: 1.35, tunicY: 0.046, tunicH: 0.044, top: 0.02, bot: 0.027, arm: 1.3, headY: 0.083, head: 0.022, nose: 0.3, ear: 'round', brows: true, beardW: 0.85, beardL: 1.6 };
const GNOME = { k: 1, leg: 1.1, wide: 1.1, boot: 1.2, tunicY: 0.031, tunicH: 0.03, top: 0.017, bot: 0.022, round: true, belly: 0.021, arm: 1.05, headY: 0.059, head: 0.017, nose: 0.38, ear: 'round', beardW: 0.95, beardL: 1.5 };

export const ELVES = [
  { id: 'elf_leaf', name: 'Leafwhisper Elf', o: { skin: 0xffdcbc, tunic: 0x5f8f3a, trim: 0x9cc95a, belt: 0x5a3d25, legs: 0x3f5e2a, boots: 0x6b4428, hair: 0x9a4f28, hat: H.leafCap(0x6fa043, 0x9cc95a) } },
  { id: 'elf_berry', name: 'Berrycloak Elf', o: { skin: 0xffe0c6, tunic: 0x6d2a55, trim: 0xe0b85a, belt: 0x3b1f2b, legs: 0x3b1f2b, boots: 0x4a2c20, hair: 0xe8c56a, longHair: true, hat: H.hood(0xa1283a, 0x8e2234) } },
  { id: 'elf_moth', name: 'Mothwing Elf', o: { skin: 0xf6e6de, tunic: 0x8e7fae, trim: 0xd9d6e6, belt: 0x5d5478, legs: 0x5d5478, boots: 0x4a4258, hair: 0xdcd8ea, longHair: true, hat: H.antennae(0xdcd8ea, 0xb8a8d8), extra: X.mothCape(0xb9a6d9, 0x5d5478) } },
  { id: 'elf_acorn', name: 'Acorn Elf', o: { skin: 0xe9b98e, tunic: 0xc8692b, trim: 0x8a3f1a, belt: 0x5a3a20, legs: 0x6b4428, boots: 0x3b2a20, hair: 0x3b2a20, hat: H.acorn(0x7a5230), extra: X.scarf(0xe2b33a) } },
  { id: 'elf_star', name: 'Starlight Elf', o: { skin: 0xfbeade, tunic: 0x2b3d7a, trim: 0xd8dde8, belt: 0xc9cfd8, legs: 0x1e2a55, boots: 0x1b1f33, hair: 0xe6f0ff, hat: H.pointHood(0x1f2c5e, 0xfff1a0) } },
];
export const DWARVES = [
  { id: 'dwarf_miner', name: 'Lamplight Miner', o: { skin: 0xe8b894, tunic: 0x7b5a3a, belt: 0x3b2a1a, legs: 0x4a3a2a, boots: 0x2e2218, hair: 0xc0602a, beard: 0xc0602a, nose: 0xd98a6a, hat: H.helmet(0x8c8f94, true), extra: X.pick } },
  { id: 'dwarf_smith', name: 'Emberforge Smith', o: { skin: 0xd9a07a, tunic: 0xa33b2b, belt: 0x2a2018, legs: 0x3a2a22, boots: 0x1f1813, hair: 0x2a2422, bald: true, beard: 0x2a2422, nose: 0xc77a5a, hat: H.headband(0x6a2a20), extra: both(X.apron, X.hammer) } },
  { id: 'dwarf_wood', name: 'Barkbeard Woodcutter', o: { skin: 0xe6b48f, tunic: 0x8a2f2f, belt: 0x2f2318, legs: 0x3f5a35, boots: 0x3b2a1a, hair: 0x6b4426, beard: 0x6b4426, nose: 0xd98a6a, hat: H.pointHood(0x3f6b3a), extra: X.axe } },
  { id: 'dwarf_lantern', name: 'Lantern Keeper', o: { skin: 0xecc3a2, tunic: 0x2f4f7f, belt: 0x6b4a2a, legs: 0x26344f, boots: 0x231c16, hair: 0xe8e6df, beard: 0xeeece6, nose: 0xe09a7e, hat: H.pointHood(0x24406b), extra: X.lantern } },
  { id: 'dwarf_forager', name: 'Mushroom Forager', o: { skin: 0xdcae88, tunic: 0xc9a23a, belt: 0x5a3a20, legs: 0x6b5a3a, boots: 0x3b2a1a, hair: 0x9a9894, beard: 0xa9a7a2, nose: 0xd08a6a, hat: H.straw(0xd8b866, 0x8a2f2f), extra: X.basket } },
];
export const GNOMES = [
  { id: 'gnome_red', name: 'Redcap Gnome', o: { skin: 0xf2c9a8, tunic: 0x2f5aa8, belt: 0x3b2a1a, legs: 0x5a4a3a, boots: 0x3b2a1a, beard: 0xf4f1ea, nose: 0xe8a088, hat: H.gnomeHat(0xc0392b, 0.5) } },
  { id: 'gnome_shroom', name: 'Toadstool Gnome', o: { skin: 0xf0c6a0, tunic: 0x8a6a45, belt: 0x4a3420, legs: 0x5a4a3a, boots: 0x3b2a1a, beard: 0xe8e4dc, nose: 0xe39a80, hat: H.mushroom(0xc8342c, 0xfdf6e8) } },
  { id: 'gnome_moss', name: 'Mossbonnet Gnome', o: { skin: 0xeec4a2, tunic: 0xb59a6a, belt: 0x5a3d25, legs: 0x5a4a3a, boots: 0x3f2c1c, beard: 0xb8b6ae, nose: 0xe39a80, hat: H.gnomeHat(0x5d8a35, 0.75, () => { const d = daisy(); d.scale.setScalar(1.5); d.position.z = 0.004; return d; }) } },
  { id: 'gnome_night', name: 'Nightcap Gnome', o: { skin: 0xf2d0b4, tunic: 0x24305e, belt: 0x161c38, legs: 0x2a2a3a, boots: 0x1b1b26, beard: 0xd8dce8, nose: 0xe8a8a0, sleepy: true, hat: H.gnomeHat(0x4a2f6b, 1.0, () => { const g = new THREE.Group(); g.add(sph(0.0045, 0xf4f1ea, 8, 6)); return g; }) } },
  { id: 'gnome_sun', name: 'Sunpatch Gnome', o: { skin: 0xf0c49c, tunic: 0x4f7d3a, belt: 0x3b2a1a, legs: 0x6b5a3a, boots: 0x3b2a1a, beard: 0xd07a3a, nose: 0xe39a80, hat: H.gnomeHat(0xe0b02a, 0.3), extra: X.daisy } },
];

export function buildFolk(entry, body) { return folk(body, entry.o); }
export const BODIES = { ELF, DWARF, GNOME };

/* ---------- the dryad: a tiny tree spirit, bark-brown limbs, a dress and hair of leaves ---------- */
export function dryad() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skin = 0xd6e8b0, bark = 0x8a6440, leafA = 0x74b04a, leafB = 0xa6d66a, leafC = 0x56913e;
  // root-feet
  const feet = [-1, 1].map((s) => { const f = cone(0.005, 0.012, bark, 6); f.rotation.x = Math.PI / 2 + 0.3; f.position.set(s * 0.006, 0.004, 0.004); root.add(f); return f; });
  for (const s of [-1, 1]) body.add(at(cyl(0.0028, 0.0038, 0.02, bark, 6), s * 0.0055, 0.014, 0));
  // dress of leaves: three rings, longest at the bottom
  [[0.022, 0.016, 0.017, leafC], [0.038, 0.013, 0.015, leafA], [0.051, 0.0095, 0.012, leafB]].forEach(([y, r, l, c], ri) => {
    const n = 9 + ri;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + ri * 0.3, lf = sph(0.007, c, 6, 5); lf.scale.set(0.6, l / 0.007 / 2, 0.22); lf.position.set(Math.cos(a) * r, y, Math.sin(a) * r); lf.rotation.set(Math.sin(a) * 0.4, -a + Math.PI / 2, -Math.cos(a) * 0.4); body.add(lf); }
  });
  body.add(at(cyl(0.007, 0.012, 0.035, leafC, 10), 0, 0.04, 0));
  // slender torso and branch arms
  body.add(at(cyl(0.0055, 0.0068, 0.016, skin, 10), 0, 0.064, 0));
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 0.007, 0.069, 0); arm.rotation.z = s * 0.5;
    arm.add(at(cyl(0.0015, 0.0022, 0.022, bark, 5), 0, -0.011, 0));
    const tw = cyl(0.0008, 0.0012, 0.008, bark, 4); tw.position.set(s * 0.002, -0.016, 0); tw.rotation.z = -s * 0.8; arm.add(tw);
    const lf = sph(0.003, leafB, 6, 4); lf.scale.set(0.6, 1.2, 0.3); lf.position.set(s * 0.0045, -0.019, 0); arm.add(lf);
    body.add(arm);
  }
  // head and face
  const hy = 0.083, hr = 0.0125;
  const head = sph(hr, skin, 16, 12); head.scale.set(1, 1.08, 0.98); head.position.y = hy; body.add(head);
  const eyes = eyePair(hr * 0.38, hy + hr * 0.05, hr * 0.8, hr * 0.27); body.add(eyes);
  for (const s of [-1, 1]) { const ch = sph(hr * 0.16, 0xe79a9c, 8, 6); ch.scale.z = 0.4; ch.position.set(s * hr * 0.6, hy - hr * 0.22, hr * 0.78); body.add(ch); }
  // bark freckles: little streaks on the cheeks
  // hair: a crown of leaves, swept back and down
  const ears = [];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2, el = 0.15 + (i % 3) * 0.32, back = Math.cos(a) < 0.25;
    if (!back && el < 0.4) continue;   // keep the face clear
    const lf = sph(0.0062, [leafA, leafB, leafC][i % 3], 6, 5); lf.scale.set(0.55, 1.3, 0.25);
    const r = hr * 1.1; lf.position.set(Math.sin(a) * Math.cos(el) * r, hy + Math.sin(el) * r + hr * 0.15, Math.cos(a) * Math.cos(el) * r - hr * 0.15);
    lf.lookAt(0, hy, 0); lf.rotateX(Math.PI / 2 + 0.4); body.add(lf);
  }
  for (let i = 0; i < 8; i++) {   // long locks down her back
    const a = Math.PI + (i - 3.5) * 0.28, lf = sph(0.006, [leafC, leafA][i % 2], 6, 5); lf.scale.set(0.6, 1.6, 0.25);
    lf.position.set(Math.sin(a) * hr * 1.0, hy - hr * 0.8 - (i % 2) * 0.004, Math.cos(a) * hr * 0.9 - hr * 0.1); lf.rotation.x = 0.25; body.add(lf);
  }
  // a pink blossom over one ear, and leaf ears that twitch
  const fl = new THREE.Group(); for (let i = 0; i < 5; i++) { const p = sph(0.0026, 0xf3a6c4, 6, 4); p.scale.set(1, 0.5, 0.4); const a = i / 5 * Math.PI * 2; p.position.set(Math.cos(a) * 0.0028, Math.sin(a) * 0.0028, 0); p.rotation.z = a; fl.add(p); }
  fl.add(sph(0.0014, 0xfff0a0, 6, 4)); fl.position.set(hr * 0.9, hy + hr * 0.7, hr * 0.35); fl.rotation.y = 0.6; body.add(fl);
  for (const s of [-1, 1]) { const e = sph(0.004, leafB, 6, 4); e.scale.set(0.5, 1.4, 0.25); const p = pivot(s * hr * 0.95, hy, 0, e, 0.004); p.rotation.z = -s * 0.9; p.userData.base = p.rotation.z; body.add(p); ears.push(p); }
  const glow = glowSprite(0xc8ff9a, 0.06); glow.position.y = 0.06; glow.material.opacity = 0.35; body.add(glow);
  return { root, body, eyes, ears, feet, wings: [], glow };
}

/* ---------- the wild things ---------- */
// Will-o'-the-wisp: a drifting blue flame with two dark eyes (flies; its centre is at y = 0)
export function wisp() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const flameM = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const core = sph(0.011, glowM(0xe8fbff), 14, 10); body.add(core);
  const outer = sph(0.016, flameM(0x7fd8ff, 0.55), 16, 12); body.add(outer);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.04, 14), flameM(0x6cc8ff, 0.45)); tail.position.y = 0.024; body.add(tail);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.022, 10), flameM(0xc8f4ff, 0.6)); tip.position.y = 0.04; tip.rotation.z = 0.25; body.add(tip);
  const eyes = new THREE.Group(); for (const s of [-1, 1]) { const e = sph(0.0026, glowM(0x10305a), 8, 6); e.scale.y = 1.4; e.position.set(s * 0.0045, 0, 0); eyes.add(e); }
  eyes.position.set(0, 0.002, 0.0155); body.add(eyes);
  const glow = glowSprite(0x7fd0ff, 0.075); body.add(glow);
  body.userData.flicker = [tail, tip];
  return { root, body, eyes, ears: [], feet: [], wings: [], glow };
}
// Lantern Moth: a fluffy moth with soft eye-spot wings (flies)
export function moth() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const fur = 0xefe3c8;
  const torso = caps(0.006, 0.016, fur); torso.rotation.x = Math.PI / 2 - 0.3; torso.position.z = -0.006; body.add(torso);
  const ruff = sph(0.0085, 0xfaf4e6, 12, 10); ruff.scale.set(1.1, 0.9, 0.9); ruff.position.set(0, 0.002, 0.004); body.add(ruff);
  const head = sph(0.0065, fur, 12, 10); head.position.set(0, 0.004, 0.011); body.add(head);
  const eyes = new THREE.Group(); for (const s of [-1, 1]) { const e = sph(0.003, lam(0x1a1a22), 8, 6); e.position.set(s * 0.004, 0, 0); eyes.add(e); const h = sph(0.0009, glowM(0xffffff), 4, 4); h.position.set(s * 0.004 + 0.001, 0.0012, 0.0026); eyes.add(h); }
  eyes.position.set(0, 0.005, 0.015); body.add(eyes);
  for (const s of [-1, 1]) { const ant = cone(0.0035, 0.014, 0xd9c49a, 6); ant.scale.z = 0.25; ant.position.set(s * 0.004, 0.014, 0.014); ant.rotation.set(-0.5, 0, -s * 0.5); body.add(ant); }
  const wingM = new THREE.MeshBasicMaterial({ color: 0xd99a52, side: THREE.DoubleSide }), spotM = new THREE.MeshBasicMaterial({ color: 0x7a5236, side: THREE.DoubleSide }), spotC = new THREE.MeshBasicMaterial({ color: 0xf6e3b8, side: THREE.DoubleSide });
  const wings = [];
  for (const s of [-1, 1]) for (const up of [1, -1]) {
    const R = up > 0 ? 0.034 : 0.022, g = new THREE.CircleGeometry(R, 18); g.scale(1, up > 0 ? 0.72 : 0.8, 1); g.translate(R * 0.95, 0, 0); g.rotateX(-Math.PI / 2);
    const w = new THREE.Mesh(g, wingM), p = new THREE.Group(); p.add(w);
    if (up > 0) { const sp = new THREE.Mesh(new THREE.CircleGeometry(0.0065, 14).rotateX(-Math.PI / 2), spotM); sp.position.set(R * 1.15, 0.0004, 0.002); p.add(sp); const c = new THREE.Mesh(new THREE.CircleGeometry(0.003, 10).rotateX(-Math.PI / 2), spotC); c.position.set(R * 1.15, 0.0008, 0.002); p.add(c); }
    p.position.set(0, 0.003, -0.004 - (up > 0 ? -0.004 : 0.012)); p.rotation.y = up > 0 ? 0.35 : -0.45; p.scale.x = s; p.rotation.z = s * 0.45;
    body.add(p); wings.push(p);
  }
  return { root, body, eyes, ears: [], feet: [], wings, glow: null, wingMode: 'flapZ' };
}
// Conker Hob: a little house-helper wearing a spiky conker husk as a coat
export function hob() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skin = 0xc48a5a;
  const ball = sph(0.032, 0x8a4f2a, 18, 14); ball.position.y = 0.042; body.add(ball);   // a shiny conker-brown body
  const face = sph(0.024, skin, 16, 12); face.scale.set(1, 1, 0.55); face.position.set(0, 0.046, 0.018); body.add(face);
  const husk = new THREE.Mesh(new THREE.SphereGeometry(0.037, 18, 12, Math.PI * 0.85, Math.PI * 1.3, 0, Math.PI * 0.62), new THREE.MeshLambertMaterial({ color: 0x8fae3e, side: THREE.DoubleSide })); husk.position.set(0, 0.045, -0.002); body.add(husk);
  const spikeM = lam(0xb7cf6a);
  for (let i = 0; i < 26; i++) { const a = Math.PI * 0.9 + (i * 0.618 % 1) * Math.PI * 1.2, el = 0.15 + (i * 0.37 % 1) * 1.15, r = 0.037;
    const d = new THREE.Vector3(-Math.cos(a) * Math.sin(el), Math.cos(el), Math.sin(a) * Math.sin(el)); if (d.z > 0.35) continue;
    const sp = cone(0.003, 0.012, spikeM, 5); sp.position.set(d.x * r, 0.045 + d.y * r, -0.002 + d.z * r); sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); body.add(sp); }
  const eyes = eyePair(0.009, 0.05, 0.028, 0.0065); body.add(eyes);
  body.add(at(sph(0.004, 0xa86a42, 8, 6), 0, 0.043, 0.031));
  for (const s of [-1, 1]) { const ch = sph(0.0035, 0xe79a8c, 8, 6); ch.scale.z = 0.4; ch.position.set(s * 0.015, 0.04, 0.026); body.add(ch); }
  const ears = [-1, 1].map((s) => { const e = sph(0.006, skin, 8, 6); e.scale.set(0.5, 1, 0.8); const p = pivot(s * 0.027, 0.055, 0.012, e, 0.003); p.rotation.z = -s * 0.5; p.userData.base = p.rotation.z; body.add(p); return p; });
  for (const s of [-1, 1]) body.add(at(sph(0.006, skin, 8, 6), s * 0.031, 0.034, 0.012));
  const feet = [-1, 1].map((s) => { const f = sph(0.009, 0x5a3a22, 10, 8); f.scale.set(1, 0.6, 1.4); f.position.set(s * 0.013, 0.006, 0.008); root.add(f); return f; });
  return { root, body, eyes, ears, feet, wings: [], glow: null };
}
// Barkling: a stubby walking tree stump with a crown of twigs
export function barkling() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const bark = 0x6b4a2e, barkD = 0x4f3520;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.072, 12), new THREE.MeshLambertMaterial({ color: bark, flatShading: true })); trunk.position.y = 0.05; body.add(trunk);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.06, 0.003), lam(barkD)); r.position.set(Math.sin(a) * 0.035, 0.05, Math.cos(a) * 0.035); r.rotation.y = a; if (Math.cos(a) > 0.6) continue; body.add(r); }   // bark ridges (not across the face)
  const top = cyl(0.031, 0.031, 0.004, 0xd9b77e, 12); top.position.y = 0.087; body.add(top);
  for (const rr of [0.022, 0.012]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.0012, 4, 20), lam(0xa8844e)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.0892; body.add(ring); }
  // twig crown with a few leaves
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, tw = cyl(0.0012, 0.0022, 0.03, barkD, 5); tw.position.set(Math.cos(a) * 0.018, 0.1, Math.sin(a) * 0.018); tw.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); body.add(tw);
    const lf = sph(0.005, i % 2 ? 0x7fb04a : 0x5d8a35, 6, 4); lf.scale.set(0.6, 1.2, 0.3); lf.position.set(Math.cos(a) * 0.028, 0.114, Math.sin(a) * 0.028); body.add(lf); }
  // a face carved in the bark
  const eyes = eyePair(0.011, 0.062, 0.034, 0.0075); body.add(eyes);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.006, 0.0016, 4, 10, Math.PI), lam(0x2a1a10)); mouth.rotation.z = Math.PI; mouth.position.set(0, 0.043, 0.037); body.add(mouth);
  const moss = sph(0.009, 0x6f9a4a, 8, 6); moss.scale.set(1.4, 0.5, 0.6); moss.position.set(-0.02, 0.025, 0.03); body.add(moss);
  // twig arms with a leaf each (they're the twitching "ears")
  const ears = [-1, 1].map((s) => { const g = new THREE.Group(); const tw = cyl(0.0015, 0.0025, 0.03, barkD, 5); tw.position.y = 0.015; g.add(tw); const lf = sph(0.005, 0x8cc152, 6, 4); lf.scale.set(0.6, 1.2, 0.3); lf.position.y = 0.032; g.add(lf);
    const p = new THREE.Group(); p.position.set(s * 0.034, 0.06, 0); p.add(g); p.rotation.z = -s * 1.1; p.userData.base = p.rotation.z; body.add(p); return p; });
  const feet = [-1, 1].map((s) => { const f = sph(0.011, barkD, 8, 6); f.scale.set(1, 0.55, 1.5); f.position.set(s * 0.017, 0.007, 0.006); root.add(f); return f; });
  return { root, body, eyes, ears, feet, wings: [], glow: null };
}
// Puffball Bouncer: a round cream puffball mushroom that bounces along
export function puffball() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const ball = sph(0.033, 0xf1e8d4, 20, 16); ball.scale.set(1, 0.92, 1); ball.position.y = 0.04; body.add(ball);
  for (let i = 0; i < 30; i++) { const a = i * 2.4, el = Math.acos(1 - (i + 0.5) / 30 * 1.3), d = new THREE.Vector3(Math.sin(el) * Math.cos(a), Math.cos(el), Math.sin(el) * Math.sin(a));
    if (d.z > 0.55 && d.y < 0.6) continue; const w = sph(0.0035, 0xe3d6b8, 6, 4); w.scale.y = 0.6; w.position.set(d.x * 0.033, 0.04 + d.y * 0.03, d.z * 0.033); body.add(w); }
  const skirt = cyl(0.026, 0.02, 0.01, 0xd8c8a4, 16); skirt.position.y = 0.01; body.add(skirt);
  const eyes = eyePair(0.011, 0.045, 0.028, 0.0075); body.add(eyes);
  for (const s of [-1, 1]) { const ch = sph(0.004, 0xf0a0a0, 8, 6); ch.scale.z = 0.4; ch.position.set(s * 0.02, 0.036, 0.027); body.add(ch); }
  const mo = new THREE.Mesh(new THREE.TorusGeometry(0.004, 0.0012, 4, 10, Math.PI), lam(0x7a4a3a)); mo.rotation.z = Math.PI; mo.position.set(0, 0.035, 0.032); body.add(mo);
  const feet = [-1, 1].map((s) => { const f = sph(0.0075, 0xc8b48c, 8, 6); f.scale.set(1, 0.6, 1.3); f.position.set(s * 0.012, 0.005, 0.006); root.add(f); return f; });
  return { root, body, eyes, ears: [], feet, wings: [], glow: null };
}
