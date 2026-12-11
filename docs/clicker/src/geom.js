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
// Setiap jasad dibina muka demi muka sebagai satu cangkerang manifold (lihat
// face/wall di bawah) - tiada boolean mesh. Telinga rantai dan huruf ialah
// jasad berasingan (part sendiri dalam 3MF). Segitiga dipulangkan sebagai tatasusunan rata [x, y, z] x 3 setiap
// segitiga, sama seperti trianglesToStl() Tray.
//
// Tulen: tiada DOM. THREE dan fon dihantar masuk, jadi boleh diuji dalam node
// (scripts/test-clicker.mjs).


export const CLICKER = {
  pitch: 20.5,     // jarak tengah ke tengah slot
  cap: 18.4,       // lebar keycap
  capR: 3.6,       // jejari bucu keycap
  gap: 0.5,        // ruang keycap ke dinding cawan (0.7 dulu; 0.5 beri dinding pemisah 1.1 mm)
  rimT: 1.8,       // tebal bibir base
  baseR: 5,        // jejari bucu luar base
  // Bos 11 Dis 2026: tulisan "sifulaser" TIDAK perlu di bawah base clicker (berbeza
  // daripada Plak Box / Tray). Jadi lantai boleh nipis dan ada lubang tolak suis.
  floor: 1,        // lantai base, 5 lapisan
  plateZ: 8,       // bawah plat suis: ruang 7 mm untuk badan suis 3.5 + kaki 3.3
  pushHole: 4,     // lubang tolak suis di bawah setiap slot (cucuk pen dari bawah)
  plateT: 1.5,     // plat suis piawai MX
  // Atas bibir base: bawah keycap (plat + 6.8) masuk 1.4 mm ke dalam bibir supaya
  // badan suis tidak nampak (cetakan bos 11 Dis 2026). Keycap kekal dicetak tegak
  // dengan huruf timbul (pilihan A bos), jadi base ~17.7 mm, bukan 16 seperti asal.
  // Bos 11 Dis 2026 (pilihan 2): 16.5 mm - bibir 0.2 mm atas bawah keycap
  // (plat + 6.8 = 16.3), celah suis hampir tidak nampak. 17.7 menyorok penuh
  // tetapi terlalu tinggi berbanding base asal 16 mm.
  top: 16.5,
  ceilInner: 12.4, // siling dalam keycap: serong 45 darjah dari dinding skirt ke petak ini
  // Bawah plat: ruang 14 mm sama dengan lubang (dinding lurus, tiada tepi
  // terjulur) + takuk kecil di tengah setiap sisi untuk klip suis. Siling takuk
  // ialah jambatan pendek. (Versi pertama: poket 15.6 mm keliling - tepi lubang
  // terjulur 0.8 mm atas udara dan berjuntai jadi gelung, cetakan bos 11 Dis 2026.)
  notchW: 6,       // lebar takuk klip
  notchD: 1,       // dalam takuk klip (klip MX terkeluar ~0.5 mm)
  rest: 6.8,       // bawah keycap di atas plat bila tidak ditekan (pratonton)
  skirtH: 4,       // skirt keycap
  roofT: 2,        // bumbung keycap
  wall: 1.1,       // dinding skirt
  letterH: 1,      // huruf timbul
  letterCap: 10.5, // tinggi huruf
  capTaper: 0.2,   // sisi keycap tirus sedikit (setiap sisi, bawah ke bahu)
  capFillet: 2,    // lengkung tepi atas keycap - rupa "chunky" (bos, 11 Dis 2026)
  letterEdge: 0.4, // ruang huruf ke tepi permukaan rata atas
  stemD: 5.6,      // garis pusat stem keycap
  ear: { len: 10, w: 9, t: 4, hole: 3.6, overlap: 2 },
  maxLetters: 10,
  maxNames: 4,
  bed: 256,        // Bambu Lab A1
};

