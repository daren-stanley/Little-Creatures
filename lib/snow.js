// Little Creatures v0.6: snow for the Christmas world. Gentle snowfall through the room (it falls behind your real furniture, because
// the furniture's invisible shapes hide whatever is behind them), and a patchy snowy floor. The snowy floor uses the doorway stencil,
// so a hole in the floor still shows through it.
// v0.8: the snow builds up. Over a few minutes the floor turns white and soft caps of snow grow on the tops of the furniture (shaped
// to the real surfaces when the Quest shares its room scan). Shaking the globe blows it all off into a swirling blizzard that settles
// slowly, the way a snow globe does, and then it starts building up again.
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
/* ---------- v0.10 snow that settles in drifts ----------
   Until v0.9 the floor faded in all at once and the caps on the furniture appeared as a grid of 5 cm squares. Now both are shaped by
   the same soft noise over the room (in metres): the snow lands first in little scattered patches, which grow and run together as it
   gets deeper, until the floor is white. After a shake they shrink back the same way. The caps also thin out towards their edges, so
   they end in rounded drifts rather than square steps */
const NOISE = `
float lcH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float lcN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(lcH(i), lcH(i + vec2(1.0, 0.0)), f.x), mix(lcH(i + vec2(0.0, 1.0)), lcH(i + vec2(1.0, 1.0)), f.x), f.y); }
float lcF(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * lcN(p); p = p * 2.07 + vec2(17.1, 9.3); a *= 0.5; } return s / 0.96875; }
// how much of this spot is covered, 0..1, at depth d (0 nothing, 1 deep)
float lcCover(vec2 xz, float d, float bias, float soft) { float n = lcF(xz * 1.7) * 0.85 + lcN(xz * 6.5) * 0.15 + bias, t = mix(0.82, 0.04, d);
  return smoothstep(t - soft, t + soft, n); }
`;
export const SNOW_U = { uDepth: { value: 0.3 } };
function drifts(mat, caps) {   // the material's alpha (the floor) or its shape (the caps) comes from the noise
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uDepth = SNOW_U.uDepth;
    sh.vertexShader = 'varying vec2 vSW;\n' + (caps ? 'attribute float aEdge; varying float vEdge;\n' : '') + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vSW = (modelMatrix * vec4(transformed, 1.0)).xz;' + (caps ? ' vEdge = aEdge;' : ''));
    sh.fragmentShader = 'uniform float uDepth; varying vec2 vSW;\n' + (caps ? 'varying float vEdge;\n' : '') + NOISE + sh.fragmentShader.replace('#include <map_fragment>',
      caps ? '#include <map_fragment>\n if (lcCover(vSW + vec2(3.7, 1.9), uDepth, vEdge * 0.35 - 0.12, 0.02) < 0.5) discard;'
        : '#include <map_fragment>\n diffuseColor.a = min(1.0, diffuseColor.a * 1.8) * lcCover(vSW, uDepth, 0.0, 0.07);');
  };
  mat.customProgramCacheKey = () => caps ? 'lcCaps' : 'lcGround';
  return mat;
}

// a point in a convex polygon [[x, z], ...] at least m inside its edges
function insideBy(P, x, z, m) {
  let sgn = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez) || 1;
    const d = (ex * (z - a[1]) - ez * (x - a[0])) / L;   // signed distance to this edge
    if (!sgn) sgn = Math.sign(d) || 1;
    if (d * sgn < m) return false;
  }
  return true;
}

