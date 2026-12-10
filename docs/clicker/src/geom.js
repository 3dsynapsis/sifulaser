// Fidget Clicker (bos, 11 Disember 2026) - geometri base dan keycap nama.
//
// Reka bentuk SifuLaser sendiri, BUKAN salinan mana-mana model MakerWorld. Yang
// diikut hanyalah ukuran piawai suis papan kekunci jenis MX (lubang plat 14 mm,
// plat 1.5 mm, stem palang 4 x 1.17 mm) supaya suis biasa yang dibeli di
// Shopee terus muat.
//
//   KEYCAP (dicetak tegak, huruf di atas)        BASE (dicetak tegak)
//        ___________   <- huruf timbul 1 mm          _                         _
//       |  _______  |  <- bumbung 2 mm              | |  bibir hingga 16 mm   | |
//       | |  |+|  | |  <- skirt 4 mm + stem         | |_____ plat 1.5 mm ____| |
//       |_|  |_|  |_|                               |  [poket 15.6 untuk klip] |
//                                                   |__ lantai + "sifulaser" __|
//
// Semua jasad ialah prisma (bentuk 2D diekstrud) yang bersentuhan atau
// bertindih sedikit - slicer menyatukannya ikut lapisan, jadi tiada boolean
// mesh. Segitiga dipulangkan sebagai tatasusunan rata [x, y, z] x 3 setiap
// segitiga, sama seperti trianglesToStl() Tray.
//
// Tulen: tiada DOM. THREE dan fon dihantar masuk, jadi boleh diuji dalam node
// (scripts/test-clicker.mjs).

import { debossPlan, debossFace } from '../../shared/deboss.js';

export const CLICKER = {
  pitch: 20.5,     // jarak tengah ke tengah slot
  cap: 18.4,       // lebar keycap
  capR: 3.6,       // jejari bucu keycap
  gap: 0.7,        // ruang keycap ke bibir base
  rimT: 1.8,       // tebal bibir base
  baseR: 5,        // jejari bucu luar base
  floor: 1.4,      // lantai base (tulisan sifulaser 0.6 mm di bawahnya)
  plateZ: 8.8,     // bawah plat suis
  plateT: 1.5,     // plat suis piawai MX
  top: 16,         // atas bibir base
  pocket: 15.6,    // poket bawah plat: ruang klip suis
  rest: 6.8,       // bawah keycap di atas plat bila tidak ditekan (pratonton)
  skirtH: 4,       // skirt keycap
  roofT: 2,        // bumbung keycap
  wall: 1.1,       // dinding skirt
  letterH: 1,      // huruf timbul
  letterCap: 11,   // tinggi huruf
  stemD: 5.6,      // garis pusat stem keycap
  ear: { len: 10, w: 9, t: 4, hole: 3.6, overlap: 2 },
  maxLetters: 10,
  maxNames: 4,
  bed: 256,        // Bambu Lab A1
};

// Kelonggaran suis: lubang plat (mm) dan palang stem keycap (panjang x lebar).
export const FITS = {
  ketat: { hole: 13.9, crossL: 4.05, crossW: 1.25, label: 'Ketat' },
  biasa: { hole: 14.0, crossL: 4.1, crossW: 1.35, label: 'Biasa' },
  longgar: { hole: 14.1, crossL: 4.2, crossW: 1.45, label: 'Longgar' },
};

const ARC = 8; // segmen setiap bucu bulat

/** Segi empat bucu bulat, CCW, berpusat di (cx, cy). */
export function rrect(w, h, r, cx = 0, cy = 0, seg = ARC) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  if (r === 0) {
    return [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]];
  }
  const pts = [];
  const corners = [[w / 2 - r, -h / 2 + r, -Math.PI / 2], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, Math.PI / 2], [-w / 2 + r, -h / 2 + r, Math.PI]];
  for (const [x, y, a0] of corners) {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2);
      pts.push([cx + x + r * Math.cos(a), cy + y + r * Math.sin(a)]);
    }
  }
  return pts;
}

export function circle(r, cx = 0, cy = 0, seg = 32) {
  const pts = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

/** Palang stem MX, 12 bucu. */
export function cross(L, W) {
  const a = L / 2, b = W / 2;
  return [[b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b], [-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b]];
}

const area2 = (p) => {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s;
};

function toShape(THREE, outer, holes = []) {
  const o = area2(outer) < 0 ? [...outer].reverse() : outer;
  const s = new THREE.Shape(o.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) {
    const hh = area2(h) > 0 ? [...h].reverse() : h;
    s.holes.push(new THREE.Path(hh.map(([x, y]) => new THREE.Vector2(x, y))));
  }
  return s;
}

/** Ekstrud bentuk THREE dari z0 ke z1; pulangkan segitiga rata. */
export function extrude(THREE, shapes, z0, z1, out = [], dx = 0, dy = 0) {
  const g = new THREE.ExtrudeGeometry(shapes, { depth: z1 - z0, bevelEnabled: false, curveSegments: 6 });
  const p = g.attributes.position.array;
  if (g.index) {
    const ix = g.index.array;
    for (let i = 0; i < ix.length; i++) out.push(p[ix[i] * 3] + dx, p[ix[i] * 3 + 1] + dy, p[ix[i] * 3 + 2] + z0);
  } else {
    for (let i = 0; i < p.length; i += 3) out.push(p[i] + dx, p[i + 1] + dy, p[i + 2] + z0);
  }
  g.dispose();
  return out;
}

const prism = (THREE, outer, holes, z0, z1, out) => extrude(THREE, [toShape(THREE, outer, holes)], z0, z1, out);

/** Saiz luar base untuk n slot. */
export function baseSize(n) {
  const C = CLICKER;
  return {
    L: n * C.pitch - (C.pitch - C.cap) + 2 * C.gap + 2 * C.rimT,
    D: C.cap + 2 * C.gap + 2 * C.rimT,
  };
}

/** Pusat x setiap slot. */
export const slotX = (n) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * CLICKER.pitch);

