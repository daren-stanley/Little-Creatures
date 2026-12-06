// Little Creatures v0.6: the Christmas world's workshop elves. They share the forest folk's little-person body (lib/forest.js) with
// Christmas outfits: floppy stocking caps with a bell, a pompom or a star, pointed collars, and something in their hands.
// Same conventions as lib/creatures.js: faces +z, feet at y = 0.
import * as THREE from 'three';
import { BODIES, buildFolk, glowSprite, star } from './forest.js';

const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
function sph(r, c, ws = 12, hs = 10) { return new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), typeof c === 'number' ? lam(c) : c); }
function cone(r, h, c, seg = 12) { return new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), typeof c === 'number' ? lam(c) : c); }
function cyl(rt, rb, h, c, seg = 12) { return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === 'number' ? lam(c) : c); }
const pivot = (x, y, z, child, cy) => { const p = new THREE.Group(); p.position.set(x, y, z); child.position.y = cy; p.add(child); return p; };
const WHITE = 0xf6f3ee, RED = 0xc0392b, GREEN = 0x2e7d32, GOLD = 0xd8b45a;

/* ---------- hats: a long floppy stocking cap with a fur band, flopping back over one shoulder ---------- */
const stocking = (c, trim, tip) => ({ body, hy, hr }) => {
  const band = new THREE.Mesh(new THREE.TorusGeometry(hr * 0.98, hr * 0.22, 8, 24), lam(trim)); band.rotation.x = Math.PI / 2 - 0.12; band.position.set(0, hy + hr * 0.45, -hr * 0.02); body.add(band);
  const low = cyl(hr * 0.52, hr * 0.97, hr * 1.0, c, 16); low.position.y = hy + hr * 0.95; body.add(low);
  const up = cone(hr * 0.52, hr * 1.8, c, 16), p = pivot(0, hy + hr * 1.45, 0, up, hr * 0.9); p.rotation.set(-1.2, 0, 0.3); body.add(p);
  const j = sph(hr * 0.52, c, 14, 10); j.position.y = hy + hr * 1.45; body.add(j);   // hides the fold
  if (tip) { const t = tip(hr); t.position.y = hr * 0.9; up.add(t); }
};
const pom = (c = WHITE) => (hr) => sph(hr * 0.34, c, 10, 8);
const bell = (hr) => { const g = new THREE.Group(), b = sph(hr * 0.3, GOLD, 10, 8); b.position.y = hr * 0.12; g.add(b);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(hr * 0.42, hr * 0.06, hr * 0.06), lam(0x4a3418)); slot.position.set(0, 0, hr * 0.27); g.add(slot); return g; };
const starTip = (hr) => { const g = new THREE.Group(), s = star(hr * 0.5, 0xfff1a0); s.rotation.x = 1.2; g.add(s); g.add(glowSprite(0xfff1a0, hr * 2)); return g; };

