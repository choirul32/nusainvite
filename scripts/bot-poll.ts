import { getDb } from '../lib/db.ts';
import { tanganiUpdate, type Update } from '../lib/bot.ts';
import { kirimRekapHarian } from '../lib/rekap-harian.ts';
import { modeUjiDiizinkan } from '../lib/mode-uji.ts';

/* Mode pengembangan: ambil update dengan long polling, tanpa perlu domain/HTTPS.
   Jalankan: npm run bot
   Di produksi pakai webhook /api/telegram (lebih hemat dan tidak butuh proses hidup). */
const token = process.env.TELEGRAM_BOT_TOKEN;
const appUrl = process.env.APP_URL || 'http://localhost:3000';
if (!token) { console.error('TELEGRAM_BOT_TOKEN belum diset di .env.local'); process.exit(1); }

const db = await getDb();
const adminTgId = process.env.ADMIN_TG_ID ? Number(process.env.ADMIN_TG_ID) : undefined;
const allowTestMode = modeUjiDiizinkan();
if (allowTestMode) console.log('MODE UJI aktif: admin boleh /modeklien dan /modeadmin');
const api = (metode: string, isi?: object) =>
  fetch(`https://api.telegram.org/bot${token}/${metode}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(isi || {}),
  }).then((r) => r.json());

const me = await api('getMe');
if (!me.ok) { console.error('Token ditolak Telegram:', me.description); process.exit(1); }
console.log(`BOT: @${me.result.username} siap (long polling)`);

await api('setMyCommands', {
  commands: [
    { command: 'start', description: 'Menu utama' },
    { command: 'rekap', description: 'Angka RSVP dan check-in' },
    { command: 'link', description: 'Tautan undangan tamu' },
    { command: 'pengingat', description: 'Teks untuk tamu yang belum jawab' },
    { command: 'notif', description: 'Atur notifikasi' },
    { command: 'status', description: 'Status pesanan' },
    { command: 'bayar', description: 'Cara bayar dan kirim bukti' },
    { command: 'template', description: 'Template dan harga' },
    { command: 'pesan', description: 'Buat pesanan' },
    { command: 'bantuan', description: 'Daftar perintah' },
  ],
});

let offset = 0;
let jalan = true;
let cekRekapTerakhir = 0;
process.on('SIGINT', () => { jalan = false; });
process.on('SIGTERM', () => { jalan = false; });

/* Rekap harian: dicek tiap 15 menit, hanya terkirim sekali sehari setelah 08.00 WIB. */
async function cekRekap() {
  if (Date.now() - cekRekapTerakhir < 15 * 60 * 1000) return;
  cekRekapTerakhir = Date.now();
  try {
    const h = await kirimRekapHarian({ db, botToken: token! });
    if (h.terkirim > 0) console.log('rekap harian terkirim:', h.terkirim);
  } catch (e) {
    console.error('rekap harian gagal:', (e as Error).message);
  }
}

await cekRekap();

while (jalan) {
  try {
    const r = await api('getUpdates', { offset, timeout: 30, allowed_updates: ['message', 'callback_query'] });
    if (!r.ok) {
      console.error('getUpdates gagal:', r.description);
      await new Promise((t) => setTimeout(t, r.error_code === 409 ? 5000 : 2000));
      continue;
    }
    for (const u of r.result as Update[]) {
      offset = Math.max(offset, u.update_id + 1);
      const h = await tanganiUpdate({ db, appUrl, botToken: token, adminTgId, paymentInfo: process.env.PAYMENT_INFO, allowTestMode }, u);
      if (h.dibalas) console.log('balas update', u.update_id, 'dari', u.message?.from?.id ?? '');
    }
    await cekRekap();
  } catch (e) {
    console.error('polling error:', (e as Error).message);
    await new Promise((t) => setTimeout(t, 3000));
  }
}
console.log('BOT: berhenti');
