// Stand Pinggan & Frame (bos, 19 Disember 2026): "Buat tab Stand tu.. Pastikan ada pilihan
// material macam tab di box". Stand meja untuk pinggan hiasan, frame gambar atau plak,
// dipotong laser, DUA keping bersilang tanpa gam:
//
//   profil  - keping sisi, tegak (satah y-z). Bibir/cangkuk di depan memegang tepi bawah
//             barang, lantai cangkuk, dan kaki belakang yang menahan supaya tak tumbang.
//   sandaran - keping depan, CONDONG ke belakang ikut sudut (65-80 darjah dari meja).
//             Tulang di tengah dan dua lengan ke kaki kiri dan kanan; barang bersandar
//             padanya.
//
// Kedua-dua keping bersilang 90 darjah sepanjang satu garisan condong (garis tengah
// sandaran dalam satah profil). Slot separuh-separuh: profil dipotong dari atas ke
// tengah, sandaran dari bawah ke tengah. Slot dalam profil condong, jadi sandaran terus
// berdiri pada sudutnya bila dimasukkan.
//
// Konsep dari kajian (stand laser dua keping bersilang adalah reka bentuk paling biasa;
// slot setiap keping separuh panjang sambungan) dan nisbah stand pinggan komersial
// (lebar ~0.6 x diameter, kaki ke belakang ikut tinggi). Bentuk di sini reka sendiri.
//
// Unit: mm. Dunia: x kanan, y ke belakang (penonton di -y), z ke atas, meja z = 0.
// Pure: tiada DOM, berjalan dalam node untuk ujian.

import { offsetPolygon, toCCW, area } from '../../../stand/src/geom/path.js';

/** Sama seperti senarai material Box Maker (docs/boxmaker/src/store.js). */
export const MATERIALS = [
  { id: 'custom', name: 'Custom material', t: 3, color: '#d2b48c', kerf: 0.2, char: true, grain: 'wood' },
  { id: 'falcata26', name: 'Falcata', t: 2.6, color: '#efe3c6', kerf: 0.2, char: true, grain: 'wood' },
  { id: 'falcata3', name: 'Falcata', t: 3, color: '#efe3c6', kerf: 0.2, char: true, grain: 'wood' },
  { id: 'falcata52', name: 'Falcata', t: 5.2, color: '#efe3c6', kerf: 0.25, char: true, grain: 'wood' },
  { id: 'basswood', name: 'Basswood', t: 3, color: '#e6d2a8', kerf: 0.2, char: true, grain: 'wood' },
  { id: 'mdf3', name: 'MDF', t: 3, color: '#c9a97e', kerf: 0.22, char: true, grain: 'mdf' },
  { id: 'mdf5', name: 'MDF', t: 5, color: '#c9a97e', kerf: 0.26, char: true, grain: 'mdf' },
  { id: 'walnut', name: 'Black Walnut', t: 3, color: '#5d4632', kerf: 0.2, char: true, grain: 'wood' },
  { id: 'sapele', name: 'Sapele', t: 3, color: '#8d4a30', kerf: 0.2, char: true, grain: 'wood' },
  { id: 'acrylic-black', name: 'Acrylic (Black)', t: 3, color: '#232323', kerf: 0.15, grain: 'none' },
  { id: 'acrylic-clear', name: 'Acrylic (Clear)', t: 3, color: '#cfe3e8', kerf: 0.15, grain: 'none' },
  { id: 'acrylic-red', name: 'Acrylic (Red)', t: 3, color: '#b3202a', kerf: 0.15, grain: 'none' },
  { id: 'card2', name: 'Cardboard', t: 2, color: '#c8ab7f', kerf: 0.3, char: true, grain: 'mdf' },
];
export const materialOf = (id) => MATERIALS.find((m) => m.id === id) || MATERIALS.find((m) => m.id === 'falcata3');

export const KINDS = [
  { id: 'klasik', name: 'Klasik lengkung', note: 'Lengan melengkung dan cangkuk bulat. Paling sesuai untuk pinggan.' },
  { id: 'minimal', name: 'Minimal bersudut', note: 'Garis lurus, jimat bahan. Sesuai untuk frame gambar dan plak.' },
];

