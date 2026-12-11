// Fail 3MF untuk Bambu Studio: satu plate, setiap objek (base, keycap) ada
// bahagian (part) sendiri dengan nombor filament - base = 1, keycap = 2,
// huruf = 3. Bila dibuka, Bambu Studio terus tahu bahagian mana filament apa;
// tiada "Change Filament" satu-satu. WARNA ikut filament yang dimuatkan dalam
// slot 1, 2, 3 (AMS) - alat memberitahu warna mana masuk slot mana.
//
// Diuji dalam Bambu Studio 2.9 pada 11 Dis 2026, lima versi fail:
//   * mengaku "BambuStudio" + project_settings separuh: warna masuk, TETAPI
//     amaran "Customized Preset" dan preset printer pengguna diganti preset
//     separuh kosong (diameter nozzle hilang). Ditolak.
//   * 3MF biasa (fail ini): "geometry data and color data only" - preset
//     pengguna kekal, objek, part dan filament setiap part dibaca dari
//     model_settings.config, kedudukan tengah katil betul.
//   * 3MF biasa + basematerials, atau + m:colorgroup setiap segitiga: Bambu
//     membuang filament setiap part (semua jadi 1) dan warna tidak dibaca.
//     Jadi JANGAN tambah warna 3MF teras di sini.
//
//   3D/3dmodel.model           objek komposit + build (kedudukan atas katil)
//   3D/Objects/object_1.model  semua mesh
//   Metadata/model_settings.config   nama, filament setiap part, plate 1
//
// Tulen: tiada DOM. makeZip dipinjam dari Puzzle.

import { makeZip } from '../../puzzle/src/zip.js';

const enc = new TextEncoder();
const esc = (s) => String(s).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
const num = (v) => {
  const r = Math.round(v * 1e5) / 1e5;
  return Object.is(r, -0) ? '0' : String(r);
};

/** Segitiga rata -> bucu dikongsi + indeks (3MF mesti berindeks). */
function indexMesh(tris) {
  const map = new Map();
  const verts = [];
  const faces = [];
  const id = (x, y, z) => {
    const k = `${num(x)},${num(y)},${num(z)}`;
    let i = map.get(k);
    if (i === undefined) { i = verts.length / 3; map.set(k, i); verts.push(x, y, z); }
    return i;
  };
  for (let t = 0; t < tris.length; t += 9) {
    const a = id(tris[t], tris[t + 1], tris[t + 2]);
    const b = id(tris[t + 3], tris[t + 4], tris[t + 5]);
    const c = id(tris[t + 6], tris[t + 7], tris[t + 8]);
    if (a !== b && b !== c && a !== c) faces.push(a, b, c);
  }
  return { verts, faces };
}

function meshXml(id, tris) {
  const { verts, faces } = indexMesh(tris);
  const out = [`  <object id="${id}" type="model">\n   <mesh>\n    <vertices>\n`];
  for (let i = 0; i < verts.length; i += 3) out.push(`     <vertex x="${num(verts[i])}" y="${num(verts[i + 1])}" z="${num(verts[i + 2])}"/>\n`);
  out.push('    </vertices>\n    <triangles>\n');
  for (let i = 0; i < faces.length; i += 3) out.push(`     <triangle v1="${faces[i]}" v2="${faces[i + 1]}" v3="${faces[i + 2]}"/>\n`);
  out.push('    </triangles>\n   </mesh>\n  </object>\n');
  return out.join('');
}

const uuid = (n, tag) => `${tag}${String(n).padStart(4, '0')}-5f1c-4c1a-9d2e-51f0a5e7c1${String(n % 100).padStart(2, '0')}`;

/**
 * @param objects [{ name, x, y, parts: [{ name, tris, extruder }] }] - x, y
 *   ialah kedudukan atas katil (mm, berpusat di tengah katil)
 * @param bed     saiz katil (A1 = 256)
 * @returns Uint8Array fail .3mf
 */
