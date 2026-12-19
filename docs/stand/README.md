# Stand Maker (salinan vendored)

Penjana **stand nama meja** untuk laser: satu muka tegak yang membawa nama, dan
satu tapak berlapis dengan slot untuk muka itu berdiri. Ia **bukan** sebahagian
daripada build Vite — fail di sini dihidangkan terus oleh GitHub Pages di
`sifulaser.com/stand/`, dan halaman React `#/stand` memuatkannya dalam iframe.
Corak sama seperti `docs/boxmaker/`, `docs/puzzle/` dan `docs/text/`.

## Sumber asal

Projek asal: `CLAUDE CODE/15_Stand Nama` (vanilla ES modules, tiada build step).
Di sana ada ujian (`npm test`, 207 assertion) dan penukar fon
(`npm run faces` → `tools/build-faces.mjs`).

## Cara kemas kini

```bash
SRC="../15_Stand Nama"
cp "$SRC/index.html" "$SRC/styles.css" docs/stand/
rm -rf docs/stand/src && cp -r "$SRC/src" docs/stand/
```

## Fon

25 fon dalam `src/font/`, lima setiap kategori (Block, Serif, Kursif, Papar)
ditambah lima fon satu garisan Hershey.

- **CC0 / domain awam** — dari perpustakaan awam Typodermic (Ray Larabie).
- **SIL Open Font License 1.1** — dari Google Fonts.
- **Hershey** — domain awam; pengiktirafan dalam `src/font/CREDITS.txt`.

`src/font/LICENCES.txt` menyenaraikan setiap fon dengan lesen dan sumbernya.
**Jangan buang fail itu** — OFL mensyaratkan lesen mesti mengikut data fon.
Hasil potongan pengguna pula bebas sepenuhnya, tiada syarat.

## Yang membezakan ia daripada tiga alat lain

- Dua gaya: **Plate** (ukir) dan **Cut-out** (huruf itu sendiri jadi bentuk)
- Saiz Small / Medium / Large — huruf diselesaikan untuk muat, bukan sebaliknya
- Mengira **berapa cebisan** hasil potongan itu, dan menyambung yang terapung
  (contoh: titik pada huruf i) dengan jambatan nipis
- Mengukur **ketebalan huruf sebenar** dan memberi amaran bila terlalu halus
  untuk dipotong

## Perubahan terus: senarai alat galeri (24 Oktober 2026)

`src/designs.js` - senarai `TOOLS` ditambah `converter`, `rehal`, `plakbox` dan `tray` supaya reka bentuk dari
alat itu yang muncul dalam "Reka bentuk saya" boleh dibuka (ia membawa ke
`/<alat>/?design=<id>`). Tanpanya baris itu tidak berbuat apa-apa bila
ditekan. Perubahan ini dibuat terus dalam salinan `docs/`: salin baris yang
sama ke projek sumber sebelum menyalin semula alat ini, kalau tidak ia hilang
senyap.

## Perubahan terus: UV File Generator dalam galeri (11 November 2026)

`src/designs.js` - senarai `TOOLS` ditambah `uvfile` (UV File Generator, `/uvfile/`)
supaya reka bentuk dari tab baharu itu boleh dibuka dari "Reka bentuk saya" di sini.
Sama seperti di atas: salin baris itu ke projek sumber sebelum menyalin semula alat
ini, kalau tidak ia hilang senyap.

## Perubahan terus: Keychain UV File Generator dalam galeri (17 November 2026)

`src/designs.js` - senarai `TOOLS` ditambah `keychainuv` (Keychain UV File Generator,
`/keychainuv/`) supaya reka bentuk dari tab baharu itu boleh dibuka dari "Reka bentuk
saya" di sini. Salin baris itu ke projek sumber sebelum menyalin semula alat ini,
kalau tidak ia hilang senyap.

## Senarai alat galeri: UV Plak Generator (28 November 2026)

`src/designs.js` - senarai `TOOLS` ditambah `uvplak` (UV Plak Generator, `/uvplak/`)
supaya reka bentuk dari tab baharu itu boleh dibuka dari "Reka bentuk saya" di sini.
**Dibuat terus dalam salinan ini**: salin baris itu balik ke projek sumber sebelum
kemas kini seterusnya, atau ia hilang.

## Senarai alat galeri: Box Maker 3D Print (6 Disember 2026)

`src/designs.js` - senarai `TOOLS` ditambah `box3d` (Box Maker 3D Print, `/box3d/`)
supaya reka bentuk dari tab baharu itu boleh dibuka dari "Reka bentuk saya" di sini.
**Dibuat terus dalam salinan ini**: salin baris itu balik ke projek sumber sebelum
kemas kini seterusnya, atau ia hilang.

## Senarai alat galeri: Stand Pinggan & Frame (19 Disember 2026)

`src/designs.js` - senarai `TOOLS` ditambah `pinggan` (Stand Pinggan & Frame, `/pinggan/`)
supaya reka bentuk dari tab baharu itu boleh dibuka dari "Reka bentuk saya" di sini.
**Dibuat terus dalam salinan ini**: salin baris itu balik ke projek sumber sebelum
kemas kini seterusnya, atau ia hilang.

## Diguna oleh Stand Pinggan & Frame (19 Disember 2026)

Tab `/pinggan/` (kodnya dalam `docs/tray/src/easel*.js`) mengimport terus dari salinan ini:
`src/view3d.js` (View3D), `src/export.js` (`toSvg`, `toPdf`, `nest`), `src/geom/path.js`
(`offsetPolygon`, `toCCW`, `area`) dan `vendor/three.module.js`. Kalau alat ini disalin
semula dari projek sumber, pastikan eksport itu kekal, kemudian jalankan
`node scripts/test-pinggan.mjs`.