// Kelonggaran suis: lubang plat (mm) dan palang stem keycap (panjang x lebar).
export const FITS = {
  // Lubang dilonggarkan 0.15 mm (bos 11 Dis 2026: suis ketat masuk base cetakan
  // pertama). Klip suis masih memegang kerana takuk 1 mm.
  ketat: { hole: 14.05, crossL: 4.05, crossW: 1.25, label: 'Ketat' },
  biasa: { hole: 14.15, crossL: 4.1, crossW: 1.35, label: 'Biasa' },
  longgar: { hole: 14.25, crossL: 4.2, crossW: 1.45, label: 'Longgar' },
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

// ---- Jasad tertutup tanpa boolean --------------------------------------------
//
// Setiap jasad dibina muka demi muka: muka mendatar (bentuk dengan lubang,
// dipecah segitiga oleh earcut tanpa bucu baharu) dan dinding tegak dari
// poligon yang SAMA. Jadi setiap tepi dikongsi tepat dua segitiga dan arah
// normal sentiasa keluar - Bambu Studio tidak melaporkan "non-manifold edges"
// atau "reversed faces". (Versi pertama menindih beberapa prisma; Bambu
// melaporkan 167 tepi non-manifold, 11 Dis 2026.)

const ccw = (p) => (area2(p) < 0 ? [...p].reverse() : p);

/**
 * Bersihkan kontur fon: buang bucu yang terlalu rapat (< 1 mikron; Sniglet
 * menutup kontur dengan titik akhir yang hampir, bukan tepat, sama dengan
 * titik mula) dan bucu tengah yang segaris (garis lurus dipecah-pecah). Kedua-
 * duanya membuat earcut mengeluarkan segitiga luas sifar - "H" dan "D" Sniglet
 * jadi non-manifold sebelum ini (11 Dis 2026).
 */
function clean(p, eps = 1e-3) {
  let out = [];
  for (const q of p) {
    const last = out[out.length - 1];
    if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > eps) out.push(q);
  }
  while (out.length > 2 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) <= eps) out.pop();
  for (let changed = true; changed && out.length > 3;) {
    changed = false;
    for (let i = 0; i < out.length && out.length > 3; i++) {
      const a = out[(i + out.length - 1) % out.length], b = out[i], c = out[(i + 1) % out.length];
      const cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      const dot = (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1]);
      if (Math.abs(cr) < 1e-4 * len && dot > 0) { out.splice(i, 1); i--; changed = true; }  // sudut < 0.006 darjah
    }
  }
  return out;
}

/** Muka mendatar pada z: `outer` tolak `holes`; up = normal ke atas. */
function face(THREE, outer, holes, z, up, out) {
  const o = ccw(outer);
  const hs = holes.map((h) => [...ccw(h)].reverse());
  const v2 = (p) => p.map(([x, y]) => new THREE.Vector2(x, y));
  const tris = THREE.ShapeUtils.triangulateShape(v2(o), hs.map(v2));
  const pts = [o, ...hs].flat();
  const emit = (a, b, c) => {
    const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const [p, q, r] = (cr >= 0) === up ? [a, b, c] : [a, c, b];
    out.push(p[0], p[1], z, q[0], q[1], z, r[0], r[1], z);
  };
  // Simpang-T: earcut kadang-kadang membuat tepi segitiga yang melintasi bucu
  // poligon lain yang segaris (lubang "4" dalam Bebas, sebaris dengan bucu
  // luar). Bucu itu tidak dikongsi oleh segitiga, jadi dinding di situ tiada
  // pasangan - Bambu melapor "non-manifold edges". Pecahkan segitiga di bucu
  // yang terletak tepat atas tepinya.
  const onEdge = (a, b, p) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy;
    if (l2 < 1e-12) return false;
    const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2;
    if (t <= 1e-6 || t >= 1 - 1e-6) return false;
    return Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / Math.sqrt(l2) < 1e-6;
  };
  const split = (a, b, c, depth = 0) => {
    // Segitiga luas sifar (earcut, tiga bucu segaris): buang sahaja; jirannya
    // yang tepinya melalui bucu tengah dipecah di bawah, jadi tiada lubang.
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const span = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - a[0], c[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1]));
    if (Math.abs(area) < 1e-9 * Math.max(1, span * span)) return;
    if (depth < 16) {
      for (const [u, v, w] of [[a, b, c], [b, c, a], [c, a, b]]) {
        const p = pts.find((q) => q !== u && q !== v && onEdge(u, v, q));
        if (p) { split(u, p, w, depth + 1); split(p, v, w, depth + 1); return; }
      }
    }
    emit(a, b, c);
  };
  for (const [i, j, k] of tris) split(pts[i], pts[j], pts[k]);
}

