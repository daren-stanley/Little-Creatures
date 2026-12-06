// Little Creatures: doorways. Themed holes that open in your real walls and floor for a while, then close again. A doorway is a
// stencil "hole": its mask stops the invisible wall (or floor) hiding what's behind it, and a dark tunnel behind the wall shows
// through, so a creature really walks into your wall. Local frame: wall doorways face +z (into the room) with the tunnel going -z;
// floor doorways face +y with the tunnel going down. Cave and burrow sit on the floor (y = 0); the ring is centred on its origin.
import * as THREE from 'three';

export const DOOR_KINDS = {
  // v0.31 just big enough for their creature to squeeze through (they were twice the size and too easy to spot)
  cave: { wall: true, w: 0.19, h: 0.22, depth: 0.45, name: 'Troll cave' },
  ring: { wall: true, r: 0.055, depth: 0.4, name: 'Pixie ring' },
  burrow: { wall: false, r: 0.075, depth: 0.45, name: 'Burrow' },   // floor holes are for escaping down only
  door: { wall: true, w: 0.11, h: 0.165, depth: 0.42, name: 'Little door' },
  // v0.6 Christmas: a wrapped present on the floor. The lid flips open, an elf hops out over the side, and dives back in (and down through
  // the bottom of the box) when it's scared. Unlike a burrow it works both ways
  giftbox: { wall: false, box: true, w: 0.15, h: 0.11, name: 'Gift box' },   // v0.4 the elves', dwarves' and gnomes' wooden door: it swings open and shuts behind them
};

// the mask is drawn first (renderOrder -3) and marks the hole in the stencil buffer
export const MASK_MAT = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
  stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc,
  stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp });
// walls and the floor use this: they don't draw (or hide anything) where a doorway is open
export function stencilHole(mat) {
  mat.stencilWrite = true; mat.stencilRef = 1; mat.stencilFunc = THREE.NotEqualStencilFunc;
  mat.stencilFail = mat.stencilZFail = mat.stencilZPass = THREE.KeepStencilOp; return mat;
}

const lam = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
// the tunnel's inside: seen through the hole, getting darker the deeper it goes (axis: 'z' for walls, 'y' for the floor)
function tunnel(geo, near, far, depth, axis) {
  const p = geo.attributes.position, col = [], a = new THREE.Color(near), b = new THREE.Color(far), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const f = Math.min(1, Math.max(0, -(axis === 'y' ? p.getY(i) : p.getZ(i)) / depth)); c.copy(a).lerp(b, Math.pow(f, 0.6)); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }));
}
function capMesh(geo, col) { return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col })); }

function cave() {
  const K = DOOR_KINDS.cave, W = K.w, H = K.h, D = K.depth, root = new THREE.Group();
  const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, H - W / 2); sh.absarc(0, H - W / 2, W / 2, 0, Math.PI, false); sh.lineTo(-W / 2, 0);
  const mask = new THREE.Mesh(new THREE.ShapeGeometry(sh, 16), MASK_MAT); mask.position.z = 0.004; mask.renderOrder = -3; root.add(mask);
  const tg = new THREE.BoxGeometry(W + 0.06, H + 0.04, D, 4, 4, 8); tg.translate(0, H / 2, -D / 2);
  root.add(tunnel(tg, 0x5a4634, 0x070504, D, 'z'));
  // rocks round the arch, a little moss
  const rocks = [0x7d7468, 0x6a6157, 0x8b7f70, 0x5d564d].map(lam), moss = lam(0x5d8a35);
  sh.getSpacedPoints(18).forEach((p, i) => {
    if (p.y < 0.02 && Math.abs(p.x) < W / 2 - 0.01) return;
    const r = new THREE.Mesh(new THREE.IcosahedronGeometry(0.015 + (i * 37 % 7) * 0.002, 0), rocks[i % 4]);
    const cy = H - W / 2, dx = p.y > cy ? p.x : Math.sign(p.x), dy = p.y > cy ? p.y - cy : 0, L = Math.hypot(dx, dy) || 1;
    r.position.set(p.x + dx / L * 0.013, p.y + dy / L * 0.013, 0.006);
    r.rotation.set(i, i * 2.3, i * 0.7); r.scale.z = 0.55; root.add(r);
    if (i % 3 === 0) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 4), moss); m.position.copy(r.position).add(new THREE.Vector3(0.005, 0.013, 0.006)); m.scale.y = 0.5; root.add(m); }
  });
  return { root, anim() {} };
}

