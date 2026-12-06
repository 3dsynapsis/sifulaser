// Pandangan 3D Box Maker 3D Print (bos, 6 Disember 2026): kotak dan penutupnya daripada
// mesh yang SAMA yang ditulis ke STL, jadi apa di skrin ialah apa yang dicetak.
//
// Tiga cara melihat (almari laci: laci masuk, laci ditarik, rumah terlentang + satu laci):
//   tutup  - kotak siap, penutup terpasang
//   buka   - penutup diangkat di atas kotak, terbalik seperti dipasang
//   katil  - kedua-duanya seperti dicetak, bukaan ke atas, atas katil Bambu Lab A1
//            256 x 256 mm (garis segi empat), supaya nampak kedua-duanya muat. Almari:
//            rumah dan setiap laci seperti dalam STL "semua", satu katil setiap plate
//
// Dunia: mm, z ke atas, lantai di z = 0. Mesh tray3d: x 0..L, y 0..W, z 0..H.

import * as THREE from '../vendor/three.module.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { plateMesh } from './geom/box3d.js';

const GAP = 12;   // antara kotak dan penutup atas katil, mm

// Salinan: translate/rotate BufferGeometry menulis terus ke tatasusunannya, dan mesh
// asal ialah yang ditulis ke STL (dan satu mesh laci dipakai untuk setiap laci).
function geometryOf(mesh, L, W) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(mesh.slice(), 3));
  geo.translate(-L / 2, -W / 2, 0);
  geo.computeVertexNormals();
  return geo;
}