export const ITEMS = [
  { id: 'pinggan', name: 'Pinggan' },
  { id: 'frame', name: 'Frame / plak' },
];

export const LIMITS = {
  sizeMin: 60, sizeMax: 600,      // diameter, lebar atau tinggi barang
  itemTMin: 2, itemTMax: 60,      // tebal tepi barang yang masuk cangkuk
  angleMin: 65, angleMax: 80,     // sudut sandaran dari meja
  tMin: 1.5, tMax: 12,            // tebal bahan (custom)
  kerfMax: 0.6,
  fitMin: -0.2, fitMax: 0.6,      // kelonggaran slot
  qtyMax: 50,
};

export const DEFAULTS = {
  kind: 'klasik',
  item: 'pinggan',
  diameter: 200,
  frameW: 150,
  frameH: 200,
  itemT: 10,
  angle: 75,
  material: 'falcata3',
  thickness: 3,
  kerf: 0.2,
  fit: 0.1,
  qty: 1,
};

/**
 * Saiz cepat: saiz barang yang biasa. Pinggan hiasan biasanya 15-30 cm; frame ikut saiz
 * luar frame (bukan gambar).
 */
export const PRESETS = {
  pinggan: [
    { id: 'kecil', name: 'Kecil', note: '15 cm', diameter: 150, itemT: 8 },
    { id: 'sederhana', name: 'Sederhana', note: '20 cm', diameter: 200, itemT: 10 },
    { id: 'besar', name: 'Besar', note: '30 cm', diameter: 300, itemT: 14 },
  ],
  frame: [
    { id: 'kecil', name: 'Kecil', note: '15 x 20 cm', frameW: 150, frameH: 200, itemT: 12 },
    { id: 'sederhana', name: 'Sederhana', note: '20 x 25 cm', frameW: 200, frameH: 250, itemT: 15 },
    { id: 'besar', name: 'Besar', note: '25 x 33 cm', frameW: 250, frameH: 330, itemT: 18 },
  ],
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const r2 = (v) => Math.round(v * 100) / 100;
const num = (v, fallback) => {
  const n = typeof v === 'number' ? v : parseFloat(v);
  return Number.isFinite(n) ? n : fallback;
};

/** Tetapan yang selamat dibina; nilai rosak jatuh ke biasa. Material bukan custom menetapkan tebal dan kerf. */
export function cleanParams(raw = {}) {
  const L = LIMITS;
  const p = {};
  p.kind = KINDS.some((k) => k.id === raw.kind) ? raw.kind : DEFAULTS.kind;
  p.item = ITEMS.some((k) => k.id === raw.item) ? raw.item : DEFAULTS.item;
  p.diameter = r2(clamp(num(raw.diameter, DEFAULTS.diameter), L.sizeMin, L.sizeMax));
  p.frameW = r2(clamp(num(raw.frameW, DEFAULTS.frameW), L.sizeMin, L.sizeMax));
  p.frameH = r2(clamp(num(raw.frameH, DEFAULTS.frameH), L.sizeMin, L.sizeMax));
  p.itemT = r2(clamp(num(raw.itemT, DEFAULTS.itemT), L.itemTMin, L.itemTMax));
  p.angle = r2(clamp(num(raw.angle, DEFAULTS.angle), L.angleMin, L.angleMax));
  const m = MATERIALS.some((x) => x.id === raw.material) ? materialOf(raw.material) : materialOf(DEFAULTS.material);
  p.material = m.id;
  if (m.id === 'custom') {
    p.thickness = r2(clamp(num(raw.thickness, m.t), L.tMin, L.tMax));
    p.kerf = r2(clamp(num(raw.kerf, m.kerf), 0, L.kerfMax));
  } else {
    p.thickness = m.t;
    p.kerf = m.kerf;
  }
  p.fit = r2(clamp(num(raw.fit, DEFAULTS.fit), L.fitMin, L.fitMax));
  const q = Math.round(num(raw.qty, DEFAULTS.qty));
  p.qty = clamp(Number.isFinite(q) ? q : 1, 1, L.qtyMax);
  return p;
}

/** Saiz barang: lebar, tinggi, tebal. */
export const itemOf = (p) => (p.item === 'pinggan'
  ? { w: p.diameter, h: p.diameter, t: p.itemT, round: true }
  : { w: p.frameW, h: p.frameH, t: p.itemT, round: false });

/** Saiz cepat yang sepadan, atau null. */
export function presetOf(p) {
  const hit = PRESETS[p.item].find((pr) => (p.item === 'pinggan'
    ? Math.abs(pr.diameter - p.diameter) < 0.05
    : Math.abs(pr.frameW - p.frameW) < 0.05 && Math.abs(pr.frameH - p.frameH) < 0.05));
  return hit ? hit.id : null;
}

export function presetPatch(item, id) {
  const pr = PRESETS[item]?.find((x) => x.id === id);
  if (!pr) return {};
  const { id: _i, name: _n, note: _o, ...rest } = pr;
  return { item, ...rest };
}

// ---- lengkung --------------------------------------------------------------------------

/** Bezier kuadratik p0 -> p1 dengan titik kawalan c, n segmen. */
function bezier(p0, c, p1, n) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = (1 - u) * (1 - u);
    const b = 2 * (1 - u) * u;
    const d = u * u;
    out.push([a * p0[0] + b * c[0] + d * p1[0], a * p0[1] + b * c[1] + d * p1[1]]);
  }
  return out;
}

