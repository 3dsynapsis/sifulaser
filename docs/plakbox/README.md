# Plak Box

Kotak pameran untuk plak cenderahati: plak berdiri di dalam kotak akrilik
jernih, di atas tapak. Plak itu sama ada plak bertapak sendiri (duduk dalam
poket), atau - jenis Dua Tingkat Slot - plak akrilik sekeping yang dicucuk
tegak ke dalam slot di tengah tapak. Dihidangkan terus oleh GitHub Pages di
`sifulaser.com/plakbox/`; halaman React `#/plakbox` memuatkannya dalam iframe.

Bukan salinan vendored - sumber alat ini MEMANG tinggal di sini, sama seperti
`docs/tray/`. Ubah terus.

## Dua bahagian

1. **Tapak - cetak 3D, output STL.** (Siap.) Pepejal; infill ditetapkan dalam
   Bambu Studio, bukan di sini. Ada alur keliling untuk dinding akrilik dan
   poket cetek untuk tapak plak. Dahulu tapak ini dibuat daripada MDF yang
   dipotong laser berlapis-lapis. Lima jenis, semuanya boleh dicetak TANPA
   SUPPORT (diuji: tiada segitiga menghadap ke bawah lebih landai dari 45°):

   | Jenis | Rupa | Kenapa boleh dicetak tanpa support |
   |---|---|---|
   | Standard | Blok, tingkat kecil di tepi atas | Mengecil ke atas |
   | Serong | Sisi condong, lebar di bawah; semua sisi atau depan sahaja | Mengecil ke atas |
   | Klasik | Lengkung S (ogee Rom) di tepi atas, macam tapak trofi kayu | Kedua-dua lengkung berundur ke atas |
   | Dua Tingkat | Tingkat bawah lebar (ruang plat nama), tingkat atas kecil | Mengecil ke atas |
   | Dua Tingkat Slot | Profil Dua Tingkat dengan alur kotak yang sama, tetapi slot (bukan poket) untuk plak akrilik sekeping, lalai 5 mm | Mengecil ke atas; slot tegak |

   Slot tepat di tengah tapak (kiri-kanan dan depan-belakang) dan tegak, jadi
   plak masuk lurus. Saiz = panjang plak + 2 × kelonggaran, tebal plak + 2 ×
   kelonggaran (lalai 0.25), dalam 12 mm; lantai di bawahnya sekurang-kurangnya
   3 mm. Bagi jenis ini "lebar plak" ialah ruang depan-belakang yang plak itu
   berdiri di tengahnya, jadi kotak akrilik dikira tepat seperti jenis lain.
   (Versi pertama, 16 Oktober 2026, tiada kotak dan plaknya condong; ditukar
   pada hari yang sama atas permintaan - plak mesti tegak di tengah, dalam kotak.)
