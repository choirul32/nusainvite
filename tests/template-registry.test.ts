import test from 'node:test';
import assert from 'node:assert/strict';
import {
  daftarkanTemplate, templateUntuk, daftarTerdaftar, templateTersedia,
  TEMPLATE_BAWAAN, type EntriTemplate,
} from '../app/(publik)/u/_template/index.ts';

/* Registry template. Di fase 2.2/2.3 isinya bertambah; di sini yang diuji adalah
   aturan pencarian dan perilaku saat kode tidak dikenal. */

const buat = (kode: string): EntriTemplate => ({
  kode,
  nama: kode.toUpperCase(),
  Komponen: () => null,
});

test('kode bawaan adalah boarding-pass', () => {
  assert.equal(TEMPLATE_BAWAAN, 'boarding-pass');
});

test('kode tidak dikenal atau kosong jatuh ke template bawaan', () => {
  daftarkanTemplate(buat(TEMPLATE_BAWAAN));
  assert.equal(templateUntuk('tidak-ada')?.kode, TEMPLATE_BAWAAN);
  assert.equal(templateUntuk(null)?.kode, TEMPLATE_BAWAAN);
  assert.equal(templateUntuk(undefined)?.kode, TEMPLATE_BAWAAN);
  assert.equal(templateUntuk('')?.kode, TEMPLATE_BAWAAN);
});

test('kode lama biru dialiaskan ke boarding-pass', () => {
  daftarkanTemplate(buat('boarding-pass'));
  assert.equal(templateUntuk('biru')?.kode, 'boarding-pass');
  assert.equal(templateTersedia('biru'), true);
});

test('mendaftarkan kode yang sama dua kali tidak menggandakan entri', () => {
  const sebelum = daftarTerdaftar().length;
  daftarkanTemplate(buat(TEMPLATE_BAWAAN));
  daftarkanTemplate(buat(TEMPLATE_BAWAAN));
  assert.equal(daftarTerdaftar().length, sebelum);
});

test('templateTersedia hanya benar untuk kode yang terdaftar', () => {
  daftarkanTemplate(buat(TEMPLATE_BAWAAN));
  assert.equal(templateTersedia(TEMPLATE_BAWAAN), true);
  assert.equal(templateTersedia('belum-ada'), false);
  assert.equal(templateTersedia(''), false);
});

test('daftar terurut berdasarkan kode', () => {
  daftarkanTemplate(buat(TEMPLATE_BAWAAN));
  daftarkanTemplate(buat('aaa'));
  daftarkanTemplate(buat('zzz'));
  const kode = daftarTerdaftar().map((t) => t.kode);
  assert.deepEqual(kode, [...kode].sort((a, b) => a.localeCompare(b)));
});

test('template konkret dipakai apa adanya bila terdaftar', () => {
  const k = buat('uji-khusus');
  daftarkanTemplate(k);
  const t = templateUntuk('uji-khusus');
  assert.equal(t?.kode, 'uji-khusus');
  assert.equal(t?.nama, 'UJI-KHUSUS');
  assert.equal(typeof t?.Komponen, 'function');
});
