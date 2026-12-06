// Box Maker 3D Print (bos, 6 Disember 2026): kotak asas bertutup, atau almari laci, untuk
// dicetak 3D, dinding satu garisan sahaja. Halaman /box3d/ memuatkan fail ini; ia hidup bersama kod
// Tray Organizer kerana jasadnya dibina oleh penjana cetak 3D Tray (geom/box3d.js), dan
// ia guna galeri "Reka bentuk saya" Tray dengan alatnya sendiri ('box3d').
//
// Tetapan disimpan automatik dalam pelayar ini; Simpan menghantarnya ke akaun.

import * as THREE from '../vendor/three.module.js';
import {
  BOX3D, DEFAULTS, COLOURS, colourOf, cleanBox, buildBox3D, maxInner, lidDepthFor, stemOf,
  KINDS, ALMARI, buildAlmari3D, almariStem, JENGKAL, PRESETS, presetPatch, presetOf,
  almariMaxDepth, plateMesh, plateLabel,
} from './geom/box3d.js';
import { trianglesToStl } from './geom/tray3d.js';
import { Box3DView } from './box3dView.js';
import * as gallery from './designs.js';
import { signedIn } from './cloud.js';
import { makeZip } from '../../puzzle/src/zip.js';

const UNTITLED = 'Kotak 3D tanpa nama';
gallery.useTool('box3d', UNTITLED, 'Yang disimpan ialah tetapannya - jenis, saiz, penutup atau laci, bucu dan warna - bukan fail STL. '
  + 'Jadi reka bentuk lama masih boleh diedit, dan sentiasa dibina dengan versi alat yang terkini.');

const KEY = 'sifulaser.box3d.v1';
const POSES = [['tutup', 'Bertutup'], ['buka', 'Terbuka'], ['katil', 'Atas katil A1']];
const $ = (sel) => document.querySelector(sel);

const els = {
  name: $('#projectName'),
  status: $('#status'),
  stage3d: $('#stage3d'),
  hint: $('#stageHint'),
  inspector: $('#inspector'),
  views: $('#poseToggle'),
  frame: $('#frameBtn'),
  exportBtn: $('#exportBtn'),
  exportDlg: $('#exportDlg'),
  helpDlg: $('#helpDlg'),
};

// ---- keadaan --------------------------------------------------------------------------

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && typeof raw === 'object') {
      return {
        name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.slice(0, 120) : UNTITLED,
        params: cleanBox(raw.params || {}),
        pose: POSES.some(([id]) => id === raw.pose) ? raw.pose : 'tutup',
      };
    }
  } catch { /* pelayar tanpa storan: mula baharu */ }
  // Pelawat baharu bermula pada saiz cepat Sederhana (1 jengkal).
  return { name: UNTITLED, params: cleanBox({ ...DEFAULTS, ...presetPatch('sederhana', 'kotak') }), pose: 'tutup' };
}

const state = loadState();
let built = null;

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch { /* tiada storan: tetap berfungsi, cuma tak diingat */ }
}

// ---- h() -------------------------------------------------------------------------------

const h = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2).toLowerCase(), v);
    else n.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of kids.flat()) if (c != null && c !== false) n.append(c);
  return n;
};
const group = (title, ...body) => h('details', { class: 'group', open: true },
  h('summary', { text: title }), h('div', { class: 'group-body' }, ...body));
const stat = (label, value) => h('div', { class: 'stat' }, h('span', { text: label }), h('b', { text: value }));
const r1 = (v) => Math.round(v * 10) / 10;
const mm3 = (o) => `${r1(o.length)} x ${r1(o.width)} x ${r1(o.height)} mm`;

// ---- pandangan 3D ----------------------------------------------------------------------

let view = null;
try {
  view = new Box3DView(els.stage3d);
} catch {
  els.hint.textContent = '3D tak dapat dibuka dalam browser ni. Fail STL tetap boleh dimuat turun.';
  els.hint.classList.add('show');
}

const almari = () => state.params.kind === 'almari';
const POSE_LABELS = {
  kotak: { tutup: 'Bertutup', buka: 'Terbuka', katil: 'Atas katil A1' },
  almari: { tutup: 'Laci masuk', buka: 'Laci ditarik', katil: 'Atas katil A1' },
};

