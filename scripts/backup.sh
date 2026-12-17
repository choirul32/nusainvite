#!/usr/bin/env bash
# Cadangan harian database Nusainvite. Aman dijalankan berulang.
# Pakai: ./scripts/backup.sh  (DATABASE_URL dari env, .env.backup, atau .env.local)
set -euo pipefail
cd "$(dirname "$0")/.."

# Urutan: env saat ini, .env.backup (produksi), lalu .env.local.
for f in .env.backup .env.local; do
  if [ -z "${DATABASE_URL:-}" ] && [ -f "$f" ]; then
    DATABASE_URL=$(grep -m1 '^DATABASE_URL=' "$f" | cut -d= -f2- | tr -d '"\015' || true)
  fi
done
export DATABASE_URL
if [ -z "${DATABASE_URL:-}" ]; then echo "DATABASE_URL belum diset (isi .env.backup)" >&2; exit 1; fi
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
