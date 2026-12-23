import test from 'node:test';
import assert from 'node:assert/strict';
import { barisPaspor, kodeNama, nomorPenerbangan, pisahWaktu } from '../app/(publik)/u/_template/boarding-pass/teks.ts';
import { propsDemoBoarding } from '../app/(publik)/u/_template/boarding-pass/demo.ts';
import { kePropsBoarding } from '../app/(publik)/u/_template/boarding-pass/adapter.ts';
import { formatWaktu } from '../lib/waktu.ts';

/* Teks yang dicetak di tiket Love Airlines: kode rute, nomor penerbangan, dan paspor. */

test('kode rute diambil dari tiga huruf nama panggilan', () => {
  assert.equal(kodeNama('Rani'), 'RAN');
  assert.equal(kodeNama('Al'), 'AL');
  assert.equal(kodeNama("Nu'man"), 'NUM');
  assert.equal(kodeNama('Zoë'), 'ZOE');
  assert.equal(kodeNama(''), '♥', 'nama kosong tidak membuat rute kosong');
});

test('tanggal dan jam dipisah dari teks waktu yang dipakai sistem', () => {
  assert.deepEqual(pisahWaktu('Sab, 20 Feb 2027, 09.00'), { tanggal: 'Sab, 20 Feb 2027', jam: '09.00' });
  const nyata = pisahWaktu(formatWaktu('2027-02-20T02:00:00Z', 'Asia/Jakarta'));
  assert.match(nyata.tanggal, /20 Feb 2027$/);
  assert.match(nyata.jam, /^09[.:]00/);
  assert.deepEqual(pisahWaktu(undefined), { tanggal: 'Menyusul', jam: '–' });
});

test('nomor penerbangan mengikuti tanggal di zona acara, bukan UTC', () => {
  assert.equal(nomorPenerbangan('2027-02-20T02:00:00Z', 'Asia/Jakarta'), 'LV 2002');
  assert.equal(nomorPenerbangan('2027-02-19T23:00:00Z', 'Asia/Jayapura'), 'LV 2002');
  assert.equal(nomorPenerbangan('rusak', 'Asia/Jakarta'), 'LV 0001');
});

test('baris paspor membuang gelar dan panjangnya tetap', () => {
  const b = barisPaspor('Rani Anggraini, S.Pd.');
  assert.ok(b.startsWith('P<LOVE<RANI<ANGGRAINI<'));
  assert.equal(b.length, 34);
  assert.equal(barisPaspor('Raden Ajeng Kusumaningtyas Wulandari Putri').length, 34);
});

test('nomor meja dan URL foto diteruskan ke komponen klien sebagai data', () => {
  const b = kePropsBoarding(propsDemoBoarding());
  assert.equal(b.guest.nomorMeja, 'Meja 7');
  assert.equal(b.foto.galeri.length, 4);
  assert.equal(b.foto.qris, null, 'foto yang tidak diisi tidak boleh punya URL');
  assert.deepEqual(JSON.parse(JSON.stringify(b.foto)), b.foto);
});

test('demo publik tidak membawa aksi form', () => {
  const p = propsDemoBoarding();
  assert.equal(p.aksiRsvp, null);
  assert.equal(p.aksiUcapan, null);
  assert.equal(p.pratinjau, true);
});