/** Dinding tegak sepanjang poligon dari z0 ke z1; outward = normal keluar dari poligon. */
function wall(poly, z0, z1, outward, out) {
  const p = ccw(poly);
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    const A0 = [a[0], a[1], z0], B0 = [b[0], b[1], z0], A1 = [a[0], a[1], z1], B1 = [b[0], b[1], z1];
    if (outward) out.push(...A0, ...B0, ...B1, ...A0, ...B1, ...A1);
    else out.push(...A0, ...B1, ...B0, ...A0, ...A1, ...B1);
  }
}

/** Jalur antara dua gelang CCW (bilangan bucu sama) pada z0 dan z1, normal keluar. */
function loft(A, z0, B, z1, out) {
  for (let i = 0; i < A.length; i++) {
    const j = (i + 1) % A.length;
    const a0 = [A[i][0], A[i][1], z0], b0 = [A[j][0], A[j][1], z0];
    const a1 = [B[i][0], B[i][1], z1], b1 = [B[j][0], B[j][1], z1];
    out.push(...a0, ...b0, ...b1, ...a0, ...b1, ...a1);
  }
}

/** Lebar permukaan rata di atas keycap Lengkung (selepas tirus dan lengkung). */
export const capFlat = () => CLICKER.cap - 2 * (CLICKER.capTaper + CLICKER.capFillet);

