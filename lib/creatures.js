// Little Creatures: the catalogue (every theme and creature in the collection book) and the creatures themselves, built from
// simple shapes. A creature faces +z; its feet are at y = 0 (flyers: the body's centre is at y = 0).
import * as THREE from 'three';

export const THEMES = [
  { id: 'fantasy', name: 'Fantasy Forest', live: true },
  { id: 'forest', name: 'Real Forest', live: false },
  { id: 'yokai', name: 'Yokai', live: false },
  { id: 'farm', name: 'Mini Farm', live: false },
];

// w: how often it turns up, relative to the others in its theme
export const RARITY = {
  common: { stars: 1, label: 'Common', w: 60 },
  uncommon: { stars: 2, label: 'Uncommon', w: 28 },
  rare: { stars: 3, label: 'Rare', w: 10 },
  legendary: { stars: 4, label: 'Legendary', w: 2 },
};

// fav: Quest space-setup labels it likes to hide by (couch, table, bed, storage, screen, lamp, plant, other)
// doors: the doorways it uses (lib/doors.js), the first is its favourite. size: height in metres. art: scales the model (v0.31 the troll is 0.8 of its v0.1 size). speed: m/s. max: how many can be out at once. voice: its squeak [wave, Hz..., seconds]
export const CREATURES = [
  { id: 'mossling', theme: 'fantasy', name: 'Mossling', rarity: 'common', live: true, flies: false, fav: ['couch', 'bed'], favText: 'Behind the sofa', doors: ['burrow'],
    size: 0.13, speed: { sneak: 0.09, walk: 0.22, run: 1.0 }, max: 3, voice: ['sine', [1900, 2800, 1700], 0.14], blurb: 'A shy ball of moss with leaf ears.' },
  { id: 'bramble', theme: 'fantasy', name: 'Bramble Troll', rarity: 'uncommon', live: true, flies: false, fav: ['storage', 'other'], favText: 'By bookshelves and cupboards', doors: ['cave', 'burrow'],
    size: 0.16, art: 0.8, speed: { sneak: 0.07, walk: 0.15, run: 0.7 }, max: 2, voice: ['triangle', [420, 300, 240], 0.24], blurb: 'Stubby horns, mossy hair, smells of blackberries.' },
  { id: 'pixie', theme: 'fantasy', name: 'Glimmer Pixie', rarity: 'rare', live: true, flies: true, fav: ['storage', 'lamp', 'plant'], favText: 'Up high, by shelves and lamps', doors: ['ring'],
    size: 0.06, speed: { sneak: 0.15, walk: 0.35, run: 1.4 }, max: 1, voice: ['sine', [2600, 3500, 3100], 0.26], blurb: 'A spark of light on dragonfly wings.' },
  { id: 'dewfairy', theme: 'fantasy', name: 'Dewdrop Fairy', rarity: 'legendary', live: false, flies: true, fav: ['plant'], favText: 'Among the houseplants' },
  { id: 'bee', theme: 'forest', name: 'Bumblebee', rarity: 'common', live: false, flies: true, fav: ['plant'], favText: 'Near plants' },
  { id: 'robin', theme: 'forest', name: 'Robin', rarity: 'common', live: false, flies: true, fav: ['storage'], favText: 'On top of shelves' },
  { id: 'squirrel', theme: 'forest', name: 'Red Squirrel', rarity: 'uncommon', live: false, flies: false, fav: ['table'], favText: 'Under tables' },
  { id: 'hedgehog', theme: 'forest', name: 'Hedgehog', rarity: 'rare', live: false, flies: false, fav: ['couch'], favText: 'Behind the sofa' },
  { id: 'kodama', theme: 'yokai', name: 'Kodama', rarity: 'common', live: false, flies: false, fav: ['plant'], favText: 'Near plants' },
  { id: 'tanuki', theme: 'yokai', name: 'Tanuki', rarity: 'uncommon', live: false, flies: false, fav: ['couch'], favText: 'Behind the sofa' },
  { id: 'kitsune', theme: 'yokai', name: 'Kitsune', rarity: 'rare', live: false, flies: false, fav: ['storage'], favText: 'By cupboards' },
  { id: 'kasa', theme: 'yokai', name: 'Kasa-obake', rarity: 'legendary', live: false, flies: false, fav: ['other'], favText: 'Anywhere it likes' },
  { id: 'chick', theme: 'farm', name: 'Chick', rarity: 'common', live: false, flies: false, fav: ['table'], favText: 'Under tables' },
  { id: 'piglet', theme: 'farm', name: 'Piglet', rarity: 'common', live: false, flies: false, fav: ['couch'], favText: 'Behind the sofa' },
  { id: 'lamb', theme: 'farm', name: 'Lamb', rarity: 'uncommon', live: false, flies: false, fav: ['bed'], favText: 'By the bed' },
  { id: 'calf', theme: 'farm', name: 'Calf', rarity: 'rare', live: false, flies: false, fav: ['storage'], favText: 'By cupboards' },
];