/**
 * Base n slot, berpusat di (0, 0), z dari 0. { tris, L, D, H, deboss }.
 * opts.fit: 'ketat' | 'biasa' | 'longgar'; opts.ear: telinga rantai kunci.
 */
export function buildBase(THREE, n, opts = {}) {
  const C = CLICKER;
  const fit = FITS[opts.fit] || FITS.biasa;
  const ear = opts.ear !== false;
  const { L, D } = baseSize(n);
  const xs = slotX(n);
  const outer = rrect(L, D, C.baseR);
  const tris = [];

  // Lantai: muka bawah dengan "sifulaser" terbenam bila muat.
  const push = (a, b, c) => tris.push(...a, ...b, ...c);
  let plan = debossPlan({ x0: -L / 2 + 3, y0: -D / 2 + 3, x1: L / 2 - 3, y1: D / 2 - 3 });
  if (plan && !debossFace(outer, plan, push)) plan = null;
  if (!plan) {
    for (let i = 1; i < outer.length - 1; i++) push([...outer[0], 0], [...outer[i + 1], 0], [...outer[i], 0]);
  }
  for (let i = 1; i < outer.length - 1; i++) push([...outer[0], C.floor], [...outer[i], C.floor], [...outer[i + 1], C.floor]);
  for (let i = 0; i < outer.length; i++) {
    const a = outer[i], b = outer[(i + 1) % outer.length];
    push([...a, 0], [...b, 0], [...b, C.floor]);
    push([...a, 0], [...b, C.floor], [...a, C.floor]);
  }

  // Poket di bawah plat (klip dan kaki suis), plat dengan lubang 14 mm, bibir.
  const plateTop = C.plateZ + C.plateT;
  prism(THREE, outer, xs.map((x) => rrect(C.pocket, C.pocket, 0.6, x, 0)), C.floor, C.plateZ, tris);
  prism(THREE, outer, xs.map((x) => rrect(fit.hole, fit.hole, 0.5, x, 0)), C.plateZ, plateTop, tris);
  prism(THREE, outer, [rrect(L - 2 * C.rimT, D - 2 * C.rimT, C.baseR - C.rimT)], plateTop, C.top, tris);

  // Telinga rantai kunci di hujung kiri, bertindih 2 mm ke dalam dinding pejal.
  if (ear) {
    const E = C.ear;
    const xIn = -L / 2 + E.overlap, xOut = -L / 2 - (E.len - E.overlap);
    const r = E.w / 2, cx = xOut + r;
    const pts = [[xIn, -r], [xIn, r]];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI / 2 + (i / 16) * Math.PI;
      pts.push([cx + r * Math.cos(a), r * Math.sin(a)]);
    }
    prism(THREE, pts, [circle(E.hole / 2, cx, 0, 24)], 0, E.t, tris);
  }

  return { tris, L, D, H: C.top, earLen: ear ? C.ear.len - C.ear.overlap : 0, deboss: Boolean(plan) };
}

/**
 * Keycap berpusat di (0, 0), z dari 0. { body, letter } - dua jasad untuk dua
 * warna. `glyph` ialah senarai THREE.Shape huruf (glyphShapes) atau kosong.
 */
export function buildKeycap(THREE, glyph, opts = {}) {
  const C = CLICKER;
  const fit = FITS[opts.fit] || FITS.biasa;
  const body = [];
  const inner = C.cap - 2 * C.wall;
  prism(THREE, rrect(C.cap, C.cap, C.capR), [rrect(inner, inner, C.capR - C.wall)], 0, C.skirtH, body);
  prism(THREE, circle(C.stemD / 2), [cross(fit.crossL, fit.crossW)], 0, C.skirtH + 0.2, body);
  prism(THREE, rrect(C.cap, C.cap, C.capR), [], C.skirtH, C.skirtH + C.roofT, body);
  const letter = [];
  const z = C.skirtH + C.roofT;
  if (glyph && glyph.length) extrude(THREE, glyph, z, z + C.letterH, letter);
  return { body, letter, H: z + C.letterH };
}

// ---- Huruf -----------------------------------------------------------------

