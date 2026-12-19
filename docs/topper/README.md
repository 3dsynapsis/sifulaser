# Cake Topper (salinan vendored)

Penjana topper kek — nama dipotong satu keping dari akrilik, dengan pancang
yang dicucuk ke dalam kek. Ia **bukan** sebahagian daripada build Vite —
dihidangkan terus oleh GitHub Pages di `sifulaser.com/topper/`, dan halaman
React `#/topper` memuatkannya dalam iframe.

## Sumber asal

`CLAUDE CODE/18_Cake Topper` — vanilla ES modules, tiada build step.
`npm test` di sana: 177 assertion.

## Cara kemas kini

```bash
SRC="../18_Cake Topper"
cp "$SRC/index.html" "$SRC/styles.css" docs/topper/
rm -rf docs/topper/src && cp -r "$SRC/src" docs/topper/
```

## Enjin dikongsi dengan Stand Nama

Bahagian sukar topper — menyatukan huruf jadi **satu keping** — ialah medan
jarak yang sama yang kita bina untuk mod Cut-out Stand Nama. Yang ditambah di
sini:

- **Thicken.** Menggemukkan huruf. Dalam medan jarak ini percuma: ia cuma
  menukar aras yang dijejak. Ia buat dua kerja serentak — huruf halus jadi
  cukup kuat untuk dicucuk ke kek, dan huruf bersebelahan tertarik bercantum
  sehingga tak perlu jambatan langsung.
- **Line height bawah 100%** sebagai default, supaya baris bertindih. Kalau
  "Happy" tak bersentuh "Birthday", itu dua keping berasingan.
- **Pancang** yang meluncur sendiri ke bawah huruf terdekat. Pancang yang
  jatuh dalam jurang antara huruf tak melekat pada apa-apa.
- **Semakan imbangan.** Topper bergantung pada pancangnya. Alat mengira di
  mana berat huruf sebenarnya berada dan memberi amaran kalau ia akan senget.

## Fon

33 fon. Lapan ditambah khusus untuk topper, iaitu fon yang Cuttle sendiri
syorkan: Courgette, Grand Hotel, Itim, Lakki Reddy, Leckerli One, Niconne,
Rochester, Style Script. Great Vibes sudah ada sebelum ini.

**Rochester ialah Apache 2.0**, bukan OFL — ia mendahului perpindahan Google
Fonts ke OFL. Lesen setiap fon disenaraikan dalam `src/font/LICENCES.txt`.
Jangan buang fail itu.

## Bahan

Akrilik tuang (cast), bukan kayu. Ia masuk ke dalam makanan; kayu berliang,
menyerap lembapan dan minyak kek, dan tak boleh dibasuh bersih. Cast juga
keluar dengan tepi berkilat, extruded tidak.

## Ilham

Idea dari Cake Topper Generator oleh Cuttle. Enjin di sini milik kita sendiri,
dan tiada sekatan lesen — Cuttle memerlukan langganan Pro untuk membuat atau
menjual barang fizikal, dan melarang SVG hasilnya diedarkan.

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
