# Aturan token & ukuran projek

Disepakati 16 Des 2026 (grill token/arsitektur/script). Berlaku untuk semua agen.

## Jangan dibaca kecuali diminta eksplisit

- `release/`, `marketing/` (termasuk `marketing/video/` dan `marketing/sumber-template/`): aset dan pipeline promosi.
- `.next/`, `node_modules/` (kecuali `node_modules/next/dist/docs/`), `package-lock.json`, `tsconfig.tsbuildinfo`.
- `docs/arsip/` dan `docs/arsip/rencana-v2.md`: cukup `grep` bila perlu sejarah keputusan.

## Baca per rentang, bukan utuh

- `checklist.md`: `grep -n "A05\."` (per ID/kategori), lalu baca baris yang perlu.
- `tests/*.test.ts` besar (`menu-bot`, `bot`, dst.): `grep -n` nama tes dulu.
- Berkas lain > 250 baris: `grep -n` dulu.

## Batas ukuran (dijaga `npm run cek:ukuran`, ikut `npm run lint`)

- Kode: target ≤ 250 baris (peringatan), **wajib dipecah > 400** (lint gagal).
- CSS hanya peringatan (belum ada keputusan memecah CSS); `public/` tidak dicek.
- Dokumen aktif: ±200 baris. Lewat dari itu, ringkas atau pecah.
- Pengecualian ada di `PENGECUALIAN` dalam `scripts/cek-ukuran.ts`. Jangan menambah
  pengecualian baru tanpa keputusan user; pecah berkasnya.

## Arsitektur

- `lib/` dikelompokkan per domain **bertahap**: saat menyentuh berkas yang masuk domain
  yang sudah punya folder (mis. `lib/bot/`), pindahkan sekalian. Jangan refactor massal.
- Satu pintu masuk per modul (`lib/<domain>/index.ts`), tidak ada fasad di luar foldernya.
- Template undangan dipecah per bagian (sampul, acara, galeri, RSVP), bukan satu berkas besar.

## Dokumen

- Rencana yang selesai dipindah ke `docs/arsip/`; dokumen aktif cukup ringkasan + penunjuk.
- Handoff/status ditulis di dokumen fitur yang sudah ada (daftar NEXT), bukan berkas baru.

## Script

- Script baru wajib punya npm script **dan** satu baris di `docs/tech/README.md` §Script.
- Script sekali jalan dihapus setelah selesai; riwayat tetap ada di git.
- Pipeline marketing/video tidak tinggal di `scripts/`.
