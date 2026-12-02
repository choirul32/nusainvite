# Rencana respons insiden

1. **Deteksi** — laporan pengguna lewat bot, error 5xx di log, atau alarm uptime.
2. **Hentikan kerusakan (≤15 menit)** — putar `SESSION_SECRET` (semua sesi keluar), atau `TELEGRAM_BOT_TOKEN` di BotFather bila bot disalahgunakan; nonaktifkan template (`update templates set aktif=false`).
3. **Batasi data** — kalau kebocoran database: reset password database Supabase, putar service role key, periksa log akses.
4. **Beri tahu** — pemilik acara terdampak diberi tahu lewat bot dalam 24 jam, menyebut data apa yang terpapar.
5. **Pulihkan** — pulihkan dari cadangan terakhir (docs/ops/backup.md), verifikasi dengan `npm run uji:rls` dan alur tamu.
6. **Pelajari** — catat kronologi di docs/ops/insiden/<tanggal>.md, tambahkan tes regresi untuk penyebabnya.

Kontak: admin bot @NusaInviteBot. Jalur eskalasi ke penyedia: dashboard Supabase dan Vercel.
