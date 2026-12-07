import test from 'node:test';
import assert from 'node:assert/strict';
import { hashSandi, periksaSandi, sandiCukupKuat } from '../lib/sandi.ts';

test('hash pakai garam acak: dua hash berbeda, verifikasi tetap benar', () => {
  const a = hashSandi('Rahasia12345');
  const b = hashSandi('Rahasia12345');
  assert.notEqual(a, b);
  assert.equal(periksaSandi('Rahasia12345', a), true);
  assert.equal(periksaSandi('Rahasia12345', b), true);
});

test('sandi salah atau hash rusak ditolak tanpa melempar', () => {
  const h = hashSandi('Rahasia12345');
  assert.equal(periksaSandi('Rahasia12346', h), false);
  assert.equal(periksaSandi('', h), false);
  assert.equal(periksaSandi('Rahasia12345', 'rusak'), false);
  assert.equal(periksaSandi('Rahasia12345', ''), false);
  assert.equal(periksaSandi('Rahasia12345', 'bcrypt$1$2$3$4$5'), false);
  assert.equal(periksaSandi('Rahasia12345', 'scrypt$x$8$1$garam$abc'), false);
});

test('format hash memuat parameter biaya', () => {
  const h = hashSandi('Rahasia12345');
  const [jenis, N, r, p, garam, hash] = h.split('$');
  assert.equal(jenis, 'scrypt');
  assert.equal(Number(N), 16384);
  assert.equal(Number(r), 8);
  assert.equal(Number(p), 1);
  assert.equal(garam.length, 32);
  assert.equal(hash.length, 128);
});

test('normalisasi NFKC: sandi yang sama dirangkai berbeda tetap cocok', () => {
  const h = hashSandi('café1234567');
  assert.equal(periksaSandi('cafe\u03011234567', h), true);
});

test('sandi lemah ditolak dengan pesan yang bisa dibaca', () => {
  assert.match(sandiCukupKuat('pendek')!, /minimal 10/);
  assert.match(sandiCukupKuat('semuahuruf')!, /huruf dan angka/);
  assert.match(sandiCukupKuat('1234567890')!, /huruf dan angka/);
  assert.equal(sandiCukupKuat('Rahasia12345'), null);
});
