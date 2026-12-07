import test from 'node:test';
import assert from 'node:assert/strict';
import { susunProps, tautanPratinjau, type TautanProps } from '../lib/undangan-props.ts';
import { susunAcara } from '../lib/undangan.ts';

/* Fase 2.1: kontrak props template. Template tidak boleh menghitung waktu/zona sendiri,
   jadi semua nilai siap-tampil diuji di sini. */

const acaraDasar = () => susunAcara({ nama1: 'Rani', nama2: 'Dimas', tagline: 'The Wedding of', batas_rsvp: '2027-02-13T16:59:00Z' });

const tautan: TautanProps = {
  slug: 'rani-dimas',
  musik: '/s/rani-dimas/to/abc/musik',
  qr: '/s/rani-dimas/to/abc/qr',
  foto: (slot, n) => `/s/rani-dimas/to/abc/foto/${n ?? slot}`,
};

const sesi = [
  { id: '1', nama: 'Akad', mulai: '2027-02-20T02:00:00Z', zona: 'Asia/Jakarta', lokasi: 'Masjid' },
  { id: '2', nama: 'Resepsi', mulai: '2027-02-20T11:30:00Z', zona: 'Asia/Jakarta', lokasi: 'Gedung' },
];

test('waktu sesi sudah diformat dalam bahasa Indonesia, bukan ISO', () => {
  const p = susunProps({ projectId: 1, acara: acaraDasar(), sesi, rsvp: {}, guest: null }, tautan);
  assert.equal(p.sesi.length, 2);
  assert.match(p.sesi[0].waktuTeks, /Feb 2027/);
  assert.doesNotMatch(p.sesi[0].waktuTeks, /2027-02-20T/);
  assert.equal(p.sesi[0].nama, 'Akad');
  assert.equal(p.sesi[0].lokasi, 'Masjid');
});

test('jawaban RSVP digabung per sesi; sesi tanpa jawaban bernilai null', () => {
  const p = susunProps(
    { projectId: 1, acara: acaraDasar(), sesi, rsvp: { '2': { status: 'hadir', jumlah: 2 } }, guest: null },
    tautan,
  );
  assert.equal(p.sesi[0].jawaban, null);
  assert.deepEqual(p.sesi[1].jawaban, { status: 'hadir', jumlah: 2 });
});

test('tanpa tamu: tamu null dan semua tautan personal tetap ada di kontrak', () => {
  const p = susunProps({ projectId: 1, acara: acaraDasar(), sesi, rsvp: {}, guest: null }, tautan);
  assert.equal(p.tamu, null);
  assert.equal(p.tautan.slug, 'rani-dimas');
  assert.equal(p.tautan.foto('sampul'), '/s/rani-dimas/to/abc/foto/sampul');
  assert.equal(p.tautan.foto('galeri', 3), '/s/rani-dimas/to/abc/foto/3');
});

test('tamu dengan QR token mendapat qrUrl; tanpa QR token qrUrl null', () => {
  const dasar = { projectId: 1, acara: acaraDasar(), sesi, rsvp: {} };
  const dengan = susunProps(
    { ...dasar, guest: { nama: 'Budi', kategori: 'Keluarga', kuota: 2, qrToken: 'q'.repeat(40), nomorMeja: 'Meja 7' } },
    tautan,
  );
  assert.equal(dengan.tamu?.nama, 'Budi');
  assert.equal(dengan.tamu?.nomorMeja, 'Meja 7');
  assert.equal(dengan.tamu?.qrUrl, tautan.qr);

  const tanpa = susunProps(
    { ...dasar, guest: { nama: 'Budi', kategori: '', kuota: 1, qrToken: null, nomorMeja: '' } },
    tautan,
  );
  assert.equal(tanpa.tamu?.qrUrl, null);
  assert.equal(tanpa.tamu?.nomorMeja, '');
});

test('bisaRsvp false bila batas sudah lewat atau tidak ada sesi', () => {
  const KUNCI = 'k'.repeat(40);
  const lewat = susunProps(
    { projectId: 1, acara: acaraDasar(), sesi, rsvp: {}, guest: null },
    tautan,
    new Date('2027-03-01T00:00:00Z'),
    KUNCI,
  );
  assert.equal(lewat.bisaRsvp, false);
  assert.ok(lewat.batasRsvpTeks);

  const belum = susunProps(
    { projectId: 1, acara: acaraDasar(), sesi, rsvp: {}, guest: null },
    tautan,
    new Date('2026-12-07T00:00:00Z'),
    KUNCI,
  );
  assert.equal(belum.bisaRsvp, true);

  const tanpaSesi = susunProps({ projectId: 1, acara: acaraDasar(), sesi: [], rsvp: {}, guest: null }, tautan, new Date(), KUNCI);
  assert.equal(tanpaSesi.bisaRsvp, false);
});