function ring() {
  const K = DOOR_KINDS.ring, R = K.r, D = K.depth, root = new THREE.Group();
  const mask = new THREE.Mesh(new THREE.CircleGeometry(R, 32), MASK_MAT); mask.position.z = 0.004; mask.renderOrder = -3; root.add(mask);
  const tg = new THREE.CylinderGeometry(R + 0.01, R * 0.55, D, 28, 8, true); tg.rotateX(Math.PI / 2); tg.translate(0, 0, -D / 2);
  root.add(tunnel(tg, 0x8a5ad8, 0x0d0624, D, 'z'));
  const end = capMesh(new THREE.CircleGeometry(R * 0.56, 24), 0x0d0624); end.position.z = -D + 0.002; root.add(end);
  const glowM = (c) => new THREE.MeshBasicMaterial({ color: c });
  const t1 = new THREE.Mesh(new THREE.TorusGeometry(R + 0.003, 0.005, 8, 40), glowM(0xffc6f0)); t1.position.z = 0.006; root.add(t1);
  const t2 = new THREE.Mesh(new THREE.TorusGeometry(R + 0.013, 0.002, 6, 40), glowM(0x9ef0ff)); t2.position.z = 0.008; root.add(t2);
  const sparks = new THREE.Group(); sparks.position.z = 0.012; root.add(sparks);
  for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 6, 4), glowM(i % 2 ? 0xfff2a8 : 0xffffff)); const a = i / 7 * Math.PI * 2; s.position.set(Math.cos(a) * (R + 0.024), Math.sin(a) * (R + 0.024), 0); sparks.add(s); }
  return { root, anim(t) { sparks.rotation.z = t * 0.8; sparks.children.forEach((s, i) => s.scale.setScalar(0.6 + 0.5 * Math.abs(Math.sin(t * 3 + i)))); } };
}

function burrow() {
  const K = DOOR_KINDS.burrow, R = K.r, D = K.depth, root = new THREE.Group();
  const mask = new THREE.Mesh(new THREE.CircleGeometry(R, 28).rotateX(-Math.PI / 2), MASK_MAT); mask.position.y = 0.004; mask.renderOrder = -3; root.add(mask);
  const tg = new THREE.CylinderGeometry(R + 0.005, R * 0.8, D, 24, 8, true); tg.translate(0, -D / 2, 0);
  root.add(tunnel(tg, 0x5e4128, 0x080503, D, 'y'));
  const end = capMesh(new THREE.CircleGeometry(R * 0.82, 20).rotateX(-Math.PI / 2), 0x080503); end.position.y = -D + 0.002; root.add(end);
  const mound = new THREE.Mesh(new THREE.TorusGeometry(R + 0.014, 0.017, 8, 24), lam(0x6b4a2f)); mound.rotation.x = Math.PI / 2; mound.scale.z = 0.4; mound.position.y = 0.006; root.add(mound);
  const clump = lam(0x5a3d25), grass = lam(0x6f9a4a);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + 0.3, r = R + 0.034 + (i % 3) * 0.008, m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.008 + (i % 2) * 0.004, 0), i % 3 ? clump : grass);
    m.position.set(Math.cos(a) * r, 0.005, Math.sin(a) * r); m.scale.y = 0.6; root.add(m);
  }
  return { root, anim() {} };
}