export function createSnow({ count = 1100, extra = 1500, top = 2.6 } = {}) {
  const group = new THREE.Group(); group.visible = false;
  // falling snow: count flakes always; the extra ones only fly when the globe is shaken, and rest out of sight once they land
  const N = count + extra;
  const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), fall = new Float32Array(N), sway = new Float32Array(N), parked = new Uint8Array(N);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: flakeTexture(), size: 0.016, sizeAttenuation: true, transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.95 }));
  pts.frustumCulled = false; pts.renderOrder = 3; group.add(pts);
  // the snowy floor
  const groundMat = drifts(stencilHole(new THREE.MeshBasicMaterial({ map: groundTexture(), transparent: true, depthWrite: false, color: 0xf4f8ff, side: THREE.DoubleSide })));
  let ground = null;
  const vol = { x0: -2.5, x1: 2.5, z0: -2.5, z1: 2.5 };
  const park = (i) => { parked[i] = 1; pos[i * 3 + 1] = -20; vel[i * 3] = vel[i * 3 + 1] = vel[i * 3 + 2] = 0; };
  const reset = (i, y) => { parked[i] = 0; pos[i * 3] = rnd(vol.x0, vol.x1); pos[i * 3 + 1] = y != null ? y : rnd(0, top); pos[i * 3 + 2] = rnd(vol.z0, vol.z1); vel[i * 3] = vel[i * 3 + 1] = vel[i * 3 + 2] = 0; fall[i] = rnd(0.12, 0.3); sway[i] = Math.random() * 10; };
  const resetAll = () => { for (let i = 0; i < N; i++) i < count ? reset(i) : park(i); };
  resetAll();

  // v0.8 how much snow has settled: 0 (just shaken) to 1 (deep). It builds up over about three minutes
  const S = { depth: 0.3, shown: 0.3, settle: 1, capAt: 0, capDone: -1, cx: 0, cz: 0 };
  const BUILD = 1 / 180, CAP_T = 0.045;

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
    S.cx = (vol.x0 + vol.x1) / 2; S.cz = (vol.z0 + vol.z1) / 2;
    resetAll();
  }

  /* ---------- v0.8 snow caps on the furniture ----------
     Each piece of furniture with a top gets a grid of points over its outline (5 cm apart), each at the height of the top there.
     With the Quest's room scan, the height is the highest scanned point in that little square, so the snow follows the real
     shape: the seat and the arms of a sofa, a lamp shade's rim. Without a scan only flat-topped things get snow (tables, cupboards,
     shelves, beds), at their box's height. Squares that step up or down sharply are left out, so the snow never hangs in the air.
     The snow is thickest in the middle and thins to nothing at the edges, like a soft mound */
  const capMat = drifts(new THREE.MeshLambertMaterial({ color: 0xf3f7fd, emissive: 0x3d4a5c }), true);
  const caps = [];
  const capGroup = new THREE.Group(); group.add(capGroup);
  function scanTops(scanGeo, s) {   // the highest scanned point in each s x s square
    const m = new Map(); if (!scanGeo) return m;
    const p = scanGeo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const y = p[i + 1]; if (y < 0.12 || y > 2.3) continue;
      const k = Math.floor(p[i] / s) + ',' + Math.floor(p[i + 2] / s), o = m.get(k);
      if (o === undefined || y > o) m.set(k, y);
    }
    return m;
  }
  function setCaps(items, scanGeo, exact) {   // exact: the preview's boxes, whose tops really are flat
    for (const c of caps) { capGroup.remove(c.mesh); c.mesh.geometry.dispose(); } caps.length = 0;
    const s = 0.05, tops = scanTops(scanGeo, s);
    for (const it of items) {
      const L = it.label || '';
      if (scanGeo ? /lamp|screen|window|door|wall/.test(L) : !(exact || /table|desk|storage|shelf|bed|cabinet/.test(L))) continue;
      if (it.y1 < 0.15 || it.y1 > 2.3) continue;
      const xs = it.hull.map((p) => p[0]), zs = it.hull.map((p) => p[1]);
      const x0 = Math.min(...xs), z0 = Math.min(...zs), nx = Math.ceil((Math.max(...xs) - x0) / s) + 1, nz = Math.ceil((Math.max(...zs) - z0) / s) + 1;
      if (nx * nz > 6000) continue;
      const H = new Float32Array(nx * nz).fill(NaN);
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const x = x0 + i * s, z = z0 + j * s; if (!insideBy(it.hull, x, z, 0.012)) continue;
        if (!scanGeo) { H[i * nz + j] = it.y1; continue; }
        const y = tops.get(Math.floor(x / s) + ',' + Math.floor(z / s));
        if (y !== undefined && y <= it.y1 + 0.08) H[i * nz + j] = y;
      }
      if (scanGeo) {   // fill single missing points from their neighbours
        const F = H.slice();
        for (let i = 1; i < nx - 1; i++) for (let j = 1; j < nz - 1; j++) {
          const k = i * nz + j; if (!isNaN(H[k]) || !insideBy(it.hull, x0 + i * s, z0 + j * s, 0.012)) continue;
          const nb = [H[k - nz], H[k + nz], H[k - 1], H[k + 1]].filter((v) => !isNaN(v)); if (nb.length >= 3) F[k] = nb.reduce((a, b) => a + b) / nb.length;
        }
        H.set(F);
      }
      // triangles over the squares whose four corners are close in height
      const idx = [], used = new Uint8Array(nx * nz);
      for (let i = 0; i < nx - 1; i++) for (let j = 0; j < nz - 1; j++) {
        const a = i * nz + j, b = a + nz, c = b + 1, d = a + 1, q = [H[a], H[b], H[c], H[d]];
        if (q.some(isNaN) || Math.max(...q) - Math.min(...q) > 0.035) continue;
        idx.push(a, d, b, b, d, c); used[a] = used[b] = used[c] = used[d] = 1;
      }
      if (idx.length < 6) continue;
      // how deep each point can get: thinning to nothing where the surface ends
      const thick = new Float32Array(nx * nz), base = new Float32Array(nx * nz), edgeA = new Float32Array(nx * nz);
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const k = i * nz + j; if (!used[k]) continue;
        let n = 0, edge = 99;
        for (let r = 1; r <= 3; r++) for (const [di, dj] of [[r, 0], [-r, 0], [0, r], [0, -r]]) {
          const ii = i + di, jj = j + dj, ok = ii >= 0 && jj >= 0 && ii < nx && jj < nz && used[ii * nz + jj] && Math.abs(H[ii * nz + jj] - H[k]) < 0.035;
          if (!ok) edge = Math.min(edge, r - 1); else if (r === 1) n++;
        }
        const e = Math.min(edge, 3) / 3; edgeA[k] = e;
        thick[k] = CAP_T * Math.sqrt(e) * rnd(0.75, 1.05) + (e > 0 ? 0.004 : 0); base[k] = H[k] + 0.002;
      }
      const P = new Float32Array(nx * nz * 3);
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const k = i * nz + j; P[k * 3] = x0 + i * s + rnd(-0.006, 0.006); P[k * 3 + 1] = isNaN(H[k]) ? 0 : base[k]; P[k * 3 + 2] = z0 + j * s + rnd(-0.006, 0.006); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aEdge', new THREE.BufferAttribute(edgeA, 1)); g.setIndex(idx); g.computeVertexNormals();
      const mesh = new THREE.Mesh(g, capMat); mesh.renderOrder = 1; capGroup.add(mesh);
      // where blown-off snow comes from
      const spots = []; for (let k = 0; k < nx * nz; k++) if (used[k] && thick[k] > 0.01) spots.push([P[k * 3], H[k], P[k * 3 + 2]]);
      caps.push({ mesh, thick, base, used, spots, label: L });
    }
    S.capDone = -1;
  }
  function drawCaps() {   // only when the depth has moved on a little
    const d = S.shown; if (Math.abs(d - S.capDone) < 0.008) return; S.capDone = d;
    for (const c of caps) {
      const P = c.mesh.geometry.attributes.position.array;
      for (let k = 0; k < c.thick.length; k++) if (c.used[k]) P[k * 3 + 1] = c.base[k] + c.thick[k] * d;
      c.mesh.geometry.attributes.position.needsUpdate = true; c.mesh.geometry.computeVertexNormals();
      c.mesh.visible = d > 0.02;
    }
  }

  // v0.8 shake the globe: everything settled is blown into the air, round and round the room, then drifts down slowly
  function shake(k = 1) {
    const amount = Math.max(S.shown, 0.15);
    let e = count;
    const spots = caps.flatMap((c) => c.spots);
    for (let i = 0; i < N; i++) {
      const j = i * 3;
      if (i >= count) {   // the snow that was lying about: it comes up off the floor and the furniture
        if (i - count > extra * amount) continue;
        if (spots.length && Math.random() < 0.4) { const p = spots[(Math.random() * spots.length) | 0]; pos[j] = p[0]; pos[j + 1] = p[1] + 0.03; pos[j + 2] = p[2]; }
        else { pos[j] = rnd(vol.x0, vol.x1); pos[j + 1] = 0.02; pos[j + 2] = rnd(vol.z0, vol.z1); }
        parked[i] = 0; fall[i] = rnd(0.12, 0.3); sway[i] = Math.random() * 10; e++;
      }
      const dx = pos[j] - S.cx, dz = pos[j + 2] - S.cz, r = Math.hypot(dx, dz) || 1, sp = rnd(0.7, 1.6) * k;
      vel[j] = -dz / r * sp + rnd(-0.35, 0.35); vel[j + 2] = dx / r * sp + rnd(-0.35, 0.35); vel[j + 1] = rnd(0.5, 2.6) * k;
    }
    S.depth = 0; S.settle = 0;
    return e;
  }
  function update(dt, t) {
    if (!group.visible) return;
    // settling: just after a shake the snow hangs in the air and drifts down slowly; it takes about 20 seconds to come back to normal
    S.settle = Math.min(1, S.settle + dt / 20);
    const fm = 0.2 + 0.8 * S.settle * S.settle;
    if (S.settle > 0.5) S.depth = Math.min(1, S.depth + dt * BUILD * (S.settle - 0.5) * 2);
    S.shown += (S.depth - S.shown) * Math.min(1, dt * (S.depth < S.shown ? 7 : 2));
    SNOW_U.uDepth.value = S.shown;   // v0.10 the drifts grow (and shrink after a shake) with the depth
    for (let i = 0; i < N; i++) {
      if (parked[i]) continue;
      const k = i * 3;
      vel[k + 1] += (-fall[i] * fm - vel[k + 1]) * Math.min(1, dt * 1.5);
      const damp = 1 - Math.min(1, dt * 0.45); vel[k] *= damp; vel[k + 2] *= damp;
      const sx = Math.sin(t * 0.8 + sway[i]) * 0.05, sz = Math.cos(t * 0.6 + sway[i] * 1.3) * 0.05;
      pos[k] += (vel[k] + sx) * dt; pos[k + 1] += vel[k + 1] * dt; pos[k + 2] += (vel[k + 2] + sz) * dt;
      if (pos[k] < vol.x0 || pos[k] > vol.x1) { pos[k] = Math.max(vol.x0, Math.min(vol.x1, pos[k])); vel[k] *= -0.5; }   // the glass sends it back
      if (pos[k + 2] < vol.z0 || pos[k + 2] > vol.z1) { pos[k + 2] = Math.max(vol.z0, Math.min(vol.z1, pos[k + 2])); vel[k + 2] *= -0.5; }
      if (pos[k + 1] > top) { pos[k + 1] = top; vel[k + 1] = -Math.abs(vel[k + 1]) * 0.3; }
      if (pos[k + 1] < 0) { if (i >= count) park(i); else reset(i, top + rnd(0, 0.3)); }
    }
    geo.attributes.position.needsUpdate = true;
    if (t > S.capAt) { S.capAt = t + 0.12; drawCaps(); }
  }
  setFloor(null);
  return { group, setFloor, setCaps, update, shake, points: pts, caps, state: S, get depth() { return S.depth; }, set depth(v) { S.depth = S.shown = v; SNOW_U.uDepth.value = v; S.capDone = -1; drawCaps(); }, get ground() { return ground; } };
}
