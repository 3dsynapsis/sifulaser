// Ujian Stand Pinggan & Frame (bos, 19 Dis 2026) pada kod yang sifulaser.com hidangkan.
//
//     node scripts/test-pinggan.mjs
//
//   * dua keping, outline sah (tiada garis bersilang), untuk setiap jenis, barang, sudut
//     dan bahan, termasuk saiz paling kecil dan paling besar.
//   * slot: lebar = tebal bahan + kelonggaran pada kedua-dua keping; slot profil condong
//     ikut sudut; profil dipotong dari atas, sandaran dari bawah, bertemu di tengah.
//   * dalam 3D, bahan dua keping tidak bertindih (hanya bersilang di slot).
//   * kerf: outline potong di-offset keluar kerf/2, jadi slot yang dipotong = nominal.
//   * barang muat cangkuk, bibir tak menyentuh barang, stand tak tumbang ke belakang.
//   * fail SVG dan PDF: 2 keping setiap set.
//   * tetapan rosak jatuh ke biasa.

import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs');
const imp = (p) => import(pathToFileURL(join(root, p)).href);
const E = await imp('tray/src/geom/easel.js');
const X = await imp('stand/src/export.js');

let pass = 0;
let fail = 0;
const check = (name, ok, got = '') => {
  if (ok) { pass++; console.log(`  ok   ${name}`); }
  else { fail++; console.log(`  GAGAL ${name} ${got}`); }
};
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

function selfHits(ring) {
  const n = ring.length;
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  const inter = (a, b, c, d) => o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  let hits = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (inter(ring[i], ring[(i + 1) % n], ring[j], ring[(j + 1) % n])) hits++;
    }
  }
  return hits;
}
function inside(x, y, ring) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const bbox = (ring) => {
  const xs = ring.map((p) => p[0]);
  const ys = ring.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};

console.log('bentuk dan slot');
const cases = [];
for (const kind of ['klasik', 'minimal']) {
  for (const raw of [
    {}, { item: 'frame' }, { diameter: 60 }, { diameter: 600 }, { angle: 65 }, { angle: 80 },
    { item: 'frame', frameW: 600, frameH: 60 }, { item: 'frame', frameW: 60, frameH: 600 },
    { material: 'mdf5' }, { material: 'custom', thickness: 10, kerf: 0.4 }, { itemT: 60 }, { fit: -0.2 },
  ]) cases.push({ kind, ...raw });
}
for (const raw of cases) {
  const b = E.buildStand(raw);
  const P = b.plan;
  const { s, c, z0, tw, sMid } = P;
  const t = b.params.thickness;
  const label = `${raw.kind} ${JSON.stringify({ ...raw, kind: undefined }).replace(/"/g, '')}`;
  const okShape = selfHits(P.profile) === 0 && selfHits(P.back) === 0 && E.area(P.profile) > 0 && E.area(P.back) > 0;
  check(`${label}: dua outline sah dan CCW`, okShape);

  // Slot profil: dua dinding sejajar condong, jarak tw, bawahnya pada sMid.
  const off = (pt) => (pt[0] * c) - (pt[1] - z0) * s;   // jarak bertanda dari garis tengah sandaran (ke belakang +)
  const sv = (pt) => (pt[0] * s) + (pt[1] - z0) * c;    // jarak sepanjang garis dari bawah
  const walls = P.profile.filter((pt) => near(Math.abs(off(pt)), tw / 2, 1e-6));
  const front = walls.filter((pt) => off(pt) < 0);
  const back = walls.filter((pt) => off(pt) > 0);
  check(`${label}: slot profil selebar ${tw.toFixed(2)} mm, condong ${b.params.angle}° dari meja`,
    front.length === 2 && back.length === 2 && walls.some((pt) => near(sv(pt), sMid, 1e-6)),
    JSON.stringify({ front: front.length, back: back.length }));
  const slotR = P.back.filter((pt) => near(Math.abs(pt[0]), tw / 2, 1e-9));
  check(`${label}: slot sandaran selebar ${tw.toFixed(2)} mm dari bawah ke ${sMid.toFixed(2)} mm`,
    slotR.length === 4 && slotR.filter((pt) => near(pt[1], 0)).length === 2 && slotR.filter((pt) => near(pt[1], sMid)).length === 2);

  // Dalam 3D: bahan profil di dalam papan sandaran hanya di bawah sMid; bahan sandaran
  // di dalam papan profil hanya di atas sMid.
  let clash = 0;
  const pb = bbox(P.profile);
  for (let y = pb.x0; y <= pb.x1; y += 0.4) {
    for (let z = 0.01; z <= pb.y1; z += 0.4) {
      if (!inside(y, z, P.profile)) continue;
      const pt = [y, z];
      // Kelonggaran negatif = slot sengaja lebih sempit dari papan (padan ketat): yang
      // dikira bertindih hanya bahan di dalam slot itu sendiri.
      if (Math.abs(off(pt)) < Math.min(t, tw) / 2 - 1e-3 && sv(pt) > sMid + 1e-3) clash++;
    }
  }
  const rb = bbox(P.back);
  const hw = Math.min(t, tw) / 2;
  for (let u = -hw + 0.05; u < hw; u += 0.25) {
    for (let v = 0.01; v <= rb.y1; v += 0.4) {
      if (inside(u, v, P.back) && v < sMid - 1e-3) clash++;
    }
  }
  check(`${label}: dua keping tak bertindih dalam 3D`, clash === 0, `${clash} titik`);

  // Kaki di meja; barang di lantai cangkuk.
  const lowest = Math.min(...P.profile.map((p) => p[1]));
  check(`${label}: profil dan bucu belakang sandaran di meja (z = 0)`, near(lowest, 0) && near(z0 - (t / 2) * s, 0));
  check(`${label}: barang duduk di lantai cangkuk`, near(b.item.frame.origin[2], P.zc, 1e-9));

  // Kerf: setiap tepi di-offset keluar kerf/2, jadi slot yang DILUKIS lebih sempit kerf
  // dan laser membukanya kembali ke tw; tinggi keping bertambah tepat kerf.
  const k = b.params.kerf;
  const cut = b.cutPanels[1].outline;
  const cb = bbox(cut);
  const slotCut = cut.filter((pt) => near(Math.abs(pt[0]), tw / 2 - k / 2, 1e-6) && pt[1] < sMid);
  check(`${label}: kerf ${k} mm: slot dilukis ${(tw - k).toFixed(2)} mm, keping lebih tinggi ${k} mm`,
    // Kepala bulat Klasik ialah poligon: bucu puncaknya menganjur sedikit (< 0.001 mm).
    slotCut.length === 4 && near(cb.y1 - cb.y0, rb.y1 - rb.y0 + k, 1e-3), `${slotCut.length} titik`);
}