/** Bina semula jasad dan lukis semula semuanya. */
function refresh() {
  built = almari() ? buildAlmari3D(state.params, THREE) : buildBox3D(state.params, THREE);
  if (view) view.build(built, { colour: colourOf(state.params.colour).hex, pose: state.pose, bed: BOX3D.bed });
  for (const btn of els.views.querySelectorAll('[data-pose]')) {
    btn.setAttribute('aria-selected', String(btn.dataset.pose === state.pose));
    btn.textContent = POSE_LABELS[state.params.kind][btn.dataset.pose];
  }
  renderPanel();
  const { plan } = built;
  // Muat sekali atas satu katil, sebelah-menyebelah? Kalau tidak, satu bahagian satu plate.
  const together = !plan.lid || (plan.box.length + 12 + plan.lid.length <= BOX3D.bed
    && Math.max(plan.box.width, plan.lid.width) <= BOX3D.bed);
  els.hint.textContent = state.pose === 'katil' && almari()
    ? platesText(built.plates, 'Atas katil A1')
    : state.pose === 'katil'
      ? `Atas katil A1 ${BOX3D.bed} x ${BOX3D.bed} mm: ${together
        ? 'kotak dan penutup seperti dicetak, bukaan ke atas'
        : 'tak muat sekali, cetak kotak dan penutup berasingan (satu bahagian satu plate)'}`
      : almari()
        ? `Almari ${mm3(plan.closed)} · ${plan.drawers} laci, ruang ${r1(plan.bay.width)} x ${r1(plan.bay.height)} mm setiap satu · seret untuk pusing`
        : `Kotak siap ${mm3(plan.closed)} · ruang dalam ${mm3(plan.inner)} · seret untuk pusing`;
  els.hint.classList.add('show');
  persist();
}

/** "Rumah dan 3 laci muat SATU plate" atau senarai plate, untuk pandangan atas katil. */
function platesText(plates, lead) {
  const n = built.plan.drawers;
  return plates.length === 1
    ? `${lead} ${BOX3D.bed} x ${BOX3D.bed} mm: rumah dan ${n} laci muat SATU plate, seperti dalam STL "semua"`
    : `${lead}: tak muat satu katil, jadi ${plates.length} plate - `
      + plates.map((pl, k) => `plate ${k + 1} ${plateLabel(pl)}`).join(', ');
}

function set(patch) {
  state.params = cleanBox({ ...state.params, ...patch });
  refresh();
}

// ---- panel -----------------------------------------------------------------------------

/** Medan nombor: tulis bila selesai (change), bukan setiap ketukan. */
function numField(label, value, { min, max, step = 1, onSet, hint, unit = 'mm' }) {
  const input = h('input', {
    type: 'number', min, max, step, inputmode: 'decimal', value: r1(value),
  });
  input.addEventListener('change', () => {
    const v = parseFloat(input.value);
    if (!Number.isFinite(v)) {
      input.value = r1(value);
      return;
    }
    onSet(v);
  });
  return h('div', { class: 'field' },
    h('label', { text: label }),
    h('div', { class: 'num' }, input, h('span', { class: 'unit', text: unit })),
    hint ? h('p', { class: 'hint', text: hint }) : null);
}

const seg = (options, current, onPick) => h('div', { class: 'seg', role: 'group' },
  options.map(([id, label]) => h('button', {
    type: 'button', 'aria-pressed': String(current === id), onclick: () => { if (current !== id) onPick(id); },
  }, label)));
const cm = (d) => `${d.length / 10} x ${d.width / 10} x ${d.height / 10} cm`;

/**
 * Saiz cepat ikut jengkal tangan budak (bos, 6 Dis 2026): Kecil ½, Sederhana 1, Besar 2
 * jengkal. Gaya dalam baris (bukan styles.css): fail CSS yang masih dalam cache tidak
 * merosakkan butang dua baris ini.
 */
function presetRow() {
  const kind = state.params.kind;
  const on = presetOf(built.plan, kind);
  return [
    h('div', { class: 'seg', role: 'group', 'aria-label': 'Saiz cepat' }, PRESETS.map((pr) => h('button', {
      type: 'button',
      'aria-pressed': String(on === pr.id),
      style: 'display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 4px',
      onclick: () => { if (on !== pr.id) set(presetPatch(pr.id, kind)); },
    }, h('span', { text: pr.name, style: 'font-size:13px' }),
    h('span', { text: pr.span, style: 'font-size:11px;font-weight:400' })))),
    h('p', { class: 'hint', text: `Ikut jengkal tangan budak, 1 jengkal ≈ ${JENGKAL / 10} cm. `
      + `${PRESETS.map((pr) => `${pr.name} ${cm(pr[kind])}`).join(', ')}`
      + `${kind === 'almari' ? ' (lebar x dalam x tinggi)' : ''}. Boleh ubah sendiri di bawah.` }),
  ];
}

