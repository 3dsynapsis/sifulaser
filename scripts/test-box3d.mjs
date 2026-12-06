// Ujian Box Maker 3D Print (bos, 6 Dis 2026) pada kod yang sifulaser.com hidangkan.
//
//     node scripts/test-box3d.mjs
//
//   * dinding satu garisan 0.45 mm, lantai 0.8 mm (Super jimat Tray Organizer).
//   * ukuran dalam dan luar memberi kotak yang sama.
//   * penutup sarung: dalamnya = luar kotak + 0.25 mm setiap sisi, bucu sepusat.
//   * paling besar saiz Bambu Lab A1: kotak siap bertutup <= 256 x 256 x 256 mm.
//   * jasad kotak dan penutup: satu cangkerang manifold setiap satu, STL sah.
//   * tetapan rosak jatuh ke lalai.
//   * almari laci: rumah terlentang (dulang berbaris), laci muat ruangnya dengan
//     kelonggaran, laci dikurangkan bila ruang < 15 mm, saiz paling besar 256.

import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs');
const imp = (p) => import(pathToFileURL(join(root, p)).href);

const THREE = await imp('tray/vendor/three.module.js');
const B = await imp('tray/src/geom/box3d.js');
const { trianglesToStl } = await imp('tray/src/geom/tray3d.js');

let pass = 0;
let fail = 0;
const check = (name, ok, got = '') => {
  if (ok) { pass++; console.log(`  ok   ${name}`); }
  else { fail++; console.log(`  GAGAL ${name} ${got}`); }
};
const near = (a, b, tol = 0.011) => Math.abs(a - b) <= tol;

console.log('dinding satu garisan');
check('dinding 0.45 mm (satu garisan nozzle 0.4)', B.BOX3D.wallT === 0.45);
check('lantai 0.8 mm (4 lapisan 0.2)', B.BOX3D.floorT === 0.8);
check('kelonggaran penutup 0.25 mm setiap sisi', B.BOX3D.clear === 0.25);

console.log('saiz');
const plan = B.planBox({ length: 100, width: 70, height: 50 });
check('ruang dalam 100 x 70 x 50', plan.inner.length === 100 && plan.inner.width === 70 && plan.inner.height === 50);
check('kotak dicetak 100.9 x 70.9 x 50.8', plan.box.length === 100.9 && plan.box.width === 70.9 && plan.box.height === 50.8,
  JSON.stringify(plan.box));
check('penutup sarung 102.3 x 72.3', plan.lid.length === 102.3 && plan.lid.width === 72.3, JSON.stringify(plan.lid));
check('penutup: dalam = luar kotak + 2 x 0.25', near(plan.lid.length - 2 * 0.45, plan.box.length + 0.5));
check('penutup ikut tinggi kotak: 13 mm (suku, 8-25)', plan.lid.depth === 13 && plan.lid.height === 13.8);
check('bucu penutup sepusat: 4 + 0.45 + 0.25 = 4.7', plan.lid.fillet === 4.7);
check('siap bertutup 102.3 x 72.3 x 51.6', plan.closed.length === 102.3 && plan.closed.height === 51.6, JSON.stringify(plan.closed));
const out = B.planBox({ measure: 'outside', length: 102.3, width: 72.3, height: 51.6 });
check('ukuran luar memberi kotak yang sama', JSON.stringify(out.box) === JSON.stringify(plan.box) && JSON.stringify(out.lid) === JSON.stringify(plan.lid));
const open = B.planBox({ length: 100, width: 70, height: 50, lid: false });
check('tanpa penutup: kotak sahaja, siap = kotak', open.lid === null && open.closed.length === 100.9 && open.closed.height === 50.8);
check('dalam penutup ditaip sendiri', B.planBox({ height: 50, lidDepth: 20 }).lid.depth === 20);
check('penutup tak lebih dalam dari kotak', B.planBox({ height: 10, lidDepth: 40 }).lid.depth <= B.planBox({ height: 10 }).box.height - 2);

console.log('paling besar: Bambu Lab A1 256 x 256 x 256');
const big = B.planBox({ length: 999, width: 999, height: 999 });
check('kotak siap bertutup tepat 256 x 256 x 256', big.closed.length === 256 && big.closed.width === 256 && big.closed.height === 256,
  JSON.stringify(big.closed));
