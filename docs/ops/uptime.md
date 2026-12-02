# Uptime & alarm

Diperbarui: 2 Des 2026 · Berlaku untuk web Nusainvite (Vercel atau VPS).

## Apa yang dipantau

Satu endpoint: `GET /api/health`. Balasan sehat:

```json
{ "ok": true, "db": "ok", "waktu": "2026-12-02T23:00:00.000Z" }
```

Status selain 200 atau `ok` bukan `true` dianggap gagal.

## Cara memeriksa

```bash
cd /opt/data/boardingpass
npm run --silent uptime          # memakai APP_URL dari .env.local
```

Skrip menulis satu baris JSON (`aksi: "uptime.cek"`) lalu keluar dengan kode 1
bila gagal. Bila `TELEGRAM_TOKEN` dan `ADMIN_TG_ID` diisi, kegagalan juga
dikirim sebagai pesan Telegram ke admin.

## Jadwal tiap 5 menit

```cron
*/5 * * * * cd /opt/data/boardingpass && npm run --silent uptime >> /var/log/nusainvite-uptime.log 2>&1
```

Di Vercel cukup pakai Cron Jobs (fitur berbayar) atau layanan luar seperti
UptimeRobot/BetterStack yang menembak `/api/health` dan memberi alarm sendiri.
Pilih salah satu, jangan dua-duanya, supaya tidak ada alarm ganda.

## Saat alarm berbunyi

1. Cek `/api/health` manual: `curl -sS "$APP_URL/api/health"`.
2. Bila `db: "error"` → masalah kredensial/Supabase, bukan web.
3. Bila tidak ada balasan → proses web mati: cek log platform
   (`vercel logs`, `docker logs`, atau `tail /tmp/nusainvite-web.log`).
4. Bila tunnel/domain berubah (cloudflared), perbarui `APP_URL` — skrip uptime
   memakai nilai itu, bukan localhost.
