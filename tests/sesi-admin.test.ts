import test from 'node:test';
import assert from 'node:assert/strict';
import { buatCookieAdmin, bacaCookieAdmin, COOKIE_ADMIN } from '../lib/sesi-admin.ts';

const SECRET = 'x'.repeat(32);
const ADMIN = { id: '1', email: 'admin@nusainvite.web.id', nama: 'Admin' };

test('cookie yang dibuat bisa dibaca kembali', () => {
  const c = buatCookieAdmin(ADMIN, SECRET);
  const s = bacaCookieAdmin(c, SECRET);
  assert.equal(s?.id, '1');
  assert.equal(s?.email, ADMIN.email);
  assert.equal(s?.nama, 'Admin');
  assert.ok((s?.exp ?? 0) > Date.now() / 1000 + 6 * 86400);
});

test('nama cookie tetap nx_admin', () => {
  assert.equal(COOKIE_ADMIN, 'nx_admin');
});

test('tanda tangan diubah atau secret berbeda ditolak', () => {
  const c = buatCookieAdmin(ADMIN, SECRET);
  const [isi, sig] = c.split('.');
  /* Balik karakter terakhir, jangan ganti jadi 'A': kalau karakter terakhir memang 'A',
     "tanda tangan diubah" akan identik dan tes gagal acak (~1/64 per run). */
  const akhir = sig.slice(-1);
  const ganti = akhir === 'A' ? 'B' : 'A';
  const dirusak = `${isi}.${sig.slice(0, -1)}${ganti}`;
  assert.notEqual(dirusak, c, 'cookie uji harus benar-benar berbeda');
  assert.equal(bacaCookieAdmin(dirusak, SECRET), null);
  assert.equal(bacaCookieAdmin(c, 'y'.repeat(32)), null);
  assert.equal(bacaCookieAdmin(isi, SECRET), null);
  assert.equal(bacaCookieAdmin('', SECRET), null);
  assert.equal(bacaCookieAdmin(undefined, SECRET), null);
});

test('secret kosong selalu ditolak', () => {
  assert.equal(bacaCookieAdmin(buatCookieAdmin(ADMIN, SECRET), ''), null);
  assert.equal(bacaCookieAdmin(undefined, ''), null);
});

test('cookie kedaluwarsa ditolak', () => {
  const c = buatCookieAdmin(ADMIN, SECRET, -1);
  assert.equal(bacaCookieAdmin(c, SECRET), null);
  const hidup = buatCookieAdmin(ADMIN, SECRET, 7);
  assert.equal(bacaCookieAdmin(hidup, SECRET, Math.floor(Date.now() / 1000) + 8 * 86400), null);
});

test('payload bukan JSON atau tanpa id ditolak', () => {
  const palsu = Buffer.from('{"email":"x"}').toString('base64url');
  const c = `${palsu}.${'a'.repeat(43)}`;
  assert.equal(bacaCookieAdmin(c, SECRET), null);
});
