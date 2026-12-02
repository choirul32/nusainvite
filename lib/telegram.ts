import crypto from 'node:crypto';

export type TelegramUser = { id: number; first_name?: string; last_name?: string; username?: string };

export type HasilInitData =
  | { ok: true; user: TelegramUser; authDate: number }
  | { ok: false; alasan: string };

/* Verifikasi initData Telegram Mini App.
   Kunci = HMAC_SHA256("WebAppData", bot_token), lalu HMAC dari data_check_string.
   Dokumentasi: core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app */
export function verifyInitData(initData: string, botToken: string, maxUmurDetik = 3600, sekarangDetik = Math.floor(Date.now() / 1000)): HasilInitData {
  if (!initData || !botToken) return { ok: false, alasan: 'initData atau token kosong' };

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return { ok: false, alasan: 'hash tidak ada' };
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const kunciRahasia = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const diharapkan = crypto.createHmac('sha256', kunciRahasia).update(dataCheckString).digest('hex');

  const a = Buffer.from(diharapkan, 'hex');
  const b = Buffer.from(hash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { ok: false, alasan: 'tanda tangan tidak cocok' };

  const authDate = Number(params.get('auth_date') || 0);
  if (!authDate) return { ok: false, alasan: 'auth_date tidak ada' };
  if (sekarangDetik - authDate > maxUmurDetik) return { ok: false, alasan: 'initData kedaluwarsa' };

  let user: TelegramUser;
  try {
    user = JSON.parse(params.get('user') || '');
  } catch {
    return { ok: false, alasan: 'user tidak bisa dibaca' };
  }
  if (!user || typeof user.id !== 'number') return { ok: false, alasan: 'user tidak valid' };

  return { ok: true, user, authDate };
}
