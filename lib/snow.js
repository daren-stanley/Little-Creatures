// Little Creatures v0.6: snow for the Christmas world. Gentle snowfall through the room (it falls behind your real furniture, because
// the furniture's invisible shapes hide whatever is behind them), and a patchy snowy floor. The snowy floor uses the doorway stencil,
// so a hole in the floor still shows through it.
import * as THREE from 'three';
import { stencilHole } from './doors.js';

const rnd = (a, b) => a + Math.random() * (b - a);

function flakeTexture() {   // a soft six-armed flake
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + Math.cos(a) * 24, 32 + Math.sin(a) * 24); g.stroke(); }
  const t = new THREE.CanvasTexture(c); return t;
}
function groundTexture() {   // patchy snow: soft white drifts, some bare floor showing, a few glints
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  let x = 7; const R = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  g.fillStyle = 'rgba(240,246,252,.32)'; g.fillRect(0, 0, S, S);   // a light dusting everywhere
  for (let i = 0; i < 1500; i++) {
    const px = R() * S, py = R() * S, r = 6 + R() * 34, a = 0.06 + R() * 0.16;
    for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) {   // drawn wrapped, so the tiles join up
      const gr = g.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r); gr.addColorStop(0, `rgba(248,251,255,${a})`); gr.addColorStop(0.7, `rgba(240,246,252,${a * 0.6})`); gr.addColorStop(1, 'rgba(240,246,252,0)');
      g.fillStyle = gr; g.fillRect(px + ox - r, py + oy - r, r * 2, r * 2);
    }
  }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${0.5 + R() * 0.5})`; g.fillRect(R() * S, R() * S, 1.5, 1.5); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 1.6, 1 / 1.6); t.anisotropy = 4; return t;
}

export function createSnow({ count = 1100, top = 2.6 } = {}) {
  const group = new THREE.Group(); group.visible = false;
  // falling snow
  const pos = new Float32Array(count * 3), vel = new Float32Array(count * 3), fall = new Float32Array(count), sway = new Float32Array(count);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: flakeTexture(), size: 0.016, sizeAttenuation: true, transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.95 }));
  pts.frustumCulled = false; pts.renderOrder = 3; group.add(pts);
  // the snowy floor
  const groundMat = stencilHole(new THREE.MeshBasicMaterial({ map: groundTexture(), transparent: true, depthWrite: false, color: 0xf4f8ff, side: THREE.DoubleSide }));
  let ground = null;
  const vol = { x0: -2.5, x1: 2.5, z0: -2.5, z1: 2.5 };
  const reset = (i, y) => { pos[i * 3] = rnd(vol.x0, vol.x1); pos[i * 3 + 1] = y != null ? y : rnd(0, top); pos[i * 3 + 2] = rnd(vol.z0, vol.z1); vel[i * 3] = vel[i * 3 + 1] = vel[i * 3 + 2] = 0; fall[i] = rnd(0.12, 0.3); sway[i] = Math.random() * 10; };
  for (let i = 0; i < count; i++) reset(i);

  // floor: the room's floor polygon [[x, z], ...] (or a disc round a centre when the Quest hasn't shared one)
  function setFloor(floor, c = [0, 0], R = 3) {
    if (ground) { group.remove(ground); ground.geometry.dispose(); ground = null; }
    let shape;
    if (floor && floor.length > 2) shape = new THREE.Shape(floor.map((p) => new THREE.Vector2(p[0], p[1])));
    else { shape = new THREE.Shape(); shape.absarc(c[0], c[1], R, 0, Math.PI * 2, false); }
    const g = new THREE.ShapeGeometry(shape).rotateX(Math.PI / 2);   // shape (x, y) -> world (x, z); uv stays in metres
    ground = new THREE.Mesh(g, groundMat); ground.position.y = 0.0015; ground.renderOrder = 0; group.add(ground);
    const pts2 = floor && floor.length > 2 ? floor : [[c[0] - R, c[1] - R], [c[0] + R, c[1] + R]];
    vol.x0 = Math.min(...pts2.map((p) => p[0])); vol.x1 = Math.max(...pts2.map((p) => p[0])); vol.z0 = Math.min(...pts2.map((p) => p[1])); vol.z1 = Math.max(...pts2.map((p) => p[1]));
    for (let i = 0; i < count; i++) reset(i);
  }
  function update(dt, t) {
    if (!group.visible) return;
    for (let i = 0; i < count; i++) {
      const k = i * 3;
      vel[k + 1] += (-fall[i] - vel[k + 1]) * Math.min(1, dt * 1.5);
      const sx = Math.sin(t * 0.8 + sway[i]) * 0.05, sz = Math.cos(t * 0.6 + sway[i] * 1.3) * 0.05;
      pos[k] += (vel[k] + sx) * dt; pos[k + 1] += vel[k + 1] * dt; pos[k + 2] += (vel[k + 2] + sz) * dt;
      if (pos[k + 1] < 0) reset(i, top + rnd(0, 0.3));
    }
    geo.attributes.position.needsUpdate = true;
  }
  setFloor(null);
  return { group, setFloor, update, points: pts, get ground() { return ground; } };
}
