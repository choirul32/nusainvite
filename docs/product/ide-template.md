# Ide template baru & checklist isi undangan

Dokumen kerja untuk merancang template undangan berikutnya. Bagian 1 berisi ide konsep,
bagian 2–4 adalah bahan siap copy (checklist isi, skema data, dan syarat teknis).

Template yang sudah ada: `boarding-pass`, `biru`, `bunga`, `jawa`, `tiket-konser`, `surat-cinta`
(komponen produksi di `app/(publik)/u/_template/tiket-konser.tsx`, dipasang ke data dasbor;
demo mandiri lama tetap di `public/tiket-konser/`). Ide di bawah dipilih agar tidak mengulang konsep tersebut.

NEXT `tiket-konser`: migrasi 0023 sudah jalan (2026-12-18); sisa: cek visual dengan foto asli
dan data dasbor lengkap (kisah, galeri, rekening, RSVP) di HP, termasuk `prefers-reduced-motion`.

NEXT `surat-cinta` (port 2026-12-18, `app/(publik)/u/_template/surat-cinta/`, migrasi 0024 sudah jalan): teks dibuat netral
(tanpa salam/ayat; isi kutipan dari dasbor). Stiker pembuka selalu foto kotak (belum ada hapus latar saat upload).
Sisa: uji POST RSVP/ucapan sukses ke Supabase, gyro iOS di perangkat asli, pembaca layar;
musik belum merunduk saat efek suara (demo punya ducking).

## 1. Ide template

| Kode | Konsep | Interaksi khas | Effort |
| --- | --- | --- | --- |
| `surat` | Surat cinta: amplop, kertas lipat, segel lilin | Amplop terbuka, surat terurai, RSVP = "balas surat" | Sedang |
| `kabar` | Koran pernikahan: headline, kolom, edisi hari-H | Ticker "EXTRA!", foto hitam-putih, klasifikasi | Sedang |
| `vinyl` | Piringan hitam: turntable, liner notes, tracklist | Vinyl berputar, tonearm, kisah = daftar track | Sedang |
| `astronomi` | Langit malam: bintang, fase bulan, rasi | Starfield, garis konstelasi = milestone kisah | Sedang |
| `batik` | Batik Nusantara: sogan/indigo, parang, ornamen | Pembatas motif, silhouette wayang halus | Sedang |
| `jam` | Jam pasir: waktu, lapisan pasir | Pasir jatuh, timeline = lapisan waktu | Rendah |
| `kafe` | Menu kafe: menu board, kopi, catatan tangan | Jam acara = menu, RSVP = "reservasi meja" | Rendah |
| `bioskop` | Poster film: now showing, film strip | Galeri = film strip, RSVP = "pesan tiket" | Sedang |
| `herbarium` | Bunga kering di kertas specimen | Foto galeri = kartu specimen, pita | Rendah |
| `deco` | Art Deco: emas, geometri, simetris | Bingkai emas, ornamen kipas | Rendah |
| `jawa` ✅ | Jawa klasik/keraton: marun, krem, emas; gunungan, joglo, kawung | Foto sampul di dalam gunungan, foto mempelai bingkai lengkung | Sedang |

### `jawa` — sudah dibuat (2026-12-15)

Komponen produksi: `app/u/_template/jawa.tsx` + `jawa.css`, katalog lewat migrasi
`0022_template_jawa.sql`. Referensi pasar: tema "The Royal Javanese" di Satu Cerita
(eventdigital.id) — dipakai 915 undangan / 20 rb tamu, bukti tema adat laku. Yang kita ambil:
palet marun-krem-emas, gunungan/wayang, bingkai lengkung, kartu acara berbingkai emas.
Yang sengaja dihindari dari referensi itu: video latar + 6 font Google (loader lambat),
halaman ±15 layar scroll, kisah 10 momen, teks 10 px kontras rendah.

NEXT:
- [ ] Jalankan migrasi 0022 di Supabase (`npm run migrate`) supaya `jawa` muncul di bot & `/template`.
- [ ] Isi `demo_url`/foto katalog untuk `jawa` (perintah admin bot).
- [ ] Cek tampilan dengan foto sampul & foto mempelai asli (baru diuji tanpa foto).
- [ ] Ide lanjutan: contoh palet warna (bulatan) di bagian dress code; varian adat lain (Sunda, Minang, Bali).

### Tiga rekomendasi

1. **`surat`** — paling personal, cocok untuk pasangan yang ingin kesan intim.
2. **`kabar`** — sangat beda secara visual, murah dibuat, mudah dipahami orang tua.
3. **`vinyl`** — paling kuat untuk pasangan muda, cocok dengan backsound dan kisah per track.

