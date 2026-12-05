/* Pasang bot produksi: setWebhook ke APP_URL/api/telegram + daftar perintah (setMyCommands).
   Pakai: npm run webhook            (membaca .env.production)
          npm run webhook -- --lepas (hapus webhook, kembali ke long polling `npm run bot`)
   Telegram hanya mengizinkan satu cara: selama webhook terpasang, `npm run bot` akan gagal (409). */
import { pasangPerintahBawaan, pasangPerintahChat } from '../lib/perintah-bot.ts';

const tokenEnv = process.env.TELEGRAM_BOT_TOKEN;
const appUrl = (process.env.APP_URL || '').replace(/\/$/, '');
const rahasia = process.env.TELEGRAM_WEBHOOK_SECRET;
if (!tokenEnv) { console.error('TELEGRAM_BOT_TOKEN belum diisi'); process.exit(1); }
const token: string = tokenEnv;

const api = async (metode: string, isi: object = {}) => {
  const r = await fetch(`https://api.telegram.org/bot${token}/${metode}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(isi),
  });
  return (await r.json()) as { ok: boolean; description?: string; result?: unknown };
};

const me = await api('getMe');
if (!me.ok) { console.error('Token ditolak Telegram:', me.description); process.exit(1); }
const nama = (me.result as { username: string }).username;

if (process.argv.includes('--lepas')) {
  const r = await api('deleteWebhook', { drop_pending_updates: false });
  console.log(r.ok ? `Webhook @${nama} dilepas. Sekarang boleh "npm run bot".` : `Gagal: ${r.description}`);
  process.exit(r.ok ? 0 : 1);
}

if (!appUrl.startsWith('https://')) { console.error('APP_URL harus https:// (domain produksi)'); process.exit(1); }
if (!rahasia) { console.error('TELEGRAM_WEBHOOK_SECRET belum diisi'); process.exit(1); }

const wh = await api('setWebhook', {
  url: `${appUrl}/api/telegram`,
  secret_token: rahasia,
  allowed_updates: ['message', 'callback_query'],
  drop_pending_updates: false,
});
if (!wh.ok) { console.error('setWebhook gagal:', wh.description); process.exit(1); }

/* Daftar "/" bawaan = perintah tamu; admin dapat daftar sendiri (+ mode uji bila ALLOW_TEST_MODE=1).
   Klien dan petugas dipasang otomatis oleh bot saat perannya berubah. */
const cmd = (await pasangPerintahBawaan(token)) ?? { ok: false, description: 'tidak ada respons' };
const admin = Number(process.env.ADMIN_TG_ID) || 0;
if (admin) {
  const uji = process.env.ALLOW_TEST_MODE === '1' ? { modeKlien: false } : undefined;
  const ok = await pasangPerintahChat(token, admin, 'admin', uji);
  console.log(`Perintah admin: ${ok ? 'ok' : 'gagal'}${uji ? ' (dengan mode uji)' : ''}`);
}

const info = await api('getWebhookInfo');
const i = info.result as { url: string; pending_update_count: number; last_error_message?: string };
console.log(`Bot @${nama} → ${i.url}`);
console.log(`Perintah terdaftar: ${cmd.ok ? 'ya' : `gagal (${cmd.description})`}`);
console.log(`Update tertunda: ${i.pending_update_count}${i.last_error_message ? ` · error terakhir: ${i.last_error_message}` : ''}`);