export function build3mf({ objects, bed = 256, title = 'SifuLaser Fidget Clicker' }) {
  const meshes = [];
  const comps = [];
  let nextId = 1;
  for (const o of objects) {
    const parts = o.parts.filter((p) => p.tris.length).map((p) => ({ ...p, id: nextId++ }));
    meshes.push(...parts);
    comps.push({ ...o, parts });
  }
  for (const c of comps) c.id = nextId++;

  const objFile = '/3D/Objects/object_1.model';
  const objXml = '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:p="http://schemas.microsoft.com/3dmanufacturing/production/2015/06" requiredextensions="p">\n'
    + ' <resources>\n'
    + meshes.map((m) => meshXml(m.id, m.tris)).join('')
    + ' </resources>\n <build/>\n</model>\n';

  const c = bed / 2;
  const mainXml = '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" xmlns:p="http://schemas.microsoft.com/3dmanufacturing/production/2015/06" requiredextensions="p">\n'
    + ' <metadata name="Application">SifuLaser Fidget Clicker</metadata>\n'
    + ` <metadata name="Title">${esc(title)}</metadata>\n`
    + ' <metadata name="Designer">sifulaser.com</metadata>\n'
    + ' <resources>\n'
    + comps.map((o) => `  <object id="${o.id}" p:UUID="${uuid(o.id, '0000')}" type="model">\n   <components>\n`
      + o.parts.map((p) => `    <component p:path="${objFile}" objectid="${p.id}" p:UUID="${uuid(p.id, '0001')}" transform="1 0 0 0 1 0 0 0 1 0 0 0"/>\n`).join('')
      + '   </components>\n  </object>\n').join('')
    + ' </resources>\n <build>\n'
    + comps.map((o) => `  <item objectid="${o.id}" p:UUID="${uuid(o.id, '0002')}" transform="1 0 0 0 1 0 0 0 1 ${num(c + o.x)} ${num(c + o.y)} 0" printable="1"/>\n`).join('')
    + ' </build>\n</model>\n';

  const settings = '<?xml version="1.0" encoding="UTF-8"?>\n<config>\n'
    + comps.map((o) => `  <object id="${o.id}">\n    <metadata key="name" value="${esc(o.name)}"/>\n    <metadata key="extruder" value="${o.parts[0]?.extruder || 1}"/>\n`
      + o.parts.map((p) => `    <part id="${p.id}" subtype="normal_part">\n      <metadata key="name" value="${esc(p.name)}"/>\n      <metadata key="matrix" value="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1"/>\n      <metadata key="extruder" value="${p.extruder}"/>\n    </part>\n`).join('')
      + '  </object>\n').join('')
    + '  <plate>\n    <metadata key="plater_id" value="1"/>\n    <metadata key="plater_name" value="Fidget Clicker"/>\n    <metadata key="locked" value="false"/>\n'
    + comps.map((o, k) => `    <model_instance>\n      <metadata key="object_id" value="${o.id}"/>\n      <metadata key="instance_id" value="0"/>\n      <metadata key="identify_id" value="${1000 + k}"/>\n    </model_instance>\n`).join('')
    + '  </plate>\n</config>\n';

  const files = [
    { name: '[Content_Types].xml', data: enc.encode('<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n <Default Extension="png" ContentType="image/png"/>\n <Default Extension="config" ContentType="text/xml"/>\n</Types>\n') },
    { name: '_rels/.rels', data: enc.encode('<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n <Relationship Target="/3D/3dmodel.model" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n</Relationships>\n') },
    { name: '3D/3dmodel.model', data: enc.encode(mainXml) },
    { name: '3D/_rels/3dmodel.model.rels', data: enc.encode(`<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n <Relationship Target="${objFile}" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n</Relationships>\n`) },
    { name: objFile.slice(1), data: enc.encode(objXml) },
    { name: 'Metadata/model_settings.config', data: enc.encode(settings) },
  ];
  return makeZip(files);
}
