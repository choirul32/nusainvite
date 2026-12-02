# OWASP Top 10 — status Nusainvite (2 Des 2026)

- **A01 Broken access control** — Setiap route memeriksa cookie sesi bertanda tangan dan `peran`; check-in memakai `checkinScope` yang mengunci `project_id`. Diuji (tests/acara, checkin-scope).
- **A02 Cryptographic failures** — Token 32 byte dari `crypto.randomBytes`; cookie HMAC-SHA256; tidak ada data sensitif di URL selain token acak.
- **A03 Injection** — Semua query memakai parameter (`postgres.js` tagged template / `$1`), tidak ada string SQL dari input. CSV diurai sendiri tanpa `eval`.
- **A04 Insecure design** — Pemisahan draft/terbit, kuota ditegakkan di database, status bayar sebagai gerbang.
- **A05 Security misconfiguration** — Header CSP, HSTS, nosniff, frame-ancestors none; `robots: noindex`.
- **A06 Vulnerable components** — `npm audit` bersih saat pemasangan; dependensi minimal (postgres, qrcode, Next).
- **A07 Identification failures** — `initData` diverifikasi HMAC dengan token bot; sesi kedaluwarsa 30 hari; rate limit masuk 20/menit per IP.
- **A08 Data integrity** — Migrasi berversi (`schema_migrations`), audit log untuk aksi penting.
- **A09 Logging failures** — Audit tabel + log server; belum ada pengiriman ke layanan eksternal (lihat docs/ops/monitoring.md).
- **A10 SSRF** — Tidak ada permintaan keluar dari input pengguna; hanya Telegram API dan Supabase dengan URL tetap.

Sisa risiko yang disadari: rate limit masih per proses (bukan lintas instance), belum ada WAF, belum ada uji penetrasi pihak ketiga.
