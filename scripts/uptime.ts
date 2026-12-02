import { catatLog } from '../lib/log.ts';
import { putusanUptime } from '../lib/uptime.ts';

/* Alarm uptime sederhana (A22.04): ping /api/health, kirim Telegram bila gagal.
   Pakai: node --env-file=.env.local scripts/uptime.ts
   Jadwalkan tiap 5 menit lewat crontab, lihat docs/ops/uptime.md. */

const dasar = (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
let status: number | null = null;
let isi: string | null = null;
try {
  const res = await fetch(`${dasar}/api/health`, { signal: AbortSignal.timeout(10_000) });
  status = res.status;
  isi = await res.text();
} catch {
  status = null;
}

const hasil = putusanUptime(status, isi);
catatLog(hasil.sehat ? 'info' : 'error', 'uptime.cek', { url: dasar, status: hasil.status, alasan: hasil.alasan });

if (!hasil.sehat) {
  const token = process.env.TELEGRAM_TOKEN;
  const admin = process.env.ADMIN_TG_ID;
  if (token && admin) {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: Number(admin), text: `⚠️ Nusainvite tidak sehat: ${hasil.alasan} (${dasar})` }),
      signal: AbortSignal.timeout(10_000),
    }).catch(() => {});
  }
  process.exit(1);
}