const NAMES = {
  length: 'panjang', width: 'lebar', height: 'tinggi', drawers: 'bilangan laci',
};

function renderPanel() {
  const root = els.inspector;
  const scroll = root.scrollTop;
  const p = state.params;
  root.replaceChildren(
    h('h2', { class: 'insp-title', text: 'Box Maker 3D Print' }),
    group('Jenis',
      seg(KINDS.map((k) => [k.id, k.name]), p.kind, (id) => {
        // Setiap jenis bermula pada saiz cepat Sederhana (1 jengkal), supaya butangnya terpilih.
        set({ kind: id, ...presetPatch('sederhana', id) });
      }),
      h('p', { class: 'hint', text: almari()
        ? 'Almari kecil dengan laci yang ditarik keluar. Rumah dicetak terlentang, setiap laci dicetak bukaan ke atas.'
        : 'Kotak dengan penutup sarung.' })),
    ...(almari() ? almariGroups() : kotakGroups()),
    group('Warna (preview sahaja)',
      h('div', { class: 'row', style: 'flex-wrap:wrap' }, COLOURS.map((c) => h('button', {
        type: 'button',
        class: 'swatch',
        title: c.name,
        'aria-label': c.name,
        'aria-pressed': String(p.colour === c.id),
        style: `background:${c.hex};width:28px;height:28px;cursor:pointer;${p.colour === c.id ? 'outline:2px solid var(--accent);outline-offset:2px;' : ''}`,
        onclick: () => set({ colour: c.id }),
      })))),
  );
  root.scrollTop = scroll;
}

const wallGroup = (rows, tallText) => group('Dinding satu garisan',
  stat('Dinding', `${BOX3D.wallT} mm, satu garisan nozzle 0.4`),
  stat('Lantai', `${BOX3D.floorT} mm, 4 lapisan 0.2`),
  ...rows,
  stat('Berat PLA', `~${Math.max(1, Math.round(built.grams))} g`),
  tallText ? h('p', { class: 'warn', text: tallText }) : null,
  h('p', { class: 'hint', text: 'Macam Super jimat di Tray Organizer: paling ringan dan paling laju dicetak, '
    + 'untuk barang ringan. Dinding nipis dan lentur.' }));

