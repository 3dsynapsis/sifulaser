// Fidget Clicker - UI: taip nama, nampak 3D, pilih warna, download 3MF / STL.
//
// Paparan "Siap": base, suis (kelabu, pratonton sahaja) dan keycap di atasnya;
// klik keycap untuk tekan. Paparan "Atas katil A1": susunan sebenar fail export.

import * as THREE from '/tray/vendor/three.module.js';
import { OrbitControls } from '/tray/vendor/OrbitControls.js';
import opentype from '/boxmaker/vendor/opentype.module.js';
import { trianglesToStl } from '/tray/src/geom/tray3d.js';
import {
  CLICKER, FITS, FONTS, fontById, DEFAULT_FONT, SHAPES, shapeById, letterHalf, buildBase, buildKeycap, glyphShapes, layoutPlate, cleanName, slotX,
} from './geom.js?v=20261211h'; // NAIKKAN ?v bersama index.html
import { build3mf } from './threemf.js?v=20261211h';
import { makeZip } from '/puzzle/src/zip.js';

const C = CLICKER;
const KEY = 'sifulaser.clicker.v1';

// Warna PLA Basic Bambu yang biasa ada.
const PALETTE = [
  ['Putih', '#FFFFFF'], ['Hitam', '#1A1A1A'], ['Kelabu', '#8E9089'], ['Merah', '#C12E1F'],
  ['Pink', '#F5547C'], ['Oren', '#FF6A13'], ['Kuning', '#F4EE2A'], ['Hijau', '#00AE42'],
  ['Biru langit', '#56B7E6'], ['Biru', '#0A2989'], ['Ungu', '#5E43B7'], ['Beige', '#F7E6DE'],
];
const PARTS = [
  ['base', 'Base', 1],
  ['cap', 'Keycap', 2],
  ['letter', 'Huruf', 3],
];

const HEX = /^#[0-9a-f]{6}$/i;
const DEFAULT = { names: 'INA\nSHAM', colors: { base: '#FFFFFF', cap: '#F5547C', letter: '#FFFFFF' }, fit: 'biasa', ear: true, view: 'siap', font: DEFAULT_FONT, shape: 'lengkung' };

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!s) return structuredClone(DEFAULT);
    return {
      names: typeof s.names === 'string' ? s.names : DEFAULT.names,
      colors: Object.fromEntries(Object.entries(DEFAULT.colors).map(([k, v]) => [k, HEX.test(s.colors?.[k]) ? s.colors[k] : v])),
      fit: FITS[s.fit] ? s.fit : 'biasa',
      ear: s.ear !== false,
      view: s.view === 'katil' ? 'katil' : 'siap',
      font: fontById(s.font).id,
      shape: shapeById(s.shape).id,
    };
  } catch {
    return structuredClone(DEFAULT);
  }
}
const state = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* pelayar peribadi */ } };

const $ = (id) => document.getElementById(id);
const els = {
  names: $('names'), nameList: $('nameList'), nameWarn: $('nameWarn'), colors: $('colors'),
  fitSeg: $('fitSeg'), fontList: $('fontList'), shapeList: $('shapeList'), fitNote: $('fitNote'), ear: $('earChk'), shopping: $('shopping'),
  stage: $('stage3d'), hint: $('stageHint'), frame: $('frameBtn'), view: $('viewToggle'),
  exportBtn: $('exportBtn'), exportDlg: $('exportDlg'), exportSummary: $('exportSummary'), slotList: $('slotList'),
  helpBtn: $('helpBtn'), helpDlg: $('helpDlg'), helpSteps: $('helpSteps'),
};

/** Senarai nama bersih: baris kosong dibuang, paling banyak maxNames. */
const names = () => state.names.split(/\r?\n/).map(cleanName).filter(Boolean).slice(0, C.maxNames);

// ---- fon dan cache geometri --------------------------------------------------

