# Tray Organizer

Aplikasi statik untuk mereka dulang organizer berpetak - petak tak seragam,
pembahagi di sebarang kedudukan - dalam DUA mod atas satu susun atur:

- **Laser cut**: panel finger joint, half-lap pada setiap persilangan, output
  SVG berlapisan (`src/geom/tray.js`).
- **Cetak 3D**: satu jasad pepejal manifold dengan dinding senipis perimeter
  nozzle, fillet, lantai, pilihan kaki boleh susun, output STL binari
  (`src/geom/tray3d.js`). Digabungkan ke dalam alat yang sama dan bukan tile
  baharu, mengikut preseden Cake Topper yang ada butang STL di sebelah SVG.

Dalam mod cetak setiap petak boleh **dibelah sendiri** (`src/geom/layout.js`):
susun atur ialah pokok belahan, bukan grid, jadi satu petak panjang untuk sudu
boleh duduk di sebelah 2x2. Mod laser kekal dengan grid cols x rows - sendi T
laser (tenon masuk mortis pada pembahagi lain) belum dibina. Pokok disimpan
dalam `params.layout`; selagi ia null, mod cetak menerbitkannya daripada grid
laser, dan "Guna semula grid mod laser" membuangnya.

Ia **bukan** sebahagian daripada build Vite - fail di sini dihidangkan terus
oleh GitHub Pages di `sifulaser.com/tray/`, dan halaman React `#/tray`
memuatkannya dalam iframe.

Kerana `vite.config.ts` menetapkan `emptyOutDir: false` dan skrip build hanya
memadam `docs/assets`, folder ini kekal setiap kali `npm run build` dijalankan.

## Sumber tinggal DI SINI

Berbeza daripada alat lain, tiada folder sumber luar dan tiada skrip vendor.
`docs/tray/` ialah satu-satunya salinan. Ubah di sini, uji, commit.

Ini yang pertama. Alat lain disalin daripada projek berasingan (`12_Box Maker`,
`26_UV Print Calculator`...) dan vendoring ialah `cp index.html`, sebab itu
setiap README jiran mengingatkan supaya tag analitik dan export-gate diletak
dalam sumber. Di sini sumber dan docs ialah fail yang sama, jadi amaran itu
tidak terpakai - tetapi dua tag itu masih WAJIB ada dalam `index.html`.

## Kekuatan: Super jimat / Jimat / Normal / Kuat (24-25 Oktober 2026)

Mod cetak 3D, kumpulan "Dinding & lantai": empat kad yang menetapkan tebal
dinding dan lantai bersama (`STRENGTHS` dalam `src/geom/tray3d.js`), dalam
gandaan garisan nozzle 0.4 mm dan lapisan 0.2 mm:

| Pilihan | Dinding | Lantai | Untuk |
|---|---|---|---|
| Super jimat | 0.45 mm (1 garisan) | 0.8 mm | barang sangat ringan; tiada tulisan jenama |
| Jimat | 1.2 mm (3 garisan) | 1.4 mm | barang ringan (lalai) |
| Normal | 1.6 mm (4 garisan) | 1.6 mm | kegunaan harian |
| Kuat | 2.4 mm (6 garisan) | 2.4 mm | barang berat, dulang besar |

Setiap kad menunjukkan berat PLA reka bentuk SEMASA pada tetapan itu
(`strengthGrams()` dalam `src/store.js`, dibina tanpa tulisan jenama supaya
murah, dicache), jadi "jimat" ialah nombor. Lantai Jimat 1.4 mm supaya tulisan
jenama masih muat.

