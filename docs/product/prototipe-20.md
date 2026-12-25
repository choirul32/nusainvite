# Prototipe HTML: 20 tema (2026-12-25)

Permintaan user: 20 template unik, tema bebas, dibuat cepat, "yang penting html-nya jadi dulu", lalu ditayangkan semua "meskipun belum sinkron
dengan Supabase". Alamat: `/prototipe` (galeri, bisa dicentang lalu disalin) dan `/prototipe/<kode>/index.html?to=Nama`.

- **Belum template Nusainvite**: tidak ada di katalog, tabel `templates`, atau migrasi. Data contoh dari `_bersama/dasar.js`; RSVP dan doa hanya
  tampil di layar dan tidak tersimpan. Halaman ditandai noindex.
- Sumber = `public/prototipe/`. Huruf disimpan lokal karena CSP situs menolak Google Fonts. Tiap tema satu `index.html` + `aset/`.
- Kontrak tiap halaman: `#pembuka` dengan gestur + tombol `[data-buka]`, lalu `#isi` berisi `section[data-bagian]` (sampul sampai penutup).
- Diuji headless: 320, 390, 1280 px; nama tamu panjang; gestur sentuhan simulasi (sebagian besar); gulir CPU 4x. Belum: HP sungguhan, axe,
  reduced-motion, pembaca layar.

Kode: `koran-pagi`, `obrolan-hp`, `kaset-kita`, `empat-musim`, `laut-dalam`, `layang-layang`, `lipat-origami`, `bunga-garis`, `terminal-cinta`,
`kampung-piksel`, `tirai-manik`, `neon-hujan`, `huruf-besar`, `ubin-kinetik`, `aurora-utara`, `komik-cinta`, `taman-pasir`, `gelombang-janji`,
`kota-isometrik`, `kartu-pos`.

## Berikutnya

- [ ] User memilih tema yang disukai; yang terpilih dikerjakan penuh (React, foto pelanggan, RSVP dan doa ke Supabase, migrasi, katalog).