// Fon dimuat bila dipilih sahaja (bukan semua 8 sekali gus).
const fonts = new Map();   // id -> opentype.Font
const loading = new Map(); // id -> Promise
function loadFont(id) {
  if (!loading.has(id)) {
    loading.set(id, fetch(`/${fontById(id).file}`)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((buf) => { fonts.set(id, opentype.parse(buf)); })
      .catch(() => {
        loading.delete(id); // cuba lagi kali berikutnya
        showHint(`Fon ${fontById(id).name} tak dapat dimuat. Cuba muat semula halaman.`, 6000);
      }));
  }
  return loading.get(id);
}
let font = null;           // fon yang sedang dipakai (null sehingga dimuat)
const fontKey = () => `${state.font}|${font ? 1 : 0}`;

const cache = new Map();
const memo = (k, make) => { if (!cache.has(k)) cache.set(k, make()); return cache.get(k); };
const baseOf = (n) => memo(`b${n}|${state.fit}|${state.ear}`, () => buildBase(THREE, n, { fit: state.fit, ear: state.ear }));
const capKey = (ch) => `${ch}|${state.fit}|${state.shape}|${fontKey()}`;
const capOf = (ch) => memo(`k${capKey(ch)}`, () => buildKeycap(THREE, glyphShapes(THREE, font, ch, undefined, letterHalf(state.shape)), { fit: state.fit, shape: state.shape }));

// ---- 3D ----------------------------------------------------------------------

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
els.stage.append(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 1, 5000);
camera.up.set(0, 0, 1);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(-120, -160, 260);
scene.add(sun);
const fill = new THREE.DirectionalLight(0xffffff, 0.5);
fill.position.set(160, 120, 80);
scene.add(fill);

const root = new THREE.Group();
scene.add(root);

const geoCache = new Map();
function geoOf(key, tris) {
  if (!geoCache.has(key)) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(tris, 3));
    g.computeVertexNormals();
    geoCache.set(key, g);
  }
  return geoCache.get(key);
}
// Satu bahan setiap bahagian; warna ditukar di tempat (tiada bahan baharu
// setiap kali pemilih warna diseret).
const mats = {};
function mat(key) {
  if (!mats[key]) mats[key] = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0 });
  mats[key].color.set(state.colors[key]);
  return mats[key];
}
// Plate standard A1 (Textured PEI): coklat keemasan metalik, bukan hitam -
// bos, 11 Dis 2026: base hitam tenggelam atas katil hitam.
const bed = new THREE.Mesh(new THREE.PlaneGeometry(C.bed, C.bed), new THREE.MeshStandardMaterial({ color: 0xa47c48, roughness: 0.5, metalness: 0.45 }));
bed.position.z = -0.05;
const grid = new THREE.GridHelper(C.bed, 16, 0x7a5a32, 0x8c6a3e);
grid.rotation.x = Math.PI / 2;
// Dua plate dalam paparan "Atas katil A1": kiri base, kanan keycap.
const PLATE_DX = C.bed / 2 + 14;
const bed2 = bed.clone(), grid2 = grid.clone();
bed.position.x = grid.position.x = -PLATE_DX;
bed2.position.x = grid2.position.x = PLATE_DX;
const switchMat = new THREE.MeshStandardMaterial({ color: 0x3a3d44, roughness: 0.6 });
const switchGeo = (() => {
  const g = new THREE.BoxGeometry(14.6, 14.6, 6.6);
  g.translate(0, 0, 3.3);
  return g;
})();

let pressables = [];

