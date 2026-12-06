// Little Creatures v0.6: the book shelf. One book per theme stands on a little wooden shelf; take one down (tap its spine) and that
// theme's creatures move into your house, and its book opens. Books for themes still to come are on the shelf too, faded, marked
// "coming". Units: metres before the game scales it; the spines face +z; the shelf's centre is at the origin.
import * as THREE from 'three';
import { themeLabel, font, bookText } from './lang.js';   // v0.7 English or Czech

// the spine colours for every theme (the live ones match their book's binding in lib/book.js)
const SPINES = {
  fantasy: { bg: '#3e2618', fg: '#f2d27a', band: '#c9a24a', mark: 'leaf' },
  christmas: { bg: '#1e4a2e', fg: '#f6dc84', band: '#d4af4f', mark: 'holly' },
  trains: { bg: '#5c1f24', fg: '#f2d27a', band: '#c9a24a', mark: 'wheel' },   // v0.9
  forest: { bg: '#4a5a2a', fg: '#e8e0b0', band: '#a89a5a', mark: 'leaf' },
  yokai: { bg: '#4a1418', fg: '#f0d8a0', band: '#b8923a', mark: 'moon' },
  farm: { bg: '#7a5428', fg: '#f6e8c0', band: '#d8b45a', mark: 'sun' },
};
const BOOK = { w: 0.034, h: 0.19, d: 0.13 };

function spineCanvas(th, got, total) {
  const S = SPINES[th.id] || SPINES.forest, c = document.createElement('canvas'); c.width = 128; c.height = 720; const g = c.getContext('2d');
  g.fillStyle = S.bg; g.fillRect(0, 0, 128, 720);
  const sh = g.createLinearGradient(0, 0, 128, 0); sh.addColorStop(0, 'rgba(0,0,0,.45)'); sh.addColorStop(0.3, 'rgba(255,255,255,.08)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = sh; g.fillRect(0, 0, 128, 720);
  g.fillStyle = S.band; for (const y of [34, 50, 670, 686]) g.fillRect(0, y, 128, 6);   // gilt bands
  g.save(); g.translate(64, 360); g.rotate(-Math.PI / 2);
  const name = themeLabel(th); g.fillStyle = S.fg; g.textAlign = 'center'; let size = 52; g.font = font(size, 'sc');
  while (g.measureText(name).width > 470 && size > 30) { size -= 2; g.font = font(size, 'sc'); }
  g.fillText(name, 0, 18); g.restore();
  // a little emblem near the top, and how many are ticked near the foot
  g.save(); g.translate(64, 110);
  if (S.mark === 'holly') { for (const s of [-1, 1]) { g.save(); g.rotate(s * 0.7); g.fillStyle = '#4f9a54'; g.beginPath(); g.ellipse(0, -16, 9, 18, 0, 0, Math.PI * 2); g.fill(); g.restore(); } g.fillStyle = '#d33a2c'; for (const [x, y] of [[0, -2], [-7, 6], [7, 6]]) { g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill(); } }
  else if (S.mark === 'moon') { g.fillStyle = S.fg; g.beginPath(); g.arc(0, 0, 20, 0, Math.PI * 2); g.fill(); g.fillStyle = S.bg; g.beginPath(); g.arc(8, -5, 18, 0, Math.PI * 2); g.fill(); }
  else if (S.mark === 'wheel') { g.strokeStyle = S.fg; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 21, 0, Math.PI * 2); g.stroke(); for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.fillStyle = S.fg; g.fillRect(-1.5, 0, 3, 20); g.restore(); } g.fillStyle = S.fg; g.beginPath(); g.arc(0, 0, 6, 0, Math.PI * 2); g.fill(); }
  else if (S.mark === 'sun') { g.fillStyle = S.fg; g.beginPath(); g.arc(0, 0, 12, 0, Math.PI * 2); g.fill(); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.fillRect(-2, -26, 4, 9); g.restore(); } }
  else { g.fillStyle = S.fg; g.beginPath(); g.ellipse(0, 0, 13, 26, 0.5, 0, Math.PI * 2); g.fill(); g.strokeStyle = S.bg; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, 18); g.lineTo(10, -18); g.stroke(); }
  g.restore();
  g.fillStyle = S.fg; g.textAlign = 'center';
  if (th.live) { g.font = font(30, 'sc'); g.fillText(`${got}/${total}`, 64, 630); }
  else { g.font = font(26, 'b', true); g.fillText(bookText().coming, 64, 630); }
  return c;
}