export class Box3DView {
  constructor(container) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(35, 1, 1, 20000);
    this.camera.up.set(0, 0, 1);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.52;

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x30343c, 1.6));
    this.key = new THREE.DirectionalLight(0xffffff, 2.2);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.bias = -0.0008;
    this.scene.add(this.key, this.key.target);
    const fill = new THREE.DirectionalLight(0xdfe9ff, 0.55);
    fill.position.set(-300, -200, 250);
    this.scene.add(fill);

    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(20000, 20000), new THREE.ShadowMaterial({ opacity: 0.22 }));
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.fitKey = null;
    this.running = false;
    this.renderer.domElement.addEventListener('dblclick', () => this.frame());
    new ResizeObserver(() => this.resize()).observe(container);
    this.resize();
    this.start();
  }

  resize() {
    const w = this.container.clientWidth;
    const hgt = this.container.clientHeight;
    if (!w || !hgt) return;
    this.renderer.setSize(w, hgt, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.camera.aspect = w / hgt;
    this.camera.updateProjectionMatrix();
  }

  start() {
    if (this.running) return;
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  clear() {
    for (const child of [...this.root.children]) {
      child.traverse((n) => {
        n.geometry?.dispose();
        if (n.material) n.material.dispose();
      });
      this.root.remove(child);
    }
  }

  /**
   * @param built  hasil buildBox3D
   * @param o      { colour: hex, pose: 'tutup' | 'buka' | 'katil', bed: 256 }
   */
  build(built, o) {
    this.clear();
    if (built.kind === 'almari') {
      this.buildAlmari(built, o);
      return;
    }
    const { plan } = built;
    const mat = () => new THREE.MeshStandardMaterial({ color: o.colour, roughness: 0.55, metalness: 0, side: THREE.DoubleSide });
    const add = (geo) => {
      const m = new THREE.Mesh(geo, mat());
      m.castShadow = true;
      m.receiveShadow = true;
      this.root.add(m);
      return m;
    };
    const B = plan.box;
    const boxMesh = add(geometryOf(built.box.mesh, B.length, B.width));
    let lidMesh = null;
    if (built.lid) {
      const Lp = plan.lid;
      lidMesh = add(geometryOf(built.lid.mesh, Lp.length, Lp.width));
      if (o.pose === 'katil') {
        // Seperti dicetak: bukaan ke atas, sebelah kotak.
        const span = B.length + GAP + Lp.length;
        boxMesh.position.x = -span / 2 + B.length / 2;
        lidMesh.position.x = span / 2 - Lp.length / 2;
      } else {
        // Diterbalikkan: atas penutup (tapaknya semasa dicetak) di atas rim kotak.
        lidMesh.rotation.x = Math.PI;
        const lift = o.pose === 'buka' ? Math.max(25, B.height * 0.55) : 0;
        lidMesh.position.z = B.height + 0.8 + lift;
      }
    }
    // Katil A1, 256 x 256: segi empat nipis di lantai.
    if (o.pose === 'katil') this.bedOutline(o.bed || 256);

    this.finish(JSON.stringify([B.length, B.width, B.height, plan.lid?.height ?? 0, o.pose]));
  }

  /**
   * Almari laci (bos, 6 Dis 2026). Berdiri: depan menghadap kamera (-y), laci masuk
   * ('tutup') atau sebahagian ditarik ('buka'). 'katil': rumah terlentang seperti dicetak
   * dan satu laci di sebelahnya.
   */
  buildAlmari(built, o) {
    const { plan } = built;
    const C = plan.carcass;      // x lebar, y tinggi almari, z dalam (seperti dicetak)
    const Dr = plan.drawer;
    const mat = () => new THREE.MeshStandardMaterial({ color: o.colour, roughness: 0.55, metalness: 0, side: THREE.DoubleSide });
    const add = (geo) => {
      const m = new THREE.Mesh(geo, mat());
      m.castShadow = true;
      m.receiveShadow = true;
      this.root.add(m);
      return m;
    };
    const raw = (mesh) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(mesh.slice(), 3));   // salinan, lihat geometryOf
      return geo;
    };
    if (o.pose === 'katil') {
      // Seperti dalam STL "semua": rumah terlentang dan SETIAP laci, tersusun atas katil A1;
      // lebih dari satu plate bila tak muat, sebaris dari kiri ke kanan.
      const bed = o.bed || 256;
      const step = bed + 40;
      const n = built.plates.length;
      built.plates.forEach((pl, k) => {
        const cx = (k - (n - 1) / 2) * step;
        const geo = raw(plateMesh(built, pl));
        geo.translate(cx - pl.w / 2, -pl.d / 2, 0);
        geo.computeVertexNormals();
        add(geo);
        this.bedOutline(bed, cx);
      });
    } else {
      // Berdiri: (x, y, z) dicetak -> (x, -z, y), kemudian depan di -D/2.
      const house = raw(built.carcass.mesh);
      house.translate(-C.length / 2, 0, 0);
      house.rotateX(Math.PI / 2);
      house.translate(0, C.height / 2, 0);
      house.computeVertexNormals();
      add(house);
      const cells = built.carcass.derived.cells;
      const n = cells.length;
      cells.forEach((cell, i) => {
        const pull = o.pose === 'buka'
          ? Dr.width * (i === n - 1 ? 0.55 : (n > 2 && i === Math.floor((n - 1) / 2)) ? 0.25 : 0)
          : 0;
        const geo = raw(built.drawer.mesh);
        geo.translate(cell.x + (cell.w - Dr.length) / 2 - C.length / 2, -C.height / 2 - pull, cell.y);
        geo.computeVertexNormals();
        add(geo);
      });
    }
    this.finish(JSON.stringify(['almari', C.length, C.width, C.height, plan.drawers, o.pose]));
  }

  bedOutline(bed, cx = 0) {
    const pts = [[-bed / 2, -bed / 2], [bed / 2, -bed / 2], [bed / 2, bed / 2], [-bed / 2, bed / 2], [-bed / 2, -bed / 2]]
      .map(([x, y]) => new THREE.Vector3(cx + x, y, 0.05));
    this.root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x2f7d4f })));
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(bed, bed), new THREE.MeshBasicMaterial({
      color: 0x2f7d4f, transparent: true, opacity: 0.06, depthWrite: false,
    }));
    plate.position.set(cx, 0, 0.02);
    this.root.add(plate);
  }

  /** Cahaya dan bayang ikut saiz; kamera dibingkai semula bila saiz atau cara berubah. */
  finish(fitKey) {
    const box = new THREE.Box3().setFromObject(this.root);
    const size = box.getSize(new THREE.Vector3());
    const reach = Math.max(size.x, size.y, size.z, 60);
    this.key.position.set(reach * 0.8, -reach * 1.3, reach * 1.6);
    this.key.target.position.set(0, 0, size.z / 3);
    const s = reach * 1.3;
    Object.assign(this.key.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: reach * 8 });
    this.key.shadow.camera.updateProjectionMatrix();
    this.bounds = box;
    if (fitKey !== this.fitKey) {
      this.fitKey = fitKey;
      this.frame();
    }
  }

  /** Lihat keseluruhan dari depan kanan, sedikit dari atas. */
  frame() {
    if (!this.bounds) return;
    const size = this.bounds.getSize(new THREE.Vector3());
    const centre = this.bounds.getCenter(new THREE.Vector3());
    const fov = (this.camera.fov * Math.PI) / 180;
    const radius = 0.5 * Math.hypot(size.x, size.y, size.z);
    const dist = (radius / Math.sin(fov / 2)) * 1.05;
    const dir = new THREE.Vector3(0.55, -1, 0.75).normalize();
    this.controls.target.copy(centre);
    this.camera.position.copy(centre).addScaledVector(dir, dist);
    this.camera.near = Math.max(1, dist / 100);
    this.camera.far = dist * 20;
    this.camera.updateProjectionMatrix();
    this.controls.update();
  }
}
