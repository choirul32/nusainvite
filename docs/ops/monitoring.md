# Pemantauan dan log

- **Health**: `GET /api/health` mengembalikan `{ ok, db, waktu }`; dipanggil uptime monitor tiap 5 menit.
- **Log**: server menulis log satu baris per request penting (status, durasi). Format: `waktu level aksi detail`.
- **Error aplikasi**: route mengembalikan JSON `{ ok:false, alasan }` dengan status tepat; error tak terduga dicatat di server log (`console.error`) dengan `request_id`.
- **Telegram**: `lib/telegram-api.ts` mencatat kegagalan setelah 3 percobaan; `getUpdates` 409 memicu jeda 5 detik.
- **Basis data**: `orders` menunggu verifikasi >24 jam dan `checkins` kosong di hari-H adalah dua sinyal yang dipantau manual.
- **Alarm yang disarankan**: uptime `/api/health`, error rate 5xx >1%, dan kuota Supabase >80%.

Belum dipasang: Sentry/GlitchTip. Kalau nanti dipasang, panggil `Sentry.captureException` di `app/error.tsx` dan route handler.
