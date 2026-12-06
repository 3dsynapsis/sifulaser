// Box Maker 3D Print (bos, 6 Disember 2026): kotak asas untuk dicetak 3D, dinding SATU
// garisan sahaja - konsep "Super jimat" Tray Organizer - dengan penutup sarung.
//
// Kotak ialah dulang satu petak, dan penutup ialah satu lagi dulang satu petak yang
// sedikit lebih besar, diterbalikkan: dindingnya menyarung di LUAR dinding kotak. Jadi
// kedua-duanya dibina oleh penjana Tray yang sudah teruji (geom/tray3d.js): satu
// cangkerang manifold setiap satu, fail STL yang Bambu Studio terima tanpa amaran.
//
// Penutup sarung dipilih untuk dinding 0.45 mm kerana ia memegang dinding kotak dari
// luar: rim kotak yang lentur tak boleh melengkung keluar bila penutup terpasang.
// Penutup yang masuk ke DALAM kotak akan menolak dinding nipis itu keluar.
//
// Bucu: penutup sepusat dengan kotak - jejari dalam penutup = jejari luar kotak +
// kelonggaran - supaya kelonggaran sama rata sekeliling, termasuk di bucu.
//
// Saiz paling besar: isi padu cetak Bambu Lab A1, 256 x 256 x 256 mm (bos: "maximum
// size ... ialah saiz yang bulat A1"). Kotak siap bertutup tidak lebih 256 mm setiap
// arah; jadi setiap bahagian, dicetak sendiri, pun muat A1.
//
// Tiada "sifulaser" terbenam: lantai 0.8 mm terlalu nipis (Tray: tiada jenama di bawah
// 1.4 mm), dan atas penutup ialah muka yang dilihat. Jenama kekal dalam pengepala STL
// dan nama fail (/shared/brand.js).
//
// Tulen: tiada DOM. three.js dihantar masuk untuk buildBox3D, seperti tray3d.js.

import { buildTray3D, STRENGTHS } from './tray3d.js';

const SUPER = STRENGTHS.find((s) => s.id === 'superjimat');

export const BOX3D = {
  wallT: SUPER.wallT,      // 0.45: satu garisan nozzle 0.4 (lihat STRENGTHS dalam tray3d.js)
  floorT: SUPER.floorT,    // 0.8: 4 lapisan 0.2
  clear: 0.25,             // kelonggaran penutup, setiap sisi
  bed: 256,                // Bambu Lab A1: 256 x 256 x 256
  minInner: 10,            // ruang dalam paling kecil, setiap arah
  filletMax: 19,           // jejari bucu dalam kotak; penutup + 0.7 masih bawah had 20 tray3d
  tallWarn: 100,           // dinding 0.45 lebih tinggi dari ini mula bergoyang semasa cetak
  lidMin: 5,
  lidMax: 40,
};

export const KINDS = [
  { id: 'kotak', name: 'Kotak bertutup' },
  { id: 'almari', name: 'Almari laci' },
];

export const DEFAULTS = {
  kind: 'kotak',           // 'kotak' bertutup, atau 'almari' laci (bos, 6 Dis 2026)
  measure: 'inside',       // 'inside': ruang untuk barang; 'outside': kotak siap bertutup
  length: 100,
  width: 70,
  height: 50,
  lid: true,
  lidDepth: null,          // null: ikut tinggi kotak (lidDepthFor)
  fillet: 4,
  colour: 'putih',
  drawers: 3,              // almari: bilangan laci
};

