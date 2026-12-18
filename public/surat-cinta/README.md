# Template Surat Cinta — HTML mandiri

Undangan pernikahan bergaya **surat fisik**: amplop dengan segel lilin yang dibuka
menjadi lembaran surat. Semua gaya dan skrip ada di `index.html`; font dan gambar
disimpan di folder sebelahnya. **Tidak butuh Node, build, atau server** — cukup buka
`index.html` di browser.

## Isi

| Berkas | Fungsi |
| --- | --- |
| `index.html` | Halaman utama, tempat mengubah semua teks undangan. |
| `font/` | Font lokal (Pinyon Script, Cormorant Garamond, PT Sans, Spline Sans Mono). Ikon berupa SVG inline. |
| `foto/` | Foto webp: potret mempelai (`wanita`, `pria`), 6 foto galeri, sampul film. |

## Cara pakai

1. Ekstrak zip.
2. Buka `index.html` (klik dua kali).
3. Untuk mengganti isi, edit `index.html` lalu muat ulang halaman.

Berjalan offline. Tidak perlu install apa pun.

## Halaman

Setelah amplop dibuka, tiap bagian adalah **kertas berbeda di atas meja** yang masuk
dengan geraknya sendiri (meluncur, berputar, jatuh). Judul ditulis tinta, ornamen
digambar, kelopak mawar jatuh, dan cahaya lilin mengikuti jari/mouse/gyro.

1. **Sampul amplop**: segel retak jadi serpihan, tutup terbuka 3D, surat ditarik keluar. Di atas amplop tampil stiker pengantin
   (redup, terselip di balik amplop; terang dan menempel saat segel diketuk, lalu jadi
   kepala kertas kop pertama).
2. **Kutipan** (perkamen): ayat ditulis huruf demi huruf dengan pena dan bunyi goresan.
3. **Hitung mundur** (kalender meja): lembar "hari ini" disobek, angka berganti flip.
4. **Mempelai**: polaroid foto asli, diketuk untuk membaca catatan tangan di baliknya.
5. **Waktu & tempat** (map kraft): seret/ketuk perangko ke kartu pos, cap pos jatuh, tombol
   Maps dan `.ics` muncul. Telegram siaran langsung diketik.
6. **Dress code** (linen): kain dijemur di tali, diketuk untuk melihat padanan busana.
7. **Kisah**: bundel 4 surat diikat pita; tarik pita, surat terurai, lalu paralaks saat scroll.
8. **Galeri**: foto berserak di meja (bisa diseret), di HP jadi karosel geser; lightbox
   dengan geser/panah, film pre-wedding.
9. **RSVP "Balas Surat"**: tekan segel lilin, surat dilipat, masuk amplop, terbang, lalu
   kartu check-in dicap "TERBALAS".
10. **Amplop digital** (beludru): amplop dibuka, kartu rekening keluar, salin dicap "TERSALIN".
11. **Ucapan & doa** (papan gabus): ucapan baru terbang ke papan dan ditempel selotip.
12. **Penutup**: tanda tangan tamu dengan jari, diunduh sebagai PNG kartu kenangan.

## Menyesuaikan data

Cari teks contoh lalu ganti langsung di `index.html`:

- **Nama & tanggal**: cari `Nadira`, `Baskara`, dan `14 Februari 2027`.
- **Hitung mundur**: `var targetDate = new Date('2027-02-14T08:00:00+07:00')`.
- **Rekening**: cari `1370 0192 8471 0`; nomor yang disalin ada di `copyText('...')`.
- **QR**: dua blok `<svg>` dengan `aria-label` QR Check-in dan QRIS masih contoh.
- **Kalender**: rentang tanggal UTC ada di `openCalendarModal(...)` tiap sesi.
- **Foto**: ganti berkas di `foto/` (atau ubah `src`). Catatan di balik polaroid ada di
  `.sisi.belakang`, padanan busana di atribut `data-padanan`.
- **Personaliasi tamu**: buka `index.html?to=Nama%20Tamu`. Nama tampil di sampul dan
  otomatis mengisi form RSVP serta ucapan.
- **Mode umum**: `index.html?mode=umum` mengunci kedua form dan menampilkan penjelasan.
  Tombol "Mode Tamu" di pojok kanan atas bisa membuka/mengunci form saat dilihat.

## Catatan

- **RSVP, ucapan, perangko, dan tanda tangan** disimpan di `localStorage` browser tamu
  (kunci `surat-cinta:*`), belum tersambung ke server.
- **Musik** kotak musik + pad senar dengan gema, disintesis lewat Web Audio (tanpa MP3),
  merunduk saat efek suara, mulai otomatis saat amplop dibuka, dan berhenti saat tab ditinggalkan. Tombol segel di pojok kanan bawah
  untuk jeda/putar.
- **Gerak & performa**: hanya transform/opacity; kelopak dan kedip lilin dikurangi otomatis
  bila fps turun atau HP lemah; `prefers-reduced-motion` mematikan efek berat. Ketukan
  buka amplop juga meminta izin sensor gerak di iOS.
- **Font & ikon** disimpan lokal; tidak ada CDN atau Google Fonts, jadi aman terhadap CSP
  situs dan tetap jalan offline.
- **Lisensi font**: Pinyon Script, Cormorant Garamond, PT Sans,
  Spline Sans Mono (semua SIL OFL).
