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

const DOORS = { cave, ring, burrow };
export function buildDoor(kind) { return DOORS[kind](); }