/* ---------- building blocks ---------- */
const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
function sph(r, c, ws = 16, hs = 12) { return new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), typeof c === 'number' ? lam(c) : c); }
function eyePair(sep, y, z, r) {
  const g = new THREE.Group(), white = lam(0xffffff), black = lam(0x15161a), shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const s of [-1, 1]) {
    const w = sph(r, white); w.position.set(s * sep, 0, 0);
    const p = sph(r * 0.56, black, 10, 8); p.position.set(0, 0, r * 0.56); w.add(p);
    const h = sph(r * 0.2, shine, 6, 4); h.position.set(r * 0.22, r * 0.3, r * 0.98); w.add(h);
    g.add(w);
  }
  g.position.set(0, y, z); return g;
}
const pivot = (x, y, z, child, cy) => { const p = new THREE.Group(); p.position.set(x, y, z); child.position.y = cy; p.add(child); return p; };
let glowTex = null;
function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,240,190,.7)'); r.addColorStop(1, 'rgba(255,220,150,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); glowTex = new THREE.CanvasTexture(c); return glowTex;
}

/* ---------- the creatures ---------- */
function mossling() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const ball = sph(0.055, 0x6f9a4a, 20, 16); ball.scale.set(1, 1.05, 0.95); ball.position.y = 0.068; body.add(ball);
  const belly = sph(0.038, 0xcfd99a); belly.scale.set(1, 1.15, 0.45); belly.position.set(0, 0.058, 0.036); body.add(belly);
  const eyes = eyePair(0.021, 0.088, 0.043, 0.014); body.add(eyes);
  for (const s of [-1, 1]) { const ch = sph(0.008, 0xe79a8c, 8, 6); ch.scale.z = 0.4; ch.position.set(s * 0.036, 0.071, 0.042); body.add(ch); }
  const ears = [-1, 1].map((s) => {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.055, 10), lam(0x4e7a33)); leaf.scale.z = 0.45;
    const p = pivot(s * 0.034, 0.108, -0.004, leaf, 0.026); p.rotation.z = -s * 0.75; p.userData.base = p.rotation.z; body.add(p); return p;
  });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.03, 5), lam(0x4e7a33)); stem.position.y = 0.135; body.add(stem);
  const sprout = sph(0.012, 0x8cc152, 10, 6); sprout.scale.set(1, 0.3, 0.6); sprout.position.set(0.007, 0.15, 0); sprout.rotation.z = 0.5; body.add(sprout);
  const feet = [-1, 1].map((s) => { const f = sph(0.017, 0x3f5e2a, 10, 8); f.scale.set(1, 0.6, 1.3); f.position.set(s * 0.024, 0.01, 0.012); root.add(f); return f; });
  return { root, body, eyes, ears, feet, wings: [], glow: null };
}

function bramble() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const ball = sph(0.08, 0xb5713c, 22, 16); ball.scale.set(1.08, 1, 0.95); ball.position.y = 0.095; body.add(ball);
  const belly = sph(0.055, 0xe0b07a); belly.scale.set(1, 1.1, 0.4); belly.position.set(0, 0.085, 0.056); body.add(belly);
  const hairM = lam(0x5a7d2a);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, tuft = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.05, 6), hairM);
    tuft.position.set(Math.cos(a) * 0.035, 0.172, Math.sin(a) * 0.03 - 0.01); tuft.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); body.add(tuft);
  }
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.06, 6), hairM); top.position.set(0, 0.19, -0.005); body.add(top);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.036, 8), lam(0xf1e6c8)); h.position.set(s * 0.048, 0.16, 0.02); h.rotation.z = -s * 0.5; body.add(h); }
  const nose = sph(0.02, 0xd98a5a, 12, 10); nose.position.set(0, 0.1, 0.079); body.add(nose);
  const eyes = eyePair(0.03, 0.126, 0.06, 0.013); body.add(eyes);
  const ears = [-1, 1].map((s) => { const e = sph(0.018, 0xa0622f, 10, 8); e.scale.set(0.5, 1, 0.8); const p = pivot(s * 0.083, 0.12, 0, e, 0.01); p.rotation.z = -s * 0.4; p.userData.base = p.rotation.z; body.add(p); return p; });
  for (const s of [-1, 1]) { const a = sph(0.022, 0xa0622f, 10, 8); a.position.set(s * 0.084, 0.068, 0.02); body.add(a); }
  const feet = [-1, 1].map((s) => { const f = sph(0.026, 0x6e4422, 10, 8); f.scale.set(1, 0.55, 1.35); f.position.set(s * 0.04, 0.014, 0.02); root.add(f); return f; });
  return { root, body, eyes, ears, feet, wings: [], glow: null };
}