function rebuild() {
  root.clear();
  pressables = [];
  const list = names();
  const plateTop = C.plateZ + C.plateT;
  if (state.view === 'siap') {
    list.forEach((nm, r) => {
      const chars = [...nm];
      const n = chars.length;
      const y = (list.length - 1) / 2 * 36 - r * 36;
      const b = baseOf(n);
      const base = new THREE.Mesh(geoOf(`b${n}|${state.fit}|${state.ear}`, b.tris.concat(b.ear)), mat('base'));
      base.position.set(0, y, 0);
      root.add(base);
      slotX(n).forEach((x, i) => {
        const sw = new THREE.Mesh(switchGeo, switchMat);
        sw.position.set(x, y, plateTop);
        root.add(sw);
        const k = capOf(chars[i]);
        const cap = new THREE.Group();
        cap.add(new THREE.Mesh(geoOf(`kb${capKey(chars[i])}`, k.body), mat('cap')));
        if (k.letter.length) cap.add(new THREE.Mesh(geoOf(`kl${capKey(chars[i])}`, k.letter), mat('letter')));
        cap.position.set(x, y, plateTop + C.rest);
        cap.userData.restZ = plateTop + C.rest;
        root.add(cap);
        pressables.push(cap);
      });
    });
  } else {
    root.add(bed, grid, bed2, grid2);
    const items = [
      ...layoutPlate(list, 'base').items.map((it) => ({ ...it, x: it.x - PLATE_DX })),
      ...layoutPlate(list, 'cap').items.map((it) => ({ ...it, x: it.x + PLATE_DX })),
    ];
    for (const it of items) {
      if (it.kind === 'base') {
        const m = new THREE.Mesh(geoOf(`b${it.n}|${state.fit}|${state.ear}`, baseOf(it.n).tris.concat(baseOf(it.n).ear)), mat('base'));
        m.position.set(it.x, it.y, 0);
        root.add(m);
      } else {
        const k = capOf(it.ch);
        const g = new THREE.Group();
        g.add(new THREE.Mesh(geoOf(`kb${capKey(it.ch)}`, k.body), mat('cap')));
        if (k.letter.length) g.add(new THREE.Mesh(geoOf(`kl${capKey(it.ch)}`, k.letter), mat('letter')));
        g.position.set(it.x, it.y, 0);
        root.add(g);
      }
    }
  }
}

function frame() {
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) box.set(new THREE.Vector3(-40, -20, 0), new THREE.Vector3(40, 20, 20));
  const c = box.getCenter(new THREE.Vector3());
  const s = box.getSize(new THREE.Vector3());
  const r = Math.max(s.x, s.y, s.z * 2, 40) * 0.5;
  const d = r / Math.tan((camera.fov * Math.PI) / 360) * 1.25;
  const dir = state.view === 'siap' ? new THREE.Vector3(0.05, -0.75, 0.66) : new THREE.Vector3(0, -0.35, 0.94);
  camera.position.copy(c).addScaledVector(dir.normalize(), d);
  controls.target.copy(c);
  camera.near = d / 50; camera.far = d * 20;
  camera.updateProjectionMatrix();
  controls.update();
}

function resize() {
  const w = els.stage.clientWidth || 1, h = els.stage.clientHeight || 1;
  renderer.setSize(w, h, false);
  renderer.domElement.style.width = `${w}px`;
  renderer.domElement.style.height = `${h}px`;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(els.stage);

// Klik keycap: tekan 3 mm dan lepas.
const ray = new THREE.Raycaster();
let downAt = null;
renderer.domElement.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5 || state.view !== 'siap') return;
  const r = renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
  const hit = ray.intersectObjects(pressables, true)[0];
  if (!hit) return;
  let g = hit.object;
  while (g.parent && !pressables.includes(g)) g = g.parent;
  g.userData.pressT = performance.now();
});

function tick(t) {
  for (const g of pressables) {
    if (g.userData.pressT === undefined) continue;
    const u = (t - g.userData.pressT) / 180;
    const depth = u < 0.5 ? u * 2 : Math.max(0, 2 - u * 2);
    g.position.z = g.userData.restZ - 3 * Math.min(1, depth);
    if (u >= 1) { g.position.z = g.userData.restZ; delete g.userData.pressT; }
  }
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

let hintTimer = 0;
function showHint(text, ms = 3200) {
  els.hint.textContent = text;
  els.hint.classList.add('show');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => els.hint.classList.remove('show'), ms);
}

// ---- panel -------------------------------------------------------------------

function renderNames() {
  // Baris yang akan jadi nama (selepas dibersihkan); baris tanda sahaja tidak dikira.
  const raw = state.names.split(/\r?\n/).filter((l) => cleanName(l));
  const list = names();
  els.nameList.replaceChildren(...list.map((nm) => {
    const li = document.createElement('li');
    const b = document.createElement('b');
    b.textContent = nm;
    const span = document.createElement('span');
    span.textContent = `${[...nm].length} slot`;
    li.append(b, span);
    return li;
  }));
  const warn = [];
  if (raw.length > C.maxNames) warn.push(`Paling banyak ${C.maxNames} nama satu plate. Nama ke-${C.maxNames + 1} dan seterusnya tidak dibuat.`);
  if (raw.some((l) => [...l.replace(/\s/g, '')].length > C.maxLetters)) warn.push(`Paling panjang ${C.maxLetters} huruf satu nama (muat katil A1).`);
  if (state.names.split(/\r?\n/).some((l) => /[^A-Za-z0-9\s★♥]/.test(l))) warn.push('Hanya huruf A-Z, nombor 0-9, ★ dan ♥. Tanda lain dibuang atau ditukar.');
  els.nameWarn.hidden = !warn.length;
  els.nameWarn.textContent = warn.join(' ');
  renderShopping();
}

