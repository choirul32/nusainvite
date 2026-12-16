# Shot List TikTok — Nusainvite

Tiga video siap produksi: 30 detik organik, 15 detik ads, 30 detik B2B vendor.
Semua timecode memakai **30 fps**. Kalau rekam 60 fps, kalikan nomor frame dengan 2.

## Video jadi

- `release/promo/tiktok-organik-30s.mp4` — 1080×1920, 30 fps, 30 detik, ±4,4 MB.
  Ini **Video 1** (organik) dalam bentuk motion graphic: teks layar, musik `public/musik/biru-senja.mp3`, SFX hasil synth. Belum ada VO karena mesin ini tidak punya suara Indonesia; tambahkan VO di editor kalau perlu.
- Sumber dan cara render ulang: `marketing/video/README.md` (`npm run video:sfx`, `npm run video:frames`, `npm run video:encode`).

Video 2 (ads 15 detik) dan Video 3 (B2B) masih naskah di bawah, belum dirender.

### Video per template (rekaman demo asli, 1080×1920)

Cara render ulang: `marketing/video/README.md` bagian "Video per template".

| Berkas | Durasi | Caption siap tempel |
| --- | --- | --- |
| `release/promo/tiktok-template-surat-cinta.mp4` | 27 dtk | Undangan nikah yang dibuka kayak surat beneran ✉️ segel lilin, nama tamu langsung di surat, RSVP per sesi, amplop digital. Coba demonya sekarang! |
| `release/promo/tiktok-template-tiket-konser.mp4` | 27 dtk | Undangan nikah rasa tiket konser VIP 🎫 sobek tiketnya, tirai kebuka, mempelai jadi headliner. Coba demonya sekarang! |
| `release/promo/tiktok-template-biru-senja.mp4` | 22,5 dtk | Undangan nikah rasa naik pesawat ✈️ tiap tamu dapat boarding pass atas namanya, RSVP + QR check-in di hari H. Coba demonya sekarang! |

CTA sengaja tanpa harga & tanpa "link di bio" supaya bisa dipakai di semua sosmed. Audio: musik & efek suara asli template (Boarding Pass: `biru-senja.mp3`) + VO edge-tts `id-ID-GadisNeural`. Hashtag sama dengan Video 1.

## Rencana 14 hari organik (grill 12 Des 2026)

**Strategi**
- Organik dulu untuk mencari order. Iklan (Video 2) dan B2B (Video 3) **ditunda**; Video 2 dibuat setelah hook terbaik diketahui, Video 3 setelah ada klien pertama sebagai bukti.
- Akun TikTok **bisnis baru** Nusainvite. Link bio mengarah ke **landing + demo**.
- **1 video/hari × 14 hari**: hari 1–4 memakai 4 video yang sudah ada di `release/promo/`, hari 5–14 memakai 10 video baru. Jam posting yang disarankan 19.00–21.00 WIB.
- Ukuran dari **TikTok Analytics saja**: klik link bio, views, rata-rata durasi tonton, DM/komentar yang bertanya. Kunjungan demo tidak terukur karena landing belum punya analitik (sudah diputuskan, bukan kelalaian).

**Produksi 10 video baru**
- Semua dirender lewat script, tidak ada rekaman manual.
- Visual: rekaman layar di dalam **bingkai HP + tanda tap animasi** (gaya tangan asli dilepas).
- Video perbandingan: **mockup undangan generik buatan sendiri**, tanpa screenshot kompetitor.
- Video di balik layar: **mockup chat Telegram** dirender HTML, harus sesuai alur bot asli.
- Audio: VO edge-tts `id-ID-GadisNeural` + musik template. Sound trending opsional, ditambahkan sendiri saat upload.
- Durasi **15–20 detik**. Harga Rp49.000 di end card dan caption (render ulang kalau harga berubah).
- Pembagian: **3 pamer fitur · 3 POV tamu · 2 perbandingan · 2 di balik layar**.
- Nama pasangan sama dengan data demo template yang sudah ada.

**NEXT**
1. [ ] Tambah VO edge-tts ke Video 1 (`tiktok-organik-30s.mp4`) supaya 4 video siap diposting.
2. [ ] Tulis naskah 10 video + jadwal 14 hari + caption per video di dokumen ini, untuk direview.
3. [ ] Bangun mockup bingkai HP + chat Telegram + undangan generik di `marketing/video/`, lalu render 2–3 video per batch.

## Format semua video

- Resolusi: 1080 × 1920 (9:16)
- Safe zone TikTok: jangan taruh teks di 320 px bawah dan 120 px kanan (ketutup UI + caption)
- Ukuran teks layar minimum 64 px, kontras tinggi
- Warna brand: biru `#14233B`, amber `#F2A93B`, teks `#C9D0E0`

---

## Video 1 — Organik 30 detik

**Judul kerja:** "Undangan nikah rasa tiket pesawat"
**Target:** calon pengantin yang sedang membandingkan undangan digital
**Total:** 900 frame