/* ---------- extras ---------- */
const collar = (a, b) => ({ body, hy, hr }) => {   // a ring of points round the neck, two colours
  for (let i = 0; i < 10; i++) {
    const t = i / 10 * Math.PI * 2, c = cone(hr * 0.24, hr * 0.6, i % 2 ? a : b, 6);
    c.position.set(Math.sin(t) * hr * 0.72, hy - hr * 1.05, Math.cos(t) * hr * 0.72);
    c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.sin(t) * 0.8, -0.6, Math.cos(t) * 0.8).normalize()); body.add(c);
  }
};
const inHand = (body) => { const h = body.userData.rhand, g = new THREE.Group(); g.position.copy(h.position); h.parent.add(g); return g; };
const candyCane = ({ body }) => {   // red and white stripes, by colouring the tube along its length
  const g = inHand(body), path = new THREE.CurvePath();
  path.add(new THREE.LineCurve3(new THREE.Vector3(0, -0.006, 0), new THREE.Vector3(0, 0.026, 0)));
  path.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.026, 0), new THREE.Vector3(0, 0.036, 0.0), new THREE.Vector3(0, 0.034, 0.008)));
  const geo = new THREE.TubeGeometry(path, 40, 0.0016, 6), uv = geo.attributes.uv, col = [];
  for (let i = 0; i < uv.count; i++) { const red = Math.floor(uv.getX(i) * 14 + uv.getY(i) * 1.5) % 2 === 0; col.push(...(red ? [0.85, 0.12, 0.1] : [1, 1, 1])); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }))); g.rotation.x = 0.5;
};
const hammer = ({ body }) => { const g = inHand(body); const h = cyl(0.0012, 0.0012, 0.022, 0x8a5a30, 5); h.position.y = 0.006; g.add(h);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.006, 0.006), lam(0x9aa0a6)); hd.position.y = 0.017; g.add(hd); g.rotation.x = 1.0; };
const gift = (c, rib) => ({ body, k, ty, th, B, hy, hr }) => {   // a little wrapped present held against the tummy
  const g = new THREE.Group(), s = 0.016 * k; g.position.set(0, ty + th * 0.05, B.top * k * 1.4 + s * 0.5); body.add(g);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(s, s, s), lam(c)));
  for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, s * 1.02, s * 0.22), lam(rib)); b.rotation.y = r; g.add(b); }
  for (const sx of [-1, 1]) { const l = sph(s * 0.22, rib, 8, 6); l.scale.set(1, 0.6, 0.5); l.position.set(sx * s * 0.2, s * 0.56, 0); l.rotation.z = sx * 0.5; g.add(l); }
  for (const a of body.children) if (a.isGroup && a.position.x !== 0 && a.position.y > ty && a.position.y < hy - hr) a.rotation.set(-0.9, 0, Math.sign(a.position.x) * 0.15);   // both arms hug it
};
const mug = ({ body }) => { const g = inHand(body); g.position.y += 0.004;
  g.add(cyl(0.0048, 0.0042, 0.009, 0xf6f3ee, 12)); const top = cyl(0.0042, 0.0042, 0.0008, 0x5a3218, 12); top.position.y = 0.0042; g.add(top);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.0025, 0.0008, 4, 10), lam(0xf6f3ee)); hd.position.x = 0.0055; g.add(hd);
  const band = cyl(0.0049, 0.0049, 0.002, RED, 12); g.add(band); };
const scarf = (a, b) => ({ body, hy, hr }) => {
  const s = new THREE.Mesh(new THREE.TorusGeometry(hr * 0.62, hr * 0.22, 6, 18), lam(a)); s.rotation.x = Math.PI / 2; s.position.y = hy - hr * 0.95; body.add(s);
  for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(hr * 0.32, hr * 0.28, hr * 0.12), lam(i % 2 ? b : a)); t.position.set(hr * 0.32, hy - hr * (1.25 + i * 0.27), hr * 0.56); t.rotation.z = 0.2; body.add(t); }
};
const both = (...f) => (c) => f.forEach((fn) => fn(c));

export const XMAS_ELVES = [
  { id: 'xelf_jingle', name: 'Jingle Elf', o: { skin: 0xffdcbc, tunic: RED, trim: WHITE, belt: 0x1d1d1f, legs: GREEN, boots: 0x2a1a14, hair: 0xb5652e,
    hat: stocking(GREEN, WHITE, bell), extra: both(collar(GREEN, RED), candyCane) } },
  { id: 'xelf_toy', name: 'Toymaker Elf', o: { skin: 0xe9b98e, tunic: 0x2f6b3a, trim: GOLD, belt: 0x4a2e18, legs: 0xb3261e, boots: 0x3b2416, hair: 0x3b2a20,
    hat: stocking(RED, WHITE, pom()), extra: hammer } },
  { id: 'xelf_ribbon', name: 'Ribbon Elf', o: { skin: 0xffe0c6, tunic: 0xf1ece0, trim: RED, belt: RED, legs: 0x7a1f2b, boots: 0x3b2416, hair: 0xe8c56a, longHair: true,
    hat: stocking(RED, WHITE, pom(GREEN)), extra: gift(GREEN, GOLD) } },
  { id: 'xelf_cocoa', name: 'Cocoa Elf', o: { skin: 0xf2c9a8, tunic: 0x7a4a2a, trim: 0xf2e2c8, belt: 0x3a2414, legs: 0x2e5a36, boots: 0x2a1a14, hair: 0xd06a2a,
    hat: stocking(GREEN, WHITE, pom(RED)), extra: both(scarf(RED, WHITE), mug) } },
  { id: 'xelf_star', name: 'Northstar Elf', o: { skin: 0xfbeade, tunic: 0x1f2f5e, trim: 0xdfe6f0, belt: 0xc9cfd8, legs: 0x162244, boots: 0x14182a, hair: 0xf0f4ff, longHair: true,
    hat: stocking(0x16244a, 0xdfe6f0, starTip), extra: collar(0xdfe6f0, 0x2b4a8a) } },
];
export const XMAS_BUILD = {};
for (const e of XMAS_ELVES) XMAS_BUILD[e.id] = () => buildFolk(e, BODIES.ELF);