console.log('barang dan kestabilan');
for (const item of ['pinggan', 'frame']) {
  for (const pr of E.PRESETS[item]) {
    for (const kind of ['klasik', 'minimal']) {
      const b = E.buildStand({ kind, ...E.presetPatch(item, pr.id) });
      const P = b.plan;
      const { s, c } = P;
      const it = b.item;
      const label = `${item} ${pr.name} ${kind}`;
      check(`${label}: saiz cepat dikenali`, E.presetOf(b.params) === pr.id);
      check(`${label}: cangkuk ${P.Wcup.toFixed(1)} mm muat tebal ${it.t} mm condong`, P.Wcup >= it.t / c + 1);
      // Muka depan barang pada tinggi atas bibir, berbanding muka dalam bibir.
      const gap = (P.yFront - it.t * c + (P.Lh - it.t * s) * (s / c)) - P.yLi;
      check(`${label}: bibir tak menekan barang (ruang ${gap.toFixed(1)} mm)`, gap > 1);
      check(`${label}: tak tumbang ke belakang (jarak ${b.derived.rearMargin.toFixed(0)} mm)`, b.derived.rearMargin >= 0.08 * it.h);
      check(`${label}: tiada amaran`, b.warnings.length === 0, JSON.stringify(b.warnings));
      check(`${label}: sandaran lebih rendah dari barang`, P.Hr * c < it.h * c);
    }
  }
}