// Saiz cepat (bos, 6 Dis 2026): "sederhana tu ialah satu jengkal, kecil ialah separuh
// jengkal, kalau besar tu maksudnya ialah 2 jengkal budak" - supaya budak mudah faham.
// Jengkal tangan BUDAK, diukur bos: 10 cm. Jengkal ialah ukuran LUAR (benda yang
// dipegang): panjang kotak, lebar dan tinggi almari. Nisbah kotak 10 : 7 : 5 (macam kotak
// lalai). Bahagian yang dicetak setiap saiz tidak lebih tinggi dari BOX3D.tallWarn, jadi
// tiada amaran goyang: kotak besar 10 cm tinggi, almari paling dalam 10 cm (dalam almari
// ialah tinggi cetakan, kerana rumah dicetak terlentang).
export const JENGKAL = 100;
export const PRESETS = [
  { id: 'kecil', name: 'Kecil', span: '½ jengkal',
    kotak: { length: 50, width: 35, height: 25 }, almari: { length: 50, width: 40, height: 50, drawers: 2 } },
  { id: 'sederhana', name: 'Sederhana', span: '1 jengkal',
    kotak: { length: 100, width: 70, height: 50 }, almari: { length: 100, width: 80, height: 100, drawers: 3 } },
  { id: 'besar', name: 'Besar', span: '2 jengkal',
    kotak: { length: 200, width: 140, height: 100 }, almari: { length: 200, width: 100, height: 200, drawers: 4 } },
];

/** Tetapan untuk satu saiz cepat. Kotak: ukuran luar, dalam penutup ikut tinggi semula. */
export function presetPatch(id, kind) {
  const pr = PRESETS.find((x) => x.id === id);
  if (!pr) return {};
  return kind === 'almari' ? { ...pr.almari } : { measure: 'outside', lidDepth: null, ...pr.kotak };
}

/** Saiz cepat yang sepadan dengan pelan ini (ukuran luar siap), atau null kalau saiz sendiri. */
export function presetOf(plan, kind) {
  const c = plan.closed;
  const hit = PRESETS.find((pr) => {
    const d = kind === 'almari' ? pr.almari : pr.kotak;
    return ['length', 'width', 'height'].every((k) => Math.abs(c[k] - d[k]) < 0.05);
  });
  return hit ? hit.id : null;
}

/** Almari laci: had dan kelonggaran. */
export const ALMARI = {
  min: 40,                 // setiap ukuran luar paling kecil
  drawersMax: 8,
  bayMin: 15,              // tinggi ruang setiap laci paling kecil
  clear: 0.3,              // laci dalam ruangnya: setiap sisi, dan atas (laci duduk atas para)
  backGap: 0.5,            // ruang di belakang laci
  drawerFillet: 3,         // bucu laci dilihat dari atas
  fin: { thick: 2.4, out: 6, overlap: 0.2 },   // pemegang sirip menegak di depan laci
};

export const COLOURS = [
  { id: 'putih', name: 'Putih', hex: '#f4f4f1' },
  { id: 'hitam', name: 'Hitam', hex: '#2a2b2e' },
  { id: 'kelabu', name: 'Kelabu', hex: '#9aa0a6' },
  { id: 'merah', name: 'Merah', hex: '#d8342f' },
  { id: 'biru', name: 'Biru', hex: '#2f6fd1' },
  { id: 'hijau', name: 'Hijau', hex: '#3d9a5a' },
  { id: 'kuning', name: 'Kuning', hex: '#f1c232' },
  { id: 'pink', name: 'Pink', hex: '#ec8fb5' },
];
export const colourOf = (id) => COLOURS.find((c) => c.id === id) || COLOURS[0];

const r2 = (v) => Math.round(v * 100) / 100;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const num = (v, fallback) => {
  const n = typeof v === 'number' ? v : parseFloat(v);
  return Number.isFinite(n) ? n : fallback;
};

/** Dalam penutup sarung yang ikut tinggi kotak: suku tingginya, 8 hingga 25 mm. */
export const lidDepthFor = (boxH) => clamp(Math.round(boxH * 0.25), 8, 25);

/** Tebal tambahan setiap sisi bila penutup menyarung: kelonggaran + dinding penutup. */
export const lidGrow = () => BOX3D.clear + BOX3D.wallT;

