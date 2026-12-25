# Template HTML: 20 tema (2026-12-25)

Permintaan user: 20 template unik, tema bebas, dibuat cepat, "yang penting html-nya jadi dulu", ditayangkan semua, lalu "usahakan bisa masuk
katalog". Awalnya prototipe statis di `/prototipe`; sekarang ke-20-nya template yang bisa dipesan (migrasi 0065 dan 0066, urutan 42 sampai 61).

## Cara kerja

- Sumber tiap tema satu berkas: `public/prototipe/<kode>/index.html` + `aset/`. Huruf disimpan lokal karena CSP situs menolak Google Fonts.
- `_template/html/bingkai.tsx` menampilkan halaman itu di iframe layar penuh dan menaruh data di `window.__undangan`.
  `_template/html/data.ts` menyusun datanya dari `UndanganProps`.
- `public/prototipe/_bersama/dasar.js` membaca data itu ke objek `D`, menyembunyikan bagian tanpa data, membingkai foto biasa atau inisial,
  memutar lagu, dan mengirim RSVP (per acara) serta doa ke `/api/rsvp` dan `/api/ucapan`. Dibuka langsung = data contoh, tidak mengirim apa pun.
- Kontrak halaman: `#pembuka` dengan gestur + tombol `[data-buka]`, lalu `#isi` berisi `section[data-bagian]`. Isi hanya dari `D`; field boleh
  kosong, jumlah acara, kisah, foto, dan doa bebas. Nama panjang pakai `U.muatkan`.
- `/prototipe` = galeri statis (noindex), tetap ada untuk melihat semuanya sekaligus.

## Sudah dan belum diuji

- Headless lewat `/uji/<kode>` (lokal): data lain, nama panjang + 3 acara + 23 doa di 320 px, tanpa foto + undangan umum + 1 acara, sudah
  menjawab, dan demo. RSVP per acara, ubah jawaban, QR, dan doa diuji sampai database percobaan (PGlite) dengan `koran-pagi`.
- Belum: HP Android dan iPhone sungguhan, axe, pembaca layar, RSVP ke Supabase produksi dari tiap tema.
- `kampung-piksel` menampilkan masjid di latar desanya; kurang cocok untuk pasangan nonmuslim.

## Rombak mutu (mulai 2026-12-25)

User menilai 20 tema awal "masih kelihatan slop ai", lalu menyukai versi baru `layang-layang` ("aku suka lanjutkan"). Tiap tema ditulis ulang.

- Selesai: `layang-layang`, `taman-pasir`, `tirai-manik`.
- NEXT (usul urutan): `kartu-pos`, `lipat-origami`, `bunga-garis`, `kaset-kita`, `koran-pagi`, `laut-dalam`, `aurora-utara`,
  `empat-musim`, `neon-hujan`, `ubin-kinetik`, `kota-isometrik`, `huruf-besar`, `gelombang-janji`, `komik-cinta`, `kampung-piksel`,
  `obrolan-hp`, `terminal-cinta`. Empat yang terakhir bergaya digital atau gambar, jadi foto benda nyata belum tentu cocok.

Resep:
1. Satu benda nyata dan satu tempat. Buat satu foto acuan (Astrocade), lalu pakai sebagai `references` supaya cahaya dan bahannya sama.
   10 sampai 14 gambar per tema. Acuan bisa tersalin mentah ke hasil; ulangi tanpa acuan bila itu terjadi.
2. Satu adegan menerus dengan satu unsur penyambung yang bisa disentuh (benang yang ditarik, alur pasir yang digaru).
3. Isi menempel pada benda dengan skala berbeda. Dilarang: label kecil huruf besar, kartu sudut terpotong, bayangan offset keras, kotak hitung
   mundur, galeri kisi 2x2, pola judul-lalu-kartu berulang, judul puitis.
4. 2 sampai 3 warna diambil dari bendanya, satu huruf hias + satu huruf isi, kalimat polos.
5. Bayangan benda ditanam di gambarnya (bukan `filter`), dan kanvas hanya digambar ulang saat ada perubahan.
6. Kritik dari potret ukuran asli minimal tiga putaran, lalu uji lima keadaan data, gestur, 320/820/1280 px, axe, CPU 4x, gerak dikurangi.

Alat potret/uji, `TUGAS-ISI.md` (kontrak isi), dan lembar banding ada di `marketing/sumber-template/_alat-html/kandidat/` (lokal, diabaikan git).

Kode: `koran-pagi`, `obrolan-hp`, `kaset-kita`, `empat-musim`, `terminal-cinta`, `kampung-piksel`, `tirai-manik`, `neon-hujan`, `taman-pasir`,
`gelombang-janji`, `kota-isometrik`, `kartu-pos`, `laut-dalam`, `layang-layang`, `lipat-origami`, `bunga-garis`, `huruf-besar`, `ubin-kinetik`,
`aurora-utara`, `komik-cinta`.