/* ---------- v0.7 the reindeer: little deer on four legs (the legs swing as they trot), branching antlers, a collar with a bell ----------
   o: coat, belly, antler, hoof, nose, collar, bell, frost (icy hooves that glow a little) */
function eyePair(sep, y, z, r) {
  const g = new THREE.Group(), white = lam(0xffffff), black = lam(0x15161a), shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const s of [-1, 1]) {
    const w = sph(r, white, 10, 8); w.position.set(s * sep, 0, 0);
    const p = sph(r * 0.58, black, 8, 6); p.position.set(0, 0, r * 0.52); w.add(p);
    const h = sph(r * 0.22, shine, 6, 4); h.position.set(r * 0.22, r * 0.3, r * 0.98); w.add(h);
    g.add(w);
  }
  g.position.set(0, y, z); return g;
}
function tube(pts, r, mat) { return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 12, r, 6), mat); }
function antlers(body, m, hy, hz) {
  for (const s of [-1, 1]) {
    body.add(tube([[s * 0.006, hy + 0.012, hz - 0.002], [s * 0.014, hy + 0.026, hz - 0.006], [s * 0.022, hy + 0.04, hz - 0.014], [s * 0.025, hy + 0.054, hz - 0.022]], 0.0019, m));
    body.add(tube([[s * 0.011, hy + 0.021, hz - 0.004], [s * 0.012, hy + 0.03, hz + 0.004], [s * 0.011, hy + 0.036, hz + 0.008]], 0.0015, m));   // a tine forward
    body.add(tube([[s * 0.019, hy + 0.035, hz - 0.011], [s * 0.026, hy + 0.041, hz - 0.004], [s * 0.031, hy + 0.045, hz - 0.001]], 0.0014, m));   // and one out
    body.add(tube([[s * 0.023, hy + 0.046, hz - 0.017], [s * 0.03, hy + 0.052, hz - 0.014]], 0.0012, m));
  }
}
export function reindeer(o) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const coat = lam(o.coat);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.021, 0.042, 6, 14), coat); torso.rotation.x = Math.PI / 2; torso.position.y = 0.062; body.add(torso);
  const belly = sph(0.017, o.belly); belly.scale.set(1, 0.7, 1.7); belly.position.set(0, 0.051, 0.002); body.add(belly);
  const rump = sph(0.013, o.belly); rump.scale.set(1.1, 1, 0.6); rump.position.set(0, 0.066, -0.039); body.add(rump);
  const tail = sph(0.0065, o.belly); tail.position.set(0, 0.077, -0.046); body.add(tail);
  const neck = cyl(0.0105, 0.015, 0.036, o.coat); neck.position.set(0, 0.086, 0.03); neck.rotation.x = 0.55; body.add(neck);
  if (o.ruff) { const r = sph(0.0105, o.ruff, 12, 8); r.scale.set(1, 1.1, 0.75); r.position.set(0, 0.074, 0.036); body.add(r); }   // a pale shaggy chest
  const hy = 0.106, hz = 0.047;
  const skull = sph(0.0155, o.coat, 16, 12); skull.scale.set(0.92, 0.95, 1.1); skull.position.set(0, hy, hz); body.add(skull);
  const muzzle = sph(0.0105, o.belly, 12, 10); muzzle.scale.set(0.85, 0.75, 1.15); muzzle.position.set(0, hy - 0.006, hz + 0.015); body.add(muzzle);
  const nose = sph(0.0042, o.nose, 10, 8); nose.scale.set(1.25, 0.9, 1); nose.position.set(0, hy - 0.003, hz + 0.027); body.add(nose);
  const eyes = eyePair(0.0085, hy + 0.004, hz + 0.01, 0.0042); body.add(eyes);
  const ears = [-1, 1].map((s) => { const e = cone(0.005, 0.016, o.coat, 8); e.scale.z = 0.45; const p = pivot(s * 0.012, hy + 0.007, hz - 0.006, e, 0.007); p.rotation.z = -s * 1.25; p.userData.base = p.rotation.z; body.add(p); return p; });
  antlers(body, o.frost ? new THREE.MeshLambertMaterial({ color: o.antler, emissive: 0x2a5a7a }) : lam(o.antler), hy, hz);
  // a collar and its bell (or a scarf)
  const col = new THREE.Mesh(new THREE.TorusGeometry(0.0125, 0.0028, 6, 18), lam(o.collar)); col.position.set(0, 0.082, 0.032); col.rotation.x = Math.PI / 2 - 0.55; body.add(col);
  if (o.bell) { const b = sph(0.0042, GOLD, 10, 8); b.position.set(0, 0.072, 0.048); body.add(b); }
  if (o.scarfEnd) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.018, 0.003), lam(o.collar)); t.position.set(0.008, 0.07, 0.04); t.rotation.z = 0.25; body.add(t); }
  // four legs on hip and shoulder pivots, so they swing
  const legs = [];
  for (const [x, z, ph] of [[-1, 1, 0], [1, 1, Math.PI], [-1, -1, Math.PI], [1, -1, 0]]) {
    const p = new THREE.Group(); p.position.set(x * 0.011, 0.052, z * 0.027); p.userData.ph = ph; p.userData.front = z > 0;
    const leg = cyl(0.0042, 0.0032, 0.046, o.coat, 8); leg.position.y = -0.023; p.add(leg);
    const hoof = cyl(0.0036, 0.0044, 0.006, o.hoof, 8); hoof.position.y = -0.049; p.add(hoof);
    if (o.frost) { const gl = glowSprite(0xbfe8ff, 0.022); gl.position.y = -0.049; p.add(gl); }
    body.add(p); legs.push(p);
  }
  return { root, body, eyes, ears, feet: [], legs, wings: [], glow: null };
}
const MINI = { coat: 0x8a5a36, belly: 0xe2c9a2, ruff: 0xcfb08a, antler: 0xd9c49a, hoof: 0x2a1d16, nose: 0x2a1d18, collar: RED, bell: true };
const FROST = { coat: 0xe4e8ee, belly: 0xffffff, ruff: 0xf6f8fb, antler: 0xbfe8ff, hoof: 0x9fd4f5, nose: 0x5a6a7c, collar: 0x2b5a9a, scarfEnd: true, frost: true };