/** Garis offset sebuah polyline terbuka: d positif = kiri arah perjalanan. */
function offsetOpen(pts, d) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1;
    out.push([pts[i][0] - (ty / l) * d, pts[i][1] + (tx / l) * d]);
  }
  return out;
}

/** Arka bulatan dari sudut a0 ke a1 (radian, ikut tanda), n segmen, termasuk kedua hujung. */
function arc(cx, cy, r, a0, a1, n) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** Titik pertama di mana polyline melintasi u = x, dengan interpolasi. */
function crossAt(pts, x) {
  for (let i = 1; i < pts.length; i++) {
    const [a0, b0] = pts[i - 1];
    const [a1, b1] = pts[i];
    if ((a0 - x) * (a1 - x) <= 0 && a0 !== a1) {
      const u = (x - a0) / (a1 - a0);
      return { i, pt: [x, b0 + u * (b1 - b0)] };
    }
  }
  return null;
}

/** Buang titik berturutan yang sama (atau hampir). */
function clean(pts, eps = 1e-6) {
  const out = [];
  for (const p of pts) {
    const q = out[out.length - 1];
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > eps) out.push(p);
  }
  const f = out[0];
  const l = out[out.length - 1];
  if (out.length > 1 && Math.hypot(f[0] - l[0], f[1] - l[1]) <= eps) out.pop();
  return out;
}

// ---- pelan ----------------------------------------------------------------------------

/**
 * Semua ukuran stand dan bentuk dua keping, dalam koordinat masing-masing (nominal,
 * tanpa kerf). Lihat buildStand untuk panel 3D dan fail potong.
 */