check('setiap bahagian muat A1', big.box.length <= 256 && big.box.height <= 256 && big.lid.length <= 256 && big.fits);
check('ditanda: panjang, lebar, tinggi dihadkan', big.clamped.join() === 'length,width,height');
const bigOut = B.planBox({ measure: 'outside', length: 300, width: 256, height: 256 });
check('ukuran luar 300 dihadkan ke 256', bigOut.closed.length === 256 && bigOut.clamped.includes('length'));
const bigOpen = B.planBox({ length: 999, width: 999, height: 999, lid: false });
check('tanpa penutup pun 256 x 256 x 256', bigOpen.closed.length === 256 && bigOpen.closed.height === 256);
check('ruang dalam paling besar dengan penutup 253.7 x 253.7 x 254.4', JSON.stringify(B.maxInner(true)) === '{"length":253.7,"width":253.7,"height":254.4}');
check('kotak kecil dinaikkan ke 10 mm ruang dalam', B.planBox({ length: 2, width: 2, height: 2 }).inner.length === 10);
check('kotak tinggi diberi amaran', B.planBox({ height: 150 }).tall && !plan.tall);

console.log('jasad');
for (const raw of [{}, { length: 30, width: 30, height: 20, fillet: 0 }, { length: 999, width: 999, height: 999 }, { fillet: 19, length: 80, width: 60 }]) {
  const built = B.buildBox3D(raw, THREE);
  const label = `${built.plan.inner.length}x${built.plan.inner.width}x${built.plan.inner.height} r${built.plan.box.fillet}`;
  for (const [name, part] of [['kotak', built.box], ['penutup', built.lid]]) {
    const m = part.mesh;
    const key = (i) => `${m[i].toFixed(4)},${m[i + 1].toFixed(4)},${m[i + 2].toFixed(4)}`;
    const edges = new Map();
    for (let t = 0; t < m.length; t += 9) {
      const v = [key(t), key(t + 3), key(t + 6)];
      for (let k = 0; k < 3; k++) {
        const a = v[k];
        const c = v[(k + 1) % 3];
        const e = a < c ? `${a}|${c}` : `${c}|${a}`;
        edges.set(e, (edges.get(e) || 0) + 1);
      }
    }
    const bad = [...edges.values()].filter((n) => n !== 2).length;
    check(`${label}: ${name} satu cangkerang manifold`, bad === 0, `${bad} tepi`);
    const xs = []; const ys = []; const zs = [];
    for (let i = 0; i < m.length; i += 3) { xs.push(m[i]); ys.push(m[i + 1]); zs.push(m[i + 2]); }
    const want = name === 'kotak' ? built.plan.box : built.plan.lid;
    check(`${label}: ${name} saiz mesh = pelan`, near(Math.max(...xs) - Math.min(...xs), want.length, 0.01)
      && near(Math.max(...ys) - Math.min(...ys), want.width, 0.01) && near(Math.max(...zs), want.height, 0.01) && near(Math.min(...zs), 0, 1e-6));
  }
  check(`${label}: dinding ${built.box.derived.params?.wallT ?? built.box.params.wallT} mm`, built.box.params.wallT === 0.45 && built.lid.params.wallT === 0.45);
  check(`${label}: tiada amaran penjana`, built.box.derived.warnings.length === 0 && built.lid.derived.warnings.length === 0,
    JSON.stringify([built.box.derived.warnings, built.lid.derived.warnings]));
}
const built = B.buildBox3D({}, THREE);
check('berat PLA lalai munasabah (15-35 g)', built.grams > 15 && built.grams < 35, built.grams);
const stl = new Uint8Array(trianglesToStl(built.box.mesh, 'SifuLaser Box 3D kotak'));
const n = new DataView(stl.buffer).getUint32(80, true);
check('STL binari sah: 84 + 50 x segitiga', stl.length === 84 + 50 * n && n === built.box.mesh.length / 9);
check('nama fail ikut ruang dalam', B.stemOf(built.plan) === 'kotak-100x70x50');

// Setiap tepi dikongsi tepat dua segitiga: cangkerang tertutup. Mesh laci ialah dua
// cangkerang (laci + sirip), masing-masing tertutup, jadi ujian yang sama berlaku.
const openEdges = (m) => {
  const key = (i) => `${m[i].toFixed(4)},${m[i + 1].toFixed(4)},${m[i + 2].toFixed(4)}`;
  const edges = new Map();
  for (let t = 0; t < m.length; t += 9) {
    const v = [key(t), key(t + 3), key(t + 6)];
    for (let k = 0; k < 3; k++) {
      const a = v[k];
      const c = v[(k + 1) % 3];
      const e = a < c ? `${a}|${c}` : `${c}|${a}`;
      edges.set(e, (edges.get(e) || 0) + 1);
    }
  }
  return [...edges.values()].filter((x) => x !== 2).length;
};
const bounds = (m) => {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < m.length; i += 3) {
    for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], m[i + a]); hi[a] = Math.max(hi[a], m[i + a]); }
  }
  return { lo, hi };
};

