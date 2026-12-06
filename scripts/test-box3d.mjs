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

console.log('tetapan rosak');
const junk = B.cleanBox({ measure: 'apa', length: 'besar', lid: 'ya', lidDepth: 99, fillet: -3, colour: 'emas' });
check('jatuh ke lalai', junk.measure === 'inside' && junk.length === 100 && junk.lid === true && junk.lidDepth === 40
  && junk.fillet === 0 && junk.colour === 'putih', JSON.stringify(junk));

console.log(`\n${pass} lulus, ${fail} gagal`);
if (fail) process.exit(1);