Super jimat (25 Oktober): satu garisan dinding untuk Bambu Lab A1, nozzle 0.4.
Profil "0.20mm Standard @BBL A1" dalam Bambu Studio memakai garisan dinding
luar 0.42 mm dan dalam 0.45 mm, dengan penjana dinding Classic. Dinding 0.45:
Arachne mencetaknya sebagai satu manik; Classic tidak menghilangkannya (dinding
0.42 tepat runtuh bila diofset separuh garisan). Nota Export untuk dinding < 0.8
mm meminta Wall generator = Arachne. Lantai 0.8 mm (4 lapisan) terlalu nipis
untuk tulisan jenama. Medan dinding/lantai kekal untuk nilai sendiri; bila ia
tidak sepadan mana-mana kad, tiada kad dipilih.

## Simpan ke akaun (24 Oktober 2026)

Butang **Simpan** dan galeri **Reka bentuk saya** di bar atas, sama seperti
Plak Box dan alat lain: reka bentuk disimpan ke akaun (Firestore
`users/{uid}/designs`, peraturan dalam `firestore.rules`), dan disimpan
sendiri bila Export dibuka dan bila fail dimuat turun. Sebelum ini Tray hanya
menyimpan SATU reka bentuk dalam pelayar; label status kini berkata "Disimpan
di pelayar" supaya ia tidak disangka simpanan akaun.

- `src/cloud.js`, `src/designs.js` - disalin daripada templat Plak Box
  (`TOOL = 'tray'`). Senarai `TOOLS` dalam setiap salinan designs.js
  merangkumi `tray`, supaya galeri alat lain boleh membuka dulang.
- `src/saved.js` - bentuk data, tiada DOM: params rata (<= 40 kunci), pokok
  petak mod cetak dan tetapan pratonton/fail potong dalam `extra`.
- Ujian: `node scripts/test-tray-designs.mjs`.

## Jenama di tapak

STL cetak 3D membawa "sifulaser" terbenam di tengah tapak (atau di bawah
kaki bila boleh disusun), dicerminkan supaya terbaca bila dulang
diterbalikkan - `/shared/deboss.js`, 21 Oktober 2026. Dalamnya 0.6 mm tetapi
sentiasa meninggalkan sekurang-kurangnya 1 mm lantai: lantai 1.4 mm dapat
0.4 mm, lantai di bawah 1.4 mm tiada jenama. Isi padu analitik menolak
isipadu huruf. Gaya stensil, huruf 7-11 mm, garisan >= 1.2 mm, supaya tiada
pulau kecil pada lapisan pertama; dulang terlalu kecil untuk huruf 7 mm
tiada jenama.

## Ujian

```bash
node scripts/test-tray.mjs      # laser
node scripts/test-tray3d.mjs    # cetak 3D
```

Laser, ~9,600 semakan ke atas `src/geom/tray.js`: bilangan panel, setiap gelang
ringkas (tiada silangan sendiri), mortis menerima tenon dalam ruang dunia
(termasuk dinding belakang dan kiri yang u-nya terbalik), half-lap pada setiap
persilangan separuh tinggi, slot 'alih' selebar t + slack, kerf, dan input
teruk yang tidak pernah campak.

Cetak 3D, ~1,300 semakan ke atas `src/geom/tray3d.js` dan `layout.js`: mesh
MANIFOLD (setiap tepi dikongsi tepat dua segitiga arah bertentangan - itulah
yang Bambu Studio dan Orca semak), isi padu mesh = isi padu analitik, bbox
tepat, tiada segitiga merosot, STL binari 84 + 50n bait dengan normal unit -
untuk fillet 0 dan bukan 0, pembahagi rendah dan separas rim, kaki boleh susun,
grid 1x1 hingga 12x12, susun atur sudu / simpang T / bersarang / petak dalaman,
60 pokok rawak (PRNG bertitik benih), dan dulang 100 petak. Operasi pokok
(belah, buang, seret, taip saiz) disemak: petak + pembahagi = ruang dalam,
tiada pertindihan, had petak dihormati, jiran tidak bergerak bila dibelah.

Jalankan kedua-duanya sebelum setiap commit yang menyentuh geometri.

## Gambar tile