console.log('almari laci: saiz');
const ALM = { length: 120, width: 100, height: 120, drawers: 3 };
const A = B.planAlmari({ kind: 'almari', ...ALM });
check('almari 120 x 100 x 120, 3 laci', A.closed.length === 120 && A.closed.width === 100 && A.closed.height === 120 && A.drawers === 3);
check('rumah dicetak terlentang: 120 lebar x 120 tinggi, 100 dalam (z)', A.carcass.length === 120 && A.carcass.width === 120 && A.carcass.height === 100);
check('ruang laci 119.1 x 39.4, dalam 99.2', A.bay.width === 119.1 && A.bay.height === 39.4 && A.bay.depth === 99.2, JSON.stringify(A.bay));
check('laci 118.5 x 98.7 x 39.1', A.drawer.length === 118.5 && A.drawer.width === 98.7 && A.drawer.height === 39.1, JSON.stringify(A.drawer));
check('laci longgar 0.3 setiap sisi', near(A.drawer.length + 2 * B.ALMARI.clear, A.bay.width));
check('laci longgar 0.3 di atas', near(A.drawer.height + B.ALMARI.clear, A.bay.height));
check('laci 0.5 dari belakang', near(A.drawer.width + B.ALMARI.backGap, A.bay.depth));
check('para + dinding + ruang = tinggi almari', near(A.drawers * A.bay.height + (A.drawers + 1) * 0.45, A.closed.height, 0.02));
const low = B.planAlmari({ kind: 'almari', length: 100, width: 80, height: 40, drawers: 8 });
check('almari 40 mm: 8 laci dikurangkan ke 2 (ruang >= 15 mm)', low.drawers === 2 && low.bay.height >= 15 && low.clamped.includes('drawers'),
  JSON.stringify({ n: low.drawers, bay: low.bay }));
check('8 laci muat dalam almari 160 mm', B.planAlmari({ kind: 'almari', height: 160, drawers: 8 }).drawers === 8);
const huge = B.planAlmari({ kind: 'almari', length: 999, width: 999, height: 999, drawers: 3 });
check('paling besar 256 lebar x 251 dalam x 256 tinggi (katil A1)', huge.closed.length === 256 && huge.closed.width === 251 && huge.closed.height === 256 && huge.fits,
  JSON.stringify(huge.closed));
check('dalam 251: laci + sirip tepat muat katil A1', huge.drawer.width + B.ALMARI.fin.out <= 256 && B.almariMaxDepth() === 251,
  huge.drawer.width + B.ALMARI.fin.out);
check('ditanda: lebar, dalam, tinggi dihadkan', huge.clamped.join() === 'length,width,height');
check('paling kecil 40 mm', B.planAlmari({ kind: 'almari', length: 5, width: 5, height: 5 }).closed.length === 40);
check('nama fail almari-120x100x120-3laci', B.almariStem(A) === 'almari-120x100x120-3laci');

console.log('almari laci: jasad');
for (const raw of [ALM, { length: 40, width: 40, height: 40, drawers: 1 }, { length: 256, width: 256, height: 256, drawers: 8 }, { length: 90, width: 60, height: 200, drawers: 5 }]) {
  const built = B.buildAlmari3D({ kind: 'almari', ...raw }, THREE);
  const { plan: P } = built;
  const label = `almari ${P.closed.length}x${P.closed.width}x${P.closed.height} ${P.drawers} laci`;
  check(`${label}: rumah satu cangkerang manifold`, openEdges(built.carcass.mesh) === 0);
  check(`${label}: laci + sirip cangkerang tertutup`, openEdges(built.drawer.mesh) === 0);
  const c = bounds(built.carcass.mesh);
  check(`${label}: rumah terlentang ${P.carcass.length} x ${P.carcass.width} x ${P.carcass.height}`,
    near(c.hi[0] - c.lo[0], P.carcass.length, 0.01) && near(c.hi[1] - c.lo[1], P.carcass.width, 0.01)
    && near(c.hi[2], P.carcass.height, 0.01) && near(c.lo[2], 0, 1e-6));
  const cells = built.carcass.derived.cells;
  check(`${label}: ${P.drawers} ruang, setiap satu ${P.bay.width} x ${P.bay.height}`, cells.length === P.drawers
    && cells.every((k) => near(k.w, P.bay.width, 0.02) && near(k.h, P.bay.height, 0.02)), JSON.stringify(cells.map((k) => [k.w, k.h])));
  const d = bounds(built.drawer.mesh);
  check(`${label}: laci dari katil, sirip keluar ${B.ALMARI.fin.out} mm di depan`,
    near(d.lo[2], 0, 1e-6) && near(d.hi[2], P.drawer.height, 0.01) && near(d.lo[1], -B.ALMARI.fin.out, 0.01)
    && near(d.hi[1], P.drawer.width, 0.01) && near(d.hi[0] - d.lo[0], P.drawer.length, 0.01));
  check(`${label}: tiada amaran penjana`, built.carcass.derived.warnings.length === 0 && built.drawer.derived.warnings.length === 0,
    JSON.stringify([built.carcass.derived.warnings, built.drawer.derived.warnings]));
  check(`${label}: dinding satu garisan`, built.carcass.params.wallT === 0.45 && built.drawer.params.wallT === 0.45);
}
const alm = B.buildAlmari3D({ kind: 'almari' }, THREE);
check('berat PLA almari lalai munasabah (40-120 g)', alm.grams > 40 && alm.grams < 120, alm.grams);
const astl = new Uint8Array(trianglesToStl(alm.drawer.mesh, 'SifuLaser Box 3D laci'));
check('STL laci sah', astl.length === 84 + 50 * (alm.drawer.mesh.length / 9));

