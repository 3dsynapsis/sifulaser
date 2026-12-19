---
name: repair-prompt
description: Baiki & jelaskan arahan Boss yang ditaip cepat / berterabur sebelum mula kerja — tulis semula jadi prompt yang jelas & lengkap, tunjuk apa yang difahami (Aim → Masalah → table cadangan), dan minta Boss sahkan SEBELUM bina. Gunakan skill ini bila Boss taip "/repair-prompt", "repair prompt", "baiki prompt", "perbaiki ayat saya", "improvekan prompt", "betul ke prompt saya", "ayat saya kurang jelas", atau bila Boss minta ciri / tab / perubahan BARU yang besar dan ayatnya bercampur, ringkas atau boleh ditafsir lebih dari satu cara. BUKAN untuk pembetulan kecil yang dah jelas (cth "buang popup", "tukar warna butang") — itu terus buat.
---

# Repair-prompt — baiki arahan Boss sebelum bina

Boss (pemilik Mahligai Seni / Medal Lanyard) selalu taip cepat: campur BM & English, singkatan ("kdg", "tk", "wasap"),
ayat bersambung, kadang-kadang tiada titik. Boss sendiri kata: *"aku memang ada masalah nak sampaikan maklumat, kadang-kadang
ayat berterabur."* Tugas skill ini: faham MAKSUD sebenar, tulis semula dengan jelas, dan sahkan dengan Boss — supaya kerja
tak tersasar dan Boss tak perlu ulang "perbaiki ayat saya" setiap kali.

## Langkah

1. **Baca konteks dulu** (jangan terus jawab): apa yang Boss sedang buat dalam perbualan ini, gambar skrin yang dilampir
   (bulatan merah = tempat yang dimaksudkan), dan fakta dalam kod / CLAUDE.md projek. Kalau perlu, semak cepat kod
   atau data supaya cadangan berdasarkan keadaan SEBENAR, bukan agakan.

2. **Kenal pasti maksud sebenar.** Tanya diri sendiri:
   - Apa MATLAMAT Boss (bukan sekadar apa yang dia sebut)?
   - Di mana (app / halaman / kad mana)? Untuk siapa (Boss, staff, customer, agen AI mana)?
   - Apa yang mesti KEKAL selamat (tiada mesej dihantar sendiri, tiada data live diubah, peraturan Boss sedia ada)?
   - Ada perkataan yang boleh ditafsir dua cara? Pilih tafsiran paling munasabah dari konteks; sebut kalau ragu.

3. **Tulis jawapan ikut format Boss** (WAJIB, ikut urutan):

   **Aim:** satu ayat — matlamat sebenar.

   **Masalah:** bullet pendek — apa yang berlaku sekarang / kenapa perlu.

   **Prompt Boss yang saya perbaiki:**
   > Tulis semula arahan Boss dalam 2–5 ayat yang jelas & lengkap: apa dibina, di mana, untuk siapa, rupa / tingkah
   > laku, dan had keselamatan. Guna bahasa Boss (BM santai + istilah teknikal English bila lebih jelas).

   **Cadangan:** dalam table (cth `#` | Bahagian | Cara kerja, atau `#` | Problem | Punca | Cadangan fix). Satu baris
   satu perkara, ayat pendek. Setiap cadangan mesti menyumbang kepada Aim — kalau tidak, buang.

   Nota tambahan (ujian, risiko, perkara yang belum boleh) = bullet pendek SEBELUM soalan.

4. **Soalan sahkan = ayat PALING AKHIR**, baris sendiri, tiada ayat selepasnya. Contoh:
   "Setuju saya bina ikut prompt yang diperbaiki ni, atau nak ubah sikit?"

5. **Jangan bina apa-apa** sehingga Boss setuju (Boss boleh jawab ringkas dgn `/repair-prompt-proceed`, atau
   `/repair-prompt-proceed pilihan A` — skill sambungan yang terus melaksanakan cadangan ini). Selepas Boss setuju, bina dan ikut amalan projek biasa
   (uji, semak bebas bila menyentuh tindakan bagi pihak syarikat, push, lapor versi).

## Peraturan bahasa (dari Boss)

- Campur BM & English boleh; istilah teknikal kekal English (deploy, API, database, campaign…).
- JANGAN guna perkataan "lalai" (bagi Boss = lupa) — guna "biasa", "asal" atau "sedia ada".
- Jangan tulis karangan panjang; Boss pening baca. Table > perenggan.

## Contoh

Boss: *"tambah satu lagi tab ai reply comment, uji comment tengok ai reply apa, ui macam ai chatbot tapi rupa post fb"*

Jawapan (ringkas):
- **Aim:** Boss boleh uji komen sendiri & nampak apa agen akan balas di FB / IG sebelum balasan sebenar keluar.
- **Masalah:** sekarang tiada cara nak tengok balasan AI untuk komen tanpa tunggu komen sebenar masuk.
- **Prompt Boss yang saya perbaiki:** > "Tambah tab AI Reply Comment sebelah AI Chatbot. Rupa post Facebook: satu post
  contoh, Boss taip komen di bawahnya, dan balasan AI muncul sebagai reply di bawah komen itu — macam AI Chatbot, tapi
  dalam bentuk post. Ini ujian sahaja: tiada apa dihantar ke FB / IG sebenar."
- **Cadangan:**

  | # | Bahagian | Cara kerja |
  |---|---|---|
  | 1 | Tab baru | "AI Reply Comment" sebelah AI Chatbot |
  | 2 | Rupa | Kad post FB, ruang komen di bawah, reply AI berindentasi |
  | 3 | Keselamatan | Mod ujian sahaja — tiada API post / reply sebenar dipanggil |

- Setuju saya bina ikut prompt yang diperbaiki ni, atau nak ubah sikit?