/** Titik p di dalam poligon (ray casting). */
function inside(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** Prisma tertutup: bentuk (outer tolak holes) dari z0 ke z1. */
function solid(THREE, outer, holes, z0, z1, out) {
  face(THREE, outer, holes, z0, false, out);
  face(THREE, outer, holes, z1, true, out);
  wall(outer, z0, z1, true, out);
  for (const h of holes) wall(h, z0, z1, false, out);
  return out;
}

/**
 * Ruang suis untuk satu slot, berpusat di x: `high` = lubang plat (petak `hole`
 * bucu 0.5 mm), `low` = sama tetapi dengan takuk klip di tengah setiap sisi,
 * `notches` = siling takuk. Kedua-dua poligon berkongsi bucu yang sama di luar
 * takuk, jadi dinding atas dan bawah bercantum tanpa simpang-T.
 */
export function switchCavity(hole, x = 0) {
  const C = CLICKER;
  const h = hole / 2, r = 0.5, w = C.notchW / 2, d = C.notchD;
  const high = [], low = [], notches = [];
  // Empat sisi CCW: [arah sisi (ux, uy), normal keluar (nx, ny), pusat bucu selepas sisi].
  const sides = [
    [[1, 0], [0, -1], [h - r, -h + r], -Math.PI / 2],
    [[0, 1], [1, 0], [h - r, h - r], 0],
    [[-1, 0], [0, 1], [-h + r, h - r], Math.PI / 2],
    [[0, -1], [-1, 0], [-h + r, -h + r], Math.PI],
  ];
  for (const [[ux, uy], [nx, ny], [cx, cy], a0] of sides) {
    const at = (t, out = 0) => [x + nx * (h + out) + ux * t, ny * (h + out) + uy * t];
    const p0 = at(-w), p1 = at(w), q0 = at(-w, d), q1 = at(w, d);
    high.push(p0, p1);
    low.push(p0, q0, q1, p1);
    notches.push([p0, q0, q1, p1]);
    for (let i = 0; i <= ARC; i++) {
      const a = a0 + (i / ARC) * (Math.PI / 2);
      const pt = [x + cx + r * Math.cos(a), cy + r * Math.sin(a)];
      high.push(pt); low.push(pt);
    }
  }
  return { high, low, notches };
}

/** Saiz luar base untuk n slot. */
export function baseSize(n) {
  const C = CLICKER;
  return {
    L: n * C.pitch - (C.pitch - C.cap) + 2 * C.gap + 2 * C.rimT,
    D: C.cap + 2 * C.gap + 2 * C.rimT,
  };
}

/**
 * Garis luar base: satu petak bucu bulat (D x D) setiap slot, bercantum - tepi
 * beralun macam base asal (bos 11 Dis 2026: "cawan" sendiri setiap huruf).
 * Bucu bulat bersebelahan bertemu di satu titik "pinggang". CCW.
 */
export function baseOutline(n) {
  const C = CLICKER;
  const { D } = baseSize(n);
  const h = D / 2, r = C.baseR, c = h - r, xs = slotX(n);
  const notchA = Math.acos(Math.min(1, (C.pitch / 2 - c) / r)); // sudut titik pinggang
  const arc = (cx, cy, a0, a1, out, skipFirst) => {
    const steps = Math.max(2, Math.ceil((Math.abs(a1 - a0) / (Math.PI / 2)) * ARC));
    for (let i = skipFirst ? 1 : 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  // Atas, kiri ke kanan.
  const top = [];
  xs.forEach((x, i) => {
    arc(x - c, c, i === 0 ? Math.PI : Math.PI - notchA, Math.PI / 2, top, i > 0);
    arc(x + c, c, Math.PI / 2, i === n - 1 ? 0 : notchA, top, false);
  });
  const bottom = top.map(([x, y]) => [x, -y]);
  return [...bottom, ...top.reverse()];
}

/** Bukaan cawan setiap slot (tempat keycap). */
export const slotOpening = (x) => rrect(CLICKER.cap + 2 * CLICKER.gap, CLICKER.cap + 2 * CLICKER.gap, CLICKER.capR + CLICKER.gap, x, 0);

/** Pusat x setiap slot. */
export const slotX = (n) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * CLICKER.pitch);

/**
 * Base n slot, berpusat di (0, 0), z dari 0. { tris, ear, L, D, H }.
 * opts.fit: 'ketat' | 'biasa' | 'longgar'; opts.ear: telinga rantai kunci.
 */
export function buildBase(THREE, n, opts = {}) {
  const C = CLICKER;
  const fit = FITS[opts.fit] || FITS.biasa;
  const ear = opts.ear !== false;
  const { L, D } = baseSize(n);
  const xs = slotX(n);
  const outer = baseOutline(n);
  const tris = [];

  // Lantai dengan lubang tolak suis di bawah setiap slot.
  const push = xs.map((x) => circle(C.pushHole / 2, x, 0, 32));
  face(THREE, outer, push, 0, false, tris);
  for (const h of push) wall(h, 0, C.floor, false, tris);
  // Satu jasad: dinding luar penuh, poket di bawah plat (klip dan kaki suis),
  // plat dengan lubang 14 mm, bukaan bibir di atas.
  const plateTop = C.plateZ + C.plateT;
  const cav = xs.map((x) => switchCavity(fit.hole, x));
  const holes = cav.map((c) => c.high);
  const openings = xs.map((x) => slotOpening(x));
  wall(outer, 0, C.top, true, tris);
  for (const c of cav) {
    face(THREE, c.low, [push[cav.indexOf(c)]], C.floor, true, tris); // lantai ruang suis
    wall(c.low, C.floor, C.plateZ, false, tris);
    for (const n of c.notches) face(THREE, n, [], C.plateZ, false, tris); // siling takuk (jambatan)
    wall(c.high, C.plateZ, plateTop, false, tris);
  }
  openings.forEach((op, i) => {
    face(THREE, op, [holes[i]], plateTop, true, tris);        // atas plat
    wall(op, plateTop, C.top, false, tris);
  });
  face(THREE, outer, openings, C.top, true, tris);            // atas bibir dan dinding pemisah

  // Telinga rantai kunci di hujung kiri: jasad sendiri yang masuk 2 mm ke
  // dinding pejal (dalam 3MF ia part sendiri; slicer menyatukannya).
  const earTris = [];
  if (ear) {
    const E = C.ear;
    const xIn = -L / 2 + E.overlap, xOut = -L / 2 - (E.len - E.overlap);
    const r = E.w / 2, cx = xOut + r;
    const pts = [[xIn, -r], [xIn, r]];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI / 2 + (i / 16) * Math.PI;
      pts.push([cx + r * Math.cos(a), r * Math.sin(a)]);
    }
    solid(THREE, pts, [circle(E.hole / 2, cx, 0, 24)], 0, E.t, earTris);
  }

  return { tris, ear: earTris, L, D, H: C.top, earLen: ear ? C.ear.len - C.ear.overlap : 0 };
}

// ---- Bentuk keycap ------------------------------------------------------------
//
// Bos, 11 Dis 2026: "tambah lagi pilihan bentuk keycap".
//
//   PROFIL (tapak petak, skirt sama): hanya kulit luar di atas yang berbeza,
//   jadi suis dan base muat sama seperti asal.
//
//   KEPINGAN (bulat, hati): tiada skirt - skirt bulat/hati yang muat badan suis
//   15.6 mm tidak muat jarak slot 20.5 mm. Kepingan duduk atas batang kon 45 darjah
//   yang bermula 4 mm atas hujung stem (tidak melanggar suis bila ditekan penuh),
//   jadi dicetak tegak TANPA support; tepi kepingan terjulur <= 2.5 mm.

const N_TILE = 64; // bucu setiap gelang kepingan (sama sudut untuk loft)

/** Hati, lebar `w`, dipusatkan di sentroidnya. */
function heartOutline(w) {
  const pts = [];
  for (let i = 0; i < 200; i++) {
    const t = (i / 200) * Math.PI * 2;
    pts.push([16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)]);
  }
  const xs = pts.map((p) => p[0]);
  const k = w / (Math.max(...xs) - Math.min(...xs));
  let A = 0, cx = 0, cy = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    const cr = x0 * y1 - x1 * y0;
    A += cr; cx += (x0 + x1) * cr; cy += (y0 + y1) * cr;
  }
  cx /= 3 * A; cy /= 3 * A;
  const base = ccw(pts.map(([x, y]) => [(x - cx) * k, (y - cy) * k]));
  // Sentroid terlalu dekat lekuk atas: turunkan pusat ke titik yang memberi
  // petak huruf terbesar (stem, kon dan huruf berpusat di situ).
  let best = 0, bestH = -1;
  for (let dy = -6; dy <= 2; dy += 0.1) {
    const h = squareHalf(base.map(([x, y]) => [x, y - dy]));
    if (h > bestH) { bestH = h; best = dy; }
  }
  return base.map(([x, y]) => [x, y - best]);
}

