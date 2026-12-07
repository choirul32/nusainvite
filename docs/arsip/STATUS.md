> **Dokumen arsip.** Disimpan untuk jejak keputusan; isinya sudah digantikan.
> Yang berlaku sekarang: `docs/product/keputusan-v2.md` (produk),
> `docs/engineering/rencana-v3.md` (urutan kerja), `checklist.md` (kesiapan).

# Status Nusainvite — 3 Desember 2026

Ringkasan untuk melanjutkan pekerjaan. Sumber kebenaran tetap `checklist.md`
(184 item; angka terbaru di `release/readiness.html`).

## Kondisi sekarang

- Build produksi lulus (`npm run build`, 27 route), semua route balas 200 di server lokal.
- Tes otomatis: `npm test` — 125 tes di 23 berkas, 0 gagal (termasuk E2E alur tamu, retensi, pengingat, rekap, tema undangan).
- Lint 0 error (5 warning), typecheck bersih (`npm run typecheck`).
- Siap rilis: 145 DONE dari 182 item (80%); 12 item P0 belum selesai.
- Yang menyala di mesin dev: web `http://localhost:3000` dan bot `@NusaInviteBot`
  (long polling). Dashboard Hermes sengaja dimatikan untuk menghemat RAM.

## Yang baru selesai (M2–M3)

| Fitur | Bukti |
| --- | --- |
| Masuk lewat kode bot (`/masuk` → `/masuk`) | `lib/kode-masuk.ts`, `app/masuk`, `tests/kode-masuk.test.ts` |
| Cabut akses petugas langsung berlaku | `sesiSah()` di setiap route/page, tes anggota |
| Undang/cabut petugas | `/petugas` di bot + `POST /api/anggota` + kartu Petugas |
| Hapus data tamu (UU PDP) | aksi `hapusdata` + tombol di tab Tamu; tes E2E |
| Pembersihan data lama | `npm run bersihkan` (dry run default), `lib/retensi.ts`, 3 tes |
| Ubah sesi acara | aksi `ubah` + form "Ubah sesi" |
| Unggah aman | `lib/unggah.ts` (5 MB, JPG/PNG/WebP), `POST /api/unggah` |
| Tema undangan | `boarding` (navy) dan `biru` (terang, animasi motion) — pilih dengan `/tema` |
| Konten undangan lanjutan di tema biru | Kisah (timeline), galeri berketerangan, protokol, parkir, turut mengundang, dress code, Maps, live, kutipan penutup, amplop digital — dirender `TemaBiru.tsx`, dibaca dari config jsonb. **Belum ada UI/API untuk mengisi** (checklist X.17) |
| Halaman tamu | tiket boarding pass + QR + form RSVP, dua tema; desktop menampilkan bingkai HP landscape |
| Dashboard Mini App | header boarding pass, 4 tab, empty/loading/error, responsif 320 px, ScanQR + cari nama |
| Ikon & OG | `/icon`, `/apple-icon`, `/ikon/192|512`, `/og`, manifest |
| CI + lint | `.github/workflows/ci.yml`, `eslint.config.mjs`, `.prettierrc.json` |
| Rekap harian otomatis | `lib/rekap-harian.ts`, dipanggil `npm run bot` tiap 15 menit |
| Pengingat tamu belum jawab | kartu di tab Ringkasan + `POST /api/pengingat` (3 hari) |
| Log terstruktur | `lib/log.ts` (JSON satu baris, tanpa data pribadi) |
| Error tracking | `instrumentation.ts` → `onRequestError` mencatat tiap error server sebagai JSON |
| Cadangan & pulih | `npm run cadangkan` (JSON.gz semua tabel), `npm run pulihkan -- --berkas=... --paksa` |

## Catatan penting

**jsonb harus ditulis sebagai `$n::text::jsonb`.** Driver `postgres` meng-encode
parameter string yang di-cast langsung `::jsonb` sebagai string JSON, sehingga
kolom tersimpan ganda-encode (`"{\"hari\":…}"`). Akibatnya `published_config->>'nama1'`
NULL (batas RSVP tidak ditegakkan) dan penanda `rekap.harian` tidak pernah cocok
(rekap harian terkirim berulang). Semua penulisan sudah diperbaiki dan data lama
dikonversi; jangan kembalikan ke `$n::jsonb`.


Database dev sempat tertinggal satu migrasi (`0005_kode_masuk.sql`), sehingga
tabel `login_codes` belum ada dan `/masuk` akan gagal saat dipakai. Setelah
mengambil kode baru, **selalu** jalankan `npm run migrate`.

## Bug yang sudah ditutup

