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

Kode: `koran-pagi`, `obrolan-hp`, `kaset-kita`, `empat-musim`, `terminal-cinta`, `kampung-piksel`, `tirai-manik`, `neon-hujan`, `taman-pasir`,
`gelombang-janji`, `kota-isometrik`, `kartu-pos`, `laut-dalam`, `layang-layang`, `lipat-origami`, `bunga-garis`, `huruf-besar`, `ubin-kinetik`,
`aurora-utara`, `komik-cinta`.