/** Sampel poligon (bintang dari asalan) pada N sudut sama rata: [x, y] setiap sudut. */
function radial(poly, n = N_TILE) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a);
    let best = 0;
    for (let j = 0; j < poly.length; j++) {
      const [x0, y0] = poly[j], [x1, y1] = poly[(j + 1) % poly.length];
      const ex = x1 - x0, ey = y1 - y0;
      const den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-12) continue;
      const t = (x0 * ey - y0 * ex) / den;          // jarak sepanjang sinar
      const u = (x0 * dy - y0 * dx) / den;          // kedudukan atas tepi
      if (t > 0 && u >= 0 && u <= 1) best = Math.max(best, t);
    }
    out.push([best * dx, best * dy]);
  }
  return out;
}

export const SHAPES = [
  { id: 'lengkung', name: 'Lengkung', note: 'Chunky lembut', kind: 'profile', T: 0.2, fx: 2, fz: 2, steps: 6 },
  { id: 'kubah', name: 'Kubah', note: 'Macam bantal', kind: 'profile', T: 0.2, fx: 3.4, fz: 2.6, steps: 8 },
  { id: 'serong', name: 'Serong', note: 'Tepi 45 darjah', kind: 'profile', T: 0.2, fx: 2, fz: 2, steps: 1 },
  { id: 'tegak', name: 'Tegak', note: 'Ringkas', kind: 'profile', T: 0, fx: 0, fz: 0, steps: 0 },
  { id: 'bulat', name: 'Bulat', note: 'Kepingan bulat', kind: 'tile', outline: () => circle(CLICKER.cap / 2, 0, 0, N_TILE) },
  { id: 'hati', name: 'Hati', note: 'Kepingan hati', kind: 'tile', outline: () => radial(heartOutline(CLICKER.cap)) },
];
export const shapeById = (id) => SHAPES.find((s) => s.id === id) || SHAPES[0];

const TILE = { thick: 2.4, chamfer: 0.6, overhang: 2.4 };

