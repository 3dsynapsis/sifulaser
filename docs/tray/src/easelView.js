// Pandangan 3D Stand Pinggan & Frame (bos, 19 Disember 2026). View3D Stand Nama melukis
// keping laser: setiap panel diekstrud dari outline yang SAMA yang ditulis ke fail potong,
// dengan ira kayu dan tepi terbakar ikut material. Di sini ditambah barang contoh (pinggan
// atau frame) yang bersandar pada stand, supaya pelanggan nampak saiznya.
//
// Tiga cara melihat:
//   siap   - stand dengan pinggan / frame di atasnya
//   stand  - stand sahaja (nampak cangkuk dan slot)
//   rata   - keping seperti dipotong, rata di atas meja

import * as THREE from '../../stand/vendor/three.module.js';
import { View3D } from '../../stand/src/view3d.js';
import { nest } from '../../stand/src/export.js';

const rgb = (hex) => [
  (parseInt(hex.slice(1), 16) >> 16) & 255,
  (parseInt(hex.slice(1), 16) >> 8) & 255,
  parseInt(hex.slice(1), 16) & 255,
];
const hex2 = (ch) => `#${ch.map((c) => Math.max(0, Math.min(255, Math.round(c)))
  .toString(16).padStart(2, '0')).join('')}`;
const shadeHex = (hex, k) => hex2(rgb(hex).map((c) => (k >= 0 ? c + (255 - c) * k : c * (1 + k))));
const charColor = (hex) => hex2(rgb(hex).map((c) => 16 + c * 0.09));

/** Pilihan lukisan View3D untuk satu material (cara Stand Nama). */
export const looksOf = (m) => ({
  color: m.color,
  edge: m.char ? charColor(m.color) : shadeHex(m.color, -0.18),
  charred: !!m.char,
  grain: m.grain || 'wood',
});

/** Pinggan seramik: putih dengan jalur biru dan garis emas di bibir. */
function plateTexture() {
  const cv = document.createElement('canvas');
  cv.width = 8;
  cv.height = 256;
  const g = cv.getContext('2d');
  g.fillStyle = '#f7f5ef';
  g.fillRect(0, 0, 8, 256);
  // v lathe: 0 di tengah belakang, 1 di tengah depan (lihat profil di bawah).
  const band = (v0, v1, col) => { g.fillStyle = col; g.fillRect(0, (1 - v1) * 256, 8, (v1 - v0) * 256); };
  band(0.5, 0.6, '#2f5d9e');
  band(0.6, 0.63, '#c9a227');
  band(0.69, 0.72, '#2f5d9e');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Pinggan: badan putaran. Belakang (bawah pinggan) pada z = 0, depan ke +z. */
function plateMesh(R, T) {
  const prof = [
    [0, 0.08], [0.36 * R, 0.08], [0.38 * R, 0], [0.42 * R, 0],      // kaki pinggan
    [0.78 * R, 0.5 * T], [R, 0.86 * T], [R, T],                      // belakang ke bibir
    [0.96 * R, T], [0.7 * R, 0.55 * T], [0.5 * R, 0.3 * T], [0, 0.28 * T], // muka depan
  ].map(([r, h]) => new THREE.Vector2(r, h));
  const geo = new THREE.LatheGeometry(prof, 72);
  geo.rotateX(Math.PI / 2);                        // paksi putaran (y) -> z
  geo.translate(0, R, 0);                          // tepi bawah pada y = 0
  const mat = new THREE.MeshStandardMaterial({ map: plateTexture(), roughness: 0.25, metalness: 0.05, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Frame: bingkai kayu gelap dengan gambar di dalamnya. */
function frameMesh(W, H, T) {
  const g = new THREE.Group();
  const border = Math.max(8, Math.min(W, H) * 0.08);
  const wood = new THREE.MeshStandardMaterial({ color: '#4a3324', roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), wood);
  body.position.set(0, H / 2, T / 2);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 64;
  const c2 = cv.getContext('2d');
  const grad = c2.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, '#9cc3e6');
  grad.addColorStop(0.62, '#e8eef2');
  grad.addColorStop(0.63, '#7aa36b');
  grad.addColorStop(1, '#5b8450');
  c2.fillStyle = grad;
  c2.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(W - 2 * border, H - 2 * border),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
  pic.position.set(0, H / 2, T + 0.2);
  g.add(pic);
  return g;
}

export class EaselView extends View3D {
  /**
   * @param built  hasil buildStand
   * @param o      { pose: 'siap' | 'stand' | 'rata', material, backdrop }
   */
  show(built, o) {
    const looks = { ...looksOf(o.material), backdrop: o.backdrop || 'light' };
    const t = built.params.thickness;
    let result;
    if (o.pose === 'rata') {
      const { placed, width, height } = nest(built.panels, { gap: 8, sheetWidth: 600 });
      result = {
        params: { thickness: t },
        panels: placed.map(({ panel, dx, dy }) => ({
          ...panel,
          frame: { origin: [dx, dy, t], U: [1, 0, 0], V: [0, 1, 0], N: [0, 0, 1] },
        })),
        derived: { empty: false, baseW: width, baseD: height, standHeight: t },
      };
    } else {
      result = { params: { thickness: t }, panels: built.panels, derived: built.derived };
    }
    this.build(result, looks);

    let top = result.derived.standHeight;
    if (o.pose === 'siap') {
      const it = built.item;
      const obj = it.round ? plateMesh(it.w / 2, it.t) : frameMesh(it.w, it.h, it.t);
      const f = it.frame;
      const basis = new THREE.Matrix4().makeBasis(
        new THREE.Vector3(...f.U), new THREE.Vector3(...f.V), new THREE.Vector3(...f.N),
      ).setPosition(new THREE.Vector3(...f.origin));
      const holder = new THREE.Group();
      holder.applyMatrix4(basis);
      holder.add(obj);
      this.root.add(holder);
      top = Math.max(top, f.origin[2] + it.h * f.V[2] + it.t);
    }
    // Bingkai kamera ikut keseluruhan (barang lebih tinggi dari stand), semula bila saiz
    // atau cara melihat berubah.
    const d = result.derived;
    this.standSize = Math.max(d.baseW, d.baseD, top);
    this.controls.target.set(0, 0, o.pose === 'rata' ? 0 : top / 2);
    const key = JSON.stringify([o.pose, Math.round(d.baseW), Math.round(d.baseD), Math.round(top)]);
    if (key !== this.fitKey) {
      this.fitKey = key;
      if (o.pose === 'rata') this.setView('top');
      else this.frame();
    }
  }
}