console.log('almari: semua atas katil A1, satu STL setiap plate');
// Isipadu bertanda: pusingan dan anjakan mengekalkannya, jadi plate = jumlah bahagiannya
// (dan muka luar masih ke luar selepas dipusing 90).
const vol = (m) => {
  let v = 0;
  for (let i = 0; i < m.length; i += 9) {
    v += (m[i] * (m[i + 4] * m[i + 8] - m[i + 5] * m[i + 7]) - m[i + 1] * (m[i + 3] * m[i + 8] - m[i + 5] * m[i + 6])
      + m[i + 2] * (m[i + 3] * m[i + 7] - m[i + 4] * m[i + 6])) / 6;
  }
  return v;
};
for (const [label, raw, want] of [
  ['Kecil', B.presetPatch('kecil', 'almari'), 1], ['Sederhana', B.presetPatch('sederhana', 'almari'), 1],
  ['Besar', B.presetPatch('besar', 'almari'), 3], ['120 x 100 x 120', ALM, 1],
  ['sempit tinggi 8 laci', { length: 60, width: 200, height: 250, drawers: 8 }, 3],
  ['paling besar 8 laci', { length: 999, width: 999, height: 999, drawers: 8 }, 9],
]) {
  const a = B.buildAlmari3D({ kind: 'almari', ...raw }, THREE);
  const pl = a.plates;
  check(`${label}: ${want} plate`, pl.length === want, `${pl.length}: ${pl.map(B.plateLabel).join(' | ')}`);
  const all = pl.flatMap((p) => p.items.map((it) => (it.part === 'rumah' ? 'rumah' : `laci${it.n}`))).sort();
  const expect = ['rumah', ...Array.from({ length: a.plan.drawers }, (_, i) => `laci${i + 1}`)].sort();
  check(`${label}: rumah sekali, setiap laci sekali`, JSON.stringify(all) === JSON.stringify(expect), all.join());
  let ok = true; let gapOK = true;
  for (const p of pl) {
    if (p.w > 256 + 1e-6 || p.d > 256 + 1e-6) ok = false;
    for (const [i, A] of p.items.entries()) {
      for (const Bb of p.items.slice(i + 1)) {
        const sep = Math.max(Bb.spot.x - (A.spot.x + A.spot.w), A.spot.x - (Bb.spot.x + Bb.spot.w),
          Bb.spot.y - (A.spot.y + A.spot.d), A.spot.y - (Bb.spot.y + Bb.spot.d));
        if (sep < B.PLATE.gap - 1e-6) gapOK = false;
      }
    }
  }
  check(`${label}: setiap plate muat 256 x 256`, ok, pl.map((p) => `${p.w.toFixed(1)}x${p.d.toFixed(1)}`).join(' '));
  check(`${label}: bahagian tak bertindih, jarak >= ${B.PLATE.gap} mm`, gapOK);
  let meshOK = true; let volOK = true;
  for (const p of pl) {
    const m = B.plateMesh(a, p);
    const parts = p.items.map((it) => (it.part === 'rumah' ? a.carcass.mesh : a.drawer.mesh));
    if (m.length !== parts.reduce((n, x) => n + x.length, 0)) meshOK = false;
    const bb = bounds(m);
    if (Math.abs(bb.lo[0]) > 1e-3 || Math.abs(bb.lo[1]) > 1e-3 || Math.abs(bb.hi[0] - p.w) > 1e-3 || Math.abs(bb.hi[1] - p.d) > 1e-3 || Math.abs(bb.lo[2]) > 1e-6) meshOK = false;
    const want = parts.reduce((n, x) => n + vol(x), 0);
    if (Math.abs(vol(m) - want) > Math.abs(want) * 1e-5) volOK = false;
  }
  check(`${label}: mesh plate = semua bahagiannya, di katil (z 0), sempadan = susunan`, meshOK);
  check(`${label}: isipadu kekal selepas dipusing (muka luar ke luar)`, volOK);
}
const sed = B.buildAlmari3D({ kind: 'almari', ...B.presetPatch('sederhana', 'almari') }, THREE);
check('Sederhana: label plate "rumah + laci 1-3"', B.plateLabel(sed.plates[0]) === 'rumah + laci 1-3', B.plateLabel(sed.plates[0]));
check('STL semua sah', (() => {
  const m = B.plateMesh(sed, sed.plates[0]);
  const st = new Uint8Array(trianglesToStl(m, 'SifuLaser Box 3D semua'));
  return st.length === 84 + 50 * (m.length / 9);
})());
check('dipusing: ada laci yang dipusing 90 pada plate Sederhana', sed.plates[0].items.some((it) => it.spot.rot === 1));

