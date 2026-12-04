# Deploy, rollback, dan migrasi

## Alur deploy (Vercel)
1. `git push origin main` — Vercel membangun otomatis.
2. Build menjalankan `next build`; tes dijalankan di CI (.github/workflows/ci.yml).
3. Migrasi dijalankan **sebelum** rilis yang membutuhkan skema baru:
   `npm run migrate` dari mesin yang punya `DATABASE_URL`.
- Setelah migrasi, periksa kesiapan skema: `npm run deploy:cek`.
  Perintah ini membaca `information_schema`, mencetak jumlah tabel & migrasi
  yang tercatat, dan keluar dengan kode 1 bila ada tabel wajib yang hilang
  (atau bila database tidak bisa dihubungi). Jalankan juga di CI sebelum
  `npm run build` supaya deploy berhenti lebih awal.
4. Verifikasi: `/api/health` 200, `/u/<token> contoh>` 200, `/privasi` 200.

## Rollback
- Kode: Vercel → Deployments → Promote pada deployment sebelumnya.
- Skema: migrasi bersifat menambah (additive). Jangan `drop` di rilis yang sama dengan kode baru; tulis migrasi pembalik terpisah.
- Data: pulihkan cadangan (docs/ops/backup.md), lalu jalankan `npm run migrate`.

## Variabel lingkungan produksi
`DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SESSION_SECRET`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `ADMIN_TG_ID`, `PAYMENT_INFO`, `APP_URL`.

Database: integrasi Supabase–Vercel mengisi `POSTGRES_URL`; `lib/db.ts` memakainya bila `DATABASE_URL` kosong.
Rekap harian: Vercel Cron `/api/cron/rekap` 08.30 WIB (`vercel.json`), butuh `CRON_SECRET`.
Bucket `acara` dibuat otomatis (privat) pada unggahan pertama.

## Setelah deploy
- `https://<domain>/api/health?db=1` → `ok: true`, `hilang: []`, semua migrasi tercantum.
- `npm run webhook` (membaca `.env.production`): setWebhook + setMyCommands. `npm run webhook -- --lepas` untuk kembali ke long polling (`npm run bot`).
