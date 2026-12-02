# Perkiraan biaya dan batas skala

## Biaya bulanan (perkiraan, Des 2026)
- Vercel Hobby: Rp0 (cukup untuk pilot; Pro US$20 bila butuh analitik/limit lebih tinggi).
- Supabase Free: Rp0 — 500 MB database, 5 GB bandwidth; Pro US$25 bila butuh cadangan harian.
- Bot Telegram: gratis.
- Domain `.web.id`: sekitar Rp15.000/bulan (tahunan).
- **Total pilot: ~Rp15.000/bulan**, di luar biaya tenaga kerja.

## Batas skala yang ditargetkan
- 200 tamu per acara, 5 sesi, 1.000 baris impor CSV.
- 50 acara aktif bersamaan pada paket gratis (perkiraan ukuran baris ~1 KB per tamu).
- Check-in: 1 scan <3 detik; 60 check-in/menit per instance (rate limit).

Di atas itu: naikkan plan Supabase, pindahkan rate limit ke Redis, dan tambah index pada `checkins(session_id)`.