function kotakGroups() {
  const p = state.params;
  const { plan } = built;
  const inside = p.measure === 'inside';
  const max = maxInner(p.lid);
  const shown = inside ? plan.inner : plan.closed;
  return [
    group('Saiz',
      presetRow(),
      seg([['inside', 'Ukuran dalam'], ['outside', 'Ukuran luar']], p.measure, (id) => {
        // Kekalkan kotak yang sama, cuma cara membacanya bertukar.
        const from = id === 'inside' ? plan.inner : plan.closed;
        set({ measure: id, length: from.length, width: from.width, height: from.height });
      }),
      h('p', { class: 'hint', text: inside
        ? 'Ruang untuk barang di dalam kotak.'
        : `Kotak siap${p.lid ? ' bertutup' : ''}, diukur dari luar.` }),
      ['length', 'width', 'height'].map((k) => numField(
        { length: 'Panjang', width: 'Lebar', height: 'Tinggi' }[k], shown[k],
        { min: 1, max: BOX3D.bed, step: 1, onSet: (v) => set({ [k]: v }) },
      )),
      plan.clamped.length
        ? h('p', { class: 'warn', text: `Dihadkan supaya muat Bambu Lab A1: ${plan.clamped.map((k) => NAMES[k]).join(', ')}.` })
        : null,
      h('p', { class: 'hint', text: `Paling besar: kotak siap ${BOX3D.bed} x ${BOX3D.bed} x ${BOX3D.bed} mm, saiz katil `
        + `Bambu Lab A1 (ruang dalam ${max.length} x ${max.width} x ${max.height} mm). Paling kecil ${BOX3D.minInner} mm ruang dalam.` }),
      stat('Ruang dalam', mm3(plan.inner)),
      stat(p.lid ? 'Siap bertutup' : 'Kotak siap', mm3(plan.closed))),
    group('Penutup',
      h('label', { class: 'check' },
        h('input', { type: 'checkbox', checked: p.lid, onchange: (e) => set({ lid: e.target.checked }) }),
        'Ada penutup sarung'),
      p.lid ? [
        numField('Dalam penutup', plan.lid.depth, {
          min: BOX3D.lidMin, max: BOX3D.lidMax, step: 1, onSet: (v) => set({ lidDepth: v }),
          hint: p.lidDepth == null ? `Ikut tinggi kotak (${lidDepthFor(plan.box.height)} mm).` : 'Ditaip sendiri.',
        }),
        p.lidDepth != null
          ? h('button', { type: 'button', class: 'link', onclick: () => set({ lidDepth: null }) }, 'Ikut tinggi kotak semula')
          : null,
        h('p', { class: 'hint', text: `Penutup menyarung di LUAR dinding kotak, longgar ${BOX3D.clear} mm setiap sisi, `
          + 'jadi ia memegang rim kotak supaya tak melengkung. Bucunya sepusat dengan bucu kotak.' }),
        stat('Penutup (dicetak)', mm3(plan.lid)),
      ] : h('p', { class: 'hint', text: 'Kotak terbuka, tanpa penutup.' })),
    group('Bucu',
      numField('Jejari bucu dalam', plan.box.fillet, {
        min: 0, max: BOX3D.filletMax, step: 0.5, onSet: (v) => set({ fillet: v }),
        hint: 'Bucu bulat lebih kuat dan lebih kemas dicetak. 0 = bucu tajam.',
      })),
    wallGroup([stat('Kotak (dicetak)', mm3(plan.box))], plan.tall
      ? `Dinding ${BOX3D.wallT} mm setinggi ${r1(plan.box.height)} mm boleh bergoyang semasa dicetak. Cetak perlahan, atau rendahkan kotak.`
      : ''),
  ];
}

function almariGroups() {
  const { plan } = built;
  return [
    group('Saiz almari (luar)',
      presetRow(),
      numField('Lebar', plan.closed.length, { min: ALMARI.min, max: BOX3D.bed, onSet: (v) => set({ length: v }) }),
      numField('Tinggi', plan.closed.height, { min: ALMARI.min, max: BOX3D.bed, onSet: (v) => set({ height: v }) }),
      numField('Dalam', plan.closed.width, { min: ALMARI.min, max: almariMaxDepth(), onSet: (v) => set({ width: v }) }),
      plan.clamped.length
        ? h('p', { class: 'warn', text: `Dihadkan: ${plan.clamped.map((k) => NAMES[k]).join(', ')}`
          + `${plan.clamped.includes('drawers') ? ` (setiap laci perlu sekurang-kurangnya ${ALMARI.bayMin} mm tinggi)` : ''}.` })
        : null,
      h('p', { class: 'hint', text: `Paling besar: lebar dan tinggi ${BOX3D.bed} mm, saiz katil Bambu Lab A1; dalam `
        + `${almariMaxDepth()} mm, supaya laci dan siripnya muat katil. Paling kecil ${ALMARI.min} mm.` })),
    group('Laci',
      numField('Bilangan laci', plan.drawers, {
        min: 1, max: ALMARI.drawersMax, step: 1, unit: 'laci', onSet: (v) => set({ drawers: Math.round(v) }),
      }),
      stat('Ruang setiap laci', `${r1(plan.bay.width)} x ${r1(plan.bay.height)} mm, dalam ${r1(plan.bay.depth)} mm`),
      stat('Laci (dicetak)', mm3(plan.drawer)),
      h('p', { class: 'hint', text: `Laci longgar ${ALMARI.clear} mm setiap sisi dan di atas, duduk atas para. `
        + `Pemegang: sirip menegak ${ALMARI.fin.thick} mm di tengah depan, keluar ${ALMARI.fin.out} mm, dicetak tanpa sokongan.` })),
    wallGroup([stat('Rumah (dicetak terlentang)', mm3(plan.carcass))], plan.tall
      ? `Almari sedalam ${r1(plan.closed.width)} mm: rumah dicetak terlentang, jadi dinding ${BOX3D.wallT} mm setinggi itu boleh bergoyang. Cetak perlahan.`
      : ''),
  ];
}

