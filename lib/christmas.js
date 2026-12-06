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