function renderColors() {
  els.colors.replaceChildren(...PARTS.map(([key, label, fil]) => {
    const row = document.createElement('div');
    row.className = 'color-row';
    const head = document.createElement('div');
    head.className = 'field-label';
    const name = PALETTE.find(([, hex]) => hex.toUpperCase() === state.colors[key].toUpperCase());
    const left = document.createElement('span');
    const tag = document.createElement('span');
    tag.className = 'muted';
    tag.textContent = `(filament ${fil})`;
    left.append(`${label} `, tag);
    const right = document.createElement('span');
    right.className = 'muted';
    right.textContent = name ? name[0] : state.colors[key];
    head.append(left, right);
    const sw = document.createElement('div');
    sw.className = 'swatches';
    for (const [nm, hex] of PALETTE) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch';
      b.title = nm;
      b.style.background = hex;
      b.setAttribute('aria-pressed', String(hex.toUpperCase() === state.colors[key].toUpperCase()));
      b.onclick = () => setColor(key, hex);
      sw.append(b);
    }
    const pick = document.createElement('input');
    pick.type = 'color';
    pick.title = 'Warna lain';
    pick.value = state.colors[key].length === 7 ? state.colors[key] : '#ffffff';
    pick.oninput = () => setColor(key, pick.value.toUpperCase(), true);
    sw.append(pick);
    row.append(head, sw);
    return row;
  }));
}

function setColor(key, hex, live = false) {
  state.colors[key] = hex;
  save();
  if (!live) renderColors();
  rebuild();
  if (state.colors.cap.toUpperCase() === state.colors.letter.toUpperCase()) showHint('Huruf dan keycap sama warna: huruf tak akan nampak.', 4000);
}

function renderFit() {
  els.fitSeg.replaceChildren(...Object.entries(FITS).map(([id, f]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = f.label;
    b.setAttribute('aria-pressed', String(state.fit === id));
    b.onclick = () => { state.fit = id; save(); renderFit(); rebuild(); };
    return b;
  }));
  const f = FITS[state.fit];
  els.fitNote.textContent = `Lubang suis ${f.hole} mm, stem palang ${f.crossL} x ${f.crossW} mm. `
    + (state.fit === 'biasa' ? 'Cuba ini dahulu.' : state.fit === 'ketat' ? 'Bila suis atau keycap longgar.' : 'Bila suis atau keycap susah masuk.');
}

/** Pilih fon: muat (sekali sahaja), kemudian bina semula huruf. */
async function useFont(id) {
  await loadFont(id);
  if (state.font !== id) return; // pengguna sudah pilih fon lain semasa memuat
  const f = fonts.get(id) || null;
  if (f !== font) {
    font = f;
    rebuild();
  }
}

function renderShapes() {
  els.shapeList.replaceChildren(...SHAPES.map((sh) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'font-btn';
    b.setAttribute('aria-pressed', String(state.shape === sh.id));
    const nm = document.createElement('b');
    nm.textContent = sh.name;
    const note = document.createElement('span');
    note.textContent = sh.note;
    b.append(nm, note);
    b.onclick = () => {
      state.shape = sh.id;
      save();
      renderShapes();
      rebuild();
      if (sh.kind === 'tile') showHint('Kepingan atas batang kon: dicetak tegak tanpa support. Suis nampak sedikit di bawah.', 4500);
    };
    return b;
  }));
}