/* ---------- v0.7 Santa's sleigh: a red sleigh on curled gold runners, Santa at the reins, a sack of presents behind him. The flying
   version has a team of four mini reindeer in front (team: true); the book's portrait is just the sleigh. Faces +z, runners at y = 0 */
export function sleigh(team = false) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const red = lam(0xb3261e), goldM = lam(GOLD), dark = lam(0x7a1612);
  // the side profile (u along the sleigh, v up), extruded across its width
  const sh = new THREE.Shape(), W = 0.064;
  sh.moveTo(-0.085, 0.02); sh.lineTo(-0.085, 0.052); sh.lineTo(-0.05, 0.05); sh.lineTo(-0.047, 0.08); sh.quadraticCurveTo(-0.04, 0.086, -0.032, 0.078);
  sh.lineTo(-0.028, 0.046); sh.lineTo(0.03, 0.044); sh.quadraticCurveTo(0.06, 0.05, 0.072, 0.07); sh.quadraticCurveTo(0.084, 0.08, 0.086, 0.066);
  sh.quadraticCurveTo(0.087, 0.05, 0.072, 0.045); sh.quadraticCurveTo(0.07, 0.026, 0.055, 0.02); sh.lineTo(-0.085, 0.02);
  const g = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -W / 2); g.rotateY(-Math.PI / 2);
  body.add(new THREE.Mesh(g, red));
  const inner = new THREE.Mesh(new THREE.BoxGeometry(W - 0.008, 0.004, 0.105), dark); inner.position.set(0, 0.045, -0.025); body.add(inner);   // the floor inside
  for (const s of [-1, 1]) {   // gold scrolls on each side
    const sc = tube([[s * (W / 2 + 0.002), 0.03, -0.07], [s * (W / 2 + 0.002), 0.038, -0.03], [s * (W / 2 + 0.002), 0.032, 0.01], [s * (W / 2 + 0.002), 0.04, 0.045], [s * (W / 2 + 0.002), 0.055, 0.06]], 0.0016, goldM); body.add(sc);
    const knob = sph(0.0045, GOLD, 10, 8); knob.position.set(s * (W / 2 - 0.004), 0.072, 0.082); body.add(knob);
  }
  const seat = new THREE.Mesh(new THREE.BoxGeometry(W - 0.01, 0.01, 0.03), lam(0x1f5a32)); seat.position.set(0, 0.052, -0.012); body.add(seat);
  // runners: curled at the front, on little struts
  for (const s of [-1, 1]) {
    const x = s * 0.028;
    body.add(tube([[x, 0.002, -0.09], [x, 0.0, -0.04], [x, 0.0, 0.05], [x, 0.008, 0.088], [x, 0.03, 0.1], [x, 0.042, 0.092], [x, 0.036, 0.08]], 0.0026, goldM));
    for (const z of [-0.06, 0, 0.05]) { const st = cyl(0.0018, 0.0018, 0.02, GOLD, 6); st.position.set(x, 0.011, z); body.add(st); }
  }
  // Santa: round and red, white fur, a big beard, a floppy hat
  const santa = new THREE.Group(); santa.position.set(0, 0.052, -0.012); body.add(santa);
  const coat = sph(0.024, 0xc0392b, 18, 14); coat.scale.set(1, 1.05, 0.95); coat.position.y = 0.026; santa.add(coat);
  const fur = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.004, 8, 22), lam(WHITE)); fur.rotation.x = Math.PI / 2; fur.position.y = 0.008; santa.add(fur);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.0235, 0.0028, 6, 24), lam(0x1d1d1f)); belt.rotation.x = Math.PI / 2; belt.position.y = 0.024; santa.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.007, 0.002), goldM); buckle.position.set(0, 0.024, 0.023); santa.add(buckle);
  const hy = 0.06, face = sph(0.0135, 0xf3c9a8, 16, 12); face.position.y = hy; santa.add(face);
  const beard = sph(0.0145, WHITE, 14, 10); beard.scale.set(1.05, 1.15, 0.7); beard.position.set(0, hy - 0.012, 0.007); santa.add(beard);
  for (const s of [-1, 1]) { const m = sph(0.0055, WHITE, 8, 6); m.scale.set(1.3, 0.7, 0.8); m.position.set(s * 0.005, hy - 0.004, 0.013); m.rotation.z = s * 0.3; santa.add(m);
    const ch = sph(0.0035, 0xe79a8c, 8, 6); ch.scale.z = 0.4; ch.position.set(s * 0.0085, hy - 0.001, 0.0115); santa.add(ch); }
  const nose = sph(0.0033, 0xe8a088, 8, 6); nose.position.set(0, hy, 0.0135); santa.add(nose);
  const eyes = eyePair(0.0048, hy + 0.0045, 0.0115, 0.0024); santa.add(eyes);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.0125, 0.0036, 8, 22), lam(WHITE)); brim.rotation.x = Math.PI / 2 - 0.2; brim.position.set(0, hy + 0.009, -0.001); santa.add(brim);
  const hat = cone(0.012, 0.03, 0xc0392b, 14), hp = pivot(0, hy + 0.01, -0.001, hat, 0.014); hp.rotation.set(-0.9, 0, 0.25); santa.add(hp);
  const pomp = sph(0.0045, WHITE, 10, 8); pomp.position.y = 0.016; hat.add(pomp);
  for (const s of [-1, 1]) {   // arms out in front, holding the reins
    const arm = new THREE.Group(); arm.position.set(s * 0.02, 0.036, 0.004); arm.rotation.set(-1.15, 0, s * 0.25);
    const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.0052, 0.014, 4, 8), lam(0xc0392b)); a.position.y = -0.01; arm.add(a);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.0048, 0.0018, 6, 12), lam(WHITE)); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.018; arm.add(cuff);
    const mitt = sph(0.0045, 0x1f5a32, 8, 6); mitt.position.y = -0.022; arm.add(mitt); santa.add(arm);
  }
  // the sack, with presents poking out
  const sack = sph(0.023, 0x8a6a44, 14, 12); sack.scale.set(1, 1.05, 0.95); sack.position.set(0, 0.07, -0.066); body.add(sack);
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.0022, 6, 14), lam(0x5a4028)); tie.rotation.x = Math.PI / 2; tie.position.set(0, 0.091, -0.066); body.add(tie);
  [[0x2e7d32, -0.006, 0.0], [0x2b4a8a, 0.007, 0.4], [0xe8c35a, 0.0, -0.3]].forEach(([c, x, r], i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.011, 0.011), lam(c)); b.position.set(x, 0.098 + i * 0.003, -0.066 + (i - 1) * 0.004); b.rotation.set(r, r * 1.5, 0); body.add(b); });
  const lamp = glowSprite(0xffd890, 0.032); lamp.position.set(0, 0.08, 0.09); body.add(lamp);   // a warm lantern on the curl
  const v = { root, body, eyes, ears: [], feet: [], wings: [], glow: null, team: [], santa };
  if (team) {   // four mini reindeer in two pairs, on traces back to the sleigh
    const traces = [];
    for (const [x, z] of [[-0.024, 0.15], [0.024, 0.15], [-0.024, 0.25], [0.024, 0.25]]) {
      const r = reindeer(MINI); r.root.scale.setScalar(0.75); r.root.position.set(x, 0.005, z); body.add(r.root); v.team.push(r);
      traces.push(new THREE.Vector3(x * 0.6, 0.045, 0.085), new THREE.Vector3(x, 0.066, z + 0.02));
    }
    traces.push(new THREE.Vector3(-0.012, 0.07, 0.01), new THREE.Vector3(-0.024, 0.07, 0.24), new THREE.Vector3(0.012, 0.07, 0.01), new THREE.Vector3(0.024, 0.07, 0.24));   // the reins
    body.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(traces), new THREE.LineBasicMaterial({ color: 0x5a3418 })));
  }
  return v;
}
// the flying team: a gallop (front legs together, back legs together), heads bobbing
export function gallop(v, t) {
  v.team.forEach((r, i) => {
    const ph = t * 11 + i * 0.7;
    r.legs.forEach((l) => { l.rotation.x = (l.userData.front ? -0.5 : 0.5) + Math.sin(ph + (l.userData.front ? 0 : Math.PI)) * 0.7; });
    r.body.position.y = Math.abs(Math.sin(ph)) * 0.006; r.body.rotation.x = Math.sin(ph) * 0.08;
  });
  v.santa.rotation.z = Math.sin(t * 2.2) * 0.05;
}
XMAS_BUILD.reindeer = () => reindeer(MINI);
XMAS_BUILD.reindeer_frost = () => reindeer(FROST);
XMAS_BUILD.sleigh = () => sleigh(false);