### Shot list

| # | In–Out | Frame | Durasi | Visual / aksi | Teks layar | Audio |
|---|---|---|---|---|---|---|
| 1 | 00:00.0–00:03.0 | 0–90 | 3.0s | POV tangan memegang HP, jempol tap link di chat. 0–30f tap, 30–60f layar putih loading + spinner, 60–90f boarding pass mulai meluncur masuk dari kanan | "POV: undangan nikahmu bukan cuma link" | Sound trending, sengaja dipotong tepat di beat drop f90 |
| 2 | 00:03.0–00:07.0 | 90–210 | 4.0s | Cut cepat 3 screenshot undangan digital generik (bunga, scroll vertikal). Tiap gambar 40f, zoom 105% | "semua undangan digital rasanya sama" | Musik pelan, beat hilang |
| 3 | 00:07.0–00:12.0 | 210–360 | 5.0s | Reveal boarding pass penuh, kamera push-in perlahan. Nama tamu, nomor kursi, gate muncul berurutan | "Nama kamu." (210–260) "Kursi kamu." (260–310) "Gate kamu." (310–360) | SFX boarding announcement "ding" di f210, musik naik |
| 4 | 00:12.0–00:18.0 | 360–540 | 6.0s | 5 swipe landscape: countdown (360–400), love story (400–440), galeri (440–480), maps (480–510), amplop QRIS (510–540) | "Geser kayak buka tiket pesawat" | Beat utama masuk f360, whoosh tiap swipe |
| 5 | 00:18.0–00:24.0 | 540–720 | 6.0s | Petugas mengarahkan HP ke QR tamu, layar muncul "CHECKED IN" di f660, tahan sampai f720 | "Hari-H nggak perlu daftar ulang" | SFX scan di f540, "beep" sukses di f660 |
| 6 | 00:24.0–00:30.0 | 720–900 | 6.0s | Bot Telegram: admin isi data (720–780), klien approve pratinjau (780–840), end card logo di atas biru (840–900) | "Semua diatur dari Telegram. Rp49.000." (720–840) "Coba demo di bio" (840–900) | Notif Telegram f740 & f800, musik turun di f840 |

### VO dan timing

| Frame | Kalimat | Catatan |
|---|---|---|
| 90–165 | "Bunga, foto, countdown. Itu doang?" | Setengah bisik, jangan datar |
| 215–300 | "Nama kamu." | 1 kata per 25f, jeda jelas antar kalimat |
| 305–360 | "Kursi kamu." | — |
| 365–420 | "Gate kamu." | Nada naik sedikit di akhir |
| 540–660 | "Hari-H, tinggal scan." | — |
| 720–840 | "Satu harga, semua fitur. Nusainvite." | Diam total 840–900, biarkan CTA terbaca |

### Caption

> Undangan nikah tapi rasanya naik pesawat ✈️ boarding pass pribadi per tamu, RSVP per sesi, check-in QR. Rp49.000 all-in. Demo di bio.

**Hashtag:** #undangannikah #undangandigital #weddingindonesia #pernikahan #undanganpernikahan #nusainvite

---

## Video 2 — Ads 15 detik

**Total:** 450 frame. Tanpa logo di 3 detik pertama kalau pakai Spark Ads.
**VO total ~38 kata.** Jangan tambah kalimat, napasnya mepet.

### Shot list

| # | In–Out | Frame | Durasi | Visual / aksi | Teks layar | Audio |
|---|---|---|---|---|---|---|
| 1 | 00:00.0–00:01.5 | 0–45 | 1.5s | Boarding pass meluncur masuk, nama tamu langsung kelihatan | "Undangan nikah rasa tiket pesawat" | "ding" boarding, musik langsung jalan |
| 2 | 00:01.5–00:04.0 | 45–120 | 2.5s | 3 swipe cepat, masing-masing 25f: countdown, galeri, maps | "Geser. Bukan scroll." | Whoosh per swipe |
| 3 | 00:04.0–00:06.5 | 120–195 | 2.5s | Tap RSVP, ucapan tamu muncul dan bertambah | "RSVP & ucapan langsung masuk" | Klik halus f120, notif f165 |
| 4 | 00:06.5–00:09.5 | 195–285 | 3.0s | Scan QR, "CHECKED IN" di f240, tahan sampai f285 | "Hari-H: check-in 1 detik" | Scan f195, beep f240 |
| 5 | 00:09.5–00:12.5 | 285–375 | 3.0s | Bot Telegram: admin isi (285–330), klien approve (330–375) | "Diatur dari Telegram" | Notif Telegram f300, f350 |
| 6 | 00:12.5–00:15.0 | 375–450 | 2.5s | End card logo, harga, tombol | "Rp49.000 all-in · 12 bulan" / "Demo di bio" | Musik turun, VO CTA |

### VO