function renderFonts() {
  els.fontList.replaceChildren(...FONTS.map((f) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'font-btn';
    b.setAttribute('aria-pressed', String(state.font === f.id));
    const nm = document.createElement('b');
    nm.textContent = f.name;
    const note = document.createElement('span');
    note.textContent = f.note;
    b.append(nm, note);
    b.onclick = () => {
      state.font = f.id;
      save();
      renderFonts();
      font = fonts.get(f.id) || null;
      rebuild();
      if (!font) showHint(`Memuat fon ${f.name}...`, 1500);
      useFont(f.id);
    };
    return b;
  }));
}

function renderShopping() {
  const list = names();
  const keys = list.reduce((a, nm) => a + [...nm].length, 0);
  els.shopping.innerHTML = '';
  const ul = document.createElement('ul');
  ul.className = 'buy';
  const li = (t, s) => { const e = document.createElement('li'); e.innerHTML = `${t} <span>${s}</span>`; ul.append(e); };
  li(`<b>${keys}</b> suis papan kekunci jenis MX`, '(satu setiap huruf; 3 pin atau 5 pin, mana-mana)');
  if (state.ear) li(`<b>${list.length}</b> rantai kunci bola`, '(masuk lubang telinga 3.6 mm)');
  li('Filament PLA 3 warna', '(atau satu warna, cetak STL)');
  els.shopping.append(ul);
}

els.names.value = state.names;
let typing = 0;
els.names.addEventListener('input', () => {
  state.names = els.names.value;
  save();
  renderNames();
  clearTimeout(typing);
  typing = setTimeout(() => { rebuild(); frame(); }, 160);
});
document.querySelectorAll('.sym').forEach((b) => b.addEventListener('click', () => {
  const t = els.names;
  const s = t.selectionStart ?? t.value.length, e = t.selectionEnd ?? s;
  t.value = t.value.slice(0, s) + b.dataset.sym + t.value.slice(e);
  t.selectionStart = t.selectionEnd = s + b.dataset.sym.length;
  t.focus();
  t.dispatchEvent(new Event('input'));
}));
els.ear.checked = state.ear;
els.ear.addEventListener('change', () => { state.ear = els.ear.checked; save(); renderShopping(); rebuild(); });

function setView(v) {
  state.view = v;
  save();
  for (const b of els.view.querySelectorAll('.vt')) b.setAttribute('aria-selected', String(b.dataset.view === v));
  rebuild();
  frame();
  showHint(v === 'siap' ? 'Klik keycap untuk tekan. Seret untuk pusing.' : 'Dua fail: kiri plate base (satu warna), kanan plate keycap.');
}
els.view.addEventListener('click', (e) => { const b = e.target.closest('.vt'); if (b) setView(b.dataset.view); });
els.frame.addEventListener('click', frame);

// ---- export ------------------------------------------------------------------

const stem = () => `fidget-clicker-${names().join('-').replace(/[★]/g, 'bintang').replace(/[♥]/g, 'hati').toLowerCase() || 'nama'}`;

/** Objek satu plate: kind 'base' atau 'cap'. */
function plateObjects(kind) {
  const lay = layoutPlate(names(), kind);
  return lay.items.map((it) => {
    if (it.kind === 'base') {
      return { name: `${it.name} base`, x: it.x, y: it.y, parts: [{ name: `${it.name} base`, tris: baseOf(it.n).tris, extruder: 1 }, { name: 'telinga rantai', tris: baseOf(it.n).ear, extruder: 1 }] };
    }
    const k = capOf(it.ch);
    return {
      name: `${it.name} ${it.i + 1} ${it.ch}`,
      x: it.x,
      y: it.y,
      parts: [{ name: 'keycap', tris: k.body, extruder: 2 }, { name: `huruf ${it.ch}`, tris: k.letter, extruder: 3 }],
    };
  });
}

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