/* ---------- v0.8 the Snow Folk: they only come out once the snow has settled ---------- */
const SNOW = 0xf2f6fb, COAL = 0x1d1d22;
function coalEyes(sep, y, z, r) {   // two lumps of coal (with a glint), in a group so they blink
  const g = new THREE.Group(), m = lam(COAL), shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const s of [-1, 1]) { const e = sph(r, m, 8, 6); e.position.x = s * sep; g.add(e); const h = sph(r * 0.3, shine, 6, 4); h.position.set(s * sep + r * 0.3, r * 0.35, r * 0.85); g.add(h); }
  g.position.set(0, y, z); return g;
}
// the Snowling: a little snowman that bounces about, twig arms waving, in a knitted hat and scarf
export function snowling() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const low = sph(0.028, SNOW, 18, 14); low.scale.y = 0.9; low.position.y = 0.026; body.add(low);
  const hd = sph(0.02, SNOW, 18, 14); hd.position.y = 0.064; body.add(hd);
  const eyes = coalEyes(0.0072, 0.069, 0.0175, 0.0029); body.add(eyes);
  const nose = cone(0.0038, 0.017, 0xf08a24, 10); nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.063, 0.027); body.add(nose);
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.32, m = sph(0.0016, COAL, 6, 4); m.position.set(Math.sin(a) * 0.009, 0.0555 - Math.cos(a) * 0.002 + Math.abs(i - 2) * 0.0012, 0.0175); body.add(m); }   // a coal smile
  for (const y of [0.03, 0.017]) { const b = sph(0.0028, COAL, 8, 6); b.position.set(0, y, 0.0275); body.add(b); }
  // knitted hat: red, with a white band and a bobble
  const hat = sph(0.0175, 0xc8323a, 16, 10); hat.scale.set(1, 0.85, 1); hat.position.y = 0.074; body.add(hat);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.0172, 0.0034, 8, 22), lam(WHITE)); cuff.rotation.x = Math.PI / 2; cuff.position.y = 0.073; body.add(cuff);
  const bob = sph(0.006, WHITE, 10, 8); bob.position.y = 0.091; body.add(bob);
  // a green scarf, one end hanging down
  const sc = new THREE.Mesh(new THREE.TorusGeometry(0.0155, 0.0038, 8, 22), lam(0x2e7d32)); sc.rotation.x = Math.PI / 2; sc.position.y = 0.047; body.add(sc);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.02, 0.003), lam(0x2e7d32)); tail.position.set(0.011, 0.038, 0.013); tail.rotation.z = 0.2; body.add(tail);
  // twig arms (they wave, as its "ears")
  const twig = lam(0x5a3a22), ears = [-1, 1].map((s) => {
    const g = new THREE.Group(), a = cyl(0.0012, 0.0016, 0.03, 0x5a3a22, 5); a.position.y = 0.015; g.add(a);
    const f = cyl(0.0009, 0.0011, 0.01, 0x5a3a22, 5); f.position.set(0.003, 0.024, 0); f.rotation.z = -0.7; g.add(f); f.material = twig;
    const p = new THREE.Group(); p.position.set(s * 0.024, 0.038, 0); p.rotation.z = -s * 1.0; p.userData.base = p.rotation.z; p.add(g); body.add(p); return p;
  });
  return { root, body, eyes, ears, feet: [], wings: [], glow: null };
}
// the Frost Sprite: a sliver of ice with frosted wings and a crown of icicles, glowing pale blue
export function frostSprite() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const ice = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o });
  const torso = new THREE.Mesh(new THREE.OctahedronGeometry(0.011, 0), ice(0xd8f2ff, 0.9)); torso.scale.set(0.8, 1.5, 0.8); body.add(torso);
  const head = sph(0.0105, ice(0xf2fbff), 12, 10); head.position.y = 0.024; body.add(head);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, c = cone(0.0022, 0.012 + (i % 2) * 0.005, ice(0xbfe8ff, 0.9), 5); c.position.set(Math.sin(a) * 0.0075, 0.033, Math.cos(a) * 0.0075); c.rotation.set(Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35); body.add(c); }
  const eyes = new THREE.Group(); for (const s of [-1, 1]) { const e = sph(0.0024, ice(0x24406a), 6, 4); e.position.x = s * 0.004; eyes.add(e); }
  eyes.position.set(0, 0.025, 0.0095); body.add(eyes);
  const wingM = new THREE.MeshBasicMaterial({ color: 0xcdeeff, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }), wings = [];
  for (const s of [-1, 1]) for (const up of [1, -1]) {   // pointed, like shards of frost
    const sh = new THREE.Shape(), L = up > 0 ? 0.042 : 0.03, W = up > 0 ? 0.016 : 0.012;
    sh.moveTo(0, 0); sh.lineTo(L * 0.45, W * 0.5); sh.lineTo(L, W * 0.15); sh.lineTo(L * 0.75, -W * 0.15); sh.lineTo(L * 0.35, -W * 0.45); sh.lineTo(0, 0);
    const w = new THREE.Mesh(new THREE.ShapeGeometry(sh), wingM), p = new THREE.Group(); p.add(w); p.position.set(0, 0.008 * up + 0.004, -0.006); p.scale.x = s; w.rotation.z = up * 0.35;
    body.add(p); wings.push(p);
  }
  const glow = glowSprite(0xbfe8ff, 0.075); body.add(glow);
  return { root, body, eyes, ears: [], feet: [], wings, glow };
}
// the Snow Hare: white, with long black-tipped ears, a fluffy tail and big dark eyes; it hops
export function snowHare() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const fur = 0xf4f4f0;
  const b = sph(0.027, fur, 16, 12); b.scale.set(0.9, 0.85, 1.2); b.position.set(0, 0.032, -0.006); body.add(b);
  for (const s of [-1, 1]) { const h = sph(0.016, fur, 12, 10); h.scale.set(0.7, 1, 1.2); h.position.set(s * 0.015, 0.024, -0.02); body.add(h); }   // haunches
  const chest = sph(0.017, 0xfbfbf8, 12, 10); chest.position.set(0, 0.036, 0.016); body.add(chest);
  const hd = sph(0.0175, fur, 16, 12); hd.scale.set(0.95, 0.95, 1.05); hd.position.set(0, 0.06, 0.028); body.add(hd);
  for (const s of [-1, 1]) { const c = sph(0.0085, 0xfbfbf8, 10, 8); c.position.set(s * 0.0065, 0.054, 0.039); body.add(c); }   // cheeks
  const nose = sph(0.003, 0xd98c9a, 8, 6); nose.position.set(0, 0.058, 0.0455); body.add(nose);
  const eyes = eyePair(0.0115, 0.064, 0.036, 0.0046); eyes.children.forEach((w) => { w.material = lam(0x2a1c18); w.children[0].visible = false; }); body.add(eyes);
  const ears = [-1, 1].map((s) => {
    const g = new THREE.Group(), e = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.03, 4, 10), lam(fur)); e.scale.z = 0.5; e.position.y = 0.02; g.add(e);
    const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.0033, 0.022, 4, 8), lam(0xf0c8cc)); inner.scale.z = 0.3; inner.position.set(0, 0.02, 0.002); g.add(inner);
    const tip = sph(0.0052, COAL, 8, 6); tip.scale.set(1, 1.3, 0.5); tip.position.y = 0.038; g.add(tip);
    const p = new THREE.Group(); p.position.set(s * 0.007, 0.073, 0.022); p.rotation.set(-0.25, 0, -s * 0.18); p.userData.base = p.rotation.z; p.add(g); body.add(p); return p;
  });
  const tail = sph(0.008, 0xffffff, 10, 8); tail.position.set(0, 0.036, -0.038); body.add(tail);
  const feet = [];
  for (const s of [-1, 1]) {
    const f = sph(0.006, fur, 8, 6); f.scale.set(0.9, 0.6, 2.2); f.position.set(s * 0.016, 0.005, -0.012); root.add(f); feet.push(f);
    const fp = sph(0.0045, fur, 8, 6); fp.scale.set(1, 0.7, 1.4); fp.position.set(s * 0.008, 0.004, 0.024); root.add(fp);
  }
  return { root, body, eyes, ears, feet, wings: [], glow: null };
}
XMAS_BUILD.snowling = snowling;
XMAS_BUILD.frost_sprite = frostSprite;
XMAS_BUILD.snow_hare = snowHare;