`docs/images/tools/tray.webp` ialah foto 3D alat ini sendiri (laser cut lalai,
6 petak), sejak 17 Oktober 2026 - dahulu SVG pandangan atas yang dijana. Foto
boleh jadi basi; ambil semula selepas apa-apa perubahan rupa:

```bash
cd docs && python3 -m http.server 8765      # terminal lain
node scripts/tile-shots.mjs docs/images/tools tray
```

## Kandungan

- `index.html`, `styles.css` - rangka aplikasi
- `src/geom/tray.js` - geometri laser: dinding, lantai, pembahagi, half-lap, slot, kerf
- `src/geom/tray3d.js` - geometri cetak: satu cangkerang manifold (rangka pembahagi
  pada paras sendiri, fillet, kaki boleh susun), isi padu, katil printer, penulis STL
- `src/geom/layout.js` - pokok belahan mod cetak: bentangan, belah, buang, seret, taip saiz
- `src/geom/path.js`, `label.js`, `hershey-sans.js` - dikongsi dengan Box Maker (salinan)
- `src/store.js` - keadaan, undo, simpan ke localStorage, operasi grid (belah/buang/seret)
- `src/grid.js` - editor grid pandangan atas, boleh seret dan sentuh
- `src/ui.js` - inspector
- `src/view3d.js` - pratonton three.js, ditonjolkan daripada gelang yang sama yang dieksport
- `src/view2d.js` - fail potong dilukis melalui `nest()` pengeksport
- `src/export.js` - susun atur kepingan dan penulis SVG (Potong merah, Label kelabu)
- `src/texture.js` - permukaan papan untuk 3D (salinan daripada Box Maker)
- `vendor/` - three.js dan OrbitControls (MIT), salinan daripada Box Maker

## Rujukan reka bentuk

- Idea editor: Bento3D (bento3d.design) - belah petak, seret pembahagi.
- Geometri half-lap: boxes.py `TypeTray` (`SlottedEdge(..., slots=0.5*hi)` pada
  arah bertentangan) dan Box Maker `buildDivider()` untuk kes 4 petak.
- Gaya 'alih': boxes.py `DividerTray` - slot dinding dengan `extra_slack` 0.2 mm.

## Senarai alat galeri: UV Plak Generator (28 November 2026)

`src/designs.js` - senarai `TOOLS` ditambah `uvplak` (UV Plak Generator, `/uvplak/`)
supaya reka bentuk dari tab baharu itu boleh dibuka dari "Reka bentuk saya" di sini.
**Dibuat terus dalam salinan ini**: salin baris itu balik ke projek sumber sebelum
kemas kini seterusnya, atau ia hilang.

## Box Maker 3D Print (6 Disember 2026)

Tab baharu `sifulaser.com/box3d/` (halaman React `#/box3d`). Bos: kotak asas untuk cetak
3D, dinding satu garisan sahaja - konsep Super jimat di sini - dan paling besar saiz
Bambu Lab A1.

- `src/geom/box3d.js`: kotak = dulang SATU petak, penutup = satu lagi dulang satu petak
  yang lebih besar, diterbalikkan, dindingnya menyarung di LUAR kotak. Kedua-duanya
  dibina oleh `buildTray3D` (satu cangkerang manifold setiap satu). Dinding 0.45 mm,
  lantai 0.8 mm (STRENGTHS 'superjimat'). Kelonggaran penutup 0.25 mm setiap sisi; bucu
  penutup sepusat dengan bucu luar kotak (jejari dalam penutup = fillet + dinding +
  kelonggaran). Dalam penutup ikut tinggi kotak (suku, 8 hingga 25 mm) atau ditaip.
- Saiz ditaip sebagai ruang dalam atau ukuran luar kotak siap bertutup (macam Box
  Maker). Paling besar: kotak siap 256 x 256 x 256 mm (ruang dalam 253.7 x 253.7 x
  254.4 dengan penutup). Tiada "sifulaser" terbenam: lantai 0.8 terlalu nipis, dan atas
  penutup muka yang dilihat; jenama dalam pengepala STL dan nama fail sahaja.
