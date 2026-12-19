// Stand Pinggan & Frame (bos, 19 Disember 2026): stand meja dua keping bersilang untuk
// pinggan hiasan, frame gambar atau plak, dipotong laser. Halaman /pinggan/ memuatkan fail
// ini. Ia hidup bersama kod Tray Organizer untuk halaman dan galeri "Reka bentuk saya"
// (alatnya sendiri: 'pinggan'), dan guna 3D serta fail potong Stand Nama (/stand/src/).
//
// Tetapan disimpan automatik dalam pelayar ini; Simpan menghantarnya ke akaun.

import {
  MATERIALS, materialOf, KINDS, ITEMS, LIMITS, DEFAULTS, PRESETS,
  cleanParams, buildStand, cutPanelsFor, presetOf, presetPatch, stemOf,
} from './geom/easel.js';
import { EaselView } from './easelView.js';
import { toSvg, toPdf } from '../../stand/src/export.js';
import * as gallery from './designs.js';
import { signedIn } from './cloud.js';

const UNTITLED = 'Stand pinggan tanpa nama';
gallery.useTool('pinggan', UNTITLED, 'Yang disimpan ialah tetapannya - barang, saiz, jenis stand, material dan sudut - '
  + 'bukan fail potong. Jadi reka bentuk lama masih boleh diedit, dan sentiasa dipotong dengan versi alat yang terkini.');

const KEY = 'sifulaser.pinggan.v1';
const POSES = [['siap', 'Dengan barang'], ['stand', 'Stand sahaja'], ['rata', 'Keping rata']];
const $ = (sel) => document.querySelector(sel);

const els = {
  name: $('#projectName'),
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
        params: cleanParams(raw.params || {}),
        pose: POSES.some(([id]) => id === raw.pose) ? raw.pose : 'siap',
      };
    }
  } catch { /* pelayar tanpa storan: mula baharu */ }
  return { name: UNTITLED, params: cleanParams(DEFAULTS), pose: 'siap' };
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
const cm = (mm) => `${r1(mm / 10)} cm`;

// ---- pandangan 3D ----------------------------------------------------------------------

let view = null;
try {
  view = new EaselView(els.stage3d);
} catch {
  els.hint.textContent = '3D tak dapat dibuka dalam browser ni. Fail potong tetap boleh dimuat turun.';
  els.hint.classList.add('show');
}

// Butang paparan dibina di sini, bukan dalam HTML: HTML dan JS dari cache berbeza tak
// boleh tinggalkan butang mati.
els.views.replaceChildren(...POSES.map(([id, label]) => h('button', {
  class: 'vt', type: 'button', role: 'tab', 'data-pose': id, 'aria-selected': String(id === state.pose),
}, label)));

/** Bina semula stand dan lukis semula semuanya. */
function refresh() {
  built = buildStand(state.params);
  const m = materialOf(state.params.material);
  if (view) view.show(built, { pose: state.pose, material: m, backdrop: 'light' });
  for (const btn of els.views.querySelectorAll('[data-pose]')) {
    btn.setAttribute('aria-selected', String(btn.dataset.pose === state.pose));
  }
  renderPanel();
  const d = built.derived;
  const it = built.item;
  const what = it.round ? `pinggan ${cm(it.w)}` : `frame ${cm(it.w)} x ${cm(it.h)}`;
  els.hint.textContent = state.pose === 'rata'
    ? `${built.cutPanels.length} keping setiap set, seperti dipotong · ${m.name} ${built.params.thickness} mm`
    : `Stand ${r1(d.baseW)} x ${r1(d.baseD)} x ${r1(d.standHeight)} mm untuk ${what} · seret untuk pusing`;
  els.hint.classList.add('show');
  persist();
}