/** Bintang 5 bucu dan hati, untuk butang ★ ♥ (tiada dalam fon). */
function symbolShape(THREE, ch, size) {
  if (ch === '★') {
    const R = size * 0.62, r = R * 0.45, pts = [];
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r : R;
      pts.push([rr * Math.cos(a), rr * Math.sin(a) - R * 0.1]);
    }
    return [toShape(THREE, pts)];
  }
  if (ch === '♥') {
    const s = size / 11, pts = [];
    for (let i = 0; i < 64; i++) {
      const t = (i / 64) * Math.PI * 2;
      const x = 16 * Math.sin(t) ** 3;
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      pts.push([x * s * 0.42, y * s * 0.42 + 0.5 * s]);
    }
    return [toShape(THREE, pts)];
  }
  return null;
}

export const SYMBOLS = ['★', '♥'];

/** Huruf yang dibenarkan: A-Z, 0-9, ★ ♥. Huruf kecil jadi besar. */
export function cleanName(s) {
  return [...String(s || '').toUpperCase()].filter((c) => /[A-Z0-9]/.test(c) || SYMBOLS.includes(c)).slice(0, CLICKER.maxLetters).join('');
}

/**
 * Bentuk THREE bagi satu huruf dari fon opentype, tinggi huruf besar `cap` mm,
 * berpusat di (0, 0). Fon TrueType: kontur luar ikut jam (y ke atas).
 */
export function glyphShapes(THREE, font, ch, cap = CLICKER.letterCap) {
  const sym = symbolShape(THREE, ch, cap);
  if (sym) return sym;
  if (!font) return [];
  const g = font.charToGlyph(ch);
  if (!g || !g.path || !g.path.commands.length) return [];
  const capUnits = (font.tables.os2 && font.tables.os2.sCapHeight) || font.charToGlyph('H').getBoundingBox().y2;
  const k = cap / capUnits;
  const sp = new THREE.ShapePath();
  for (const c of g.path.commands) {
    if (c.type === 'M') sp.moveTo(c.x * k, c.y * k);
    else if (c.type === 'L') sp.lineTo(c.x * k, c.y * k);
    else if (c.type === 'Q') sp.quadraticCurveTo(c.x1 * k, c.y1 * k, c.x * k, c.y * k);
    else if (c.type === 'C') sp.bezierCurveTo(c.x1 * k, c.y1 * k, c.x2 * k, c.y2 * k, c.x * k, c.y * k);
  }
  // TrueType: kontur luar ikut jam, jadi toShapes(false). Diuji dengan A, B, O, 8
  // (lubang dalam huruf kekal lubang) dalam scripts/test-clicker.mjs.
  const shapes = sp.toShapes(false);
  // Pusatkan ikut kotak sempadan.
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of shapes) for (const p of s.getPoints()) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const move = (path) => { for (const c of path.curves) for (const key of ['v0', 'v1', 'v2', 'v3']) if (c[key]) c[key].set(c[key].x - cx, c[key].y - cy); };
  for (const s of shapes) { move(s); s.holes.forEach(move); }
  // Huruf lebar (M, W) dikecilkan supaya muat atas keycap dengan tepi 2.6 mm.
  const maxW = CLICKER.cap - 2 * 2.6;
  if (x1 - x0 > maxW) {
    const f = maxW / (x1 - x0);
    const scale = (path) => { for (const c of path.curves) for (const key of ['v0', 'v1', 'v2', 'v3']) if (c[key]) c[key].multiplyScalar(f); };
    for (const s of shapes) { scale(s); s.holes.forEach(scale); }
  }
  return shapes;
}

// ---- Susunan atas katil ----------------------------------------------------

/**
 * Susun setiap nama: base, dan di bawahnya keycap sebaris dengan slotnya.
 * Pulangkan { items: [{ kind, name, i, ch, x, y }], w, h, fits }. Koordinat
 * berpusat di tengah katil.
 */
export function layoutPlate(names) {
  const C = CLICKER;
  const rowGap = 5, nameGap = 8;
  const rows = names.map((nm) => {
    const n = [...nm].length;
    const { L, D } = baseSize(n);
    return { nm, n, L, D, h: D + rowGap + C.cap };
  });
  const H = rows.reduce((a, r) => a + r.h, 0) + nameGap * Math.max(0, rows.length - 1);
  const earLen = C.ear.len - C.ear.overlap;
  const W = rows.reduce((a, r) => Math.max(a, r.L + earLen), 0);
  const items = [];
  let top = H / 2;
  for (const r of rows) {
    const shift = earLen / 2; // telinga di kiri: anjak kanan supaya seimbang
    const by = top - r.D / 2;
    items.push({ kind: 'base', name: r.nm, n: r.n, x: shift, y: by });
    const ky = top - r.D - rowGap - C.cap / 2;
    [...r.nm].forEach((ch, i) => items.push({ kind: 'cap', name: r.nm, i, ch, x: shift + slotX(r.n)[i], y: ky }));
    top -= r.h + nameGap;
  }
  return { items, w: W, h: H, fits: W <= C.bed - 10 && H <= C.bed - 10 };
}
