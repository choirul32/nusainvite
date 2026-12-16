# Catatan utang teknis

Diperbarui: 2 Des 2026 · Setiap butir punya alasan ditunda dan pemicu untuk
dibayar. Tambahkan butir baru di bawah, jangan menyelipkan di tengah.

## Ditunda, aman untuk pilot

**1. Supabase belum dipakai di lingkungan dev.**
Dev memakai PGlite di dalam proses. Konsekuensi: perilaku driver Postgres asli
(khususnya `jsonb` kembali sebagai string) hanya muncul di prod — sudah pernah
menyebabkan nama pasangan kosong. *Mitigasi:* `bacaJson()` di `lib/db.ts` dan
tesnya. *Bayar saat:* sebelum uji beban 200 tamu, jalankan satu kali terhadap
Supabase staging.

**2. Foto acara belum ditampilkan.**
Unggah sudah aman (bucket privat, signed URL 10 menit), tetapi belum ada galeri
dan belum ada `next/image` (kompresi otomatis). *Bayar saat:* ada pemilik acara
yang minta foto tampil di undangan.

**3. Alarm uptime masih berbasis cron.**
Cocok untuk VPS; di Vercel perlu Cron Jobs berbayar atau layanan luar.
*Bayar saat:* pindah hosting ke Vercel.

**4. Retensi data berjalan lewat perintah manual terjadwal.**
`npm run bersihkan` menyimpan laporan ke `logs/retensi.jsonl`; tidak ada
pengawasan otomatis bila cron mati. *Bayar saat:* ada pengguna nyata yang
datanya masuk kategori dihapus.

**5. `package.json` belum `"type": "module"`.**
Setiap perintah `node` mencetak peringatan `MODULE_TYPELESS_PACKAGE_JSON`.
Tidak mengganggu, tetapi menutupi peringatan lain di log. *Bayar saat:*
membersihkan log sebelum audit.

**6. Metrik belum dipangkas.**
Tabel `metrik` tumbuh tanpa batas (satu baris per buka undangan). *Bayar saat:*
melewati 1 juta baris atau biaya storage Supabase naik.

**7. Belum ada staging terpisah.**
Semua uji saat ini di dev lokal + Supabase yang sama. *Bayar saat:* sebelum
mengundang pengguna nyata.

**8. `pg_dump` tidak tersedia di host dev.**
Diganti cadangan logis JSON (`npm run cadangkan`) yang sudah diuji round-trip.
*Bayar saat:* butuh cadangan biner skala besar atau point-in-time recovery —
itu fitur Supabase berbayar.

## Keputusan yang masih terbuka

- Harga akhir (sekarang Rp49.000/acara) dan apakah ada paket paket hemat.
- Nama produk final (sekarang "Nusainvite") dan domain.
- Tanggal rilis pilot.

## Aturan

- Setiap utang yang berumur lebih dari dua bulan wajib diputuskan: dibayar,
  diterima permanen, atau dihapus dari rencana.
- Jangan menambah dependensi baru untuk menutup utang lama tanpa menghapus satu
  dependensi yang ada.

**Bersih-bersih hasil grill token (16 Des 2026), aturan di `docs/rules/tokens.md`.**
Langkah 1 selesai (db63339). NEXT, satu commit per langkah, sesi baru:
- Langkah 2: `git mv docs/engineering/rencana-v2.md docs/arsip/`; pindah `scripts/video/` → `marketing/video/` dan `extract/` → `marketing/sumber-template/` (perbarui npm `video:*`, `docs/product/ide-template.md`, ignore mp4/zip hasil); `release/promo/` ke `.gitignore`; hapus `scripts/isi-slug.ts` + npm `slug:isi`; `lib/bot.ts` → `lib/bot/index.ts`, `lib/perintah-bot.ts` → `lib/bot/`; lengkapi daftar §Script di `docs/tech/README.md`.
- Langkah 3: pecah `app/dasbor/undangan/[id]/page.tsx`, `app/dasbor/_ui/klien.tsx`, `app/u/_template/tema-biru.tsx`, `jawa.tsx` (per bagian), lalu hapus dari `PENGECUALIAN` di `scripts/cek-ukuran.ts`.