| Frame | Kalimat |
|---|---|
| 45–105 | "Undangan nikah, tapi rasanya naik pesawat." |
| 105–195 | "Boarding pass pribadi per tamu, RSVP per sesi, check-in QR." |
| 195–300 | "Semua diatur dari Telegram." |
| 375–440 | "Rp49.000 all-in." |

### Hook A/B/C (ganti frame 0–45)

1. **A — benefit:** "Undangan nikah Rp49.000 yang bikin tamu screenshot."
2. **B — curiosity:** "Tamu buka undangan ini, langsung mikir 'ini beneran undangan?'"
3. **C — pattern interrupt:** "Stop kirim undangan nikah format PDF." (CTR biasanya paling tinggi, komentar paling ramai)

### Ad copy

> Undangan nikah bergaya boarding pass. Nama tamu personal, RSVP per sesi, check-in QR di hari-H. Rp49.000 all-in, aktif 12 bulan. Coba demo sebelum pesan.

---

## Video 3 — B2B vendor wedding 30 detik

**Target:** WO, fotografer, venue, MUA yang memegang daftar tamu klien
**Total:** 900 frame
**Jangan sebut** komisi, harga khusus vendor, white-label, atau domain klien sendiri. Belum ada di `docs/product/keputusan-v2.md`.

### Shot list

| # | In–Out | Frame | Durasi | Visual / aksi | Teks layar | Audio |
|---|---|---|---|---|---|---|
| 1 | 00:00.0–00:03.0 | 0–90 | 3.0s | Layar Excel daftar tamu berantakan, di-scroll cepat ke bawah. Kolom tidak rapi, ada baris kosong | "Vendor wedding? Klien masih kirim nama tamu lewat Excel?" | SFX scroll + keyboard, musik lo-fi masuk |
| 2 | 00:03.0–00:08.0 | 90–240 | 5.0s | Cut ke chat WhatsApp: "kak ini datanya 🙏" + file .xlsx, lalu chat berikutnya "revisi kak, 3 nama salah" | "Satu nama, satu link, satu-satu. Capek." | Notif WA beruntun f95, f150, f200 |
| 3 | 00:08.0–00:15.0 | 240–450 | 7.0s | Boarding pass dibuat otomatis, nama-nama tamu muncul berurutan, scroll daftar | "Satu nama = satu boarding pass. Otomatis." | Beat masuk f240 |
| 4 | 00:15.0–00:21.0 | 450–630 | 6.0s | Petugas scan QR di venue, rekap kehadiran terisi di layar | "Hari-H: check-in QR, rekap langsung jadi" | Beep tiap scan, 3 kali |
| 5 | 00:21.0–00:26.0 | 630–780 | 5.0s | RSVP dan ucapan masuk rapi di panel, bukan di DM | "RSVP & ucapan nggak nyampur di DM kamu" | Notif halus |
| 6 | 00:26.0–00:30.0 | 780–900 | 4.0s | End card | "Kenalin ke klien kamu → DM" | Musik turun |

### VO

| Frame | Kalimat |
|---|---|
| 90–210 | "Kalau kamu vendor wedding, kamu tahu bagian paling capek: ngurus nama tamu." |
| 240–360 | "Satu nama, satu boarding pass. Otomatis." |
| 450–600 | "Hari-H tinggal scan QR, rekap langsung jadi." |
| 630–750 | "RSVP dan ucapan masuk rapi, bukan nyampur di DM." |
| 780–890 | "Kenalin ke klien kamu. Ngobrol dulu di DM." |

### Hook alternatif B2B

1. "Klien kamu masih kirim 500 nama tamu di Excel?"
2. "Cara kamu kasih undangan ke klien bisa jadi nilai jual sendiri."
3. "Kerja sama sama vendor wedding? Ini yang bikin kamu kelihatan mahal." (hati-hati, klaim subjektif)

---

## Checklist aset sebelum rekam

- [ ] Screen recording halaman tamu dari `/template` → "Lihat contoh" (bukan mockup)
- [ ] Rekaman bot Telegram: isi data + notifikasi ke admin
- [ ] Rekaman halaman pratinjau klien + tombol setuju
- [ ] Rekaman check-in QR (bisa dari `/dasbor` atau halaman petugas)
- [ ] Screenshot 3 undangan digital generik untuk shot 2 (video 1)
- [ ] File Excel dummy untuk video 3
- [ ] Logo PNG transparan + end card 1080×1920 (simpan di `public/marketing/`)
- [ ] Musik dari TikTok Commercial Music Library (untuk ads) atau sound trending (untuk organik)

## Catatan produksi

- Rekam HP asli, bukan simulasi browser desktop. Frame rate 60 fps lalu turunkan ke 30 saat ekspor.
- Matikan notifikasi pribadi dan mode gelap otomatis sebelum rekam.
- Subtitle burn-in, jangan andalkan auto-caption TikTok (sering salah kata "Nusainvite").
- Video 1 dan 3 boleh pakai teks lebih banyak; video 2 minimal, karena penonton ads tidak membaca.
