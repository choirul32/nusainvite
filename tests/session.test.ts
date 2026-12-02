import test from 'node:test';
import assert from 'node:assert/strict';
import { tandatanganiSesi, bacaSesi } from '../lib/session.ts';

const SECRET = 'rahasia-uji-32-byte-0123456789abc';

test('sesi sah bisa dibaca kembali', () => {
  const t = tandatanganiSesi({ tgId: 42, nama: 'Rani', projectId: 7, peran: 'pemilik' }, SECRET);
  const s = bacaSesi(t, SECRET);
  assert.ok(s);
  assert.equal(s!.tgId, 42);
  assert.equal(s!.peran, 'pemilik');
});

test('sesi yang diubah ditolak', () => {
  const t = tandatanganiSesi({ tgId: 42, nama: 'Rani', projectId: 7, peran: 'petugas' }, SECRET);
  const [isi, sig] = t.split('.');
  const palsu = Buffer.from(JSON.stringify({ tgId: 42, nama: 'Rani', projectId: 7, peran: 'pemilik', exp: 9999999999 })).toString('base64url');
  assert.equal(bacaSesi(`${palsu}.${sig}`, SECRET), null);
});

test('secret lain ditolak', () => {
  const t = tandatanganiSesi({ tgId: 1, nama: 'X', projectId: 1, peran: 'petugas' }, SECRET);
  assert.equal(bacaSesi(t, 'secret-yang-berbeda'), null);
});

test('sesi kedaluwarsa ditolak', () => {
  const t = tandatanganiSesi({ tgId: 1, nama: 'X', projectId: 1, peran: 'petugas' }, SECRET, -1);
  assert.equal(bacaSesi(t, SECRET), null);
});

test('cookie kosong aman', () => {
  assert.equal(bacaSesi(undefined, SECRET), null);
  assert.equal(bacaSesi('', SECRET), null);
  assert.equal(bacaSesi('tanpa-titik', SECRET), null);
});
