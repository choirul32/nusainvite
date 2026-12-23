import test from 'node:test';
import assert from 'node:assert/strict';
import { susunAcara } from '../lib/undangan.ts';
import { adaProfil, namaMempelai, namaSampul } from '../app/(publik)/u/_template/boarding-pass/teks.ts';

/* Template Boarding Pass membedakan dua jenis nama: nama panggilan (sampul & boarding pass)
   dan nama lengkap (profil & itinerary). Salah memilih sumber membuat halaman tamu
   terasa kosong walau dashboard sudah diisi — persis keluhan yang dilaporkan. */

const acara = (k: Record<string, unknown> = {}) => susunAcara({ nama1: 'Rani', nama2: 'Dimas', ...k });

test('nama sampul memakai nama panggilan lebih dulu', () => {
  const a = acara({
    mempelai1: { nama: 'Rani Anggraini, S.Pd.', ortu: 'Putri Bapak Sutrisno', ig: '@rani' },
    mempelai2: { nama: 'Dimas Pratama, S.Kom.', ortu: 'Putra Bapak Heri', ig: '@dimas' },
  });
  assert.equal(namaSampul(a), 'Rani & Dimas');
});

test('nama sampul jatuh ke nama lengkap bila nama panggilan kosong', () => {
  const a = susunAcara({ nama1: '', nama2: '', mempelai1: { nama: 'Rani Anggraini', ortu: '', ig: '' }, mempelai2: { nama: 'Dimas Pratama', ortu: '', ig: '' } });
  assert.equal(namaSampul(a), 'Rani Anggraini & Dimas Pratama');
});

test('nama sampul tidak pernah kosong', () => {
  assert.equal(namaSampul(susunAcara({})), 'Undangan Pernikahan');
});

test('profil memakai nama LENGKAP, bukan nama panggilan', () => {
  const a = acara({
    mempelai1: { nama: 'Rani Anggraini, S.Pd.', ortu: 'Putri Bapak Sutrisno & Ibu Wati', ig: '@rani' },
    mempelai2: { nama: 'Dimas Pratama, S.Kom.', ortu: 'Putra Bapak Heri & Ibu Lestari', ig: '@dimas' },
  });
  assert.equal(namaMempelai(a, 1), 'Rani Anggraini, S.Pd.');
  assert.equal(namaMempelai(a, 2), 'Dimas Pratama, S.Kom.');
});

test('profil jatuh ke nama panggilan bila nama lengkap belum diisi', () => {
  const a = acara({ mempelai1: { nama: '', ortu: '', ig: '' } });
  assert.equal(namaMempelai(a, 1), 'Rani');
});

test('halaman itinerary tampil walau hanya nama panggilan yang diisi', () => {
  /* Inilah bug aslinya: dulu halaman profil hilang sehingga nama orang tua dan
     detail acara tidak pernah terlihat. */
  assert.equal(adaProfil(acara()), true);
  assert.equal(adaProfil(susunAcara({})), false, 'tanpa isi apa pun tidak ada halaman');
});

test('halaman itinerary tetap tampil bila hanya kutipan atau profil mempelai yang ada', () => {
  assert.equal(adaProfil(susunAcara({ quote_teks: 'Ayat' })), true);
  assert.equal(adaProfil(susunAcara({ mempelai1: { nama: 'Rani', ortu: 'Bpk. A', ig: '' } })), true);
});