- `src/box3dMain.js` (halaman: tetapan, export STL kotak / penutup / ZIP, simpan) dan
  `src/box3dView.js` (3D: bertutup, terbuka, atas katil A1). `docs/box3d/index.html`
  memuatkan `/tray/styles.css` dan `/tray/src/box3dMain.js`.
- `src/designs.js`: `TOOL` kini `let`, dengan `useTool(tool, untitled, kept)` macam galeri
  Puzzle, supaya reka bentuk tab ini disimpan sebagai `'box3d'`. Tray sendiri tidak
  berubah.
- **Almari laci** (bos, 6 Dis 2026, "masukkan option untuk box almari laci juga"):
  pilihan Jenis kedua. Saiz luar almari (lebar, tinggi, dalam, 40 hingga 256 mm) dan
  bilangan laci 1 hingga 8.
  - Rumah dicetak TERLENTANG: belakangnya di katil, bukaan depan ke atas. Jadi ia
    dulang `buildTray3D` dengan baris sebanyak laci (para = pembahagi), fillet 0 supaya
    ruang segi empat tepat, dan tiada apa yang tergantung semasa dicetak.
  - Laci: dulang satu petak, bukaan ke atas, longgar 0.3 mm setiap sisi dan di atas,
    0.5 mm dari belakang. Pemegang: sirip menegak 2.4 x 6 mm di tengah depan, setinggi
    laci, jasad sendiri yang masuk 0.2 mm ke dinding depan (slicer mencantumkannya).
  - Laci dikurangkan kalau ruang setiap satu jadi kurang 15 mm. Export: STL rumah,
    STL laci (cetak N kali), atau ZIP; tiada Spiral vase untuk almari.
  - Pandangan 3D: laci masuk, laci ditarik, dan atas katil A1 (sama dengan STL "semua").
    Mesh disalin sebelum diputar/dianjak: mesh asal ialah yang ditulis ke STL.
  - **Download semua** (bos, 6 Dis 2026: "export semua terus ... ke dalam satu STL file ...
    kalau tak muat kena pecahkan"): rumah dan SETIAP laci disusun atas katil A1 256 x 256
    (`packPlates`: rak demi rak, muat pertama, boleh pusing 90 darjah, jarak 5 mm). Muat
    satu plate: satu STL `-semua.stl`. Tak muat: ZIP satu STL setiap plate. `plateMesh`
    yang sama dilukis dalam pandangan atas katil. Sederhana dan Kecil muat satu plate;
    Besar 3 plate (rumah; laci 1-2; laci 3-4).
  - Dalam almari paling besar 251 mm (`almariMaxDepth`): pada 256, laci + sirip 6 mm jadi
    260.7 mm dan tak muat katil.
- **Saiz cepat** (bos, 6 Dis 2026): butang Kecil / Sederhana / Besar = ½ / 1 / 2
  jengkal tangan budak, supaya budak mudah faham. 1 jengkal budak = 10 cm (diukur bos).
  Jengkal ialah ukuran luar: kotak 5 x 3.5 x 2.5, 10 x 7 x 5, 20 x 14 x 10 cm (ukuran
  luar, dalam penutup ikut tinggi semula); almari lebar x dalam x tinggi 5 x 4 x 5
  (2 laci), 10 x 8 x 10 (3 laci), 20 x 10 x 20 cm (4 laci). Setiap saiz dicetak tidak lebih
  tinggi dari 100 mm, jadi tiada amaran goyang. Pelawat baharu dan tukar Jenis bermula
  pada Sederhana. `PRESETS`, `presetPatch`, `presetOf` dalam `src/geom/box3d.js`.
- Ujian: `node scripts/test-box3d.mjs`.

> **Dibuat terus dalam salinan ini**: `src/geom/box3d.js`, `src/box3dMain.js`,
> `src/box3dView.js`, dan `useTool` dalam `src/designs.js`. Salin balik ke projek sumber
> sebelum "Cara kemas kini" dijalankan lagi, atau tab ini rosak senyap.

## Senarai alat galeri: Stand Pinggan & Frame (19 Disember 2026)

`src/designs.js` - senarai `TOOLS` ditambah `pinggan` (Stand Pinggan & Frame, `/pinggan/`)
supaya reka bentuk dari tab baharu itu boleh dibuka dari "Reka bentuk saya" di sini.
**Dibuat terus dalam salinan ini**: salin baris itu balik ke projek sumber sebelum
kemas kini seterusnya, atau ia hilang.

## Stand Pinggan & Frame (19 Disember 2026)

Tab baharu `sifulaser.com/pinggan/` (halaman React `#/pinggan`). Bos: "Buat tab Stand tu..
Pastikan ada pilihan material macam tab di box". Stand meja untuk pinggan hiasan, frame
gambar atau plak, dipotong laser, **dua keping bersilang tanpa gam**.

- `src/geom/easel.js`: profil sisi (tegak: cangkuk di depan, lantai cangkuk, penyokong dan
  kaki belakang) dan sandaran (condong 65-80 darjah dari meja: tulang dan dua lengan ke
  kaki). Bersilang sepanjang garis tengah sandaran: slot profil condong dari atas, slot
  sandaran dari bawah, bertemu di `sMid` (separuh-separuh). Lebar slot = tebal bahan +
  kelonggaran. Kerf: keseluruhan outline di-offset keluar kerf/2 (cara Stand Nama), jadi
  setiap keping dan slot terpotong pada saiz nominal.
- Tiga jenis: **Klasik lengkung** (lengan melengkung, cangkuk "J", kaki bulat - pinggan),
  **Minimal bersudut** (garis lurus - frame dan plak), dan **Easel mini** (bos, 19 Dis 2026:
  "Buat semua jenis stand yg kau cadang tadi"; `planEasel`). Easel: 4 keping - kaki depan
  bentuk A (palang, tingkap, slot dari puncak), 2 cangkuk sangkut (tab dicucuk ke lubang di
  palang dari depan, diturunkan supaya barb di belakang mengunci di bawah tepi lubang), dan
  kaki belakang bersilang separuh-separuh dengan puncak. Barang duduk pada ~1/3 tinggi dan
  puncaknya di ATAS barang, jadi bibir sambungan kaki belakang tak terlanggar barang.
  Lubang dalam panel (`holes`) di-offset ke dalam kerf/2.
- Saiz ikut barang: lebar kaki ~0.6 x lebar barang (sekurang-kurangnya 0.3 x tinggi),
  sandaran ~0.6 x tinggi, kaki belakang ikut tinggi dan sudut supaya pusat jisim barang
  jauh di depan kaki. Cangkuk = tebal barang / kos(sudut) + 1.5 mm.
- Material sama seperti Box Maker (tebal dan kerf ikut material, atau Custom).
- `src/easelView.js`: View3D Stand Nama (panel diekstrud dari outline yang sama dengan fail
  potong, ira kayu, tepi terbakar) + pinggan / frame contoh. Paparan: dengan barang, stand
  sahaja, keping rata.
- `src/easelMain.js`: halaman, export SVG / PDF melalui `/stand/src/export.js`, galeri
  `useTool('pinggan', ...)`. `docs/pinggan/index.html` memuatkan `/tray/styles.css`.
- Ujian: `node scripts/test-pinggan.mjs` (outline sah, slot sepadan, tiada bahan bertindih
  dalam 3D, kerf, cangkuk, kestabilan, fail).

> **Dibuat terus dalam salinan ini**: `src/geom/easel.js`, `src/easelMain.js`,
> `src/easelView.js`. Salin balik ke projek sumber sebelum "Cara kemas kini" dijalankan
> lagi, atau tab ini rosak senyap.

