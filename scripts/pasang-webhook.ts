/* Pasang bot produksi: setWebhook ke APP_URL/api/telegram + daftar perintah (setMyCommands).
   Pakai: npm run webhook            (membaca .env.production)
          npm run webhook -- --lepas (hapus webhook, kembali ke long polling `npm run bot`)
   Telegram hanya mengizinkan satu cara: selama webhook terpasang, `npm run bot` akan gagal (409). */
const token = process.env.TELEGRAM_BOT_TOKEN;
const appUrl = (process.env.APP_URL || '').replace(/\/$/, '');
const rahasia = process.env.TELEGRAM_WEBHOOK_SECRET;
if (!token) { console.error('TELEGRAM_BOT_TOKEN belum diisi'); process.exit(1); }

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

const cmd = await api('setMyCommands', {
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

/* Mode uji: tampilkan /modeklien & /modeadmin di menu "/" khusus chat admin. */
const admin = Number(process.env.ADMIN_TG_ID) || 0;
if (admin) {
  const lingkup = { type: 'chat', chat_id: admin };
  const uji = process.env.ALLOW_TEST_MODE === '1'
    ? await api('setMyCommands', {
      scope: lingkup,
      commands: [
        { command: 'modeklien', description: '🧪 Uji: jadi klien' },
        { command: 'modeadmin', description: '🧪 Uji: kembali admin' },
        { command: 'pesanan', description: 'Pesanan menunggu' },
        { command: 'lunas', description: 'Tandai lunas: /lunas NI-XXXXX' },
        { command: 'start', description: 'Menu utama' },
        { command: 'rekap', description: 'Angka RSVP dan check-in' },
        { command: 'link', description: 'Tautan undangan tamu' },
        { command: 'pesan', description: 'Buat pesanan' },
        { command: 'bantuan', description: 'Daftar perintah' },
      ],
    })
    : await api('deleteMyCommands', { scope: lingkup });
  console.log(`Menu mode uji admin: ${process.env.ALLOW_TEST_MODE === '1' ? 'dipasang' : 'dilepas'} (${uji.ok ? 'ok' : uji.description})`);
}

const info = await api('getWebhookInfo');
const i = info.result as { url: string; pending_update_count: number; last_error_message?: string };
console.log(`Bot @${nama} → ${i.url}`);
console.log(`Perintah terdaftar: ${cmd.ok ? 'ya' : `gagal (${cmd.description})`}`);
console.log(`Update tertunda: ${i.pending_update_count}${i.last_error_message ? ` · error terakhir: ${i.last_error_message}` : ''}`);

export {};
