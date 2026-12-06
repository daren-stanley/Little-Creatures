// Little Creatures v0.5: the collection book. An old fairy-tale book, two pages open, held in your left hand in MR (in front of you in the
// preview). Swipe a page across to turn it (fingertip, pointer ray, or mouse / finger on the page); tap a creature's line to tick it off.
// Book units: one page is BW x BH metres before the game scales it; the spine runs up the middle (x = 0), the pages face +z.
import * as THREE from 'three';
import { CREATURES, PAGES, RARITY, PAGE_TEXT, buildCreature } from './creatures.js';
import { bookText, font, cName, cFav, cBlurb, pageLabel, pageText, rarityLabel, isCs } from './lang.js';   // v0.7 English or Czech

export const BW = 0.12, BH = 0.16;
const PW = 768, PH = 1024;
// v0.6 one book per theme, each with its own binding, paper and title page
export const BOOK_STYLES = {
  fantasy: { ink: '#4a2e18', red: '#9a2a1e', brown: '#5a3a20', gold: '#c9a24a', paper: '#ecdcb2', stain: '150,100,40', edge: '110,70,25', capBg: '#7a1f16', capFg: '#f2d27a', frame: '#b8923a', ovalBg: '#e2cc9c',
    leather: 0x3e2618, leatherCss: '#3e2618', ribbon: 0x8a1f1a, pages: 0xe6d3a4, holly: false, spine: 'Fantasy Forest', pic: 'mossling' },   // v0.7 the words are in lib/lang.js
  christmas: { ink: '#3a2414', red: '#a3231b', brown: '#5a3420', gold: '#d4af4f', paper: '#f3e9d2', stain: '170,140,110', edge: '120,90,60', capBg: '#1e5a32', capFg: '#f6dc84', frame: '#c9a24a', ovalBg: '#e8dcc0',
    leather: 0x1e4a2e, leatherCss: '#1e4a2e', ribbon: 0xb3261e, pages: 0xeee3c8, holly: true, spine: 'Christmas', pic: 'xelf_jingle' },
  trains: { ink: '#2a2420', red: '#8a2a1e', brown: '#4a3424', gold: '#c9a24a', paper: '#efe6cf', stain: '140,120,90', edge: '100,85,60', capBg: '#5c1f24', capFg: '#f2d27a', frame: '#b8923a', ovalBg: '#e4d8bc',
    leather: 0x5c1f24, leatherCss: '#5c1f24', ribbon: 0x1f4a2e, pages: 0xe9dfc4, holly: false, spine: 'Trains', pic: 'loco_wren' },   // v0.9
};
let S = BOOK_STYLES.fantasy;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- type: IM Fell, an old printer's face (falls back to Georgia if it can't load) ---------- */
export async function loadBookFonts() {
  const F = 'https://cdn.jsdelivr.net/npm/@fontsource/';
  const list = [['Fell', 'im-fell-english/files/im-fell-english-latin-400-normal.woff2', 'normal'], ['Fell', 'im-fell-english/files/im-fell-english-latin-400-italic.woff2', 'italic'],
    ['FellSC', 'im-fell-english-sc/files/im-fell-english-sc-latin-400-normal.woff2', 'normal']];
  const ok = await Promise.all(list.map(async ([fam, file, style]) => { try { const f = new FontFace(fam, `url(${F}${file})`, { style }); await f.load(); document.fonts.add(f); return true; } catch (e) { return false; } }));
  return ok.some(Boolean);
}

