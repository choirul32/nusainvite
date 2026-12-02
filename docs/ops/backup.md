# Cadangan dan pemulihan

## Yang dicadangkan
- Tabel Postgres (seluruh skema `public`) — sumber kebenaran.
- Variabel lingkungan — disimpan di pengelola rahasia, bukan repo.

## Cadangan otomatis
Supabase paket berbayar menyediakan cadangan harian. Untuk paket gratis, jalankan:

```bash
npm run backup            # menulis cadangan/YYYY-MM-DD.sql.gz
```

`scripts/backup.sh` memakai `pg_dump` dengan `DATABASE_URL` (session pooler). Jadwalkan harian lewat cron:

```
0 18 * * * cd /opt/data/boardingpass && ./scripts/backup.sh >> /var/log/nusainvite-backup.log 2>&1
```

## Uji pemulihan (wajib sebelum pilot)
1. Buat project Supabase baru (staging).
2. `gunzip -c cadangan/2026-12-02.sql.gz | psql "$DATABASE_URL_STAGING"`.
3. Jalankan `npm run migrate` — harus melaporkan semua migrasi dilewati.
4. Jalankan `npm run uji:rls` dan buka satu tautan tamu.

## Retensi
Simpan 7 cadangan harian + 4 mingguan. Hapus data tamu yang diminta (soft delete + `vacuum`).