export function createShelf({ themes, current, counts }) {
  const group = new THREE.Group(), books = [], wood = new THREE.MeshLambertMaterial({ color: 0x7a5232 }), woodD = new THREE.MeshLambertMaterial({ color: 0x5a3a22 });
  const n = themes.length, gap = 0.006, inner = n * BOOK.w + (n - 1) * gap + 0.03, W = inner + 0.024;
  const plank = new THREE.Mesh(new THREE.BoxGeometry(W, 0.014, BOOK.d + 0.02), wood); plank.position.y = -BOOK.h / 2 - 0.007; group.add(plank);
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, BOOK.h + 0.03, 0.008), woodD); back.position.set(0, 0.008, -BOOK.d / 2 - 0.014); group.add(back);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.012, BOOK.h + 0.03, BOOK.d + 0.02), wood); e.position.set(s * (W / 2 - 0.006), 0.008, 0); group.add(e); }
  const top = new THREE.Mesh(new THREE.BoxGeometry(W, 0.01, BOOK.d + 0.02), wood); top.position.y = BOOK.h / 2 + 0.028; group.add(top);
  themes.forEach((th, i) => {
    const page = new THREE.MeshLambertMaterial({ color: 0xe6d3a4 }), cover = new THREE.MeshLambertMaterial({ color: new THREE.Color((SPINES[th.id] || SPINES.forest).bg) });
    const tex = new THREE.CanvasTexture(spineCanvas(th, 0, 0)), spine = new THREE.MeshLambertMaterial({ map: tex });
    // box faces: +x, -x (covers), +y, -y (page edges), +z (spine), -z (fore-edge)
    const h = BOOK.h * (th.live ? 1 : 0.93 + (i % 2) * 0.03), m = new THREE.Mesh(new THREE.BoxGeometry(BOOK.w, h, BOOK.d), [cover, cover, page, page, spine, page]);
    const x = -inner / 2 + 0.015 + BOOK.w / 2 + i * (BOOK.w + gap);
    m.position.set(x, -BOOK.h / 2 + h / 2, 0); m.userData = { theme: th.id, live: th.live, x, y0: m.position.y, tex, out: 0, want: 0, wig: 0 };
    if (!th.live) for (const mt of [cover, spine]) mt.color.multiplyScalar(0.55);   // faded: still to come
    group.add(m); books.push(m);
  });
  const st = { current, grow: 1 };
  function refresh(cnt = counts) {   // redraw the spines (the ticked counts)
    themes.forEach((th, i) => { const c = cnt ? cnt(th.id) : [0, 0], m = books[i]; m.userData.tex.image = spineCanvas(th, c[0], c[1]); m.userData.tex.needsUpdate = true; });
  }
  function setCurrent(id) { st.current = id; }
  function update(dt) {
    if (st.grow < 1) { st.grow = Math.min(1, st.grow + dt * 5); const e = st.grow * st.grow * (3 - 2 * st.grow); group.scale.setScalar(0.3 + 0.7 * e); }
    for (const m of books) {
      const u = m.userData, want = Math.max(u.want, u.theme === st.current ? 0.12 : 0);   // the book you're reading sticks out a little
      u.out += (want - u.out) * Math.min(1, dt * 10); u.wig = Math.max(0, u.wig - dt);
      m.position.z = u.out * BOOK.d; m.rotation.z = Math.sin(u.wig * 40) * 0.06 * u.wig;
    }
  }
  function hitRay(ray) {   // which book is this ray pointing at?
    const rc = new THREE.Raycaster(); rc.ray.copy(ray); const h = rc.intersectObjects(books, false)[0]; return h ? h.object : null;
  }
  function hitPoint(p, m = 0.012) {   // which book is this point (a fingertip) touching?
    for (const b of books) { const box = new THREE.Box3().setFromObject(b).expandByScalar(m); if (box.containsPoint(p)) return b; }
    return null;
  }
  function open() { st.grow = 0; group.scale.setScalar(0.3); for (const m of books) { m.userData.want = 0; m.userData.out = m.userData.theme === st.current ? 0.12 : 0; } refresh(); }
  return { group, books, update, hitRay, hitPoint, open, refresh, setCurrent, st, W, H: BOOK.h + 0.04 };
}