function set(patch) {
  state.params = cleanParams({ ...state.params, ...patch });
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

const seg = (options, current, onPick, label) => h('div', { class: 'seg', role: 'group', 'aria-label': label || null },
  options.map(([id, text, sub]) => h('button', {
    type: 'button',
    'aria-pressed': String(current === id),
    style: sub ? 'display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 4px' : null,
    onclick: () => { if (current !== id) onPick(id); },
  }, sub ? [h('span', { text, style: 'font-size:13px' }), h('span', { text: sub, style: 'font-size:11px;font-weight:400' })] : text)));

function renderPanel() {
  const root = els.inspector;
  const scroll = root.scrollTop;
  const p = state.params;
  const it = built.item;
  const pinggan = p.item === 'pinggan';
  const m = materialOf(p.material);

  root.replaceChildren(
    h('h2', { class: 'insp-title', text: 'Stand Pinggan & Frame' }),

    group('Barang',
      seg(ITEMS.map((x) => [x.id, x.name]), p.item, (id) => set(presetPatch(id, 'sederhana')), 'Barang'),
      seg(PRESETS[p.item].map((pr) => [pr.id, pr.name, pr.note]), presetOf(p), (id) => set(presetPatch(p.item, id)), 'Saiz cepat'),
      pinggan
        ? numField('Diameter pinggan', p.diameter, { min: LIMITS.sizeMin, max: LIMITS.sizeMax, onSet: (v) => set({ diameter: v }) })
        : [
          numField('Lebar frame', p.frameW, { min: LIMITS.sizeMin, max: LIMITS.sizeMax, onSet: (v) => set({ frameW: v }) }),
          numField('Tinggi frame', p.frameH, { min: LIMITS.sizeMin, max: LIMITS.sizeMax, onSet: (v) => set({ frameH: v }) }),
        ],
      numField(pinggan ? 'Tebal tepi pinggan' : 'Tebal frame', p.itemT, {
        min: LIMITS.itemTMin, max: LIMITS.itemTMax, onSet: (v) => set({ itemT: v }),
        hint: pinggan
          ? 'Ukur tepi bawah pinggan yang masuk cangkuk. Cangkuk dibuat sedikit lebih lebar.'
          : 'Ukur tebal frame di bahagian bawah. Cangkuk dibuat sedikit lebih lebar.',
      }),
      h('p', { class: 'hint', text: pinggan
        ? 'Pinggan hiasan biasanya 15 - 30 cm. Stand dikira ikut saiz ini.'
        : 'Ukuran LUAR frame, bukan saiz gambar. Stand dikira ikut saiz ini.' })),

    group('Jenis stand',
      h('div', { style: 'display:grid;gap:6px' }, KINDS.map((k) => h('button', {
        type: 'button',
        class: 'strength-card',
        'aria-pressed': String(p.kind === k.id),
        style: `width:100%;${p.kind === k.id ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}`,
        onclick: () => { if (p.kind !== k.id) set({ kind: k.id }); },
      }, h('b', { text: k.name }), h('span', { class: 'hint', style: 'margin:0', text: k.note })))),
      h('p', { class: 'hint', text: p.kind === 'easel'
        ? 'Empat keping tanpa gam: kaki depan bentuk A, dua cangkuk yang disangkut pada palang, dan kaki belakang.'
        : 'Dua keping bersilang tanpa gam: profil sisi dengan cangkuk, dan sandaran yang condong.' })),

    group('Material',
      h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:6px' }, MATERIALS.map((x) => h('button', {
        type: 'button',
        class: 'strength-card',
        'aria-pressed': String(p.material === x.id),
        title: x.name,
        style: `flex-direction:row;align-items:center;gap:8px;${p.material === x.id ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}`,
        onclick: () => { if (p.material !== x.id) set({ material: x.id }); },
      }, h('span', { style: `flex:none;width:18px;height:18px;border-radius:4px;background:${x.color};border:1px solid rgba(0,0,0,.18)` }),
      h('span', { style: 'min-width:0;line-height:1.2' }, h('b', { text: x.name, style: 'display:block;font-size:12px' }),
        h('span', { class: 'hint', style: 'margin:0', text: x.id === 'custom' ? 'tebal sendiri' : `${x.t} mm` }))))),
      p.material === 'custom'
        ? [
          numField('Tebal bahan', p.thickness, { min: LIMITS.tMin, max: LIMITS.tMax, step: 0.1, onSet: (v) => set({ thickness: v }) }),
          numField('Kerf (lebar alur laser)', p.kerf, { min: 0, max: LIMITS.kerfMax, step: 0.01, onSet: (v) => set({ kerf: v }) }),
        ]
        : stat('Tebal / kerf', `${m.t} mm / ${m.kerf} mm`)),

    group('Sudut & slot',
      numField('Sudut sandaran dari meja', p.angle, {
        min: LIMITS.angleMin, max: LIMITS.angleMax, step: 1, unit: '°', onSet: (v) => set({ angle: v }),
        hint: `Biasa 75°. Lebih kecil = lebih condong ke belakang (${LIMITS.angleMin}° - ${LIMITS.angleMax}°).`,
      }),
      numField('Kelonggaran slot', p.fit, {
        min: LIMITS.fitMin, max: LIMITS.fitMax, step: 0.05, onSet: (v) => set({ fit: v }),
        hint: 'Slot = tebal bahan + nilai ini. Ketat sangat? Naikkan 0.05. Longgar? Turunkan.',
      })),

    group('Ringkasan',
      stat('Saiz stand', `${r1(built.derived.baseW)} x ${r1(built.derived.baseD)} x ${r1(built.derived.standHeight)} mm`),
      stat('Barang', pinggan ? `pinggan ${cm(it.w)}` : `frame ${cm(it.w)} x ${cm(it.h)}`),
      stat('Keping setiap set', p.kind === 'easel' ? '4 (kaki depan, 2 cangkuk, kaki belakang)' : '2 (profil + sandaran)'),
      numField('Bilangan set', p.qty, { min: 1, max: LIMITS.qtyMax, step: 1, unit: 'set', onSet: (v) => set({ qty: Math.round(v) }) }),
      built.warnings.map((w) => h('p', { class: 'warn', text: w }))),
  );
  root.scrollTop = scroll;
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
els.frame.addEventListener('click', () => {
  if (!view) return;
  if (state.pose === 'rata') view.setView('top');
  else view.frame();
});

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