Hindari `herbarium` bila ingin cepat: terlalu dekat dengan `bunga`.

## 2. Isi undangan — checklist

### P0 — wajib ada

- [ ] Sampul: nama pasangan, tanggal, nama tamu dari `?to=`, tombol buka, tombol musik
- [ ] Profil mempelai: nama lengkap, orang tua, Instagram, foto
- [ ] Acara: nama sesi, tanggal + jam, zona waktu, lokasi, tombol Google Maps
- [ ] RSVP: per sesi, hadir/tidak, jumlah orang, batas RSVP, QR check-in
- [ ] Ucapan & doa: daftar ucapan + form kirim
- [ ] Penutup + kredit/footer

### P1 — hampir selalu dipakai

- [ ] Hitung mundur ke sesi terdekat
- [ ] Kutipan/ayat + sumber
- [ ] Kisah (maks. 4 momen)
- [ ] Galeri (maks. 6 foto + keterangan)
- [ ] Amplop digital: rekening + tombol salin, alamat kado, QRIS
- [ ] Live streaming
- [ ] Turut mengundang
- [ ] Dress code
- [ ] Protokol & info parkir
- [ ] Video (YouTube/Drive)

### P2 — tambahan

- [ ] Nomor meja / kategori tamu
- [ ] Simpan kalender (`.ics`)
- [ ] Lightbox galeri
- [ ] Tombol bagikan
- [ ] Mode tanpa tamu (undangan umum, form dikunci)

## 3. Skema data siap copy

Nama field disamakan dengan kontrak `UndanganProps` (`lib/undangan-props.ts`) agar mudah
dipetakan ke server.

```js
window.UNDANGAN = {
  acara: {
    nama1: '',                    // panggilan mempelai 1
    nama2: '',
    tagline: 'The Wedding of',
    quote_teks: '',
    quote_sumber: '',
    mempelai1: { nama: '', ortu: '', ig: '' },
    mempelai2: { nama: '', ortu: '', ig: '' },
    dresscode: '',
    maps_url: '',
    live_url: '',
    video_url: '',
    protokol: '',
    parkir: '',
    turut: [],
    quote_penutup: '',
    musik_label: '',
    musik_path: '',               // atau null bila tanpa musik
    foto_sampul: '',
    foto_mempelai1: '',
    foto_mempelai2: '',
    rekening: { bank: '', nomor: '', atasNama: '' }, // null bila tidak ada
    kado_alamat: '',
    qris_path: '',
    batas_rsvp: null              // ISO date, mis. '2026-12-15T23:59:00+07:00'
  },
  sesi: [
    { id: '1', nama: 'Akad Nikah', mulai: '2026-12-20T08:00:00+07:00', zona: 'Asia/Jakarta', lokasi: '' }
  ],
  kisah: [{ tahun: '', judul: '', teks: '' }],
  galeri: [''],
  galeri_keterangan: [''],
  tamu: { nama: '', kategori: '', kuota: 2, nomor_meja: '', qr_url: null }, // null = undangan umum
  // rsvp: { '1': { status: 'hadir', jumlah: 2 } }
};
```

## 4. Checklist teknis

- [ ] Satu berkas HTML mandiri (CSS/JS/ilustrasi inline), tanpa CDN/font eksternal
- [ ] Mobile-first, nyaman di 360px; tap target minimal 44px
- [ ] Personalisasi `?to=Nama` mengisi sampul + form
- [ ] Tanpa tamu: form RSVP dikunci dengan penjelasan
- [ ] `prefers-reduced-motion` dihormati
- [ ] Gambar `loading="lazy"` + `alt`
- [ ] Form punya label, pesan status, dan tidak memuat ulang halaman
- [ ] Tombol salin rekening punya fallback bila clipboard diblokir
- [ ] Musik baru berbunyi setelah interaksi pengguna
- [ ] Bisa dibuka offline (kecuali video/embed)

## 5. Setelah template mandiri jadi

1. Taruh di `public/<kode>/index.html` + `marketing/sumber-template/<kode>/`. Zip dibuat ulang dari folder itu bila perlu dan tidak di-commit (`*.zip` di-ignore).
2. Tambahkan redirect `/<kode>` → `/<kode>/index.html` di `next.config.ts`.
3. Bila akan dijual/dipakai tamu: port ke `app/u/_template/<kode>.tsx`, daftarkan di
   `app/u/_template/daftar.ts`, lalu tambah baris tabel `templates` lewat migrasi baru.
