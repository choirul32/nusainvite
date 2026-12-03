# Status Nusainvite — 2 Desember 2026

Ringkasan untuk melanjutkan pekerjaan. Sumber kebenaran tetap `checklist.md`
(183 item; angka terbaru di `release/readiness.html`).

## Kondisi sekarang

- Build produksi lulus (`npm run build`), semua route balas 200 di server lokal.
- Tes otomatis: `npm test` — 97 tes, 0 gagal (termasuk E2E alur tamu, retensi, pengingat, rekap).
- Lint 0 error (`npm run lint`), typecheck bersih (`npm run typecheck`).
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
| Dashboard Mini App | header boarding pass, 4 tab, empty/loading/error, responsif 320 px |
| Halaman tamu | tiket boarding pass + QR + form RSVP |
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

## Yang tersisa dan butuh kamu (tidak bisa dikerjakan dari dalam repo)

Semua langkahnya sudah ditulis rinci di **`docs/qa/uji-manual.md`**:

1. Scan QR di HP nyata (Android + iPhone).
2. Uji beban 200 tamu / 60 check-in.
3. Uji 5 pengguna baru dan UAT pemilik acara.
4. Deploy Vercel + staging (butuh akun Vercel & Supabase terpisah).
5. Buat bucket privat `acara` + isi `SUPABASE_SERVICE_ROLE_KEY` supaya unggah aktif.
6. Tidak perlu pg_dump lagi: cadangan memakai `npm run cadangkan` (logis, JSON.gz).
   Pemulihan sudah diuji round-trip (tes `cadangan.test.ts`).

## Cara menjalankan

```bash
cd /opt/data/boardingpass
npm run dev            # pengembangan (port 3000)
npm run build && npm start   # produksi
npm test               # semua tes
npm run seed           # data contoh 120 tamu (PGlite)
npm run bersihkan      # cek data yang akan dihapus kebijakan retensi
npm run cadangkan      # cadangan JSON.gz ke ./cadangan (simpan 14 terakhir)
```

Login dashboard: kirim `/masuk` ke bot, lalu tempel kode di `/masuk`.
Data contoh: pemilik ID `900`, petugas ID `901`.
