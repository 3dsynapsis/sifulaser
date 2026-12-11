// Ujian Fidget Clicker (bos, 11 Dis 2026) pada kod yang sifulaser.com hidangkan.
//
//     node scripts/test-clicker.mjs
//
//   * base: satu slot setiap huruf, saiz ikut jarak 20.5 mm, lubang suis MX 14 mm.
//   * setiap jasad tertutup (setiap tepi dikongsi dua segitiga), isipadu positif.
//   * huruf berlubang (A, B, O, 8) kekal berlubang; M dan W muat atas keycap.
//   * nama dibersihkan: huruf besar, A-Z 0-9 ★ ♥, paling banyak 10 huruf.
//   * 4 nama 10 huruf muat satu plate Bambu Lab A1.
//   * 3MF: zip sah, part base/keycap/huruf pada filament 1/2/3, format yang Bambu
//     Studio 2.9 terima tanpa merosakkan preset (lihat docs/clicker/src/threemf.js).

import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs');
const imp = (p) => import(pathToFileURL(join(root, p)).href);

const THREE = await imp('tray/vendor/three.module.js');
const ot = await imp('boxmaker/vendor/opentype.module.js');
const opentype = ot.default || ot;
const G = await imp('clicker/src/geom.js');
const M = await imp('clicker/src/threemf.js');
const buf = readFileSync(join(root, 'clicker/assets/fonts/Sniglet-ExtraBold.ttf'));
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));

let pass = 0;
let fail = 0;
const check = (name, ok, got = '') => {
  if (ok) { pass++; console.log(`  ok   ${name}`); }
  else { fail++; console.log(`  GAGAL ${name} ${got}`); }
};
const near = (a, b, tol = 0.011) => Math.abs(a - b) <= tol;

const volume = (t) => {
  let v = 0;
  for (let i = 0; i < t.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = t.slice(i, i + 9);
    v += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
  }
  return v;
};
/**
 * Manifold seperti Bambu Studio menyemaknya: setiap tepi dikongsi TEPAT dua
 * segitiga, sekali setiap arah (normal konsisten), tiada segitiga luas sifar.
 * Pulangkan bilangan tepi/segitiga yang rosak. (Semakan lama hanya mengira
 * pasangan arah, jadi tepi yang dikongsi 4 muka lulus - Bambu tidak.)
 */
const closed = (t) => {
  const key = (i) => `${Math.round(t[i] * 1e4)},${Math.round(t[i + 1] * 1e4)},${Math.round(t[i + 2] * 1e4)}`;
  const edges = new Map();
  let bad = 0;
  for (let i = 0; i < t.length; i += 9) {
    const v = [key(i), key(i + 3), key(i + 6)];
    const ux = t[i + 3] - t[i], uy = t[i + 4] - t[i + 1], uz = t[i + 5] - t[i + 2];
    const vx = t[i + 6] - t[i], vy = t[i + 7] - t[i + 1], vz = t[i + 8] - t[i + 2];
    if (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) < 1e-9) bad++;
    for (let k = 0; k < 3; k++) {
      const e = `${v[k]}>${v[(k + 1) % 3]}`;
      edges.set(e, (edges.get(e) || 0) + 1);
    }
  }
  for (const [e, n] of edges) {
    const [a, b] = e.split('>');
    if (n !== 1 || (edges.get(`${b}>${a}`) || 0) !== 1) bad++;
  }
  return bad;
};