/**
 * Ruang dalam paling besar, mm: kotak siap bertutup tidak lebih 256 x 256 x 256, saiz
 * A1. Tapak penutup menambah 0.8 mm di atas kotak.
 */
export function maxInner(lid = true) {
  const side = BOX3D.bed - 2 * BOX3D.wallT - (lid ? 2 * lidGrow() : 0);
  return { length: r2(side), width: r2(side), height: r2(BOX3D.bed - BOX3D.floorT - (lid ? BOX3D.floorT : 0)) };
}

/** Satu set tetapan yang selamat: setiap nilai disemak, yang rosak jatuh ke lalai. */
export function cleanBox(raw = {}) {
  const p = { ...DEFAULTS };
  p.measure = raw.measure === 'outside' ? 'outside' : 'inside';
  p.lid = raw.lid !== false;
  for (const k of ['length', 'width', 'height']) p[k] = r2(Math.max(1, num(raw[k], DEFAULTS[k])));
  p.lidDepth = raw.lidDepth == null || raw.lidDepth === '' ? null : r2(clamp(num(raw.lidDepth, 15), BOX3D.lidMin, BOX3D.lidMax));
  p.fillet = r2(clamp(num(raw.fillet, DEFAULTS.fillet), 0, BOX3D.filletMax));
  p.colour = colourOf(raw.colour).id;
  p.kind = raw.kind === 'almari' ? 'almari' : 'kotak';
  const n = Math.round(num(raw.drawers, DEFAULTS.drawers));
  p.drawers = clamp(Number.isFinite(n) ? n : DEFAULTS.drawers, 1, ALMARI.drawersMax);
  return p;
}

/**
 * Semua saiz satu kotak.
 *
 * @param raw tetapan (cleanBox membersihkannya)
 * @returns { p, inner: { length, width, height }, box: { length, width, height, fillet },
 *            lid: { length, width, height, fillet, depth } | null,
 *            closed: { length, width, height }, clamped: [nama], tall, fits }
 *   box dan lid ialah ukuran LUAR setiap bahagian seperti dicetak (tapak di bawah);
 *   closed ialah kotak siap bertutup.
 */
export function planBox(raw = {}) {
  const p = cleanBox(raw);
  const { wallT: t, floorT: f } = BOX3D;
  const grow = p.lid ? lidGrow() : 0;
  const lidTop = p.lid ? f : 0;
  // Ruang dalam yang diminta, dari mana-mana cara ukuran ditaip.
  let inL = p.measure === 'inside' ? p.length : p.length - 2 * (t + grow);
  let inW = p.measure === 'inside' ? p.width : p.width - 2 * (t + grow);
  let inH = p.measure === 'inside' ? p.height : p.height - f - lidTop;
  const max = maxInner(p.lid);
  const clamped = [];
  const keep = (v, key) => {
    const c = r2(clamp(v, BOX3D.minInner, max[key]));
    if (Math.abs(c - v) > 0.005) clamped.push(key);
    return c;
  };
  inL = keep(inL, 'length');
  inW = keep(inW, 'width');
  inH = keep(inH, 'height');
  const box = {
    length: r2(inL + 2 * t), width: r2(inW + 2 * t), height: r2(inH + f),
    fillet: r2(Math.min(p.fillet, Math.min(inL, inW) / 2 - 0.5)),
  };
  let lid = null;
  if (p.lid) {
    const depth = r2(clamp(p.lidDepth ?? lidDepthFor(box.height), BOX3D.lidMin, Math.min(BOX3D.lidMax, box.height - 2)));
    lid = {
      length: r2(box.length + 2 * grow), width: r2(box.width + 2 * grow), height: r2(depth + f),
      // Sepusat dengan bucu luar kotak (jejari luar = fillet + dinding) + kelonggaran.
      fillet: box.fillet > 0 ? r2(box.fillet + t + BOX3D.clear) : 0,
      depth,
    };
  }
  const closed = lid
    ? { length: lid.length, width: lid.width, height: r2(box.height + f) }
    : { length: box.length, width: box.width, height: box.height };
  const fits = Math.max(closed.length, closed.width, closed.height) <= BOX3D.bed + 1e-6;
  return {
    p,
    inner: { length: inL, width: inW, height: inH },
    box,
    lid,
    closed,
    clamped,
    tall: box.height > BOX3D.tallWarn,
    fits,
  };
}