// ---- bar atas ----------------------------------------------------------------------------

els.name.value = state.name;
els.name.addEventListener('change', () => {
  state.name = els.name.value.trim() || UNTITLED;
  els.name.value = state.name;
  persist();
});
els.views.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-pose]');
  if (!btn || btn.dataset.pose === state.pose) return;
  state.pose = btn.dataset.pose;
  refresh();
});
els.frame.addEventListener('click', () => view?.frame());

// ---- export -----------------------------------------------------------------------------

function saveBlob(name, data, type) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Satu bahagian sebagai fail STL: 'box', 'lid', 'rumah' (almari) atau 'laci'. */
const stl = (which) => {
  const { plan } = built;
  const part = { box: built.box, lid: built.lid, rumah: built.carcass, laci: built.drawer }[which];
  const o = { box: plan.box, lid: plan.lid, rumah: plan.carcass, laci: plan.drawer }[which];
  const word = { box: 'kotak', lid: 'penutup', rumah: 'rumah', laci: 'laci' }[which];
  const stem = almari() ? almariStem(plan) : stemOf(plan);
  return {
    name: `${stem}-${word}.stl`,
    data: new Uint8Array(trianglesToStl(part.mesh, `SifuLaser Box 3D ${word} ${r1(o.length)}x${r1(o.width)}x${r1(o.height)}`)),
  };
};

/** Fail dalam ZIP tidak melalui cangkuk muat turun yang menjenamakan; dibuat di sini. */
async function branded(file) {
  try {
    const { brandFile } = await import('/shared/brand-core.js');
    const out = brandFile(file.name, 'model/stl', file.data);
    return { name: out.name, data: out.data };
  } catch {
    return file;
  }
}

/** Almari: satu STL (satu plate) atau ZIP satu STL setiap plate. */
async function downloadPlates(plates) {
  const stem = almariStem(built.plan);
  const file = (pl, name) => ({
    name,
    data: new Uint8Array(trianglesToStl(plateMesh(built, pl), `SifuLaser Box 3D ${plateLabel(pl)}`)),
  });
  if (plates.length === 1) {
    const f = file(plates[0], `${stem}-semua.stl`);
    saveBlob(f.name, f.data, 'model/stl');
    return;
  }
  const files = [];
  for (const [k, pl] of plates.entries()) files.push(await branded(file(pl, `${stem}-plate-${k + 1}.stl`)));
  saveBlob(`${stem}-semua.zip`, makeZip(files), 'application/zip');
}

