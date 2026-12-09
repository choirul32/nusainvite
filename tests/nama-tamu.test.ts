import test from 'node:test';
import assert from 'node:assert/strict';
import { cocokTamu, kunciNama } from '../lib/nama-tamu.ts';
import { tautanNama } from '../lib/tautan-tamu.ts';

/* Tautan /{slug}?to=nama: nama lengkap diprioritaskan, nama depan hanya
   dipakai bila tepat satu tamu yang cocok. */

const daftar = [
  { id: '1', nama: 'Budi Santoso', token: 'a'.repeat(40) },
  { id: '2', nama: 'Sari Wulandari', token: 'b'.repeat(40) },
  { id: '3', nama: 'Budi Hartono', token: 'c'.repeat(40) },
  { id: '4', nama: 'Bapak Joko', token: 'd'.repeat(40) },
];

test('kunciNama menormalkan huruf, spasi, dan diakritik', () => {
  assert.equal(kunciNama('  Budi Santoso '), 'budi-santoso');
  assert.equal(kunciNama('Ayu Lestári'), 'ayu-lestari');
  assert.equal(kunciNama('O\'Neill'), 'o-neill');
  assert.equal(kunciNama('   '), '');
});

test('nama lengkap menang walau ada nama depan yang sama', () => {
  assert.equal(cocokTamu(daftar, 'budi-santoso')?.id, '1');
  assert.equal(cocokTamu(daftar, 'Budi Santoso')?.id, '1');
  assert.equal(cocokTamu(daftar, 'budi-hartono')?.id, '3');
});

test('nama depan hanya cocok bila unik', () => {
  assert.equal(cocokTamu(daftar, 'sari')?.id, '2');
  assert.equal(cocokTamu(daftar, 'budi'), null, 'dua Budi ambigu');
});

test('bagian nama dengan gelar tetap bisa dicari', () => {
  assert.equal(cocokTamu(daftar, 'joko')?.id, '4');
});

test('nama tidak dikenal atau terlalu pendek tidak cocok', () => {
  assert.equal(cocokTamu(daftar, 'citra'), null);
  assert.equal(cocokTamu(daftar, 'a'), null);
  assert.equal(cocokTamu(daftar, ''), null);
});

test('tautanNama menyusun URL ?to= dan null tanpa slug', () => {
  assert.equal(tautanNama('https://nusainvite.test/', 'rani-dimas', 'Budi Santoso'), 'https://nusainvite.test/rani-dimas?to=budi-santoso');
  assert.equal(tautanNama('https://nusainvite.test', null, 'Budi'), null);
});