console.log('saiz base');
const C = G.CLICKER;
for (const n of [1, 3, 4, 10]) {
  const { L, D } = G.baseSize(n);
  check(`${n} slot: ${L.toFixed(1)} x ${D.toFixed(1)} mm`, near(L, (n - 1) * 20.5 + 23) && near(D, 23));
}
check('jarak slot 20.5 mm', near(G.slotX(4)[1] - G.slotX(4)[0], 20.5));
check('lubang suis biasa 14.15 mm (longgar 0.15 dari piawai 14, bos 11 Dis), plat 1.5 mm', G.FITS.biasa.hole === 14.15 && C.plateT === 1.5);
check('ruang bawah plat >= 6.8 mm (badan suis 3.5 + kaki 3.3)', C.plateZ - C.floor >= 6.8 - 1e-9);
// Cetakan pertama (11 Dis 2026): poket 15.6 mm keliling membuat tepi lubang
// terjulur atas udara. Sekarang ruang bawah plat = lubang + takuk klip sahaja.
for (const fit of Object.keys(G.FITS)) {
  const cv = G.switchCavity(G.FITS[fit].hole);
  const ext = (poly) => Math.max(...poly.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y))));
  check(`${fit}: ruang bawah plat tiada tepi terjulur selain takuk klip`, near(ext(cv.high), G.FITS[fit].hole / 2) && near(ext(cv.low), G.FITS[fit].hole / 2 + C.notchD));
}
check('4 takuk klip, setiap satu jambatan 6 mm, dalam 1 mm', G.switchCavity(14).notches.length === 4 && C.notchW === 6 && C.notchD === 1);
check('keycap muat dalam cawan dengan ruang 0.5 mm', near((G.baseSize(1).D - 2 * C.rimT - C.cap) / 2, 0.5));
// Cawan berasingan setiap slot (bos 11 Dis 2026): dinding pemisah boleh dicetak (>= 1 mm),
// dan dinding nipis di pinggang tepi beralun masih >= 1.2 mm.
check(`dinding pemisah antara cawan ${(C.pitch - C.cap - 2 * C.gap).toFixed(1)} mm (>= 1 mm)`, C.pitch - C.cap - 2 * C.gap >= 1 - 1e-9);
{
  const ol = G.baseOutline(3);
  const op = G.slotOpening(G.slotX(3)[1]);
  let minD = Infinity;
  for (const [ax, ay] of op) for (let i = 0; i < ol.length; i++) {
    const [bx, by] = ol[i], [cx, cy] = ol[(i + 1) % ol.length];
    const dx = cx - bx, dy = cy - by, l2 = dx * dx + dy * dy;
    const t = Math.max(0, Math.min(1, ((ax - bx) * dx + (ay - by) * dy) / l2));
    minD = Math.min(minD, Math.hypot(ax - bx - t * dx, ay - by - t * dy));
  }
  check(`dinding luar paling nipis (di pinggang) ${minD.toFixed(2)} mm >= 1.2`, minD >= 1.2);
  const area = ol.reduce((a, p, i) => { const q = ol[(i + 1) % ol.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
  check('garis luar base CCW dan tiada titik berulang', area > 0 && ol.every((p, i) => { const q = ol[(i + 1) % ol.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; }));
}
check('skirt keycap (dalam 16.2) melepasi badan suis 15.6 bila ditekan', C.cap - 2 * C.wall > 15.6);
// Cetakan bos 11 Dis 2026: suis nampak di celah keycap dan base; siling dalam keycap berjuntai.
check('bibir base sama paras atau atas bawah keycap (celah suis tidak nampak)', C.top - (C.plateZ + C.plateT + C.rest) >= 0);
check('siling dalam keycap serong: jambatan ke stem <= 3.5 mm', (C.ceilInner - C.stemD) / 2 <= 3.5);
check('serong siling 45 darjah, bermula >= 1.5 mm dari bawah skirt', C.skirtH - (C.cap - 2 * C.wall - C.ceilInner) / 2 >= 1.5);

console.log('jasad');
for (const n of [1, 4]) {
  for (const ear of [true, false]) {
    const b = G.buildBase(THREE, n, { ear });
    check(`base ${n} slot${ear ? ' + telinga' : ''}: isipadu positif`, volume(b.tris) > 0, volume(b.tris));
    check(`base ${n} slot${ear ? ' + telinga' : ''}: manifold`, closed(b.tris) === 0 && closed(b.ear) === 0, `${closed(b.tris)}/${closed(b.ear)}`);
    check(`base ${n} slot: telinga ${ear ? 'ada' : 'tiada'}`, ear ? b.ear.length > 0 : b.ear.length === 0);
  }
}
// Bos 11 Dis 2026: tiada tulisan "sifulaser" di bawah base clicker; ada lubang tolak suis.
{
  const b4 = G.buildBase(THREE, 4);
  let floorHoles = 0;
  for (const x of G.slotX(4)) {
    // Sinar tegak di tengah slot: tiada segitiga lantai (z = 0) yang menutupnya.
    let covered = false;
    for (let i = 0; i < b4.tris.length; i += 9) {
      if (b4.tris[i + 2] !== 0 || b4.tris[i + 5] !== 0 || b4.tris[i + 8] !== 0) continue;
      const [ax, ay, , bx, by, , cx, cy] = b4.tris.slice(i, i + 9);
      const d1 = (x - bx) * (ay - by) - (ax - bx) * (0 - by), d2 = (x - cx) * (by - cy) - (bx - cx) * (0 - cy), d3 = (x - ax) * (cy - ay) - (cx - ax) * (0 - ay);
      if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) { covered = true; break; }
    }
    if (!covered) floorHoles++;
  }
  check('lubang tolak suis di bawah setiap slot (4 slot)', floorHoles === 4);
}
check('tinggi base 16.5 mm (pilihan 2 bos)', C.top === 16.5);
for (const ch of [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', '★', '♥']) {
  const k = G.buildKeycap(THREE, G.glyphShapes(THREE, font, ch));
  check(`keycap ${ch}: badan dan huruf manifold, isipadu positif`,
    closed(k.body) === 0 && closed(k.letter) === 0 && volume(k.body) > 0 && volume(k.letter) > 0,
    `${closed(k.body)}/${closed(k.letter)} ${volume(k.letter).toFixed(1)}`);
}
for (const ch of ['A', 'B', 'O', '8']) {
  check(`${ch}: lubang dalam huruf kekal lubang`, G.glyphShapes(THREE, font, ch).some((s) => s.holes.length > 0));
}
// Keycap melengkung di tepi atas: setiap huruf mesti dalam permukaan rata.
for (const ch of [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', '★', '♥']) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const s of G.glyphShapes(THREE, font, ch)) for (const p of s.getPoints()) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  const half = G.capFlat() / 2 - C.letterEdge + 1e-6;
  check(`${ch} dalam permukaan rata atas keycap (${(x1 - x0).toFixed(1)} x ${(y1 - y0).toFixed(1)} mm)`,
    Math.max(-x0, x1, -y0, y1) <= half);
}
check('keycap: lengkung tepi atas 2 mm, permukaan rata 14 mm', near(G.capFlat(), 14));
const fitT = G.buildKeycap(THREE, [], { fit: 'ketat' });
const fitL = G.buildKeycap(THREE, [], { fit: 'longgar' });
check('stem ketat lebih banyak plastik daripada longgar', volume(fitT.body) > volume(fitL.body));

console.log('bentuk x fon');
// Setiap bentuk keycap x setiap fon: semua A-Z, 0-9 (dan ★ ♥) - badan dan huruf
// manifold, ada isipadu, dan setiap bucu huruf di dalam permukaan atas bentuk.
const inPoly = (poly, x, y) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const CHARS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', '★', '♥'];
const fontsLoaded = G.FONTS.map((f) => {
  const b = readFileSync(join(root, f.file));
  return [f, opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))];
});
for (const sh of G.SHAPES) {
  const top = G.topOutline(sh.id);
  const half = G.letterHalf(sh.id);
  const body = G.buildKeycap(THREE, [], { shape: sh.id });
  check(`bentuk ${sh.name}: badan manifold, isipadu positif, muat 18.4 mm`, closed(body.body) === 0 && volume(body.body) > 0
    && body.body.every((v, i) => i % 3 === 2 || Math.abs(v) <= C.cap / 2 + 1e-6), closed(body.body));
  for (const fit of ['ketat', 'longgar']) check(`bentuk ${sh.name}: kelonggaran ${fit} manifold`, closed(G.buildKeycap(THREE, [], { shape: sh.id, fit }).body) === 0);
  for (const [f, ff] of fontsLoaded) {
    const bad = [];
    for (const ch of CHARS) {
      const sh2 = G.glyphShapes(THREE, ff, ch, undefined, half);
      const k = G.buildKeycap(THREE, sh2, { shape: sh.id });
      let out = false;
      for (let i = 0; i < k.letter.length; i += 3) if (!inPoly(top, k.letter[i], k.letter[i + 1])) { out = true; break; }
      if (!sh2.length || closed(k.letter) !== 0 || !(volume(k.letter) > 0.5) || out) bad.push(`${ch}(${closed(k.letter)}${out ? ',terkeluar' : ''})`);
    }
    check(`${sh.name} + ${f.name}: 38 aksara manifold dan dalam permukaan atas`, bad.length === 0, bad.join(' '));
  }
}
check('fon asal ialah Luckiest Guy', G.fontById('tiada').id === 'luckiest' && G.DEFAULT_FONT === 'luckiest');
check('bentuk asal ialah Lengkung', G.shapeById('tiada').id === 'lengkung');
const tile = G.buildKeycap(THREE, [], { shape: 'bulat' });
check('kepingan: tiada bahagian di bawah z = 4 mm selain stem (tidak langgar suis bila ditekan)',
  (() => { for (let i = 0; i < tile.body.length; i += 3) if (tile.body[i + 2] < C.skirtH - 1e-6 && Math.hypot(tile.body[i], tile.body[i + 1]) > C.stemD / 2 + 1e-6) return false; return true; })());

console.log('nama');
check('huruf kecil jadi besar, tanda dibuang', G.cleanName('ina-ali!') === 'INAALI');
check('★ ♥ dan nombor dibenarkan', G.cleanName('a★1♥') === 'A★1♥');
check('paling banyak 10 huruf', G.cleanName('ABCDEFGHIJKLMN') === 'ABCDEFGHIJ');

console.log('plate');
// Dua plate (bos 11 Dis 2026): base sahaja dan keycap sahaja - tiada tukar warna setiap lapisan.
const FULL = ['ABCDEFGHIJ', 'ABCDEFGHIJ', 'ABCDEFGHIJ', 'ABCDEFGHIJ'];
const lb = G.layoutPlate(FULL, 'base'), lc = G.layoutPlate(FULL, 'cap');
check(`plate base: 4 base 10 slot muat A1 (${lb.w.toFixed(0)} x ${lb.h.toFixed(0)} mm)`, lb.fits && lb.items.length === 4 && lb.items.every((i) => i.kind === 'base'));
check(`plate keycap: 40 keycap muat A1 (${lc.w.toFixed(0)} x ${lc.h.toFixed(0)} mm)`, lc.fits && lc.items.length === 40 && lc.items.every((i) => i.kind === 'cap'));
const twoB = G.layoutPlate(['INA', 'SHAM'], 'base'), twoC = G.layoutPlate(['INA', 'SHAM'], 'cap');
const caps = twoC.items.filter((i) => i.name === 'SHAM').map((i) => i.x);
check('keycap sebaris ikut jarak slot (senang dipadankan dengan base)', caps.every((x, i) => near(x, G.slotX(4)[i])));
const two = { items: [...twoB.items, ...twoC.items] };

console.log('3MF');
const objects = two.items.map((it) => (it.kind === 'base'
  ? { name: `${it.name} base`, x: it.x, y: it.y, parts: [{ name: 'base', tris: G.buildBase(THREE, it.n).tris, extruder: 1 }, { name: 'telinga', tris: G.buildBase(THREE, it.n).ear, extruder: 1 }] }
  : (() => { const k = G.buildKeycap(THREE, G.glyphShapes(THREE, font, it.ch)); return { name: it.ch, x: it.x, y: it.y, parts: [{ name: 'keycap', tris: k.body, extruder: 2 }, { name: 'huruf', tris: k.letter, extruder: 3 }] }; })()));
const zip = M.build3mf({ objects });
// Baca ZIP (tanpa mampatan) melalui direktori tengah.
const dv = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
const files = {};
let p = dv.getUint32(zip.length - 22 + 16, true);
const count = dv.getUint16(zip.length - 22 + 10, true);
for (let i = 0; i < count; i++) {
  const nameLen = dv.getUint16(p + 28, true), extra = dv.getUint16(p + 30, true), cmt = dv.getUint16(p + 32, true);
  const size = dv.getUint32(p + 20, true), off = dv.getUint32(p + 42, true), method = dv.getUint16(p + 10, true);
  const name = new TextDecoder().decode(zip.subarray(p + 46, p + 46 + nameLen));
  const lOff = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
  const raw = zip.subarray(lOff, lOff + dv.getUint32(p + 20, true));
  files[name] = new TextDecoder().decode(method === 8 ? inflateRawSync(raw) : raw);
  void size;
  p += 46 + nameLen + extra + cmt;
}
for (const f of ['[Content_Types].xml', '_rels/.rels', '3D/3dmodel.model', '3D/_rels/3dmodel.model.rels', '3D/Objects/object_1.model', 'Metadata/model_settings.config']) {
  check(`ada ${f}`, f in files);
}
const settings = files['Metadata/model_settings.config'] || '';
check('7 keycap x 2 part + 2 base x 2 part = 18 part', (settings.match(/<part /g) || []).length === 18);
check('base filament 1, keycap filament 2, huruf filament 3',
  /name" value="base"\/>\s*<metadata key="matrix"[^>]*>\s*<metadata key="extruder" value="1"/.test(settings)
  && /name" value="keycap"\/>\s*<metadata key="matrix"[^>]*>\s*<metadata key="extruder" value="2"/.test(settings)
  && /name" value="huruf"\/>\s*<metadata key="matrix"[^>]*>\s*<metadata key="extruder" value="3"/.test(settings));
const objs = files['3D/Objects/object_1.model'] || '';
// Bambu 2.9 membuang filament setiap part bila ada warna 3MF teras (diuji).
check('tiada basematerials / colorgroup (Bambu buang filament part)', !/basematerials|colorgroup|pid=/.test(objs));
// Bambu: fail yang mengaku "BambuStudio" tanpa preset penuh merosakkan preset pengguna.
check('tidak mengaku dibuat oleh Bambu Studio, tiada project_settings',
  !/BambuStudio-/.test(files['3D/3dmodel.model'] || '') && !('Metadata/project_settings.config' in files));
const items = [...(files['3D/3dmodel.model'] || '').matchAll(/<item [^>]*transform="([^"]+)"/g)].map((m) => m[1].split(' ').map(Number));
check('semua objek di atas katil 256 x 256', items.length === 9 && items.every((t) => t[9] > 0 && t[9] < 256 && t[10] > 0 && t[10] < 256 && t[11] === 0));

console.log('cache pelayar');
// GitHub Pages cache 10 minit: HTML dan JS mesti membawa ?v= yang sama supaya
// HTML baharu tidak bertemu JS lama (senarai fon kosong, 11 Dis 2026).
const html = readFileSync(join(root, 'clicker/index.html'), 'utf8');
const mainJs = readFileSync(join(root, 'clicker/src/main.js'), 'utf8');
const vHtml = /src\/main\.js\?v=([\w.-]+)/.exec(html)?.[1];
const vImports = [...mainJs.matchAll(/from '\.\/(?:geom|threemf)\.js\?v=([\w.-]+)'/g)].map((m) => m[1]);
check(`?v= sama dalam index.html dan import main.js (${vHtml})`, Boolean(vHtml) && vImports.length === 2 && vImports.every((v) => v === vHtml), vImports.join(','));
check('styles.css juga membawa ?v= yang sama', html.includes(`styles.css?v=${vHtml}`));

console.log(`\n${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
