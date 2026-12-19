# Keychain Generator (salinan vendored)

Penjana kunci nama — nama pelanggan dipotong satu keping dari kepingan kayu
atau akrilik, dengan lubang untuk split ring. Ia **bukan** sebahagian daripada
build Vite — dihidangkan terus oleh GitHub Pages di `sifulaser.com/keychain/`.

## Sumber asal

`CLAUDE CODE/21_Keychain Generator` — vanilla ES modules, tiada build step.
`npm test` di sana: 234 assertion.

## Cara kemas kini

```bash
SRC="../21_Keychain Generator"
cp "$SRC/index.html" "$SRC/styles.css" docs/keychain/
rm -rf docs/keychain/src && cp -r "$SRC/src" docs/keychain/
```

## Enjin dikongsi dengan Cake Topper dan Stand Nama

Bahagian susah — menyatukan huruf jadi **satu keping** — ialah medan jarak
yang sama (`src/geom/outline.js`, `strokesToOutline()`) yang dibina untuk mod
Cut-out Stand Nama dan digunakan semula oleh Cake Topper. Disalin masuk tanpa
diubah. Yang ditambah di sini:

- **Offset.** Satu nombor yang buat dua kerja: mengimpal huruf jiran, dan
  terus ke luar menjadi tepi keping. Tiada kawalan "thicken" berasingan.
- **Panjang sebagai janji.** Yang ditaip ialah panjang keping siap; huruf
  diselesaikan untuk muat, margin dan kerf sekali. Prinsip dari Stand Nama.
- **Lug lubang ring.** Cakera dikimpal di bawah lubang supaya sentiasa ada
  sekurang-kurangnya 2.5 mm bahan sekelilingnya. Itu jaminan geometri, bukan
  amaran.
- **Ukuran bahagian paling sempit.** Bawah 2 mm ia patah dalam poket. Alat
  mencarinya dan membulatkannya atas lukisan.
- **Badan rata** — bar, tag, bujur, bulat — dengan nama diukir atau dipotong
  tembus, dan garis sempadan terukir. Idea dari penjana luggage tag.

## Fon

33 fon, sama seperti Cake Topper. `src/font/CREDITS.txt` dan
`src/font/LICENCES.txt` **mesti kekal**: Sans dan Script diterbitkan daripada
Hershey Fonts, yang mensyaratkan pengakuan diedarkan bersama data fon.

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