- Versi situs dibuka di `/surat-cinta` (dialihkan ke `/surat-cinta/index.html`).

## Interaksi & tampilan v2 (hasil grill 2026-12-18, selesai)

Arah: **penuh, sinematik**. Surat jadi **bundel kertas bertumpuk di meja**: tiap bagian
kertas berbeda (surat, kartu pos, kalender, polaroid, telegram, memo), scroll tetap
vertikal. Data tamu (RSVP, ucapan, tanda tangan) disimpan **lokal di browser**
(localStorage dibungkus try/catch). Sambungan ke server dikerjakan terpisah.

- [x] **Foto real**: ganti SVG di `gambar/` dengan webp di `foto/` (salin dari
  `public/galeri-seni/foto/`), dibingkai polaroid/foto tua.
- [x] **Amplop dipoles**: tetap satu ketukan; buka 3D lebih halus (segel retak, tutup
  berputar, surat ditarik keluar, bayangan). Ketukan itu juga meminta izin gyro iOS.
- [x] **Efek global**: kelopak mawar jatuh (kanvas), kertas masuk bergantian (meluncur,
  berputar, jatuh di meja) dengan bayangan, cahaya lilin berkedip ikut gyro/jari,
  judul ditulis tinta + ornamen SVG digambar saat muncul.
- [x] **Kutipan ditulis tangan**: huruf demi huruf dengan bunyi pena.
- [x] **Hitung mundur: kalender sobek**: angka berganti dengan flip kertas.
- [x] **Mempelai: polaroid dibalik**: ketuk untuk membalik, ada catatan tangan di belakang.
- [x] **Waktu & tempat: kartu pos + perangko**: seret perangko ke kartu (atau ketuk),
  cap pos jatuh, lalu tombol Maps/kalender muncul.
- [x] **Dress code: kain swatch**: potongan kain dijepit, ketuk untuk nama dan padanan.
- [x] **Kisah: pita diurai**: tarik pita, 4 surat kisah terbuka satu per satu (parallax).
- [x] **Galeri: foto berserak**: bisa diseret/ditumpuk, ketuk untuk lightbox; HP jadi
  carousel geser.
- [x] **RSVP: segel balasan**: tekan segel lilin, surat dilipat, masuk amplop, terbang.
- [x] **Amplop digital: amplop dibuka**: ketuk, kartu rekening keluar, salin dengan cap
  "Tersalin".
- [x] **Ucapan: kartu di papan**: kiriman baru ditempel dengan selotip (animasi).
- [x] **Penutup: tanda tangan tamu**: kanvas jari, unduh PNG kartu kenangan.
- [x] **Musik digubah ulang**: kotak musik + pad senar (Web Audio), merunduk saat efek.
- [x] **Performa adaptif**: hanya transform/opacity, kelopak & cahaya dikurangi bila fps
  turun, reduced-motion mematikan efek berat, ≤ 400 KB di luar foto.
- [x] **Gerbang uji**: 360px, keyboard & pembaca layar, reduced-motion, tanpa error console.

## Pembuka: stiker pengantin v3 (hasil grill 2026-12-18, selesai)

Tujuan: pengantin langsung terlihat sejak halaman dibuka, tanpa menghilangkan ritual
buka segel.

- [x] **Bentuk**: dua potret **terpisah** (wanita & pria) sebagai **stiker scrapbook**:
  potongan tanpa latar + pinggiran kertas putih tebal + selotip.
- [x] **Tata letak**: miring saling hadap (wanita kiri −6°, pria kanan +5°), sedikit
  bertumpuk di tengah; nama ditulis tinta di bawahnya.
- [x] **Sampul**: stiker **redup** di setengah atas layar, bagian bawahnya terselip di
  balik tepi amplop (wajah sudah terlihat). Nama tamu + tombol tetap di bawah amplop.
- [x] **Saat segel diketuk**: amplop turun, lampu meja menyala, stiker naik sedikit lalu
  jatuh menempel (selotip ditekan, pantul kecil); nama ditulis tinta; gyro/jari
  menggoyang stiker pelan. Reduced-motion: cukup memudar terang.
- [x] **Sesudah buka**: stiker menjadi **kepala kertas kop pertama** (menggantikan
  monogram N&B); di bawahnya nama, sapaan, isi surat. Alur scroll tidak berubah.
- [x] **Sumber potongan** (kode siap; berkas `*-potong.webp` dibuat terpisah): untuk contoh, `pria.webp`/`wanita.webp` dipotong lokal
  (rembg) → `foto/pria-potong.webp`, `foto/wanita-potong.webp` (webp transparan).
  **Cadangan**: bila potongan tidak ada/gagal dimuat, stiker tampil sebagai foto
  kotak bertepi putih (foto asli), jadi tidak pernah rusak. Hapus latar otomatis saat
  upload di dasbor = pekerjaan terpisah.
- [x] **Polaroid Mempelai** tetap, memakai foto **utuh** (dengan bokeh) + catatan di
  baliknya, jadi beda bentuk dan fungsi dengan stiker pembuka.
- [x] **Gerbang uji**: 360px (stiker + amplop muat satu layar), keyboard/pembaca layar
  (`alt` per potret), reduced-motion, cadangan tanpa potongan, tanpa error console.