console.log('saiz cepat: jengkal tangan budak');
check('1 jengkal budak = 10 cm (diukur bos)', B.JENGKAL === 100);
check('Kecil ½, Sederhana 1, Besar 2 jengkal', B.PRESETS.map((pr) => `${pr.name} ${pr.span}`).join(', ') === 'Kecil ½ jengkal, Sederhana 1 jengkal, Besar 2 jengkal');
for (const [i, pr] of B.PRESETS.entries()) {
  const span = [0.5, 1, 2][i] * B.JENGKAL;
  check(`${pr.name}: kotak panjang ${span / 10} cm, almari lebar dan tinggi ${span / 10} cm`,
    pr.kotak.length === span && pr.almari.length === span && pr.almari.height === span);
  const k = B.buildBox3D(B.presetPatch(pr.id, 'kotak'), THREE);
  check(`${pr.name}: kotak siap = saiz cepat, ukuran luar`, B.presetOf(k.plan, 'kotak') === pr.id && k.plan.p.measure === 'outside',
    JSON.stringify(k.plan.closed));
  check(`${pr.name}: kotak muat A1, tiada amaran goyang atau penjana`, k.plan.fits && !k.plan.tall && !k.plan.clamped.length
    && !k.box.derived.warnings.length && !k.lid.derived.warnings.length);
  const a = B.buildAlmari3D({ kind: 'almari', ...B.presetPatch(pr.id, 'almari') }, THREE);
  check(`${pr.name}: almari siap = saiz cepat, ${pr.almari.drawers} laci`, B.presetOf(a.plan, 'almari') === pr.id && a.plan.drawers === pr.almari.drawers,
    JSON.stringify(a.plan.closed));
  check(`${pr.name}: almari muat A1, tiada amaran goyang atau penjana`, a.plan.fits && !a.plan.tall && !a.plan.clamped.length
    && !a.carcass.derived.warnings.length && !a.drawer.derived.warnings.length);
}
check('saiz sendiri: tiada saiz cepat dipilih', B.presetOf(B.planBox({ length: 100, width: 70, height: 50 }), 'kotak') === null);
check('dalam penutup ikut tinggi semula', B.presetPatch('kecil', 'kotak').lidDepth === null);

console.log('tetapan rosak');
const junk = B.cleanBox({ measure: 'apa', length: 'besar', lid: 'ya', lidDepth: 99, fillet: -3, colour: 'emas' });
check('jatuh ke lalai', junk.measure === 'inside' && junk.length === 100 && junk.lid === true && junk.lidDepth === 40
  && junk.fillet === 0 && junk.colour === 'putih', JSON.stringify(junk));
check('jenis rosak jatuh ke kotak', B.cleanBox({ kind: 'almari laci' }).kind === 'kotak' && B.cleanBox({ kind: 'almari' }).kind === 'almari');
check('bilangan laci 1-8', B.cleanBox({ drawers: 0 }).drawers === 1 && B.cleanBox({ drawers: 99 }).drawers === 8 && B.cleanBox({ drawers: 'x' }).drawers === 3);

console.log(`\n${pass} lulus, ${fail} gagal`);
if (fail) process.exit(1);