function openExport() {
  const { plan } = built;
  const parts = almari()
    ? [
      ['rumah', 'Rumah almari', `${mm3(plan.carcass)}, dicetak terlentang: belakang di katil, bukaan ke atas`],
      ['laci', `Laci (cetak ${plan.drawers} kali)`, `${mm3(plan.drawer)}, dicetak bukaan ke atas, pemegang sirip di depan`],
    ]
    : [
      ['box', 'Kotak', `${mm3(plan.box)}, dicetak bukaan ke atas`],
      ...(plan.lid ? [['lid', 'Penutup', `${mm3(plan.lid)}, dicetak terbalik (atas penutup di katil)`]] : []),
    ];
  const dlg = els.exportDlg;
  const savedLine = h('p', { class: 'note', hidden: true });
  const fileRow = (title, text, make) => h('div', { class: 'row', style: 'justify-content:space-between;gap:12px' },
    h('div', {}, h('b', { text: title }), h('p', { class: 'hint', style: 'margin:2px 0 0', text })),
    h('button', {
      type: 'button',
      class: 'ghost',
      onclick: () => {
        const f = make();
        saveBlob(f.name, f.data, 'model/stl');
        saveAfterExport(savedLine);
      },
    }, 'STL'));
  // Almari: semua bahagian - rumah dan SETIAP laci - tersusun atas katil A1, satu STL setiap
  // plate (bos, 6 Dis 2026). Ini butang utama; STL satu-satu kekal di bawahnya.
  const plates = almari() ? built.plates : null;
  const allBox = plates ? h('div', {
    style: 'border:1px solid var(--accent);background:var(--accent-soft);border-radius:8px;padding:10px 12px',
  }, h('b', { text: plates.length === 1 ? 'Semua dalam satu STL' : `Semua, ${plates.length} plate` }),
  h('p', { class: 'hint', style: 'margin:2px 0 0', text: plates.length === 1
    ? `Rumah dan ${plan.drawers} laci sudah tersusun atas satu katil A1 (${r1(plates[0].w)} x ${r1(plates[0].d)} mm). `
      + 'Buka terus dalam Bambu Studio dan cetak - tiada fail berganda.'
    : `Tak muat satu katil A1 ${BOX3D.bed} x ${BOX3D.bed}, jadi dipecahkan: `
      + `${plates.map((pl, k) => `plate ${k + 1} ${plateLabel(pl)}`).join('; ')}. Satu STL setiap plate, dalam satu ZIP.` }))
    : null;
  dlg.replaceChildren(h('div', { class: 'dlg-body' },
    h('h2', { text: 'Download STL' }),
    allBox,
    plates ? h('p', { class: 'muted', style: 'margin:4px 0 -4px', text: 'Atau satu-satu:' }) : null,
    parts.map(([which, title, text]) => fileRow(title, text, () => stl(which))),
    h('p', { class: 'muted', text: almari()
      ? `Dinding ${BOX3D.wallT} mm satu garisan, belakang dan lantai ${BOX3D.floorT} mm. Dalam Bambu Studio: Wall generator `
        + 'Arachne dan Wall loops 1 (bukan Spiral vase: rumah ada para, dan laci ada sirip). Tiada sokongan diperlukan. '
        + `Kalau download satu-satu, cetak laci ${plan.drawers} kali.`
      : `Dinding ${BOX3D.wallT} mm satu garisan, lantai ${BOX3D.floorT} mm. Dalam Bambu Studio: `
        + 'paling laju dengan "Spiral vase" (Others > Spiral vase), satu bahagian satu plate. Atau cetak biasa dengan '
        + 'Wall generator: Arachne dan Wall loops 1. Tiada sokongan diperlukan.' }),
    savedLine,
    h('div', { class: 'dlg-actions' },
      h('button', { type: 'button', class: 'ghost', onclick: () => dlg.close() }, 'Tutup'),
      h('button', {
        type: 'button',
        class: 'primary',
        onclick: async () => {
          if (plates) {
            await downloadPlates(plates);
          } else {
            const files = [];
            for (const [which] of parts) files.push(await branded(stl(which)));
            saveBlob(`${stemOf(plan)}.zip`, makeZip(files), 'application/zip');
          }
          saveAfterExport(savedLine);
        },
      }, plates
        ? plates.length === 1 ? 'Download semua (1 STL)' : `Download semua (${plates.length} plate, ZIP)`
        : parts.length > 1 ? 'Download kedua-dua (ZIP)' : 'Download (ZIP)'))));
  dlg.showModal();
  saveAfterExport(savedLine);
}
els.exportBtn.addEventListener('click', openExport);

// ---- reka bentuk tersimpan ------------------------------------------------------------------

const galleryStore = {
  name: () => state.name,
  params: () => {
    const { plan } = built;
    if (almari()) {
      return {
        length: plan.closed.length,
        width: plan.closed.width,
        height: plan.closed.height,
        drawers: plan.drawers,
        grams: Math.round(built.grams),
      };
    }
    return {
      innerLength: plan.inner.length,
      innerWidth: plan.inner.width,
      innerHeight: plan.inner.height,
      length: plan.closed.length,
      width: plan.closed.width,
      height: plan.closed.height,
      lid: state.params.lid ? 1 : 0,
      grams: Math.round(built.grams),
    };
  },
  material: () => `PLA, dinding ${BOX3D.wallT} mm${almari() ? ', almari laci' : ''}`,
  extra: () => ({ box3d: cleanBox(state.params), pose: state.pose }),
  rename: (name) => {
    state.name = name;
    els.name.value = name;
    persist();
  },
  onSaved: (id, title) => {
    state.name = title;
    els.name.value = title;
    persist();
  },
  apply: (row) => applyDesign(row),
};

function applyDesign(row) {
  let extra = null;
  try {
    extra = JSON.parse(row.extra || 'null');
  } catch { /* rekod rosak: tak dibuka */ }
  if (!extra?.box3d) return false;
  state.params = cleanBox(extra.box3d);
  state.pose = POSES.some(([id]) => id === extra.pose) ? extra.pose : 'tutup';
  state.name = row.name || UNTITLED;
  els.name.value = state.name;
  refresh();
  return true;
}

