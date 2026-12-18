import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buatIcs, jamKolon, kodeStub, pecahDresscode, tanggalPendek, tanggalTitik,
} from '../app/(publik)/u/_template/tiket-konser/format.ts';

const sesi = { mulai: '2026-12-20T08:00:00+07:00', zona: 'Asia/Jakarta' };

test('tanggal & jam diformat di zona sesi', () => {
  assert.equal(tanggalTitik(sesi), '20.12.26');
  assert.equal(tanggalPendek(sesi), '20 DES 26');
  assert.equal(jamKolon(sesi), '08:00');
  assert.equal(jamKolon({ ...sesi, zona: 'Asia/Makassar' }), '09:00');
  assert.equal(tanggalTitik(undefined), '—');
});

test('ICS: selesai = mulai + 2 jam, teks di-escape', () => {
  const ics = buatIcs('Akad; Nikah', sesi.mulai, 'Balai, Jakarta', 'Baris 1\nBaris 2');
  assert.match(ics, /DTSTART:20261220T010000Z/);
  assert.match(ics, /DTEND:20261220T030000Z/);
  assert.ok(ics.includes(String.raw`SUMMARY:Akad\; Nikah`));
  assert.ok(ics.includes(String.raw`LOCATION:Balai\, Jakarta`));
  assert.equal(buatIcs('x', 'bukan tanggal', '', ''), '');
});

test('dress code dipecah jadi maksimal 3 label', () => {
  assert.deepEqual(pecahDresscode('Batik / earth tone'), ['Batik', 'earth tone']);
  assert.deepEqual(pecahDresscode('Navy, emas dan krem, hitam'), ['Navy', 'emas', 'krem']);
  assert.deepEqual(pecahDresscode(''), []);
});

test('kode stub memakai nama dan tanggal', () => {
  assert.equal(kodeStub('Raisa', 'Dimas', sesi), 'VIP-20122026-RAISA-DIMAS-ADMIT-ONE');
});