/** Gelang luar profil (tapak petak) dan z atas. */
function profileRings(sh) {
  const C = CLICKER;
  const z = C.skirtH + C.roofT;
  const ring = (inset) => rrect(C.cap - 2 * inset, C.cap - 2 * inset, Math.max(0.6, C.capR - inset));
  const shoulder = z - sh.fz;
  const rings = [[rrect(C.cap, C.cap, C.capR), 0], [ring(sh.T), shoulder]];
  for (let i = 1; i <= sh.steps; i++) {
    const a = (i / sh.steps) * (Math.PI / 2);
    const inset = sh.steps === 1 ? sh.T + sh.fx : sh.T + sh.fx * (1 - Math.cos(a));
    const dz = sh.steps === 1 ? sh.fz : sh.fz * Math.sin(a);
    rings.push([ring(inset), shoulder + dz]);
  }
  return { rings, top: z };
}

/** Geometri kepingan: gelang kon dari stem ke bawah kepingan, outline, z. */
function tilePlan(sh) {
  const C = CLICKER;
  const R = C.stemD / 2;
  const outline = sh.outline();
  const under = outline.map(([x, y]) => {
    const d = Math.hypot(x, y);
    const k = Math.min(d - 0.6, Math.max(R, d - TILE.overhang)) / d;
    return [x * k, y * k];
  });
  // Kon 45 darjah: tinggi = jejari paling jauh tolak jejari stem.
  const coneH = Math.max(...under.map(([x, y]) => Math.hypot(x, y))) - R;
  const z0 = C.skirtH, z1 = z0 + coneH, z2 = z1 + TILE.thick;
  const top = outline.map(([x, y]) => { const d = Math.hypot(x, y); const k = (d - TILE.chamfer) / d; return [x * k, y * k]; });
  return { outline, under, top, z0, z1, z2, R };
}

/** Poligon permukaan atas (tempat huruf) bagi bentuk. */
export function topOutline(id) {
  const sh = shapeById(id);
  if (sh.kind === 'tile') return tilePlan(sh).top;
  const { rings } = profileRings(sh);
  return rings[rings.length - 1][0];
}

/**
 * Separuh sisi petak berpusat paling besar dalam poligon. Bucu petak (10% hujung
 * setiap sisi) tidak disemak: kotak huruf jarang terisi di bucunya, dan bucu
 * bulat permukaan atas tidak patut mengecilkan semua huruf.
 */
function squareHalf(poly) {
  const ok = (h) => {
    for (let i = 1; i < 20; i++) {
      const t = -h + (2 * h * i) / 20;
      for (const [x, y] of [[t, -h], [t, h], [-h, t], [h, t]]) if (!inside(poly, x, y)) return false;
    }
    return true;
  };
  let lo = 0, hi = CLICKER.cap / 2;
  for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; }
  return lo;
}

/** Separuh sisi kotak huruf bagi bentuk: petak dalam permukaan atas, tolak ruang tepi. */
const halfCache = new Map();
export function letterHalf(id) {
  if (!halfCache.has(id)) halfCache.set(id, squareHalf(topOutline(id)) - CLICKER.letterEdge);
  return halfCache.get(id);
}

/**
 * Keycap berpusat di (0, 0), z dari 0 (hujung stem). { body, letter, H } - dua
 * jasad untuk dua warna. `glyph` ialah senarai THREE.Shape huruf (glyphShapes).
 * opts.shape: id dalam SHAPES.
 */
