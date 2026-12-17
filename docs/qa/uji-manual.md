# Uji manual — langkah terakhir sebelum pilot

Dokumen ini berisi hal-hal yang **tidak bisa** diverifikasi otomatis dari repo: butuh HP,
akun, atau orang. Kerjakan berurutan; centang di `checklist.md` setelah lulus.
Tanggal pengujian dan nama penguji dicatat di kolom catatan.

## 0. Order uji ujung ke ujung di produksi (hasil grill 16 Des 2026)

Syarat siap order pertama: satu order berjalan penuh **tanpa membuka database atau kode**.
Jalur order: **manual** dari dashboard (bukan bot). Pratinjau ke klien: salin tautan, kirim **WA**.
Pembagian: **C** = Claude di browser (dashboard, `/p/<token>`, halaman tamu);
**P** = pemilik di HP (Telegram, kamera QR, WA).

Persiapan
- [x] P0/P1 UI dashboard diperbaiki (konfirmasi cabut petugas & hapus ucapan, anti kirim dobel, grid 360px, atribut input HP) (18 Des: dicek di kode + Chromium headless 360px di 17 layar dasbor; ringkasan acara sempat melebar 16px, diperbaiki di `undangan/[id]/page.tsx`)
- [x] `npm run backup` (sebelum order) → berkas ada di `cadangan/` (17 Des: `cadangan/2026-12-17-16-13.json.gz`, 11 tabel, dibuat lewat Supabase MCP karena `DATABASE_URL` produksi tidak ada di laptop; md5 per tabel dicocokkan dengan Postgres. Format sama dengan `npm run cadangkan`, bisa dipulihkan dengan `npm run pulihkan`)
- [x] Push ke `main`, Vercel selesai, `/api/health?db=1` → `ok`, `hilang: []` (17 Des, 296d28a)

Alur (acara bernama `UJI — <nama>`)
- [ ] C: masuk `/masuk`, buat undangan di `/dasbor/undangan/baru`, tandai lunas
- [ ] C: isi Mempelai, Acara & sesi, Galeri (unggah foto), Amplop + QRIS, Musik
- [ ] C: hapus sesi → Urungkan; hapus musik → Urungkan (toast, tanpa muat ulang)
- [ ] C: ganti template lewat menu ⋯ (butuh ACC ulang)
- [ ] C: Kirim pratinjau → salin tautan `/p/<token>`; P kirim lewat WA ke HP sendiri
- [ ] P: buka `/p/<token>` di HP, minta revisi 1 bagian → notifikasi masuk Telegram admin
- [ ] C: selesaikan revisi, kirim pratinjau ulang (tautan lama mati)
- [ ] P: setujui → notifikasi "setuju" masuk Telegram admin
- [ ] C: Terbitkan, salin link `/{slug}`
- [ ] C: tambah 3 tamu (nomor WA pemilik/keluarga), kirim link per tamu lewat WA
- [ ] P: tamu A RSVP hadir + tulis ucapan; tamu B RSVP tidak hadir; tamu C diam
- [ ] C: rekap Hadir/Tidak/Belum = 1/1/1; ucapan tampil; sembunyikan + tampilkan ucapan
- [ ] C: buat link petugas; P buka `/s/<token>` di HP kedua, scan QR tamu A → tercatat hadir
- [ ] C: scan ulang QR tamu A ditolak/ditandai sudah check-in; cabut link petugas (dengan konfirmasi)
- [ ] Layar Tamu dan dashboard dicek di HP sungguhan (lebar ±360px, tanpa geser horizontal)

Penutup
- [ ] Arsipkan acara uji dari menu ⋯; tidak muncul di daftar Aktif
- [ ] `npm run backup` (sesudah order)
- [ ] Bug yang ditemukan dicatat di bawah, diperbaiki, lalu dicentang ulang

Catatan hasil:
- 16 Des 2026, Claude, lokal (PGlite, port 3100): Masuk/Buat link petugas/Kirim pratinjau
  terkunci setelah klik ✓; dialog Cabut petugas ✓; form Buat undangan (tel, autocomplete off) ✓.
  **Bug ditemukan & diperbaiki (bdcc0e7):** klien dari WA tidak bisa Setuju karena pratinjau
  hanya tercatat bila terkirim lewat Telegram; nomor WA klien tidak pernah terbaca. Setelah
  perbaikan: status "Menunggu ACC", tombol "Kirim lewat WA" berisi nomor 62…, Setuju ✓,
  tautan lama 404 ✓. Belum: hapus ucapan, cek lebar 360px (Chrome tidak bisa dikecilkan → HP).

Keputusan pendukung: cadangan manual per order (foto/musik di storage tidak ikut pg_dump;
uji pemulihan sekali di staging, lihat §6); lupa sandi → `npm run admin:tambah` dari laptop;
uji beban 200 tamu (§2) ditunda sampai setelah order uji.

## 1. Scan QR di HP nyata (A23.05)

Alat: 1 Android (Chrome) + 1 iPhone (Safari), akun Telegram pemilik dan petugas.

1. Jalankan server: `npm run build && npm start` (atau URL preview Vercel).
2. Buka bot → tombol Mini App → tab **Check-in** → pilih sesi **Resepsi**.
3. Tekan **Nyalakan kamera**, izinkan akses kamera.
4. Arahkan ke boarding pass tamu (layar HP lain atau cetakan).
5. Ulangi scan pada QR yang sama.