`jsonb` dari driver postgres (Supabase) datang sebagai **string**, bukan objek —
akibatnya nama pasangan kosong di undangan dan `/terbit` menolak dengan
"lengkapi nama pasangan". Sekarang dinormalkan lewat `bacaJson()` di `lib/db.ts`
dan ada tes regresinya (`tests/db-json.test.ts`).

## Pembaruan 4 Desember 2026

| Fitur | Bukti |
| --- | --- |
| Isi undangan dari dashboard (X.17) | Kartu "Isi undangan" di tab Acara: semua teks + galeri 6 foto. `lib/isi.ts`, `app/api/isi`, `tests/isi.test.ts` |
| Pratinjau pemilik (X.03) | `/app/pratinjau` — tampilan draft dengan tamu contoh |
| Musik latar | Unggah di dashboard, pemutar di undangan (`lib/storage.ts`, `app/api/musik`) |
| Dashboard responsif untuk web | Sidebar + dua kolom di layar lebar; tampilan HP tidak berubah (`.nx-dash` di `app/ui.css`) |
| RSVP tanpa reload, kalender, salin rekening, lightbox, tilt tiket | `TemaBiru.tsx` |
| Perbaikan | Zona waktu WIB di form sesi/RSVP, check-in per sesi, paginasi tamu, lint hijau, `npm test` lintas OS |

Semua unggahan (musik dan foto) memakai bucket privat `acara`, path `<project>/0/<uuid>.<ext>`, jenis berkas dicek dari isi,
dan dialirkan lewat route kita (tautan Supabase tidak pernah sampai ke browser). **Bucket asli belum dibuat**, jadi semuanya
baru diuji dengan storage tiruan.

Foto sampul dan foto per mempelai juga sudah bisa diunggah (tampil di layar pembuka dan kartu profil), dan tampilan undangan
bisa diganti dari dashboard (kartu "Tampilan undangan", sama dengan `/tema` di bot).

Masih belum: katalog template bergambar (X.15), pratinjau untuk tema `boarding`.

## Yang tersisa dan butuh kamu (tidak bisa dikerjakan dari dalam repo)

Semua langkahnya sudah ditulis rinci di **`docs/qa/uji-manual.md`**:

1. Scan QR di HP nyata (Android + iPhone).
2. Uji beban 200 tamu / 60 check-in.
3. Uji 5 pengguna baru dan UAT pemilik acara.
4. Deploy Vercel + staging (butuh akun Vercel & Supabase terpisah).
5. Buat bucket privat `acara` + isi `SUPABASE_SERVICE_ROLE_KEY` supaya unggah aktif.
6. Tidak perlu pg_dump lagi: cadangan memakai `npm run cadangkan` (logis, JSON.gz).
   Pemulihan sudah diuji round-trip (tes `cadangan.test.ts`).

## Yang bisa dikerjakan dari repo (belum selesai)

1. **X.17** — UI/API untuk mengisi konten undangan lanjutan (kisah, galeri, protokol, amplop digital).
   Sekarang hanya bisa lewat SQL; tema biru sudah merender semuanya.
2. **X.03** — halaman pratinjau undangan dari sisi pemilik.
3. **S-NEXT.04** — pindahkan validasi route ke `lib/validasi.ts` (`ambilForm`) yang sudah ada dan diuji.
4. **S-TG.05** — daftarkan sisa perintah di `setMyCommands` (`/buat`, `/sesi`, `/tema`, `/notif`, `/masuk`, `/petugas`, `/pesan`, `/status`).

## Cara menjalankan

```bash
npm run dev            # pengembangan (port 3000)
npm run build && npm start   # produksi
npm test               # semua tes (125)
npm run seed           # data contoh 120 tamu (PGlite)
npm run bersihkan      # cek data yang akan dihapus kebijakan retensi
npm run cadangkan      # cadangan JSON.gz ke ./cadangan (simpan 14 terakhir)
```

Catatan Windows: dua skrip memakai sintaks env POSIX (`VAR=nilai perintah`) sehingga gagal di
PowerShell/cmd: `dev:local` dan `seed`. `npm run dev` sendiri jalan, tetapi tanpa `DATABASE_URL`
ia tidak punya database; untuk PGlite lokal set env dulu:

```powershell
$env:ALLOW_PGLITE_DEV='1'; $env:NODE_ENV='development'
node scripts/seed-dev.ts   # isi data contoh
npm run dev                # jalankan web
```

Login dashboard: kirim `/masuk` ke bot, lalu tempel kode di `/masuk`.
Data contoh: pemilik ID `900`, petugas ID `901`.