export function buildKeycap(THREE, glyph, opts = {}) {
  const C = CLICKER;
  const fit = FITS[opts.fit] || FITS.biasa;
  const sh = shapeById(opts.shape);
  const body = [];
  const X = cross(fit.crossL, fit.crossW);
  let z;
  if (sh.kind === 'profile') {
    const inner = C.cap - 2 * C.wall;
    const I = rrect(inner, inner, C.capR - C.wall);
    const S = circle(C.stemD / 2);
    const { rings, top } = profileRings(sh);
    z = top;
    // Satu jasad: skirt, stem dengan lubang palang, bumbung, kulit luar "loft".
    face(THREE, rings[0][0], [I], 0, false, body);
    face(THREE, S, [X], 0, false, body);
    for (let i = 0; i < rings.length - 1; i++) loft(rings[i][0], rings[i][1], rings[i + 1][0], rings[i + 1][1], body);
    // Siling dalam skirt SERONG 45 darjah dari dinding ke petak ceilInner: jambatan
    // tinggal ~3.4 mm ke stem (siling rata dulu = jambatan 6.7 mm, berjuntai jadi
    // "spaghetti" dalam cetakan bos, 11 Dis 2026). Serong itu masih di luar badan
    // suis bila keycap ditekan penuh.
    const I2 = rrect(C.ceilInner, C.ceilInner, Math.max(0.6, C.capR - C.wall - (inner - C.ceilInner) / 2));
    const zc = C.skirtH - (inner - C.ceilInner) / 2;
    wall(I, 0, zc, false, body);
    loft(I2, C.skirtH, I, zc, body);
    wall(S, 0, C.skirtH, true, body);
    wall(X, 0, C.skirtH, false, body);
    face(THREE, I2, [S], C.skirtH, false, body);              // siling dalam skirt (tengah)
    face(THREE, X, [], C.skirtH, false, body);                // hujung lubang palang
    face(THREE, rings[rings.length - 1][0], [], z, true, body);
  } else {
    const P = tilePlan(sh);
    const S = circle(P.R, 0, 0, N_TILE);
    z = P.z2;
    // Satu jasad: stem, kon 45 darjah, kepingan bertepi serong di atas.
    face(THREE, S, [X], 0, false, body);
    wall(X, 0, P.z0, false, body);
    face(THREE, X, [], P.z0, false, body);
    loft(S, 0, S, P.z0, body);
    const STEPS = 6;
    let prev = S, prevZ = P.z0;
    for (let i = 1; i <= STEPS; i++) {
      const t = i / STEPS;
      const ring = i === STEPS ? P.under : S.map(([x, y], k) => [x + (P.under[k][0] - x) * t, y + (P.under[k][1] - y) * t]);
      const zz = P.z0 + (P.z1 - P.z0) * t;
      loft(prev, prevZ, ring, zz, body);
      prev = ring; prevZ = zz;
    }
    face(THREE, P.outline, [P.under], P.z1, false, body);     // bawah kepingan (terjulur)
    loft(P.outline, P.z1, P.outline, P.z2 - TILE.chamfer, body);
    loft(P.outline, P.z2 - TILE.chamfer, P.top, P.z2, body);
    face(THREE, P.top, [], P.z2, true, body);
  }
  // Huruf: jasad sendiri, duduk atas permukaan atas.
  const letter = [];
  for (const s of glyph || []) {
    const { shape, holes } = s.extractPoints(6);
    const outer = clean(shape.map((v) => [v.x, v.y]));
    const hs = holes.map((h) => clean(h.map((v) => [v.x, v.y]))).filter((h) => h.length >= 3);
    if (outer.length >= 3) solid(THREE, outer, hs, z, z + C.letterH, letter);
  }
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

/**
 * Fon huruf keycap (bos, 11 Dis 2026: "tambah lagi font"). Semua percuma untuk
 * kegunaan komersial (OFL / Apache, fail lesen di sebelah fail fon). Setiap fon
 * diuji untuk A-Z, 0-9 dalam scripts/test-clicker.mjs - manifold dan muat
 * permukaan rata atas keycap. `file` relatif kepada docs/.
 */
export const FONTS = [
  { id: 'sniglet', name: 'Sniglet', note: 'Bulat comel', file: 'clicker/assets/fonts/Sniglet-ExtraBold.ttf' },
  { id: 'titan', name: 'Titan One', note: 'Bulat tebal', file: 'clicker/assets/fonts/TitanOne-Regular.ttf' },
  { id: 'chango', name: 'Chango', note: 'Sangat tebal', file: 'clicker/assets/fonts/Chango-Regular.ttf' },
  { id: 'lilita', name: 'Lilita One', note: 'Chunky', file: 'clicker/assets/fonts/LilitaOne-Regular.ttf' },
  { id: 'chewy', name: 'Chewy', note: 'Kartun', file: 'clicker/assets/fonts/Chewy-Regular.ttf' },
  { id: 'luckiest', name: 'Luckiest Guy', note: 'Komik', file: 'clicker/assets/fonts/LuckiestGuy-Regular.ttf' },
  { id: 'bubblegum', name: 'Bubblegum', note: 'Santai', file: 'clicker/assets/fonts/BubblegumSans-Regular.ttf' },
  { id: 'bebas', name: 'Bebas Neue', note: 'Tegak kemas', file: 'boxmaker/assets/fonts/BebasNeue-Regular.ttf' },
];
// Fon asal: Luckiest Guy (bos, 11 Dis 2026).
export const DEFAULT_FONT = 'luckiest';
export const fontById = (id) => FONTS.find((f) => f.id === id) || FONTS.find((f) => f.id === DEFAULT_FONT);

/** Huruf yang dibenarkan: A-Z, 0-9, ★ ♥. Huruf kecil jadi besar. */
export function cleanName(s) {
  return [...String(s || '').toUpperCase()].filter((c) => /[A-Z0-9]/.test(c) || SYMBOLS.includes(c)).slice(0, CLICKER.maxLetters).join('');
}

/**
 * Bentuk THREE bagi satu huruf dari fon opentype, tinggi huruf besar `cap` mm,
 * berpusat di (0, 0). Fon TrueType: kontur luar ikut jam (y ke atas).
 */
export function glyphShapes(THREE, font, ch, cap = CLICKER.letterCap, half = letterHalf('lengkung')) {
  const shapes = symbolShape(THREE, ch, cap) || fontShapes(THREE, font, ch, cap);
  if (!shapes.length) return shapes;
  // Pusatkan ikut kotak sempadan.
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of shapes) for (const p of s.getPoints()) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const each = (fn) => { for (const s of shapes) for (const path of [s, ...s.holes]) for (const c of path.curves) for (const key of ['v0', 'v1', 'v2', 'v3']) if (c[key]) fn(c[key]); };
  each((v) => v.set(v.x - cx, v.y - cy));
  // Huruf lebar (M, W) dan simbol dikecilkan supaya muat permukaan rata atas
  // keycap - tidak terjulur ke lengkung tepi.
  const maxW = 2 * half;
  const big = Math.max(x1 - x0, y1 - y0);
  if (big > maxW) { const f = maxW / big; each((v) => v.multiplyScalar(f)); }
  return shapes;
}