function pixie() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const light = (c) => new THREE.MeshBasicMaterial({ color: c });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.02, 4, 8), light(0xfff1c0)); body.add(torso);
  const head = sph(0.011, light(0xfff7dd), 12, 10); head.position.y = 0.024; body.add(head);
  const hair = sph(0.012, light(0xff9ad5), 10, 8); hair.scale.set(1, 0.8, 1); hair.position.set(0, 0.029, -0.003); body.add(hair);
  const eyes = new THREE.Group(); for (const s of [-1, 1]) { const e = sph(0.0026, light(0x2a2a40), 6, 4); e.position.set(s * 0.0042, 0, 0); eyes.add(e); }
  eyes.position.set(0, 0.025, 0.0095); body.add(eyes);
  const wingM = new THREE.MeshBasicMaterial({ color: 0xcff3ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
  const wings = [];
  for (const s of [-1, 1]) for (const up of [1, -1]) {
    const g = new THREE.PlaneGeometry(up > 0 ? 0.038 : 0.028, up > 0 ? 0.018 : 0.014); g.translate((up > 0 ? 0.019 : 0.014), 0, 0);
    const w = new THREE.Mesh(g, wingM), p = new THREE.Group(); p.add(w); p.position.set(0, 0.008 * up + 0.004, -0.006); p.scale.x = s; w.rotation.z = up * 0.35;
    body.add(p); wings.push(p);
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0xffe9a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(0.13); body.add(glow);
  return { root, body, eyes, ears: [], feet: [], wings, glow };
}

const BUILD = { mossling, bramble, pixie };
export function buildCreature(def) {
  const v = BUILD[def.id]();
  if (def.art && def.art !== 1) { const o = new THREE.Group(); v.root.scale.setScalar(def.art); o.add(v.root); v.root = o; }   // the game sets root's scale, so wrap it
  // a soft shadow on the floor (moved to the floor under flyers by the game)
  const sh = new THREE.Mesh(new THREE.CircleGeometry(def.size * (def.flies ? 0.5 : 0.42), 24).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
  sh.position.y = 0.002; sh.renderOrder = 1; v.shadow = sh;
  v.root.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return v;
}

// k.ph walk phase; move 0..1 how fast it's going compared with a run; t seconds
export function animateCreature(v, def, k, t, dt, move) {
  if (def.flies) {
    const flap = Math.abs(Math.sin(t * 38));
    v.wings.forEach((w, i) => { w.rotation.y = (0.25 + 1.0 * flap) * (i % 2 ? 0.8 : 1); });
    v.body.position.y = Math.sin(t * 2.6 + k.seed) * 0.012;
    v.body.rotation.x = move * 0.5;   // lean into the flight
    if (v.glow) v.glow.material.opacity = 0.75 + Math.sin(t * 9 + k.seed) * 0.15;
  } else {
    k.ph += dt * (4 + move * 26);
    const step = Math.min(1, move * 4);
    v.body.position.y = Math.abs(Math.sin(k.ph)) * 0.014 * step * (def.size / 0.13);
    v.body.rotation.z = Math.sin(k.ph) * 0.09 * step;
    v.body.rotation.x = step * 0.12;
    v.body.scale.y = 1 + Math.sin(t * 3 + k.seed) * 0.02 * (1 - step);   // breathing when still
    v.feet.forEach((f, i) => { f.position.y = 0.01 + Math.max(0, Math.sin(k.ph + i * Math.PI)) * 0.012 * step; });
  }
  // blinks and ear twitches
  k.blink -= dt; if (k.blink < 0) k.blink = 2 + Math.random() * 4;
  v.eyes.scale.y = k.blink < 0.12 ? 0.15 : 1;
  k.twitch -= dt; if (k.twitch < 0) k.twitch = 1.5 + Math.random() * 3;
  v.ears.forEach((e, i) => { e.rotation.z = e.userData.base + (k.twitch < 0.2 ? Math.sin(k.twitch * 60) * 0.25 * (i ? 1 : -1) : 0); });
}