els.exportBtn.addEventListener('click', async () => {
  await useFont(state.font);
  const list = names();
  if (!list.length) { showHint('Taip sekurang-kurangnya satu nama dahulu.'); return; }
  // Tanpa fon, keycap A-Z/0-9 tiada huruf: jangan biar fail kosong dimuat turun.
  if (!font && list.some((nm) => [...nm].some((ch) => /[A-Z0-9]/.test(ch)))) {
    showHint('Fon huruf belum dimuat, jadi keycap akan kosong. Muat semula halaman dan cuba lagi.', 6000);
    return;
  }
  const keys = list.reduce((a, nm) => a + [...nm].length, 0);
  els.exportSummary.textContent = `${list.join(', ')}: ${list.length} base dan ${keys} keycap - plate Bambu Lab A1 (256 x 256 mm). Muatkan filament:`;
  els.slotList.replaceChildren(...PARTS.map(([key, label, fil]) => {
    const li = document.createElement('li');
    const sw = document.createElement('i');
    sw.style.background = state.colors[key];
    const nm = PALETTE.find(([, hex]) => hex.toUpperCase() === state.colors[key].toUpperCase());
    li.append(`Slot ${fil}`, sw, `${nm ? nm[0] : state.colors[key]} - ${label.toLowerCase()}`);
    return li;
  }));
  els.exportDlg.showModal();
});

const WORD = { base: 'base', cap: 'keycap' };

/** Satu fail: fmt '3mf' | 'stl', kind 'base' | 'cap'. */
function plateFile(fmt, kind) {
  const objects = plateObjects(kind);
  const title = `Fidget Clicker ${names().join(' ')} - ${WORD[kind]}`;
  if (fmt === '3mf') return { name: `${stem()}-${WORD[kind]}.3mf`, data: build3mf({ objects, title }), type: 'model/3mf' };
  const all = [];
  for (const o of objects) {
    for (const p of o.parts) for (let i = 0; i < p.tris.length; i += 3) all.push(p.tris[i] + o.x, p.tris[i + 1] + o.y, p.tris[i + 2]);
  }
  return { name: `${stem()}-${WORD[kind]}.stl`, data: new Uint8Array(trianglesToStl(all, `SifuLaser ${title}`)), type: 'model/stl' };
}

/** Fail dalam ZIP tidak melalui cangkuk muat turun yang menjenamakan; dibuat di sini. */
async function branded(file) {
  try {
    const { brandFile } = await import('/shared/brand-core.js');
    const out = brandFile(file.name, file.type, file.data);
    return { name: out.name, data: out.data };
  } catch {
    return file;
  }
}

els.exportDlg.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-fmt]');
  if (!b) return;
  const { fmt, part } = b.dataset;
  if (part === 'all') {
    const files = [];
    for (const kind of ['base', 'cap']) files.push(await branded(plateFile(fmt, kind)));
    saveBlob(`${stem()}-${fmt}.zip`, makeZip(files), 'application/zip');
  } else {
    const f = plateFile(fmt, part);
    saveBlob(f.name, f.data, f.type);
  }
});

// ---- bantuan -----------------------------------------------------------------

const HELP = [
  ['Taip nama', 'satu nama satu baris. Setiap huruf dapat satu slot dan satu keycap.'],
  ['Export 3MF', 'dua fail: base dan keycap, cetak satu-satu. Base filament 1, keycap filament 2, huruf filament 3 - muatkan warna pilihan dalam slot itu.'],
  ['Cetak', 'PLA, lapisan 0.2 mm, tanpa support. Semua bahagian dicetak tegak seperti dalam fail.'],
  ['Pasang suis', 'tekan suis MX ke lubang base dari atas sampai berbunyi klik.'],
  ['Pasang keycap', 'tekan keycap ke stem suis. Longgar? Export semula dengan kelonggaran Ketat.'],
  ['Rantai kunci', 'masukkan rantai bola ke lubang telinga di hujung base.'],
];
els.helpSteps.innerHTML = HELP.map(([a, b]) => `<li><b>${a}</b> <span>${b}</span></li>`).join('');
els.helpBtn.addEventListener('click', () => els.helpDlg.showModal());

// ---- mula --------------------------------------------------------------------

renderNames();
renderColors();
renderFit();
renderFonts();
renderShapes();
for (const b of els.view.querySelectorAll('.vt')) b.setAttribute('aria-selected', String(b.dataset.view === state.view));
resize();
rebuild();
frame();
useFont(state.font);
showHint(state.view === 'siap' ? 'Klik keycap untuk tekan. Seret untuk pusing.' : 'Dua fail: kiri plate base (satu warna), kanan plate keycap.');
