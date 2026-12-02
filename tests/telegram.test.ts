import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { verifyInitData } from '../lib/telegram.ts';

const TOKEN = '123456:AAHfake-token-untuk-uji';

function buatInitData(user: object, authDate = Math.floor(Date.now() / 1000), token = TOKEN) {
  const params = new URLSearchParams({
    auth_date: String(authDate),
    query_id: 'AAHtest',
    user: JSON.stringify(user),
  });
  const dcs = [...params.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join('\n');
  const kunci = crypto.createHmac('sha256', 'WebAppData').update(token).digest();
  const hash = crypto.createHmac('sha256', kunci).update(dcs).digest('hex');
  params.set('hash', hash);
  return params.toString();
}

test('initData sah diterima', () => {
  const r = verifyInitData(buatInitData({ id: 42, first_name: 'Rani' }), TOKEN);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.user.id, 42);
});

test('tanda tangan salah ditolak', () => {
  const data = buatInitData({ id: 42, first_name: 'Rani' }).replace(/hash=[0-9a-f]+/, 'hash=' + 'a'.repeat(64));
  const r = verifyInitData(data, TOKEN);
  assert.equal(r.ok, false);
});

test('token bot lain ditolak', () => {
  const data = buatInitData({ id: 42 }, Math.floor(Date.now() / 1000), '999:token-lain');
  assert.equal(verifyInitData(data, TOKEN).ok, false);
});

test('initData kedaluwarsa ditolak', () => {
  const lama = Math.floor(Date.now() / 1000) - 7200;
  assert.equal(verifyInitData(buatInitData({ id: 7 }, lama), TOKEN).ok, false);
});

test('initData tanpa hash ditolak', () => {
  assert.equal(verifyInitData('auth_date=1&user=%7B%22id%22%3A1%7D', TOKEN).ok, false);
});

test('user rusak ditolak', () => {
  const params = new URLSearchParams({ auth_date: String(Math.floor(Date.now() / 1000)), user: '{bukan json}' });
  const dcs = [...params.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join('\n');
  const kunci = crypto.createHmac('sha256', 'WebAppData').update(TOKEN).digest();
  params.set('hash', crypto.createHmac('sha256', kunci).update(dcs).digest('hex'));
  assert.equal(verifyInitData(params.toString(), TOKEN).ok, false);
});