// v0.4 a little wooden door in the wall: an arched frame of stones, a plank door on iron hinges that swings out into the room
// while someone comes or goes (d.swing, set by the game), and a warm lit passage behind it
function door() {
  const K = DOOR_KINDS.door, W = K.w, H = K.h, D = K.depth, root = new THREE.Group();
  const arch = (w, h) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - w / 2); sh.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); sh.lineTo(-w / 2, 0); return sh; };
  const sh = arch(W, H);
  const mask = new THREE.Mesh(new THREE.ShapeGeometry(sh, 16), MASK_MAT); mask.position.z = 0.004; mask.renderOrder = -3; root.add(mask);
  const tg = new THREE.BoxGeometry(W + 0.04, H + 0.03, D, 4, 4, 8); tg.translate(0, H / 2, -D / 2);
  root.add(tunnel(tg, 0xc0874a, 0x1a0e06, D, 'z'));   // lamplight inside
  // the frame: a ring of small dressed stones, a doorstep
  const stone = [0x9a8f80, 0x8a8072, 0xa89c8a].map(lam);
  sh.getSpacedPoints(20).forEach((p, i) => {
    if (p.y < 0.01 && Math.abs(p.x) < W / 2 - 0.005) return;
    const cy = H - W / 2, dx = p.y > cy ? p.x : Math.sign(p.x), dy = p.y > cy ? p.y - cy : 0, L = Math.hypot(dx, dy) || 1;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.01), stone[i % 3]); b.position.set(p.x + dx / L * 0.008, p.y + dy / L * 0.008, 0.005); b.rotation.z = Math.atan2(dy, dx) + Math.PI / 2; root.add(b);
  });
  const step = new THREE.Mesh(new THREE.BoxGeometry(W + 0.03, 0.008, 0.03), stone[1]); step.position.set(0, 0.004, 0.015); root.add(step);
  // the door itself, hinged on its left edge
  const wood = new THREE.MeshLambertMaterial({ color: 0x8a5a32 }), dark = new THREE.MeshLambertMaterial({ color: 0x4a2e18 }), iron = new THREE.MeshLambertMaterial({ color: 0x2e2e30 });
  const lw = W - 0.006, lh = H - 0.004, leafG = new THREE.ExtrudeGeometry(arch(lw, lh), { depth: 0.006, bevelEnabled: false, curveSegments: 12 }); leafG.translate(lw / 2, 0, 0);
  const hinge = new THREE.Group(); hinge.position.set(-lw / 2, 0.002, 0.008); root.add(hinge);
  const leaf = new THREE.Mesh(leafG, wood); hinge.add(leaf);
  for (const x of [0.25, 0.5, 0.75]) { const g = new THREE.Mesh(new THREE.BoxGeometry(0.0012, lh * 0.8, 0.001), dark); g.position.set(lw * x, lh * 0.42, 0.0065); hinge.add(g); }   // plank lines
  for (const y of [0.03, lh - 0.045]) { const st = new THREE.Mesh(new THREE.BoxGeometry(lw * 0.7, 0.006, 0.002), iron); st.position.set(lw * 0.35, y, 0.0072); hinge.add(st); }   // strap hinges
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 6), new THREE.MeshLambertMaterial({ color: 0xd8b45a })); knob.position.set(lw * 0.82, lh * 0.45, 0.009); hinge.add(knob);
  const win = new THREE.Mesh(new THREE.CircleGeometry(0.009, 14), new THREE.MeshBasicMaterial({ color: 0xffd27a })); win.position.set(lw / 2, lh * 0.72, 0.0068); hinge.add(win);   // a little lit window
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.0015, 0.001), dark); bar.position.copy(win.position); bar.position.z += 0.0005; hinge.add(bar);
  const bar2 = bar.clone(); bar2.rotation.z = Math.PI / 2; hinge.add(bar2);
  let sw = 0;
  return { root, anim(t, d, dt) { const want = d && d.swing ? 1 : 0; sw += (want - sw) * Math.min(1, (dt || 0.016) * (want ? 6 : 3.5)); hinge.rotation.y = -sw * 1.75; } };
}