/** Tetapan untuk penjana Tray: satu petak, dinding dan lantai Super jimat, tiada kaki. */
const trayInput = (part) => ({
  length: part.length,
  width: part.width,
  height: part.height,
  wallT: BOX3D.wallT,
  floorT: BOX3D.floorT,
  fillet: part.fillet,
  cols: [1],
  rows: [1],
  layout: null,
  stack: false,
  printer: 'bambu-a1',
});

/**
 * Jasad kotak dan penutup, setiap satu menghadap seperti dicetak: tapak di z = 0,
 * bukaan ke atas. Penutup dicetak terbalik (atasnya di katil) dan diterbalikkan
 * untuk dipasang.
 * @returns { plan, box: hasil buildTray3D, lid: hasil buildTray3D | null, grams }
 */
export function buildBox3D(raw, THREE) {
  const plan = planBox(raw);
  const box = buildTray3D(trayInput(plan.box), THREE, { brand: false });
  const lid = plan.lid ? buildTray3D(trayInput(plan.lid), THREE, { brand: false }) : null;
  const grams = box.derived.gramsPLA + (lid ? lid.derived.gramsPLA : 0);
  return { kind: 'kotak', plan, box, lid, grams };
}

/** Nama fail: kotak-100x70x50 (ruang dalam). */
export const stemOf = (plan) => `kotak-${Math.round(plan.inner.length)}x${Math.round(plan.inner.width)}x${Math.round(plan.inner.height)}`;

// ---- almari laci (bos, 6 Disember 2026: "masukkan option untuk box almari laci juga") ----
//
// Rumah almari dicetak TERLENTANG: belakangnya di katil, bukaan depan ke atas. Jadi ia
// ialah dulang Tray dengan baris sebanyak laci - para antara laci ialah pembahagi - dan
// tiada apa yang tergantung semasa dicetak. Dinding, para dan belakang satu garisan
// macam kotak. Bucu rumah tajam (fillet 0): ruang laci mesti segi empat tepat supaya
// laci segi empat masuk sampai ke bucu.
//
// Laci: kotak terbuka satu petak, dicetak bukaan ke atas, longgar ALMARI.clear setiap
// sisi dan di atas (ia duduk atas para di bawahnya), dan ALMARI.backGap dari belakang.
// Pemegang: sirip menegak di tengah depan, setinggi laci - dicetak terus dari katil, tiada
// overhang, dan dipicit dengan dua jari. Sirip ialah jasad kecil sendiri yang masuk
// ALMARI.fin.overlap ke dalam dinding depan; slicer mencantumkannya.