export function planStand(raw = {}) {
  const p = cleanParams(raw);
  const it = itemOf(p);
  const H = it.h;
  const W = it.w;
  const th = ((90 - p.angle) * Math.PI) / 180;     // condong dari tegak
  const s = Math.sin(th);
  const c = Math.cos(th);
  const t = p.thickness;
  const tw = t + p.fit;                            // lebar slot (selepas kerf)
  const z0 = (t / 2) * s;                          // garis tengah sandaran di bawah: bucu belakang-bawah di meja

  // Satah sandaran dalam satah profil: titik pada garis tengah (sv) dianjak `off` sepanjang
  // normal n = (cos, -sin) (ke belakang). faceY: y bagi satah itu pada tinggi z.
  const faceY = (z, off) => off / c + (z - z0) * (s / c);
  const at = (sv, off) => [off * c + sv * s, z0 - off * s + sv * c];

  // ---- ukuran ikut saiz barang
  const zc = clamp(0.07 * H, 14, 30);              // lantai cangkuk dari meja
  const Lh = clamp(0.07 * H, 8, 26);               // tinggi bibir di atas lantai
  const wl = clamp(0.035 * H, 6, 12);              // tebal bibir
  const Wcup = it.t / c + 1.5;                     // lebar cangkuk: tebal barang (condong) + longgar
  const hf = clamp(0.045 * H, 8, 16);              // tinggi kaki belakang
  const zs = zc + clamp(0.14 * H, 14, 45);         // atas penyokong di belakang sandaran
  const wb = clamp(0.04 * H, 8, 14);               // lebar atas penyokong
  const dRear = Math.max(30, H * (0.5 * s + 0.18)); // kaki belakang di belakang sandaran
  const sMid = (0.5 * (zc - z0)) / c;              // slot: profil di bawah, sandaran di atas

  let Hr = Math.max(45, (it.round ? 0.6 : 0.55) * H);   // panjang sandaran (sepanjang condong)
  const ws = Math.max(clamp(0.07 * W, 12, 28), tw + 2 * Math.max(6, 2 * t)); // tulang
  const wa = clamp(0.05 * W, 9, 20);               // lengan
  // Lebar kaki sandaran: ~0.6 x lebar barang, tapi tak kurang 0.3 x tinggi supaya barang
  // tinggi dan sempit tak tumbang ke tepi.
  let Wr = Math.max(clamp(0.6 * W, 50, Math.max(50, W)), 0.3 * H);
  // Sandaran mesti lebih tinggi dari penyokong, dan cukup tinggi untuk lengan di bawah
  // bucu atas tulang (frame lebar tapi rendah).
  Hr = Math.max(Hr, zs / c + 12, ws + 2 * wa + 12);
  const vjo = Math.min(0.55 * Hr, Hr - ws / 2 - wa / 2 - 4);   // lengan bertemu tulang

  // ---- profil (a = y, b = z)
  const yFront = faceY(zc, -t / 2);                // muka depan sandaran pada lantai
  const yLi = yFront - Wcup;                       // muka dalam bibir
  const yF = yLi - wl;                             // muka luar bibir
  const fwTop = [faceY(zc, -tw / 2), zc];          // dinding depan slot di lantai
  const bwTop = [faceY(zs, tw / 2), zs];           // dinding belakang slot di atas penyokong
  const yR = Math.max(faceY(0, t / 2) + dRear, bwTop[0] + wb + 15);
  const slotB = at(sMid, tw / 2);
  const slotF = at(sMid, -tw / 2);

  let profile;
  if (p.kind === 'minimal') {
    profile = [
      [yF, 0], [yR, 0], [yR, hf], [bwTop[0] + wb, zs], bwTop, slotB, slotF, fwTop,
      [yLi, zc], [yLi, zc + Lh], [yF, zc + Lh],
    ];
  } else {
    // Klasik: kaki belakang bulat, penyokong melengkung ke kaki, bibir bulat dengan kaki
    // depan yang mengembang seperti cangkuk "J".
    const toe = clamp(0.03 * H, 4, 10);
    const rTip = wl / 2;
    const back = bezier([yR, hf], [bwTop[0] + wb, hf], [bwTop[0] + wb, zs], 16);
    const tip = arc(yLi - rTip, zc + Lh - rTip, rTip, 0, Math.PI, 10);   // dari dalam ke luar, ikut atas
    const front = bezier([yF, zc + Lh - rTip], [yF, 0.35 * (zc + Lh)], [yF - toe, 0], 14);
    profile = [
      [yF - toe, 0],
      ...arc(yR, hf / 2, hf / 2, -Math.PI / 2, Math.PI / 2, 10),       // hujung kaki belakang bulat
      ...back,
      bwTop, slotB, slotF, fwTop,
      [yLi, zc],
      ...tip,
      ...front.slice(1),
    ];
  }
  profile = toCCW(clean(profile));

  // ---- sandaran (u = x, v = sepanjang condong dari bawah)
  const half = tw / 2;
  let back;
  if (p.kind === 'minimal') {
    // Lengan lurus. Lebarkan kaki sampai ada ruang antara lengan dan tulang.
    let footIn;
    let crotch;
    for (let k = 0; k < 200; k++) {
      const A = [-Wr / 2, 0];
      const J = [-ws / 2, vjo];
      const dx = J[0] - A[0];
      const dy = J[1] - A[1];
      const l = Math.hypot(dx, dy);
      const n = [dy / l, -dx / l];                 // ke dalam jalur lengan (bawah-kanan)
      const P0 = [A[0] + n[0] * wa, A[1] + n[1] * wa];
      const dir = [dx / l, dy / l];
      footIn = [P0[0] - (P0[1] / dir[1]) * dir[0], 0];
      crotch = [-ws / 2, P0[1] + ((-ws / 2 - P0[0]) / dir[0]) * dir[1]];
      if (footIn[0] <= -ws / 2 - 6 && crotch[1] > 4) break;
      Wr += 4;
    }
    const ch = Math.min(ws / 3, 4);
    back = [
      [-Wr / 2, 0], footIn, crotch, [-ws / 2, 0],
      [-half, 0], [-half, sMid], [half, sMid], [half, 0],
      [ws / 2, 0], [-crotch[0], crotch[1]], [-footIn[0], 0], [Wr / 2, 0],
      [ws / 2, vjo], [ws / 2, Hr - ch], [ws / 2 - ch, Hr], [-ws / 2 + ch, Hr], [-ws / 2, Hr - ch], [-ws / 2, vjo],
    ];
  } else {
    // Lengan melengkung: dari tulang mendatar ke luar, kemudian turun ke kaki.
    Wr = Math.max(Wr, ws + 4 * wa + 12);
    const S = [-ws / 4, vjo];
    const Cc = [-Wr / 2 + wa / 2, vjo];
    const Ft = [-Wr / 2 + wa / 2, wa / 2];
    const mid = bezier(S, Cc, Ft, 28);
    const inner = offsetOpen(mid, wa / 2);         // kiri arah perjalanan = ke dalam
    const outer = offsetOpen(mid, -wa / 2);
    const ci = crossAt(inner, -ws / 2);
    const co = crossAt(outer, -ws / 2);
    const innerL = [ci.pt, ...inner.slice(ci.i)];  // dari tulang ke kaki
    const outerL = [co.pt, ...outer.slice(co.i)];
    const mirror = (pts) => pts.map(([u, v]) => [-u, v]);
    const capY = Hr - ws / 2;
    back = [
      [-Wr / 2, 0], [-Wr / 2 + wa, 0],
      ...innerL.slice().reverse(),                 // kaki -> celah
      [-ws / 2, 0],
      [-half, 0], [-half, sMid], [half, sMid], [half, 0],
      [ws / 2, 0],
      ...mirror(innerL),                           // celah -> kaki
      [Wr / 2 - wa, 0], [Wr / 2, 0],
      ...mirror(outerL).reverse(),                 // kaki -> tulang
      [ws / 2, capY],
      ...arc(0, capY, ws / 2, 0, Math.PI, Math.max(14, Math.ceil(ws * 1.6))),   // segmen ~1 mm
      [-ws / 2, capY],
      ...outerL,                                   // tulang -> kaki
    ];
  }
  back = toCCW(clean(back));

  return {
    p, item: it, theta: th, s, c, z0, tw, sMid, zc, Lh, wl, Wcup, hf, zs, wb, dRear, Hr, Wr, ws, wa, vjo,
    yFront, yLi, yF, yR,
    profile,
    back,
  };
}

