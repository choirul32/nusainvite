# Template Tiket Konser — HTML mandiri

Undangan pernikahan bergaya **tiket konser VIP**. Seluruhnya ada dalam satu berkas
`index.html`: markup, gaya, skrip, dan ilustrasi SVG (base64). **Tidak butuh Node,
build, atau server** — cukup buka `index.html` di browser.

## Isi

| Berkas | Fungsi |
| --- | --- |
| `index.html` | Halaman utama, sekaligus tempat mengubah semua isi undangan. |

## Cara pakai

1. Ekstrak zip.
2. Buka `index.html` (klik dua kali).
3. Untuk mengganti isi, edit `index.html` lalu muat ulang halaman.

Berjalan offline. Tidak perlu install apa pun.

## Halaman

1. **Sampul tirai panggung** — tiket VIP di depan tirai beludru. Tamu menarik (atau mengetuk) sobekan tiket:
   sobekan jatuh dengan tepi bergerigi, bunyi kertas + getar, tirai terbuka, tiga lampu sorot menyala dengan dentuman.
   Sobekan lalu menempel di top bar sebagai "ADMIT ONE · nama tamu".
2. **Tiket utama** — poster gelap, panggung SVG (siluet mempelai, lampu, penonton ber-lightstick), strip
   Tanggal/Gate/Section/Seat, dan hitung mundur papan LED.
3. **Headliner** — profil kedua mempelai dengan peran panggung, orang tua, dan Instagram.
4. **Setlist** (layar gelap, gaya tracklist 01/02) — jadwal tiap sesi (akad/resepsi) dengan tombol Maps dan Simpan Kalender.
5. **Kisah & galeri** — "tour dates" perjalanan (babak terakhir dicap SOLD OUT) dan galeri yang bisa diketuk (lightbox).
6. **Dress code & kado digital** — palet warna dan kartu rekening dengan tombol salin.
7. **RSVP & ucapan** — form konfirmasi, LED fan chant berjalan, daftar ucapan. Setelah kirim, stub barcode
   dicap "CHECKED IN" (atau "DOA TERKIRIM" bila berhalangan) dan chip di top bar ikut berubah.

## Menyesuaikan data

Cari teks contoh lalu ganti langsung di `index.html`:

- **Nama mempelai**: cari `Raisa` dan `Dimas` (ada di sampul, tiket, profil, dan form).
- **Tanggal**: hitung mundur memakai `const targetDate = new Date('2026-12-20T08:00:00+07:00')`.
  Tanggal di teks jadwal dan stub juga perlu disesuaikan manual.
- **Rekening**: cari `gift-rek`; nomor yang disalin ada di pemanggilan `copyText('...')`.
- **Galeri**: ganti `src` gambar dan nilai `openLightbox('...')` dengan URL yang sama.
  Ilustrasi bawaan berupa data URI SVG; bisa diganti path lokal, mis. `gambar/foto.jpg`.
- **Personaliasi tamu**: buka `index.html?to=Nama%20Tamu`. Nama tampil di sampul dan
  otomatis terisi di kolom nama form RSVP.
- **Musik**: backsound pop-rock arena ±120 BPM (drum, bass, stab akor gitar, arpeggio;
  progresi A–E–F#m–D) disintesis lewat Web Audio (tanpa berkas MP3) dan baru berbunyi
  setelah tiket dibuka atau tombol musik ditekan. Level diatur `MUSIC_LEVEL`; musik
  merunduk (`duckMusic`) selama sorak dan tepuk tangan.

## Catatan

- **RSVP & ucapan** hanya tersimpan di memori — tanpa backend, jadi hilang saat halaman
  dimuat ulang.
- **Font** di-host sendiri di `font/` (Anton, Space Mono, Cormorant Garamond italic, PT Sans; semua OFL),
  jadi tetap jalan offline dan lolos CSP situs (`font-src 'self'`).
- Gerakan dikurangi otomatis bila perangkat memakai `prefers-reduced-motion`.
- Tombol **Simpan Kalender** mengunduh berkas `.ics`; tanggal mulai/selesai masih
  ditulis tetap di pemanggilan `downloadICS(...)`.
- Versi situs dibuka di `/tiket-konser` (dialihkan ke `/tiket-konser/index.html`).

## NEXT: interaksi & animasi v2 (hasil grill 2026-12-18)

UI sekarang sudah disukai, jadi jangan diubah tata letaknya. Masalahnya: bagian tengah statis,
transisi monoton (semua `.reveal` fade sama), pembuka kurang nendang, dan penutup kurang meriah.
Arah: **meriah konser**, tetap ringan di HP; `prefers-reduced-motion` mematikan semuanya.

- [x] **Foto real** di `foto/` (lihat "Foto demo"): semua sudah dipasang.
- [x] **Pembuka**: sobek, lalu hitung 3-2-1, lampu padam total, sorakan, lampu sorot menyala satu per satu
      sambil menyapu, flash kamera acak di kerumunan, nama mempelai muncul huruf demi huruf di
      papan LED, lalu masuk poster. Foto kecil pasangan di tiket sampul.
- [x] **Poster**: foto pasangan sebagai latar panggung; lampu sorot, rigging, dan penonton
      ber-lightstick SVG tetap di depan.
- [x] **Lightstick tamu**: ketuk di mana saja di poster, lightstick penonton menyala
      bergelombang dari titik ketukan.
- [x] **Transisi**: warna lampu per babak. Tiap bagian punya warna lampu sendiri, dan latar/cahaya
      berganti saat di-scroll. Judul tiap bagian masuk dengan efek khasnya sendiri.
- [x] **Headliner**: kartu artis yang bisa dibalik. Depan: foto besar + nama panggung, ketuk untuk
      melihat orang tua & Instagram. Lampu sorot menyorot kartu saat muncul.
- [x] **Setlist diputar**: saat di-scroll, sesi berjalan seperti tracklist (progress bar,
      equalizer, NOW PLAYING).
- [x] **Galeri jumbotron**: layar panggung yang bisa di-swipe, ganti foto dengan kilatan flash kamera.
- [x] **Merch booth**: swatch dress code menyala saat diketuk; kartu rekening seperti kartu
      akses yang membalik, plus konfeti kecil saat nomor disalin.
- [ ] **Encore sesudah RSVP**: confetti, sorakan + tepuk tangan, lampu panggung menyala penuh,
      dan tulisan ENCORE.
- [ ] **Suara** (Web Audio, tanpa MP3, ikut tombol musik): sorakan saat tirai, klik flash di galeri,
      sorakan + tepuk saat encore.

## Foto demo

Semua dari satu sesi di Pexels, **Pexels License** (bebas untuk komersial, tanpa atribusi), fotografer
`toan-van-1745332`. Tepi film dipotong 3%, lalu disimpan sebagai WebP.

| Berkas | Sumber |
| --- | --- |
| poster (crop 16:10 untuk panggung SVG) | https://www.pexels.com/photo/20988564/ |
| wanita | https://www.pexels.com/photo/20988567/ |
| pria | https://www.pexels.com/photo/20988573/ |
| galeri-1 | https://www.pexels.com/photo/20988559/ |
| galeri-2, sampul (crop persegi) | https://www.pexels.com/photo/20988568/ |
| galeri-3 | https://www.pexels.com/photo/20988571/ |
| galeri-4 (skyline "Kota Tur Kami") | https://www.pexels.com/photo/20988556/ |

Catatan uji: Chrome headless (`--virtual-time-budget`) tidak menjalankan animasi CSS yang mulai saat load
(judul babak tampak kosong). Uji tempo & animasi di Chrome sungguhan.