console.log('easel mini');
const minDist = (pt, ring) => {
  let best = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b2 = ring[(i + 1) % ring.length];
    const dx = b2[0] - a[0];
    const dy = b2[1] - a[1];
    const u = Math.max(0, Math.min(1, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(pt[0] - a[0] - u * dx, pt[1] - a[1] - u * dy));
  }
  return best;
};
for (const raw of [
  {}, { item: 'frame' }, { diameter: 60 }, { diameter: 600 }, { angle: 65 }, { angle: 80 },
  { item: 'frame', frameW: 600, frameH: 60 }, { item: 'frame', frameW: 60, frameH: 600 },
  { material: 'mdf5' }, { material: 'custom', thickness: 10, kerf: 0.4 }, { itemT: 60 },
]) {
  const b = E.buildStand({ kind: 'easel', ...raw });
  const P = b.plan;
  const { s, c, z0, tw } = P;
  const t = b.params.thickness;
  const label = `easel ${JSON.stringify(raw).replace(/"/g, '')}`;
  const off = (pt) => (pt[0] * c) - (pt[1] - z0) * s;     // ke belakang + dari garis tengah kaki depan
  const sv = (pt) => (pt[0] * s) + (pt[1] - z0) * c;

  check(`${label}: 4 keping, outline sah`, b.panels.length === 4
    && [P.front, P.hook, P.rear].every((r) => selfHits(r) === 0 && E.area(r) > 0));
  const holes = b.panels[0].holes;
  const holesOk = holes.every((h) => selfHits(h) === 0 && E.area(h) > 0
    && h.every((pt) => inside(pt[0], pt[1], P.front) && minDist(pt, P.front) >= 3));
  const apart = holes.every((h, i) => holes.every((g, j) => i === j || h.every((pt) => !inside(pt[0], pt[1], g))));
  check(`${label}: ${holes.length} lubang di dalam kaki depan, >= 3 mm dari tepi, tak bertindih`, holesOk && apart);

  // Lubang cangkuk: lebar tw, panjang = tab + barb + 0.5; bahagian belakang cangkuk muat lubang.
  const hole = holes[holes.length - 1];
  const hb = bbox(hole);
  const behind = P.hook.filter((pt) => off(pt) > t / 2 - 1e-9);   // di belakang kaki depan
  const span = Math.max(...behind.map(sv)) - Math.min(...behind.map(sv));
  check(`${label}: lubang cangkuk ${tw.toFixed(2)} x ${(hb.y1 - hb.y0).toFixed(1)} mm, cangkuk boleh masuk dan turun`,
    near(hb.x1 - hb.x0, tw, 1e-9) && near(hb.y1 - hb.y0, P.Lt + P.barb + 0.5, 1e-9) && span <= hb.y1 - hb.y0 + 1e-9
    && near(hb.x0 + tw / 2, P.xh, 1e-9));
  check(`${label}: barb di bawah lubang (mengunci)`, Math.min(...behind.map(sv)) < P.bT - 1);

  // Sambungan kaki belakang: kaki depan dibelah dari atas, kaki belakang dari bawah, bertemu di Jm.
  const fSlot = P.front.filter((pt) => near(Math.abs(pt[0]), tw / 2, 1e-9));
  const rSlot = P.rear.filter((pt) => near(Math.abs(off(pt)), tw / 2, 1e-6));
  check(`${label}: sambungan kaki belakang separuh-separuh di ${P.Jm.toFixed(1)} mm`,
    fSlot.length === 4 && fSlot.filter((pt) => near(pt[1], P.Jm, 1e-9)).length === 2
    && rSlot.length === 4 && rSlot.filter((pt) => near(sv(pt), P.Jm, 1e-6)).length === 2
    && rSlot.filter((pt) => near(sv(pt), P.J0, 1e-6)).length === 2);

  // 3D: bahan kaki belakang dan cangkuk di dalam papan kaki depan hanya di slot / lubang.
  let clash = 0;
  const hw = Math.min(t, tw) / 2;
  for (const [ring, lo, hi] of [[P.rear, P.Jm, Infinity], [P.hook, P.bT, P.holeTop]]) {
    const bb = bbox(ring);
    for (let y = bb.x0; y <= bb.x1; y += 0.4) {
      for (let z = bb.y0 + 0.01; z <= bb.y1; z += 0.4) {
        if (!inside(y, z, ring)) continue;
        const pt = [y, z];
        if (Math.abs(off(pt)) < hw - 1e-3 && (sv(pt) < lo - 1e-3 || sv(pt) > hi + 1e-3)) clash++;
      }
    }
  }
  check(`${label}: keping tak bertindih dalam 3D`, clash === 0, `${clash} titik`);
  check(`${label}: cangkuk dan kaki belakang tak bertembung`, P.xh - t / 2 > t / 2 + 1);

  // Barang di bawah sambungan; kaki di meja; cangkuk tak cecah meja.
  check(`${label}: barang di bawah sambungan kaki belakang`, P.vFloor - P.itemDip + b.item.h <= P.J0 - 4 + 1e-9);
  check(`${label}: kaki depan dan belakang di meja, cangkuk tergantung`, near(z0 - (t / 2) * s, 0)
    && near(Math.min(...P.rear.map((pt) => pt[1])), 0) && Math.min(...P.hook.map((pt) => pt[1])) > 5);
  check(`${label}: tak tumbang ke belakang (jarak ${b.derived.rearMargin.toFixed(0)} mm)`, b.derived.rearMargin >= 0.08 * b.item.h);

  // Kerf: lubang dilukis lebih kecil kerf, outline lebih besar.
  const k = b.params.kerf;
  const ch = bbox(b.cutPanels[0].holes[b.cutPanels[0].holes.length - 1]);
  check(`${label}: kerf ${k}: lubang dilukis ${(tw - k).toFixed(2)} mm`, near(ch.x1 - ch.x0, tw - k, 1e-6));
}
for (const item of ['pinggan', 'frame']) {
  for (const pr of E.PRESETS[item]) {
    const b = E.buildStand({ kind: 'easel', ...E.presetPatch(item, pr.id) });
    // Besar: easel ~50 cm atas 3 mm diberi nasihat bahan 5 mm - itu sahaja yang dibenarkan.
    const other = b.warnings.filter((w) => !/guna bahan 5 mm/.test(w));
    check(`easel ${item} ${pr.name}: tiada amaran lain, cangkuk ${b.plan.Wcup.toFixed(1)} mm muat tebal ${b.item.t} mm`,
      other.length === 0 && (pr.id === 'besar' || b.warnings.length === 0) && b.plan.Wcup >= b.item.t / b.plan.c + 1,
      JSON.stringify(b.warnings));
  }
}
const be = E.buildStand({ kind: 'easel', qty: 2 });
const ep = E.cutPanelsFor(be);
const esvg = X.toSvg(ep, { title: 'Easel' });
const rings = ep.reduce((n, pn) => n + 1 + pn.holes.length, 0);
check(`easel: 2 set = 8 keping, ${rings} garisan potong dalam SVG`, ep.length === 8
  && (esvg.match(/ M /g) || []).length + (esvg.match(/d="M /g) || []).length === rings);
check('easel: nama fail', E.stemOf(be.params) === 'stand-pinggan-20cm-easel');

console.log('fail potong');
const b3 = E.buildStand({ qty: 3 });
const panels = E.cutPanelsFor(b3);
check('3 set = 6 keping', panels.length === 6);
const svg = X.toSvg(panels, { title: 'Stand Pinggan' });
check('SVG: 6 outline dalam lapisan potong merah', (svg.match(/ M /g) || []).length + (svg.match(/d="M /g) || []).length === 6
  && svg.includes('stroke="#ff0000"'));
const pdf = X.toPdf(panels, { title: 'Stand Pinggan' });
check('PDF sah', pdf.startsWith('%PDF-1.4') && pdf.trimEnd().endsWith('%%EOF'));
check('nama fail', E.stemOf(b3.params) === 'stand-pinggan-20cm-klasik'
  && E.stemOf(E.cleanParams({ item: 'frame', kind: 'minimal' })) === 'stand-frame-15x20cm-minimal');

console.log('tetapan rosak');
const junk = E.cleanParams({ kind: 'apa', item: 'cawan', diameter: 'besar', angle: 99, material: 'emas', fit: 5, qty: -3 });
check('jatuh ke biasa / dihadkan', junk.kind === 'klasik' && junk.item === 'pinggan' && junk.diameter === 200
  && junk.angle === 80 && junk.material === 'falcata3' && junk.fit === 0.6 && junk.qty === 1, JSON.stringify(junk));
const mdf = E.cleanParams({ material: 'mdf5', thickness: 9, kerf: 0.5 });
check('material bukan custom menetapkan tebal dan kerf', mdf.thickness === 5 && mdf.kerf === 0.26);
const cus = E.cleanParams({ material: 'custom', thickness: 4.5, kerf: 0.18 });
check('custom: tebal dan kerf sendiri', cus.thickness === 4.5 && cus.kerf === 0.18);

console.log(`\n${pass} lulus, ${fail} gagal`);
if (fail) process.exit(1);