Lulus bila:
- Scan pertama menampilkan nama tamu + "berhasil check-in" dalam < 3 detik.
- Scan kedua menampilkan "sudah check-in" beserta jam scan pertama, tanpa baris baru di riwayat.
- Cahaya redup (lampu ruangan) tetap terbaca; kalau gagal, tombol **Cari nama manual** tetap bisa dipakai.
- Izin kamera ditolak → muncul pesan jelas, bukan halaman kosong.

## 2. Uji beban 200 tamu (A23.06)

Tujuan: 200 tamu RSVP dalam 10 menit terakhir dan 60 check-in bersamaan.

1. Seed 200 tamu: `npm run seed` lalu tambah sampai 200 (atau impor CSV 200 baris di tab Tamu).
2. Kirim RSVP paralel (ganti `<TOKEN>` dengan token tamu nyata):
   ```bash
   for i in $(seq 1 50); do
     curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:3000/api/rsvp \
       -d "token=<TOKEN>&session_1=1&status_1=hadir&jumlah_1=2" &
   done; wait
   ```
3. Ulangi untuk check-in:
   ```bash
   for i in $(seq 1 60); do
     curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:3000/api/checkin \
       -H 'content-type: application/json' -d '{"sessionId":"1","qrToken":"<QR>"}' &
   done; wait
   ```

Lulus bila: status 200/303 (atau 429 untuk yang melebihi batas laju), tidak ada 500,
tidak ada check-in ganda, dan `/api/health` tetap 200 selama uji.

## 3. Uji 5 pengguna baru (A03.09, FTX.05)

Rekrut 5 orang yang belum pernah melihat produk. Jangan menjelaskan apa pun.

Skenario pemilik (3 orang): buat acara lewat bot → tambah 3 tamu → terbitkan → buka
tautan tamu di HP. Skenario tamu (2 orang): buka tautan undangan → RSVP hadir → tunjukkan QR.

Catat: waktu sampai acara terbit (target < 5 menit), bagian yang membuat berhenti bertanya,
dan kalimat yang salah dipahami. Lulus bila ≥ 4 dari 5 menyelesaikan tanpa dibantu.

## 4. UAT pemilik acara (A23.08)

Dengan satu calon pengguna nyata (bukan tim), jalankan acara mini 10 tamu:
`/buat` → `/sesi` → `/tamu` ×3 → `/terbit` → bagikan link → minta 3 tamu RSVP →
check-in 1 tamu → lihat `/rekap`.

Lulus bila pemilik bisa menyelesaikan sendiri dan angka di `/rekap` cocok dengan kenyataan.

## 5. Deploy dan staging (A24.02, A24.03)

1. Hubungkan repo ke Vercel (framework: Next.js, build: `npm run build`).
2. Isi env di Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `DATABASE_URL`, `SESSION_SECRET`, `TELEGRAM_BOT_TOKEN`, `APP_URL`,
   `ADMIN_TG_ID`, `NEXT_PUBLIC_TELEGRAM_BOT`; opsional `SUPABASE_SERVICE_ROLE_KEY` untuk unggah.
3. Jalankan migrasi ke database produksi: `npm run migrate` dari mesin lokal (sekali).
4. Set webhook bot ke `https://<domain>/api/telegram` dengan secret token; atau hentikan
   long polling lalu jalankan `npm run bot` di host yang selalu hidup (jangan dua-duanya).
5. Buka `https://<domain>/api/health` → `{ ok: true, db: true }`.
6. Buat Preview deployment untuk staging dengan Supabase project terpisah, lalu ulangi
   skenario singkat: `/masuk` → tambah tamu → terbit → RSVP tamu.

Lulus bila daftar periksa di atas hijau di produksi dan preview.

## 6. Backup dan restore (A08.06, A08.07)

1. `npm run backup` → berkas `.sql` baru di folder backup.
2. Buat database uji kosong, restore berkas itu (`psql < berkas.sql`).
3. Bandingkan jumlah baris `projects`, `guests`, `rsvp`, `checkins` antara asli dan hasil restore.

Lulus bila jumlahnya sama dan dashboard bisa membaca database hasil restore.

## 7. Aksesibilitas (A23.07)

1. Pasang axe DevTools, buka `/u/<token>`, `/app?tab=ringkasan`, `/masuk`.
2. Jalankan audit; catat pelanggaran serius (serious/critical).
3. Coba navigasi keyboard: Tab sampai tombol RSVP, pastikan fokus terlihat.

Lulus bila tidak ada pelanggaran serious/critical dan semua aksi utama bisa dicapai keyboard.

---

Setelah semua lulus: perbarui `checklist.md` (status DONE + tanggal), jalankan
`node scripts/build-readiness.js`, lalu tag rilis `v0.1.0-pilot`.


## Audit aksesibilitas (otomatis)

1. Kontras warna (cepat, tanpa browser):
   ```bash
   npm run cek:kontras     # 8 pasangan token UI; exit 1 bila ada yang < ambang
   ```
2. axe-core di halaman nyata (butuh Chromium):
   ```bash
   cp node_modules/axe-core/axe.min.js public/axe.min.js
   # buka halaman, lalu di console:
   #   const s=document.createElement('script'); s.src='/axe.min.js'; document.head.appendChild(s)
   #   await new Promise(r=>s.onload=r); await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa']}})
   rm public/axe.min.js   # jangan ikut ter-deploy
   ```
   Halaman yang wajib diuji: `/`, `/masuk`, `/u/<token>`, dan `/app?tab=ringkasan|tamu|checkin|acara`.
   Hasil 2 Des 2026: 0 pelanggaran di tujuh halaman tersebut.

Kriteria lulus: tidak ada pelanggaran `critical`/`serious`, dan `npm run cek:kontras` lulus semua.