/** Saiz almari laci: rumah, setiap ruang laci, dan laci. Ukuran luar, mm. */
export function planAlmari(raw = {}) {
  const p = cleanBox(raw);
  const { wallT: t, floorT: f } = BOX3D;
  const clamped = [];
  const keep = (v, lo, hi, key) => {
    const c = r2(clamp(v, lo, hi));
    if (Math.abs(c - v) > 0.005) clamped.push(key);
    return c;
  };
  const W = keep(p.length, ALMARI.min, BOX3D.bed, 'length');
  const D = keep(p.width, ALMARI.min, BOX3D.bed, 'width');
  const H = keep(p.height, ALMARI.min, BOX3D.bed, 'height');
  // Laci sebanyak yang muat dengan ruang sekurang-kurangnya ALMARI.bayMin setiap satu.
  const fitN = Math.max(1, Math.floor((H - 2 * t + t) / (ALMARI.bayMin + t)));
  const n = Math.min(p.drawers, fitN);
  if (n < p.drawers) clamped.push('drawers');
  const bayH = r2((H - 2 * t - (n - 1) * t) / n);
  const bayW = r2(W - 2 * t);
  const drawer = {
    length: r2(bayW - 2 * ALMARI.clear),
    width: r2(D - f - ALMARI.backGap),
    height: r2(bayH - ALMARI.clear),
    fillet: ALMARI.drawerFillet,
  };
  return {
    p: { ...p, length: W, width: D, height: H, drawers: n },
    // Rumah seperti dicetak: x lebar, y tinggi almari, z dalam (belakang di bawah).
    carcass: { length: W, width: H, height: D },
    bay: { width: bayW, height: bayH, depth: r2(D - f) },
    drawer,
    drawers: n,
    closed: { length: W, width: D, height: H },
    clamped,
    fits: Math.max(W, D, H) <= BOX3D.bed + 1e-6,
    tall: D > BOX3D.tallWarn,
  };
}

/** Segi empat tepat pepejal sebagai segitiga (keluar ke luar), dari (x0,y0,z0) ke (x1,y1,z1). */
export function boxTriangles(x0, y0, z0, x1, y1, z1) {
  const v = [
    [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
    [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
  ];
  const quads = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  const out = [];
  for (const [a, b, c, d] of quads) out.push(...v[a], ...v[b], ...v[c], ...v[a], ...v[c], ...v[d]);
  return out;
}

/** Pemegang sirip satu laci, dalam koordinat laci seperti dicetak (depan di y = 0). */
export function finTriangles(drawer) {
  const { thick, out, overlap } = ALMARI.fin;
  const cx = drawer.length / 2;
  return boxTriangles(cx - thick / 2, -out, 0, cx + thick / 2, overlap, drawer.height);
}

/**
 * Jasad almari laci: rumah (terlentang seperti dicetak) dan SATU laci (dicetak sebanyak
 * bilangan laci). Kedua-duanya hasil buildTray3D; mesh laci termasuk siripnya.
 * @returns { kind: 'almari', plan, carcass, drawer, grams }
 */
export function buildAlmari3D(raw, THREE) {
  const plan = planAlmari(raw);
  const carcass = buildTray3D({
    length: plan.carcass.length,
    width: plan.carcass.width,
    height: plan.carcass.height,
    wallT: BOX3D.wallT,
    floorT: BOX3D.floorT,
    fillet: 0,
    cols: [1],
    rows: Array.from({ length: plan.drawers }, () => 1),
    layout: null,
    dividerHeight: 100,
    minCellPrint: 3,
    stack: false,
    printer: 'bambu-a1',
  }, THREE, { brand: false });
  const drawer = buildTray3D(trayInput(plan.drawer), THREE, { brand: false });
  const fin = finTriangles(plan.drawer);
  const mesh = new Float32Array(drawer.mesh.length + fin.length);
  mesh.set(drawer.mesh);
  mesh.set(fin, drawer.mesh.length);
  drawer.mesh = mesh;
  const { thick, out } = ALMARI.fin;
  const finGrams = ((thick * out * plan.drawer.height) / 1000) * 1.24;
  const drawerGrams = drawer.derived.gramsPLA + finGrams;
  return {
    kind: 'almari',
    plan,
    carcass,
    drawer,
    drawerGrams,
    grams: carcass.derived.gramsPLA + plan.drawers * drawerGrams,
  };
}

/** Nama fail almari: almari-120x100x120-3laci (ukuran luar). */
export const almariStem = (plan) => `almari-${Math.round(plan.closed.length)}x${Math.round(plan.closed.width)}x${Math.round(plan.closed.height)}-${plan.drawers}laci`;