test('tanpa token tamu: tidak ada form dan tidak bisa RSVP', () => {
  const p = susunProps({ projectId: 1, acara: acaraDasar(), sesi, rsvp: {}, guest: null }, tautan, new Date('2026-12-07T00:00:00Z'));
  assert.equal(p.aksiRsvp, null);
  assert.equal(p.aksiUcapan, null);
  assert.equal(p.bisaRsvp, false, 'pratinjau/kunjungan umum tidak boleh mengirim RSVP');
});

test('dengan tamu + token: form RSVP & ucapan menuju rute masing-masing', () => {
  const KUNCI = 'k'.repeat(40);
  const tamu = { nama: 'Budi', kategori: '', kuota: 2, qrToken: null, nomorMeja: '' };
  const p = susunProps(
    { projectId: 1, acara: acaraDasar(), sesi, rsvp: {}, guest: tamu },
    tautan,
    new Date('2026-12-07T00:00:00Z'),
    KUNCI,
  );
  assert.deepEqual(p.aksiRsvp, { aksi: '/api/rsvp', kunci: KUNCI });
  assert.deepEqual(p.aksiUcapan, { aksi: '/api/ucapan', kunci: KUNCI });
});

test('token tanpa data tamu tidak menghasilkan form', () => {
  const p = susunProps(
    { projectId: 1, acara: acaraDasar(), sesi, rsvp: {}, guest: null },
    tautan,
    new Date('2026-12-07T00:00:00Z'),
    'k'.repeat(40),
  );
  assert.equal(p.aksiRsvp, null);
  assert.equal(p.aksiUcapan, null);
});

test('ucapan diformat waktunya, urutan dipertahankan', () => {
  const p = susunProps(
    {
      projectId: 1,
      acara: acaraDasar(),
      sesi,
      rsvp: {},
      guest: null,
      ucapan: [
        { id: '2', nama: 'Sari', pesan: 'Dua', dibuatPada: '2027-01-02T10:00:00Z' },
        { id: '1', nama: 'Budi', pesan: 'Satu', dibuatPada: '2027-01-01T10:00:00Z' },
      ],
    },
    tautan,
  );
  assert.deepEqual(p.ucapan.map((u) => u.nama), ['Sari', 'Budi']);
  assert.match(p.ucapan[0].waktu, /Jan 2027/);
  assert.doesNotMatch(p.ucapan[0].waktu, /T10:00/);
});

test('waktu rusak tidak melempar dan dikembalikan apa adanya', () => {
  const p = susunProps(
    {
      projectId: 1,
      acara: acaraDasar(),
      sesi: [{ id: '1', nama: 'X', mulai: 'bukan-tanggal', zona: 'Asia/Jakarta', lokasi: '' }],
      rsvp: {},
      guest: null,
      ucapan: [{ id: '1', nama: 'A', pesan: 'B', dibuatPada: 'rusak' }],
    },
    tautan,
  );
  assert.equal(p.sesi[0].waktuTeks, 'bukan-tanggal');
  assert.equal(p.ucapan[0].waktu, 'rusak');
});

test('tautanPratinjau memakai aset /p/<token>, tanpa QR', () => {
  const token = 't'.repeat(40);
  const t = tautanPratinjau(token, `/p/${token}/musik`);
  assert.equal(t.slug, null);
  assert.equal(t.qr, null, 'pratinjau tidak punya QR tamu');
  assert.equal(t.foto('m1'), `/p/${token}/foto/m1`);
  assert.equal(t.foto('galeri', 0), `/p/${token}/foto/0`);
  assert.equal(t.musik, `/p/${token}/musik`);
});

test('statusRsvp awalnya null, diisi pemanggil', () => {
  const p = susunProps({ projectId: 1, acara: acaraDasar(), sesi, rsvp: {}, guest: null }, tautan);
  assert.equal(p.statusRsvp, null);
});