2. **Kotak akrilik jernih - potong laser, output SVG.** (Siap, 18 Oktober 2026.)
   Lima keping tanpa tanggam, dicantum hujung ke hujung dan sambungannya
   ditutup selotip (tiada chloroform). Export → "Kotak akrilik" memberi fail
   SVG: keping disusun atas helaian saiz katil laser (600 × 400, 900 × 600,
   1300 × 900, atau kepingan penuh 2440 × 1220) dengan putaran 90° bila
   lebih padat, satu fail bagi setiap helaian, dan setiap garis potong
   dibesarkan separuh kerf (lalai 0.15 mm) supaya keping siap tepat saiznya.
   Lapisan Potong merah 0.1 mm; label nama keping pilihan, dalam lapisan
   kelabu sendiri (lejang satu garisan Hershey, sama seperti Tray). Jenis
   Dua Tingkat Slot juga mendapat fail berasingan untuk garis luar plak
   akrilik sekeping (tebalnya lain, helaian lain). Pratonton setiap helaian
   dalam dialog dilukis daripada susunan yang sama yang ditulis ke fail.

   **PDF dan nota bahan (19 Oktober 2026).** Setiap fail kini ada dua bentuk:
   SVG dan PDF (satu halaman sesaiz helaian, vektor, skala sebenar mm) -
   kerana tidak semua tempat boleh membuka SVG. Kedua-duanya membawa nota untuk
   pekerja yang memotong: "Acrylic 2mm Clear" (tebal ikut pilihan), helaian
   ke berapa dan saiznya, bilangan keping, kerf. Plak slot mendapat "Acrylic
   5mm - plak" (tanpa "Clear", warnanya ikut reka bentuk). Nota itu lejang satu
   garisan Hershey dalam lapisan Nota hijau sendiri (#00a651), di atas keping;
   bila tiada ruang, kanvas dipanjangkan ke atas dan nota duduk di luar katil -
   keping tidak berganjak. Nota itu sendiri berkata "jangan potong lapisan ini".

   **Akrilik 2 mm dan 3 mm sahaja (20 Oktober 2026).** Kotak hanya ditawarkan
   dalam Clear 2 mm dan 3 mm (stok Kalkulator Laser Cut). Tebal lain dalam
   simpanan lama atau URL disnap ke yang terdekat, dengan nota di senarai amaran.

## Tapak potong laser (21 Oktober 2026)

> **Disorok** pada hari yang sama atas permintaan bos (rupanya kurang
> cantik). `LASER_BASE = false` dalam `src/main.js` menyorok pilihan "Dibuat
> dengan" dan membuka sebarang reka bentuk bermod laser sebagai cetak 3D.
> Geometri, fail SVG/PDF, harga dan ujian di bawah kekal dan masih diuji;
> tukar ke `true` untuk memaparkannya semula.

Pilihan kedua untuk tapak: **Tapak → Dibuat dengan → Potong laser**. Tapak
yang sama dibina daripada lapisan papan (MDF 3/5 mm, Plywood 3/5 mm, Akrilik
Hitam 3 mm) yang dipotong laser dan dilekat bertindan - cara tapak plak dibuat
sebelum printer, dan cara kebanyakan kedai laser masih membuatnya (lapisan
rata dilekat; tebal papan sebenar diukur sebelum potong).

- **Gandaan tebal papan.** Tinggi tapak, dalam alur, poket, slot, tingkat
  Standard dan tingkat bawah Dua Tingkat dibundarkan ke gandaan "Tebal sebenar
  papan" (diukur, lalai tebal nominal), dengan lantai sekurang-kurangnya satu
  lapisan. Serong tepi tingkat dibuang (papan dipotong tegak). Ini berlaku
  dalam `cleanParams()`, jadi ukuran, kotak akrilik dan harga semuanya ikut
  tapak yang benar-benar terhasil.
- **Lapisan** (`src/geom/layers.js`). Tepi luar setiap lapisan ialah profil
  jenis tapak pada tengah lapisan itu: Standard bertingkat di atas, Serong
  menjadi tangga, Klasik tangga yang mengikut lengkung S. Lapisan alur dipotong
  jadi bingkai + bahagian tengah dengan celah tepat selebar alur, bahagian
  tengah dari dalam bingkai itu sendiri (satu segi empat papan). Poket dan slot
  menembusi lapisan sedalam mana yang perlu.
- **Tanda penjajaran** (biru, skor ringan): tanda L di bucu tempat keping
  lapisan atas diletak, 0.6 mm di dalam tapak keping itu - tertutup bila
  dilekat, tiada apa kelihatan pada produk. Ia juga menentukan arah (Serong
  "depan sahaja"). Boleh dimatikan.
- **Fail** (`src/laserbase.js`): satu SVG + PDF bagi setiap helaian, penulis,
  susunan dan nota bahan yang sama dengan kotak akrilik; kerf lalai ikut
  papan (MDF/ply 0.2-0.25, akrilik 0.15).
- **Harga**: enjin Kalkulator Laser Cut dengan bahan papan itu (bukan berat
  PLA) - lihat `laserBaseJob()` dalam `src/price.js`.
- **Pratonton 3D**: setiap keping diekstrud dari garis potongnya, tepi gelap
  menunjukkan setiap lapisan.

## Harga (20 Oktober 2026)

Kad "Harga" di atas panel tetapan, supaya pelanggan boleh order terus melalui
WhatsApp (nombor kedai yang sama dengan Kalkulator Laser Cut). Kiraan dalam
`src/price.js`, tulen:

- **Tapak** = berat PLA anggaran x RM0.50 sesegram (Boss). Berat dikira seperti
  slicer Bambu Studio "0.20mm Standard" pada pencetak Bambu Lab: kulit penuh
  (2 dinding 0.42 + 0.45 mm, 5 lapis atas = 1.0 mm, 3 lapis bawah = 0.6 mm),
  bahagian dalam infill 10%, PLA 1.24 g/cm3. Kulit diukur daripada mesh STL
  yang sama dengan yang dimuat turun - setiap segitiga mengikut arah normalnya
  (atas / bawah / sisi). Kos filamen RM80 sekilo disimpan dalam `PRINT` untuk
  rujukan sahaja; harga jual ialah RM0.50 sesegram.
- **Kotak akrilik** = enjin Kalkulator Laser Cut, DIIMPORT dari
  `../lasercut/src/pricing.js` dan `laser.js` (tidak disalin): lima keping saiz
  siap, bahan `acr2` / `acr3` (harga helaian x 2 markup), masa potong setiap
  tepi dengan pecutan mesin (`segTime`), gerak kosong antara keping mengikut
  susunan helaian, RM3 seminit, minimum RM10. Bila harga bahan atau laju potong
  ditukar dalam kalkulator itu, Plak Box ikut sendiri.
- **Jumlah** = (tapak x kuantiti) + akrilik, dibundar 10 sen; ditunjuk sebagai
  julat -15% hingga +15% (ringgit penuh), sama seperti Kalkulator Laser Cut.
  Tidak termasuk plak. Staff mengesahkan harga muktamad.

Lalai (plak 230 x 80 x 310 mm, Standard, 3 mm): tapak +-198 g = RM99.23,
akrilik RM45.40, jumlah RM144.60 (RM122 - RM167). Akrilik 2 mm: RM132.00.

**Paparan (20 Oktober 2026, Boss):** kad Harga dan mesej WhatsApp hanya
menunjuk **satu harga tepat** (jumlah, dibundar 10 sen), tanpa julat dan tanpa
pecahan tapak / akrilik atau berat. Kiraan di atas tidak berubah; pecahan masih
ada dalam objek `plakQuote()` untuk ujian. Barang **diambil sendiri di Shah
Alam** - tiada pos (akrilik mudah pecah); kad Harga dan mesej WhatsApp berkata
begitu, dengan pautan ke /ambil/, /refund/ dan /terma/.

**Pautan reka bentuk dalam mesej order (20 Oktober 2026).** WhatsApp (wa.me)
hanya membawa teks - fail STL / SVG / PDF tidak boleh dilampirkan dari laman.
Jadi mesej "Order melalui WhatsApp" berakhir dengan pautan
`https://sifulaser.com/plakbox/?plakL=..&type=..&warna=..`
(`saved.js`, `designLink()`): saiz plak, tebal akrilik dan jenis sentiasa,
tetapan lain hanya bila berbeza daripada lalai, nombor hingga 0.001 mm. Staff
klik, alat membuka reka bentuk itu tepat-tepat (`readDesignLink()`, nilai rosak
jatuh ke lalai), membuang tetapan dari URL, dan memberitahu "Tekan Export".
Fail dijana semula dari tetapan yang sama, jadi ia sama dengan yang pelanggan
nampak; ujian membuktikan saiz (0.005 mm), harga dan keping akrilik sama.

**Kongsi dengan gambar (20 Oktober 2026).** Butang kedua di bawah "Order
melalui WhatsApp" (`src/share.js`): satu PNG 1080 x 1350 - pandangan 3D dari
sudut standard (`View3D.snapshot()`, sentiasa "Siap" walaupun skrin di "Tapak
sahaja") dengan jenis, saiz plak / tapak / kotak, warna, kuantiti dan harga -
dan mesej order yang sama (dengan pautan reka bentuk), melalui menu kongsi
telefon. Menu kongsi tidak boleh memilih penerima, jadi pelanggan memilih chat
kedai; mesej juga disalin ke papan keratan kerana WhatsApp iOS kadang-kadang
membuang teks bila ada gambar. Semuanya segerak dalam klik (toDataURL, bukan
toBlob) kerana Safari menolak `navigator.share()` selepas `await`. Peranti tanpa
kongsi fail (kebanyakan komputer): gambar dimuat turun dan WhatsApp dibuka
dengan mesej, untuk dilampirkan sendiri.

Kalau sumber Kalkulator Laser Cut (`23_Lasercut Languange Machine/quote`)
ditukar, salinan dalam `docs/lasercut` dikemas kini dahulu - Plak Box membaca
salinan itu.

## Simpan ke akaun (20 Oktober 2026)

Sama seperti Box Maker, Rehal dan alat lain: butang **Simpan** dan galeri
**Reka bentuk saya** (ikon folder di skrin sempit) di bar atas. Reka bentuk
juga disimpan SENDIRI ke akaun bila Export dibuka, bila mana-mana fail (STL,
SVG, PDF) dimuat turun, dan bila "Order melalui WhatsApp" ditekan - Export
sudah meminta daftar masuk, jadi sesi ada pada saat itu. Dialog Export
menunjukkan "Disimpan dalam Reka bentuk saya". Satu reka bentuk dikemas kini
di tempatnya (PATCH), bukan entri baharu setiap kali; simpanan dibaris supaya
STL dan SVG yang ditekan serentak tidak menjadi dua entri. Gagal = senyap,
fail tetap dimuat turun.

Yang disimpan ialah tetapan, bukan fail: 25 parameter (kunci `DEFAULTS`
sahaja - peraturan Firestore mengehadkan 40), bahan ("Akrilik Clear 3mm"),
dan `extra` (warna tapak, saiz helaian, kerf, label). Nama automatik ikut saiz
plak ("Plak Box 230 x 80 x 310 mm") sehingga pengguna menamakannya sendiri.
Admin boleh membaca reka bentuk pelanggan (firestore.rules).

Reka bentuk Plak Box muncul juga dalam galeri alat lain, tetapi alat lain
belum kenal `plakbox` dalam peta `TOOLS` mereka, jadi dari sana ia belum boleh
dibuka (sama seperti reka bentuk Rehal hari ini).

## Input

Saiz LUAR plak yang dimasukkan - panjang, lebar, tinggi - TERMASUK tapak plak
itu sendiri. Kotak akrilik = plak + ruang di setiap sisi + tebal akrilik; tapak
= kotak akrilik + kelonggaran alur + bibir.

## Fail

- `src/acrylic.js` - fail potong akrilik, tulen: `boxPieces()`, `plaquePiece()`,
  `nest()` (MaxRects, best short side fit, putaran 90°), `noteLines()` dan
  `notePlace()` (nota bahan), `sheetToSvg()`, `sheetToPdf()` (penulis PDF
  kecil sendiri, ASCII, tiada fon), `acrylicFiles()`. `src/geom/label.js` dan `hershey-sans.js` disalin dari
  `docs/tray/src/geom/` untuk label.
- `src/cloud.js`, `src/designs.js` - simpan ke akaun dan galeri, disalin dari
  `docs/rehal/src/` (Firestore REST, tiada SDK). Beza: `TOOL = 'plakbox'`,
  simpanan dibaris, `saveQuietly()` memulangkan true / false.
- `src/saved.js` - bentuk data reka bentuk tersimpan, tulen: `designParams()`,
  `designExtra()`, `readDesign()` (rekod rosak jatuh ke lalai), `autoName()`.
- `src/price.js` - harga: `printGrams()` (berat tapak), `acrylicJob()` (keping
  dan masa laser untuk `quote()`), `plakQuote()`, `orderMessage()` /
  `orderUrl()` (mesej WhatsApp daripada sebut harga yang sama dengan skrin).
- `src/geom/base.js` - geometri tulen (tiada DOM): `buildPlakBox()`,
  `profileOf()`, `buildBody()`, `trianglesToStl()`. Jasad = permukaan atas
  (medan tinggi atas grid segi empat tak seragam: alur, poket) + kulit sisi
  (satu cincin bagi setiap titik PROFIL tepi, dengan titik bahagi yang sama
  dengan grid atas) + muka bawah (grid yang sama). Jenis tapak hanya profil
  yang berbeza. Mesh tertutup tepat tanpa CSG.
- Muka bawah tapak cetak 3D membawa "sifulaser" terbenam 0.6 mm,
  dicerminkan (`/shared/deboss.js`, 21 Oktober 2026): muka bawah dibina
  sebagai satu poligon dengan tampalan raster di tengah. Siling huruf ialah
  jambatan selebar lejang, jadi ujian overhang mengecualikannya. Gaya
  stensil, huruf 7-11 mm, garisan >= 1.2 mm - tiada pulau kecil pada lapisan
  pertama (lihat komen dalam `/shared/deboss.js`).
- `bibir` (rim) diukur dari tepi PERMUKAAN ATAS; profil terkeluar di luar itu
  (Standard, Serong, Klasik, Dua Tingkat). Jenis "Terapung" (kaki tersorok)
  dibuang pada 16 Oktober 2026 kerana tidak stabil untuk kotak yang tinggi.
- `src/view3d.js` - pratonton three.js: tapak (segitiga yang sama dengan STL),
  akrilik lutsinar dengan selotip, plak sebagai kotak sempadan yang samar
  dengan plak biasa dilukis di dalamnya - papan kayu, plat emas berukir,
  gambaran sahaja (atau plak akrilik sekeping tegak dalam slot). Butang "Angkat kotak" di atas pentas
  menganimasikan kotak naik dari alur (jenis slot: plak pun keluar dari slot)
  dan turun semula - konsep yang sama dengan "Open the box" dalam Box Maker.
  Ia menggantikan tab "Akrilik diangkat".
- `src/main.js` - kad harga, panel tetapan, ringkasan, export, cara pasang.
- `vendor/` - three.js dan OrbitControls (MIT), disalin dari `docs/tray/vendor`.

## Ujian

    node scripts/test-plakbox.mjs       # mesh tertutup, isipadu, saiz akrilik muat alur, fail potong akrilik,
                                        # nota bahan (tidak menindih keping), PDF sah (offset xref, saiz halaman),
                                        # harga (berat kubus kiraan tangan, akrilik = quote() terus, julat,
                                        # kuantiti, mesej WhatsApp), akrilik 2 / 3 mm sahaja,
                                        # simpan ke akaun (fetch palsu: rekod ikut firestore.rules,
                                        # dua simpanan serentak = satu entri)

Gambar tile `docs/images/tools/plakbox.webp` ialah foto 3D alat ini sendiri -
ambil semula dengan `node scripts/tile-shots.mjs docs/images/tools plakbox`
(lihat `docs/images/tools/README.md`).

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