function fontShapes(THREE, font, ch, cap) {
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
  return sp.toShapes(false);
}

// ---- Susunan atas katil ----------------------------------------------------

/**
 * Dua plate berasingan (bos, 11 Dis 2026): base dan keycap dicetak dalam fail
 * sendiri. Satu plate gabungan membuat printer tukar filament SETIAP lapisan
 * (base dan keycap berkongsi lapisan) - INA + SHAM: 36 tukar, purge 13.8 g.
 * Plate base satu warna; plate keycap tukar warna hanya pada lapisan huruf.
 *
 * kind 'base': setiap base satu baris. kind 'cap': keycap setiap nama sebaris,
 * jarak sama dengan slot base. Pulangkan { items: [{ kind, name, n | i, ch, x, y }],
 * w, h, fits } berpusat di tengah katil.
 */
export function layoutPlate(names, kind) {
  const C = CLICKER;
  const gap = kind === 'base' ? 6 : 5;
  const earLen = C.ear.len - C.ear.overlap;
  const rows = names.map((nm) => {
    const n = [...nm].length;
    const { L, D } = baseSize(n);
    return kind === 'base'
      ? { nm, n, w: L + earLen, h: D }
      : { nm, n, w: (n - 1) * C.pitch + C.cap, h: C.cap };
  });
  const H = rows.reduce((a, r) => a + r.h, 0) + gap * Math.max(0, rows.length - 1);
  const W = rows.reduce((a, r) => Math.max(a, r.w), 0);
  const items = [];
  let top = H / 2;
  for (const r of rows) {
    const y = top - r.h / 2;
    if (kind === 'base') items.push({ kind, name: r.nm, n: r.n, x: earLen / 2, y }); // telinga di kiri
    else [...r.nm].forEach((ch, i) => items.push({ kind, name: r.nm, i, ch, x: slotX(r.n)[i], y }));
    top -= r.h + gap;
  }
  return { items, w: W, h: H, fits: W <= C.bed - 10 && H <= C.bed - 10 };
}