// ---- 3D dan fail potong -----------------------------------------------------------------

const toWorld = (f, [a, b], depth = 0) => [
  f.origin[0] + a * f.U[0] + b * f.V[0] - depth * f.N[0],
  f.origin[1] + a * f.U[1] + b * f.V[1] - depth * f.N[1],
  f.origin[2] + a * f.U[2] + b * f.V[2] - depth * f.N[2],
];

/**
 * Stand siap: panel 3D (kerangka View3D Stand Nama: muka nampak pada satah kerangka,
 * papan di belakangnya), kedudukan barang untuk pratonton, saiz, amaran, dan panel potong
 * dengan kerf.
 */
export function buildStand(raw = {}) {
  const plan = planStand(raw);
  const { p, s, c, z0 } = plan;
  const t = p.thickness;

  // Kerangka dalam koordinat berpusat (x = 0 garis tengah, y = 0 garis sandaran).
  const frames = {
    profile: { origin: [t / 2, 0, 0], U: [0, 1, 0], V: [0, 0, 1], N: [1, 0, 0] },
    back: { origin: [0, -(t / 2) * c, z0 + (t / 2) * s], U: [1, 0, 0], V: [0, s, c], N: [0, -c, s] },
  };
  // Anjak supaya semuanya dalam x >= 0, y >= 0 (View3D memusatkan baseW x baseD).
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const [key, ring] of [['profile', plan.profile], ['back', plan.back]]) {
    for (const pt of ring) {
      for (const d of [0, t]) {
        const w = toWorld(frames[key], pt, d);
        for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], w[k]); hi[k] = Math.max(hi[k], w[k]); }
      }
    }
  }
  const shift = [-lo[0], -lo[1], 0];
  const moved = (f) => ({ ...f, origin: [f.origin[0] + shift[0], f.origin[1] + shift[1], f.origin[2]] });

  const panels = [
    { id: 'profile', name: 'Profil (sisi)', outline: plan.profile, holes: [], loose: [], frame: moved(frames.profile), thickness: t },
    { id: 'back', name: 'Sandaran', outline: plan.back, holes: [], loose: [], frame: moved(frames.back), thickness: t },
  ];

  // Barang: muka belakangnya pada muka depan sandaran, tepi bawah di lantai cangkuk.
  const sv = (plan.zc - z0 - (t / 2) * s) / c;     // muka depan sandaran pada tinggi lantai
  const itemFrame = {
    origin: [shift[0], -(t / 2) * c + sv * s + shift[1], z0 + (t / 2) * s + sv * c],
    U: [1, 0, 0], V: [0, s, c], N: [0, -c, s],
  };

  // Kestabilan: pusat jisim barang mesti di depan kaki belakang, dengan jarak.
  const it = plan.item;
  const comY = plan.yFront + (it.h / 2) * s - (it.t / 2) * c;
  const rearMargin = plan.yR - comY;

  const warnings = [];
  if (rearMargin < 0.08 * it.h) warnings.push('Kaki belakang pendek untuk barang setinggi ini: stand boleh tumbang ke belakang.');
  // Pinggan seramik berat; frame lebih ringan.
  if ((it.round ? it.h > 320 : it.h > 400) && t < 4) {
    warnings.push(`Barang besar (${Math.round(it.h / 10)} cm) atas bahan ${t} mm: guna bahan 5 mm supaya stand tak melentur.`);
  }
  if (p.material === 'card2') warnings.push('Kadbod hanya untuk cuba saiz. Untuk pinggan sebenar guna kayu atau akrilik.');
  if (!it.round && it.w > 2.2 * it.h) warnings.push('Frame sangat lebar: pertimbangkan dua stand, satu di setiap hujung.');

  // Panel potong: keseluruhan outline di-offset keluar kerf/2, jadi setiap keping, slot
  // termasuk, terpotong pada saiz nominal (cara Stand Nama).
  const k = p.kerf / 2;
  const cutPanels = panels.map((pan) => ({
    id: pan.id,
    name: pan.name,
    outline: k > 0 ? offsetPolygon(pan.outline, k) : pan.outline,
    holes: [],
    loose: [],
    engrave: [],
    engraveFill: [],
  }));

  return {
    params: p,
    plan,
    panels,
    cutPanels,
    item: { ...it, frame: itemFrame },
    derived: {
      empty: false,
      baseW: hi[0] - lo[0],
      baseD: hi[1] - lo[1],
      standHeight: hi[2],
      rearMargin,
      pieces: 2,
    },
    warnings,
  };
}

/** Semua keping untuk N set, untuk fail potong. */
export function cutPanelsFor(built) {
  const out = [];
  for (let i = 0; i < built.params.qty; i++) out.push(...built.cutPanels);
  return out;
}

/** Nama fail: stand-pinggan-20cm-klasik / stand-frame-15x20cm-minimal. */
export function stemOf(p) {
  const cm = (v) => `${Math.round(v) / 10}`.replace(/\.0$/, '');
  const size = p.item === 'pinggan' ? `${cm(p.diameter)}cm` : `${cm(p.frameW)}x${cm(p.frameH)}cm`;
  return `stand-${p.item}-${size}-${p.kind}`;
}

export { area };