async function saveAfterExport(line) {
  if (!signedIn()) return;
  line.hidden = false;
  line.textContent = 'Menyimpan dalam "Reka bentuk saya"...';
  const ok = await gallery.saveQuietly(galleryStore);
  line.textContent = ok
    ? `✓ Disimpan dalam "Reka bentuk saya" sebagai "${state.name}".`
    : 'Tak dapat simpan ke akaun kali ni. Fail tetap boleh dimuat turun.';
}

const dialogFiller = (build) => function fill(dlg) {
  const close = () => dlg.close();
  dlg.replaceChildren(build(h, galleryStore, close, () => fill(dlg)));
};
const fillSaveDialog = dialogFiller(gallery.saveDialogBody);
const fillFilesDialog = dialogFiller(gallery.filesDialogBody);
for (const [btn, dlg, fill] of [['#saveBtn', '#saveDlg', fillSaveDialog], ['#filesBtn', '#filesDlg', fillFilesDialog]]) {
  $(btn).addEventListener('click', () => { fill($(dlg)); $(dlg).showModal(); });
  $(dlg).addEventListener('click', (e) => { if (e.target === $(dlg)) $(dlg).close(); });
}

// ---- bantuan -----------------------------------------------------------------------------

$('#helpBtn').addEventListener('click', () => {
  const size = ['Pilih saiz', `Kecil, Sederhana atau Besar ikut jengkal tangan budak (1 jengkal ≈ ${JENGKAL / 10} cm): `
    + `½, 1 dan 2 jengkal. Atau taip saiz sendiri.`];
  const steps = almari() ? [
    size,
    ['Download STL', 'Butang Export, "Download semua": rumah dan semua laci sudah tersusun atas katil A1 dalam satu STL '
      + `(satu STL setiap plate kalau tak muat). Atau STL rumah dan laci satu-satu (cetak laci ${built.plan.drawers} kali).`],
    ['Buka dalam Bambu Studio', 'STL "semua" dibuka sebagai satu objek yang sudah tersusun. Nak alih satu bahagian? '
      + 'Klik kanan > Split > To objects.'],
    ['Cetak rumah', 'Terlentang seperti dalam STL: belakang di katil, bukaan depan ke atas. Para antara laci jadi dinding, jadi tiada sokongan.'],
    ['Cetak laci', 'Bukaan ke atas, sirip pemegang di depan. Wall generator Arachne, Wall loops 1. Bukan Spiral vase.'],
    ['Pasang', `Dirikan rumah, masukkan laci dengan sirip di depan. Longgar ${ALMARI.clear} mm setiap sisi.`],
  ] : [
    size,
    ['Download STL', 'Butang Export: STL kotak dan STL penutup, atau kedua-dua dalam ZIP.'],
    ['Buka dalam Bambu Studio', 'Satu bahagian satu plate. Kedua-duanya sudah menghadap betul: kotak bukaan ke atas, penutup terbalik (atasnya di katil).'],
    ['Pilih cara cetak', 'Paling laju: Others > Spiral vase (dinding satu garisan berterusan). Atau biasa: Wall generator Arachne, Wall loops 1. Tiada sokongan.'],
    ['Pasang penutup', `Terbalikkan penutup dan sarungkan dari atas. Longgar ${BOX3D.clear} mm setiap sisi; kalau terlalu ketat atau longgar, beritahu kami jenis filamen anda.`],
  ];
  els.helpDlg.replaceChildren(h('div', { class: 'dlg-body' },
    h('h2', { text: almari() ? 'Cara cetak almari laci' : 'Cara cetak kotak' }),
    h('ol', { class: 'steps' }, steps.map(([main, note]) => h('li', {}, main, h('span', { text: ` ${note}` })))),
    h('div', { class: 'dlg-actions' }, h('button', { type: 'button', class: 'primary', onclick: () => els.helpDlg.close() }, 'Faham'))));
  els.helpDlg.showModal();
});

// ---- mula --------------------------------------------------------------------------------

refresh();

// Dari galeri alat lain: ?design=<id>.
{
  const wanted = new URLSearchParams(location.search).get('design');
  if (wanted) {
    gallery.openById(galleryStore, wanted).finally(() => {
      const url = new URL(location.href);
      url.searchParams.delete('design');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    });
  }
}