/* ---------- portraits: each live creature rendered once, at load (never inside MR: the headset would draw it with its own camera) ---------- */
export function makePortraits(renderer, size = 320) {
  const out = {}, rt = new THREE.WebGLRenderTarget(size, size), buf = new Uint8Array(size * size * 4);
  const TS = new THREE.Scene(); TS.add(new THREE.HemisphereLight(0xfff4e0, 0x6a5038, 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(1, 2, 3); TS.add(sun);
  const prevT = renderer.getRenderTarget(), prevC = renderer.getClearColor(new THREE.Color()), prevA = renderer.getClearAlpha();
  renderer.setClearColor(0x000000, 0);
  for (const d of CREATURES) {
    if (!d.live) continue;
    try {
      const v = buildCreature(d); v.root.rotation.y = d.event === 'train' ? 1.05 : 0.35; TS.add(v.root); v.root.updateMatrixWorld(true);   // v0.9 engines side on
      const b = new THREE.Box3(); v.root.traverse((o) => { if (o.isMesh) b.expandByObject(o, true); });
      const c = b.getCenter(new THREE.Vector3()), h = Math.max(b.max.y - b.min.y, (b.max.x - b.min.x) * 0.9);
      const cam = new THREE.PerspectiveCamera(24, 1, 0.001, 5); cam.position.set(c.x, c.y + h * 0.15, c.z + h * 2.6); cam.lookAt(c);
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(TS, cam); renderer.readRenderTargetPixels(rt, 0, 0, size, size, buf);
      TS.remove(v.root); v.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d'), img = g.createImageData(size, size);
      for (let y = 0; y < size; y++) img.data.set(buf.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);   // GL rows run bottom-up
      g.putImageData(img, 0, 0); out[d.id] = cv;
    } catch (e) { console.warn('portrait', d.id, e); }
  }
  renderer.setRenderTarget(prevT); renderer.setClearColor(prevC, prevA); rt.dispose();
  return out;
}

/* ---------- drawing a page, like an old printed book ---------- */
function rng(seed) { let x = seed * 9301 + 49297; return () => (x = (x * 9301 + 49297) % 233280) / 233280; }
function wrap(g, text, x, y, w, lh, max = 3) {
  const words = text.split(' '); let line = '', n = 0;
  for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > w && line) { g.fillText(line, x, y + n * lh); line = wd; if (++n >= max) return n; } else line = t; }
  g.fillText(line, x, y + n * lh); return n + 1;
}
// v0.7 one line of text, made smaller until it fits (Czech words run longer); returns its width
function fit(g, text, x, y, w, px, kind = 'b', italic = false) {
  g.font = font(px, kind, italic); while (g.measureText(text).width > w && px > 12) g.font = font(px -= 1, kind, italic);
  g.fillText(text, x, y); return g.measureText(text).width;
}
function parchment(g, seed, side) {   // side -1: a left page (the gutter is on its right), 1: a right page
  const R = rng(seed + 3);
  g.fillStyle = S.paper; g.fillRect(0, 0, PW, PH);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${S.stain},${R() * 0.07})`; const r = R() * 3; g.fillRect(R() * PW, R() * PH, r, r); }
  for (let i = 0; i < 7; i++) { const x = R() * PW, y = R() * PH, r = 10 + R() * 40, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${S.stain},.12)`); gr.addColorStop(1, `rgba(${S.stain},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  const ed = g.createRadialGradient(PW / 2, PH / 2, PH * 0.3, PW / 2, PH / 2, PH * 0.75); ed.addColorStop(0, `rgba(${S.edge},0)`); ed.addColorStop(1, `rgba(${S.edge},.38)`); g.fillStyle = ed; g.fillRect(0, 0, PW, PH);
  const gx = side < 0 ? PW : 0, gu = g.createLinearGradient(gx, 0, gx + (side < 0 ? -90 : 90), 0); gu.addColorStop(0, 'rgba(60,35,10,.35)'); gu.addColorStop(1, 'rgba(60,35,10,0)'); g.fillStyle = gu; g.fillRect(0, 0, PW, PH);
  // a double ruled border with little corner flourishes
  g.strokeStyle = S.ink; g.lineWidth = 3; g.strokeRect(44, 44, PW - 88, PH - 88); g.lineWidth = 1.2; g.strokeRect(54, 54, PW - 108, PH - 108);
  for (const [x, y] of [[44, 44], [PW - 44, 44], [44, PH - 44], [PW - 44, PH - 44]]) {
    if (S.holly) holly(g, x, y, Math.atan2(PH / 2 - y, PW / 2 - x));
    else { g.fillStyle = S.paper; g.beginPath(); g.arc(x, y, 13, 0, Math.PI * 2); g.fill(); g.lineWidth = 2; g.stroke(); g.fillStyle = S.red; g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill(); }
  }
}
function holly(g, x, y, a, k = 1) {   // v0.6 two holly leaves and three berries (the Christmas book's corners)
  g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k);
  for (const s of [-1, 1]) {
    g.save(); g.rotate(s * 0.75); g.fillStyle = '#2f6b34'; g.strokeStyle = '#1c4220'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0);
    for (let i = 0; i <= 4; i++) g.lineTo(8 + i * 8, (i % 2 ? -7 : -11) * (i === 0 || i === 4 ? 0.4 : 1));
    for (let i = 4; i >= 0; i--) g.lineTo(8 + i * 8, (i % 2 ? 7 : 11) * (i === 0 || i === 4 ? 0.4 : 1));
    g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(2, 0); g.lineTo(40, 0); g.stroke(); g.restore();
  }
  for (const [bx, by] of [[0, -5], [-5, 4], [5, 4]]) { g.fillStyle = '#b3261e'; g.beginPath(); g.arc(bx, by, 6, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(bx - 2, by - 2, 1.8, 0, Math.PI * 2); g.fill(); }
  g.restore();
}
function ornament(g, y, w = 120) {
  g.strokeStyle = S.ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(PW / 2 - w, y); g.lineTo(PW / 2 - 16, y); g.moveTo(PW / 2 + 16, y); g.lineTo(PW / 2 + w, y); g.stroke();
  if (S.holly) { holly(g, PW / 2, y, -Math.PI / 2, 0.8); return; }
  g.fillStyle = S.red; g.beginPath(); g.moveTo(PW / 2, y - 10); g.lineTo(PW / 2 + 10, y); g.lineTo(PW / 2, y + 10); g.lineTo(PW / 2 - 10, y); g.closePath(); g.fill();
}
function heading(g, title, sub) {   // the title, with an illuminated first letter
  g.fillStyle = S.capBg; g.fillRect(84, 84, 104, 112); g.strokeStyle = S.gold; g.lineWidth = 4; g.strokeRect(88, 88, 96, 104);
  for (let i = 0; i < 6; i++) { g.fillStyle = S.gold; g.beginPath(); g.arc(96 + (i % 2) * 80, 96 + Math.floor(i / 2) * 44, 3, 0, Math.PI * 2); g.fill(); }
  g.font = font(96, 'sc'); g.fillStyle = S.capFg; g.textAlign = 'center'; g.fillText(title[0], 136, 172); g.textAlign = 'left';
  g.fillStyle = S.ink; let px = 64; g.font = font(px, 'sc'); while (g.measureText(title.slice(1)).width > PW - 196 - 70 && px > 40) g.font = font(px -= 2, 'sc');
  g.fillText(title.slice(1), 196, 160);
  g.font = font(25, 'b', true); g.fillStyle = S.brown; wrap(g, sub, 84, 236, PW - 168, 30, 2);
  ornament(g, 292);
}
function oval(g, cx, cy, rx, ry, pic, dark, mark) {   // a portrait in a gold oval frame
  g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = S.ovalBg; g.fill(); g.clip();
  if (pic) { if (dark) g.filter = 'brightness(0) opacity(.28)'; const s = rx * 2.56; g.drawImage(pic, cx - s / 2, cy - s * 0.55, s, s); g.filter = 'none'; }
  if (mark) { g.fillStyle = S.brown; g.font = font(rx * 0.9); g.textAlign = 'center'; g.globalAlpha = 0.55; g.fillText(mark, cx, cy + rx * 0.32); g.globalAlpha = 1; g.textAlign = 'left'; }
  g.restore();
  g.strokeStyle = S.frame; g.lineWidth = 5; g.beginPath(); g.ellipse(cx, cy, rx + 2, ry + 2, 0, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = S.ink; g.lineWidth = 1.2; g.beginPath(); g.ellipse(cx, cy, rx + 7, ry + 7, 0, 0, Math.PI * 2); g.stroke();
}
function arrow(g, x, y, dir) {   // a little hand-drawn arrow
  g.strokeStyle = S.brown; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - dir * 26, y); g.quadraticCurveTo(x - dir * 10, y - 8, x, y);
  g.moveTo(x - dir * 9, y - 8); g.lineTo(x, y); g.lineTo(x - dir * 10, y + 6); g.stroke(); g.lineCap = 'butt';
}

/* ---------- the book ---------- */
const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
export function createBook({ isTicked, onToggle, onClose, portraits = {}, sound, theme = 'fantasy' }) {
  const group = new THREE.Group();
  S = BOOK_STYLES[theme] || BOOK_STYLES.fantasy;
  const leather = lam(S.leather), gold = lam(0xc9a24a), paper = lam(S.pages), ribbonM = lam(S.ribbon);
  for (const s of [-1, 1]) {   // covers, a little bigger than the pages, with gold corners; the block of pages on each
    const c = new THREE.Mesh(new THREE.BoxGeometry(BW + 0.008, BH + 0.012, 0.004), leather); c.position.set(s * (BW / 2 + 0.003), 0, -0.009); group.add(c);
    for (const y of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.005), gold); k.position.set(s * (BW + 0.002), y * (BH / 2 + 0.001), -0.007); group.add(k); }
    const block = new THREE.Mesh(new THREE.BoxGeometry(BW - 0.002, BH - 0.002, 0.008), paper); block.position.set(s * (BW / 2), 0, -0.004); group.add(block);
  }
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, BH + 0.012, 12, 1, false, Math.PI / 2, Math.PI), leather); spine.position.z = -0.008; group.add(spine);
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.032, 0.0006), ribbonM); ribbon.position.set(0.045, -BH / 2 - 0.01, 0.004); ribbon.rotation.z = 0.12; group.add(ribbon);
  // a leather tab hanging under the spine: tap it to close the book
  const CL = { w: 0.064, h: 0.018, y: -BH / 2 - 0.02 }, tc = document.createElement('canvas'); tc.width = 512; tc.height = 144;
  function drawTab() { const g = tc.getContext('2d'); g.clearRect(0, 0, 512, 144); g.fillStyle = S.leatherCss; g.beginPath(); g.roundRect(0, 0, 512, 144, 40); g.fill(); g.strokeStyle = S.gold; g.lineWidth = 6; g.beginPath(); g.roundRect(12, 12, 488, 120, 30); g.stroke();
    g.fillStyle = '#f2d27a'; g.font = font(64, 'sc'); g.textAlign = 'center'; g.fillText(bookText().close, 256, 94); }
  drawTab();
  const ctex = new THREE.CanvasTexture(tc), tab = new THREE.Mesh(new THREE.PlaneGeometry(CL.w, CL.h), new THREE.MeshLambertMaterial({ map: ctex, transparent: true }));
  tab.position.set(0, CL.y, -0.002); group.add(tab);
  const onTab = (p) => !!p && Math.abs(p.x) < CL.w / 2 + 0.006 && Math.abs(p.y - CL.y) < CL.h / 2 + 0.006;

  // a page hinged on the spine: a, how far round it is (0 lying right, PI lying left); curl, how much it bends
  function pageGeo() { const g = new THREE.PlaneGeometry(BW, BH, 32, 1); g.translate(BW / 2, 0, 0); g.userData.x0 = Float32Array.from({ length: g.attributes.position.count }, (_, i) => g.attributes.position.getX(i)); return g; }
  function bend(m, a, curl) {
    const p = m.geometry.attributes.position, x0 = m.geometry.userData.x0;
    for (let i = 0; i < p.count; i++) { const u = x0[i] / BW; let x = 0, z = 0; for (let k = 0; k < 12; k++) { const ang = a + curl * (k + 0.5) / 12 * u; x += Math.cos(ang) * x0[i] / 12; z += Math.sin(ang) * x0[i] / 12; } p.setX(i, x); p.setZ(i, z + 0.003); }
    p.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
  }
  const L = new THREE.Mesh(pageGeo()), R = new THREE.Mesh(pageGeo()), leaf = new THREE.Group(), TF = new THREE.Mesh(pageGeo()), TB = new THREE.Mesh(TF.geometry);
  leaf.add(TF, TB); group.add(L, R, leaf);
  bend(L, Math.PI - 0.05, 0.08); bend(R, 0.05, -0.08);
  // the turning leaf sits just above whichever page it lies on
  const setLeaf = (x) => { const k = x / Math.PI; bend(TF, 0.07 + k * (Math.PI - 0.14), -Math.sin(x) * 0.9 - 0.08 + 0.16 * k); };

  // the pages in order: a title page, one page for each book page (Woodland, Elves, ...), and the endpaper notes
  // v0.6 only this theme's pages
  let seq, NS, cv = [], tex = [], mats = [], hits = [];
  function build() {
    const pages = PAGES.filter((pg) => pg.theme === theme);
    seq = [{ kind: 'title' }, ...pages.map((pg, i) => ({ kind: 'page', pg, no: i })), { kind: 'end' }];
    if (seq.length % 2) seq.splice(seq.length - 1, 0, { kind: 'blank' });
    NS = seq.length / 2;
  }
  build();
  const live = () => CREATURES.filter((d) => d.live && d.theme === theme);

  function draw(j) {   // even pages are on the left (seen from the back of the leaf, so drawn mirrored), odd ones on the right
    S = BOOK_STYLES[theme] || BOOK_STYLES.fantasy;
    const g = cv[j].getContext('2d'), it = seq[j], side = j % 2 ? 1 : -1, H = hits[j] = [];
    parchment(g, j, side);
    const T = bookText(), TT = T[theme] || T.fantasy;
    if (it.kind === 'title') {
      g.textAlign = 'center'; g.fillStyle = S.brown; fit(g, TT.title[0], PW / 2, 150, 600, 30, 'sc');
      g.fillStyle = S.ink; fit(g, TT.title[1], PW / 2, 252, 620, 104, 'sc'); fit(g, TT.title[2], PW / 2, 350, 620, 104, 'sc');
      g.fillStyle = S.brown; fit(g, TT.title[3], PW / 2, 398, 600, 28, 'b', true);
      ornament(g, 436, 150);
      oval(g, PW / 2, 590, 112, 130, portraits[S.pic], false);
      g.fillStyle = S.brown; g.font = font(25, 'b', true); wrap(g, TT.blurb, PW / 2, 778, 540, 31, 3);
      const n = live(), got = n.filter((d) => isTicked(d.id)).length;
      g.fillStyle = S.ink; g.font = font(34, 'sc'); g.fillText(T.found(got, n.length), PW / 2, 892);
      g.fillStyle = S.brown; fit(g, T.howTo, PW / 2, PH - 66, 600, 21, 'b', true);
      g.textAlign = 'left';
    } else if (it.kind === 'end') {
      heading(g, T.notes, T.notesSub);
      g.strokeStyle = 'rgba(74,46,24,.28)'; g.lineWidth = 1; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(84, 360 + k * 52); g.lineTo(PW - 84, 360 + k * 52); g.stroke(); }
      g.fillStyle = S.brown; g.font = font(25, 'b', true); g.textAlign = 'center';
      wrap(g, TT.endText, PW / 2, 820, 540, 31, 4);
      g.font = font(40, 'sc'); g.fillStyle = S.ink; g.fillText(T.finis, PW / 2, PH - 66); g.textAlign = 'left';
    } else if (it.kind === 'page') {
      const pg = it.pg; heading(g, pageLabel(pg.name), pageText(pg.name, PAGE_TEXT[pg.name]) || T.pageDefault);
      // each entry: an oval portrait, the name, stars, where it hides, a line of lore, and a box to tick
      pg.list.slice(0, 5).forEach((d, k) => {
        const y = 312 + k * 124, seen = !!isTicked(d.id);
        oval(g, 142, y + 58, 50, 58, d.live ? portraits[d.id] : null, !seen, seen ? null : d.live ? '?' : '…');
        g.globalAlpha = d.live ? 1 : 0.45;
        g.fillStyle = S.ink; const nw = fit(g, cName(d), 214, y + 36, 410, 36);
        if (isCs() && nw < 330) { g.fillStyle = S.brown; g.globalAlpha *= 0.75; fit(g, d.name, 214 + nw + 12, y + 35, 410 - nw - 12, 19, 'b', true); g.globalAlpha = d.live ? 1 : 0.45; }   // v0.7 the English name, small, as a crib
        const st = RARITY[d.rarity].stars; g.font = '24px Georgia, serif';
        for (let i = 0; i < 4; i++) { g.fillStyle = i < st ? '#b8892a' : 'rgba(90,58,32,.25)'; g.fillText('★', 214 + i * 24, y + 66); }
        g.fillStyle = S.brown; fit(g, rarityLabel(d.rarity, RARITY[d.rarity].label) + ' · ' + (d.live ? cFav(d) : T.notYet), 318, y + 64, PW - 318 - 140, 21, 'b', true);
        g.font = font(21); g.fillStyle = S.ink; if (cBlurb(d) && d.live) wrap(g, cBlurb(d), 214, y + 90, PW - 214 - 100, 21, 2);
        // the tick box, drawn by hand and ticked in red ink
        const bx = PW - 128, by = y + 26; g.strokeStyle = S.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(bx, by + 1); g.lineTo(bx + 42, by - 1); g.lineTo(bx + 43, by + 41); g.lineTo(bx + 1, by + 42); g.closePath(); g.stroke();
        if (seen) { g.strokeStyle = S.red; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx + 6, by + 22); g.quadraticCurveTo(bx + 14, by + 30, bx + 18, by + 40); g.quadraticCurveTo(bx + 30, by + 10, bx + 56, by - 14); g.stroke(); g.lineCap = 'butt'; }
        g.globalAlpha = 1;
        if (k < 4) { g.strokeStyle = 'rgba(74,46,24,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(214, y + 118); g.lineTo(PW - 84, y + 118); g.stroke(); }
        if (d.live) H.push({ x: 66, y: y - 4, w: PW - 132, h: 122, id: d.id });   // tap anywhere on its line
      });
      // the page number, and how many are ticked (on the inside, by the spine)
      const n = pg.list.filter((d) => d.live), got = n.filter((d) => isTicked(d.id)).length;
      g.fillStyle = S.brown; g.font = font(22, 'b', true); g.textAlign = 'center'; g.fillText(`~ ${it.no + 1} ~`, PW / 2, PH - 62);
      g.font = font(20, 'sc'); g.textAlign = side < 0 ? 'right' : 'left'; g.fillText(n.length ? T.seen(got, n.length) : T.soon, side < 0 ? PW - 84 : 84, PH - 62); g.textAlign = 'left';
    }
    // turn the page: a hint in the outer bottom corner (tap it, or swipe anywhere)
    const fwd = side > 0 && j < seq.length - 1, back = side < 0 && j > 0;
    if (fwd || back) {
      g.fillStyle = S.brown; g.font = font(21, 'b', true); g.textAlign = fwd ? 'right' : 'left';
      g.fillText(fwd ? T.over : T.back, fwd ? PW - 120 : 120, PH - 62); g.textAlign = 'left';
      arrow(g, fwd ? PW - 84 : 84, PH - 69, fwd ? 1 : -1);
      H.push({ x: fwd ? PW - 250 : 0, y: PH - 92, w: 250, h: 92, turn: fwd ? 1 : -1 });
    }
    tex[j].needsUpdate = true;
  }
  function page(j) {
    if (!mats[j]) {
      cv[j] = document.createElement('canvas'); cv[j].width = PW; cv[j].height = PH;
      const t = tex[j] = new THREE.CanvasTexture(cv[j]); t.anisotropy = 8;
      if (j % 2 === 0) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; }   // a left page is the back of a leaf: mirror it
      mats[j] = new THREE.MeshLambertMaterial({ map: t, side: j % 2 ? THREE.FrontSide : THREE.BackSide });
      draw(j);
    }
    return mats[j];
  }

  const st = { s: 0, turn: null, drag: null, grow: 1 };
  function show() {
    const t = st.turn;
    if (!t) { L.material = page(2 * st.s); R.material = page(2 * st.s + 1); leaf.visible = false; return; }
    L.material = page(2 * t.a); R.material = page(2 * t.a + 3); TF.material = page(2 * t.a + 1); TB.material = page(2 * t.a + 2);
    leaf.visible = true; setLeaf(t.ang);
  }
  function beginTurn(dir) {
    if (!dir || st.turn || (dir > 0 && st.s >= NS - 1) || (dir < 0 && st.s <= 0)) return false;
    st.turn = { a: dir > 0 ? st.s : st.s - 1, ang: dir > 0 ? 0 : Math.PI, target: null }; show(); if (sound) sound(); return true;
  }
  function finish() { const t = st.turn; if (t && t.target != null) { st.s = t.target > 1 ? t.a + 1 : t.a; st.turn = null; show(); } }   // a new turn finishes the last one
  function turnPage(dir) { finish(); if (st.drag || !beginTurn(dir)) return false; st.turn.target = dir > 0 ? Math.PI : 0; return true; }
  function update(dt) {
    if (st.grow < 1) { st.grow = Math.min(1, st.grow + dt * 5); const e = st.grow * st.grow * (3 - 2 * st.grow); group.scale.setScalar(0.3 + 0.7 * e); }
    const t = st.turn; if (!t || t.target == null) return;
    const d = t.target - t.ang, step = dt * (2.5 + 6 * Math.sin(clamp(t.ang, 0.05, Math.PI - 0.05)));   // quickest mid-turn
    if (Math.abs(d) <= step) { st.s = t.target > 1 ? t.a + 1 : t.a; st.turn = null; show(); } else { t.ang += Math.sign(d) * step; setLeaf(t.ang); }
  }
  // swiping: x, y in book units on the page plane
  function startDrag(x, y, owner) {
    finish(); if (st.drag) return false;
    st.drag = { x0: x, y0: y, owner, t0: performance.now(), dir: 0, k: 0, moved: 0 }; return true;
  }
  function moveDrag(x, y) {
    const d = st.drag; if (!d) return; const dx = x - d.x0; d.moved = Math.max(d.moved, Math.hypot(dx, y - d.y0));
    if (!d.dir && Math.abs(dx) > 0.012) d.dir = beginTurn(dx < 0 ? 1 : -1) ? (dx < 0 ? 1 : -1) : 2;   // 2: no page that way
    if (d.dir === 1 || d.dir === -1) { d.k = clamp(Math.abs(dx) / (BW * 1.1), 0, 1); st.turn.ang = d.dir > 0 ? d.k * Math.PI : (1 - d.k) * Math.PI; setLeaf(st.turn.ang); }
  }
  function endDrag() {
    const d = st.drag; if (!d) return; st.drag = null;
    if (d.dir === 1 || d.dir === -1) {   // far enough (or a quick flick): over it goes; otherwise it falls back
      const done = d.k > 0.3 || (d.k > 0.1 && performance.now() - d.t0 < 350), fwd = d.dir > 0;
      st.turn.target = done === fwd ? Math.PI : 0; return;
    }
    if (d.moved < 0.01 && performance.now() - d.t0 < 900) tap(d.x0, d.y0);
  }
  function tap(x, y) {
    if (onTab({ x, y })) { if (onClose) onClose(); return { close: true }; }
    if (Math.abs(y) > BH / 2 || Math.abs(x) > BW || st.turn) return null;
    const right = x >= 0, j = 2 * st.s + (right ? 1 : 0), px = right ? x / BW * PW : (1 + x / BW) * PW, py = (0.5 - y / BH) * PH;
    const h = (hits[j] || []).find((b) => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h); if (!h) return null;
    if (h.turn) turnPage(h.turn); else onToggle(h.id);
    return h;
  }
  function refresh(id) {   // a tick changed: redraw its page and the title page's count
    seq.forEach((it, j) => { if (mats[j] && (j === 0 || !id || (it.pg && it.pg.list.some((d) => d.id === id)))) draw(j); });
  }
  // where a world point or ray lands on the book, in book units (z: height above the pages)
  const plane = new THREE.Plane(), tq = new THREE.Quaternion(), tv = new THREE.Vector3(), nrm = new THREE.Vector3();
  function toLocal(p) { group.updateWorldMatrix(true, false); return group.worldToLocal(p.clone()); }
  function rayLocal(ray) {
    group.updateWorldMatrix(true, false); group.getWorldQuaternion(tq); nrm.set(0, 0, 1).applyQuaternion(tq);
    plane.setFromNormalAndCoplanarPoint(nrm, group.getWorldPosition(tv));
    if (nrm.dot(ray.direction) > 0) return null;   // from behind the book
    const p = ray.intersectPlane(plane, new THREE.Vector3()); return p ? group.worldToLocal(p) : null;
  }
  const onBook = (p, m = 0.012) => !!p && ((Math.abs(p.x) < BW + m && Math.abs(p.y) < BH / 2 + m) || onTab(p));
  function open() { st.grow = 0; group.scale.setScalar(0.3); st.drag = null; if (st.turn) { st.s = st.turn.target != null && st.turn.target > 1 ? st.turn.a + 1 : (st.turn.target == null ? st.s : st.turn.a); st.turn = null; } show(); }
  function predraw() { for (let j = 0; j < seq.length; j++) page(j); }   // draw every page ahead of time (no hitch when you turn)
  function redrawAll() { seq.forEach((_, j) => { if (mats[j]) draw(j); }); drawTab(); ctex.needsUpdate = true; }
  // v0.6 switch to another theme's book: new binding, new pages, back to the title page
  function setTheme(id) {
    if (id === theme) return; theme = id; S = BOOK_STYLES[theme] || BOOK_STYLES.fantasy;
    leather.color.setHex(S.leather); paper.color.setHex(S.pages); ribbonM.color.setHex(S.ribbon);
    for (const m of mats) if (m) { m.map.dispose(); m.dispose(); }
    cv = []; tex = []; mats = []; hits = []; st.turn = null; st.drag = null; st.s = 0; build();
    drawTab(); ctex.needsUpdate = true; show();
  }
  show();
  return { group, update, open, startDrag, moveDrag, endDrag, tap, turnPage, refresh, redrawAll, predraw, toLocal, rayLocal, onBook, st, setTheme,
    get seq() { return seq; }, get NS() { return NS; }, get hits() { return hits; }, get theme() { return theme; },
    get spread() { return st.s; }, set spread(s) { st.s = clamp(s, 0, NS - 1); st.turn = null; show(); } };
}