// v0.6 the gift box: an open-topped box (its own floor hides whoever drops through it), ribbon both ways, a lid hinged at the back
const GIFTS = [[0xc0392b, 0xe8c35a], [0x2e7d32, 0xc0392b], [0x2b4a8a, 0xdfe6f0], [0xe9e4d8, 0xc0392b], [0x7a2a5a, 0xe8c35a]];
let giftN = 0;
function giftbox() {
  const K = DOOR_KINDS.giftbox, W = K.w, H = K.h, T = 0.006, root = new THREE.Group();
  const [pc, rc] = GIFTS[giftN++ % GIFTS.length], paper = new THREE.MeshLambertMaterial({ color: pc }), rib = new THREE.MeshLambertMaterial({ color: rc });
  const inside = new THREE.MeshBasicMaterial({ color: new THREE.Color(pc).multiplyScalar(0.35) });
  const wall = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), paper); m.position.set(x, H / 2, z); root.add(m); };
  wall(W, T, 0, W / 2 - T / 2); wall(W, T, 0, -W / 2 + T / 2); wall(T, W - 2 * T, W / 2 - T / 2, 0); wall(T, W - 2 * T, -W / 2 + T / 2, 0);
  const lining = new THREE.Mesh(new THREE.BoxGeometry(W - 2 * T - 0.001, H, W - 2 * T - 0.001), new THREE.MeshBasicMaterial({ color: inside.color, side: THREE.BackSide }));
  lining.position.y = H / 2 + 0.001; root.add(lining);
  const bottom = new THREE.Mesh(new THREE.PlaneGeometry(W - 2 * T, W - 2 * T).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(pc).multiplyScalar(0.18) }));
  bottom.position.y = 0.004; root.add(bottom);
  for (const r of [0, Math.PI / 2]) for (const s of [-1, 1]) {   // ribbon down each side
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.018, H + 0.001, 0.002), rib); b.position.set(0, H / 2, s * (W / 2 + 0.001)); const g = new THREE.Group(); g.add(b); g.rotation.y = r; root.add(g);
  }
  // the lid: hinged on its back edge (-z), it flips up while someone comes or goes
  const hinge = new THREE.Group(); hinge.position.set(0, H, -W / 2 - 0.004); root.add(hinge);
  const LW = W + 0.012, LH = 0.026, lid = new THREE.Group(); lid.position.z = LW / 2; hinge.add(lid);
  const top = new THREE.Mesh(new THREE.BoxGeometry(LW, LH, LW), paper); top.position.y = LH / 2 - 0.012; lid.add(top);
  for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.018, LH + 0.002, LW + 0.002), rib); b.position.y = LH / 2 - 0.012; b.rotation.y = r; lid.add(b); }
  for (const s of [-1, 1]) {   // a bow on top
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.006, 6, 14), rib); loop.scale.set(1, 0.7, 1); loop.position.set(s * 0.016, LH - 0.008, 0); loop.rotation.set(0, Math.PI / 2, s * 0.5); lid.add(loop);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.002, 0.03), rib); tail.position.set(s * 0.01, LH - 0.012, 0.018); tail.rotation.y = s * 0.5; lid.add(tail);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), rib); knot.position.y = LH - 0.006; lid.add(knot);
  let sw = 0, t0 = Math.random() * 10;
  return { root, anim(t, d, dt) {
    const want = d && d.swing ? 1 : 0; sw += (want - sw) * Math.min(1, (dt || 0.016) * (want ? 7 : 3));
    hinge.rotation.x = -sw * 1.9;
    lid.position.y = want ? 0 : Math.max(0, Math.sin((t + t0) * 9)) * 0.004 * (Math.sin((t + t0) * 0.7) > 0.85 ? 1 : 0);   // now and then it rattles
  } };
}

const DOORS = { cave, ring, burrow, door, giftbox };
export function buildDoor(kind) { return DOORS[kind](); }
