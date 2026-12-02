#!/usr/bin/env bash
# Cadangan harian database Nusainvite. Aman dijalankan berulang.
# Pakai: ./scripts/backup.sh  (membaca DATABASE_URL dari .env.local bila ada)
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -z "${DATABASE_URL:-}" ] && [ -f .env.local ]; then
  DATABASE_URL=$(grep -m1 '^DATABASE_URL=' .env.local | cut -d= -f2-)
fi
if [ -z "${DATABASE_URL:-}" ]; then echo "DATABASE_URL belum diset" >&2; exit 1; fi
# Tanpa pg_dump (umum di host minim): pakai cadangan logis JSON dari driver aplikasi.
if ! command -v pg_dump >/dev/null; then
  echo "pg_dump tidak ada — memakai cadangan logis (JSON.gz)"
  exec npm run --silent cadangkan
fi

mkdir -p cadangan
berkas="cadangan/$(date +%F).sql.gz"
pg_dump "$DATABASE_URL" --no-owner --no-privileges | gzip -9 > "$berkas"
echo "cadangan: $berkas ($(du -h "$berkas" | cut -f1))"

# Simpan 7 harian terakhir.
ls -1t cadangan/*.sql.gz 2>/dev/null | tail -n +8 | xargs -r rm --