function openExport() {
  const p = state.params;
  const m = materialOf(p.material);
  const panels = cutPanelsFor(built);
  const title = `Stand ${p.item === 'pinggan' ? 'Pinggan' : 'Frame'} - ${m.name} ${p.thickness} mm`;
  const stem = stemOf(p);
  const dlg = els.exportDlg;
  const savedLine = h('p', { class: 'note', hidden: true });
  const fileRow = (titleText, text, label, make) => h('div', { class: 'row', style: 'justify-content:space-between;gap:12px' },
    h('div', {}, h('b', { text: titleText }), h('p', { class: 'hint', style: 'margin:2px 0 0', text })),
    h('button', {
      type: 'button',
      class: 'ghost',
      onclick: () => {
        make();
        saveAfterExport(savedLine);
      },
    }, label));
  dlg.replaceChildren(h('div', { class: 'dlg-body' },
    h('h2', { text: 'Download fail potong' }),
    h('p', { class: 'muted', text: `${panels.length} keping (${p.qty} set x ${built.panels.length}) atas ${m.name} ${p.thickness} mm. `
      + 'Garisan merah = potong. Kerf sudah dikira, jadi potong terus tanpa offset.' }),
    fileRow('PDF', 'Untuk LightBurn, RDWorks atau cetak.', 'PDF', () => saveBlob(`${stem}.pdf`, toPdf(panels, { title }), 'application/pdf')),
    h('p', { class: 'muted', text: `Sudut ${p.angle}°, slot ${r1(p.thickness + p.fit)} mm. Uji satu set dahulu: kalau slot ketat atau longgar, `
      + 'ubah "Kelonggaran slot" dan potong semula.' }),
    savedLine,
    h('div', { class: 'dlg-actions' },
      h('button', { type: 'button', class: 'ghost', onclick: () => dlg.close() }, 'Tutup'),
      h('button', {
        type: 'button',
        class: 'primary',
        onclick: () => {
          saveBlob(`${stem}.svg`, toSvg(panels, { title }), 'image/svg+xml');
          saveAfterExport(savedLine);
        },
      }, 'Download SVG'))));
  dlg.showModal();
  saveAfterExport(savedLine);
}
els.exportBtn.addEventListener('click', openExport);

// ---- reka bentuk tersimpan ------------------------------------------------------------------

const galleryStore = {
  name: () => state.name,
  params: () => {
    const p = state.params;
    const d = built.derived;
    return {
      ...(p.item === 'pinggan' ? { diameter: p.diameter } : { frameW: p.frameW, frameH: p.frameH }),
      length: r1(d.baseW),
      width: r1(d.baseD),
      height: r1(d.standHeight),
      thickness: p.thickness,
      qty: p.qty,
    };
  },
  material: () => `${materialOf(state.params.material).name} ${state.params.thickness} mm`,
  extra: () => ({ pinggan: cleanParams(state.params), pose: state.pose }),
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
  if (!extra?.pinggan) return false;
  state.params = cleanParams(extra.pinggan);
  state.pose = POSES.some(([id]) => id === extra.pose) ? extra.pose : 'siap';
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
  const easel = state.params.kind === 'easel';
  const steps = [
    ['Pilih barang dan saiz', 'Pinggan (diameter) atau frame (lebar x tinggi), atau tekan Kecil / Sederhana / Besar. Ukur juga tebal tepi bawah barang.'],
    ['Pilih jenis dan material', 'Klasik lengkung untuk pinggan, Minimal bersudut untuk frame dan plak, Easel mini untuk kanvas, papan tanda dan menu. Material sama seperti Box Maker; tebal dan kerf ikut material.'],
    ['Download dan potong', 'Butang Export: SVG atau PDF, semua keping dalam satu fail. Garisan merah = potong. Kerf sudah dikira.'],
    ...(easel ? [
      ['Pasang cangkuk', 'Cucuk tab setiap cangkuk ke lubang di palang dari depan, dengan cangkuk diangkat sedikit. Bila hujung belakangnya lepas, turunkan: cangkuk terkunci di bawah tepi lubang.'],
      ['Pasang kaki belakang', 'Dari belakang, masukkan slot kaki belakang ke slot di puncak kaki depan, sampai rapat. Dirikan easel.'],
      ['Letak barang', 'Tepi bawah pinggan, kanvas atau frame atas kedua-dua cangkuk, bersandar pada kaki depan.'],
    ] : [
      ['Pasang', 'Masukkan sandaran ke dalam slot profil dari atas, ikut condong slot, sampai rapat. Kaki sandaran dan profil sama-sama di atas meja.'],
      ['Letak barang', 'Tepi bawah pinggan atau frame dalam cangkuk di depan, bersandar pada sandaran.'],
    ]),
  ];
  els.helpDlg.replaceChildren(h('div', { class: 'dlg-body' },
    h('h2', { text: easel ? 'Cara buat easel mini' : 'Cara buat stand pinggan' }),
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
