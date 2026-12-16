import test from 'node:test';
import assert from 'node:assert/strict';
import { susunLayar } from '../app/(publik)/u/_template/layar.ts';
import { susunProps, tautanPratinjau } from '../lib/undangan-props.ts';
import { susunAcara } from '../lib/undangan.ts';

/* Fase 2.5: tamu harus bisa MENGIRIM ucapan, bukan hanya membaca.
   Bug yang dikunci di sini: layar ucapan dulu hanya muncul bila sudah ada ucapan,
   sehingga undangan baru tidak pernah mendapat ucapan pertama. */

const KUNCI = 'k'.repeat(40);
const sesi = [{ id: '1', nama: 'Akad', mulai: '2027-02-20T02:00:00Z', zona: 'Asia/Jakarta', lokasi: '' }];

function props(opsi: { tamu?: boolean; ucapan?: { id: string; nama: string; pesan: string; dibuatPada: string }[]; kunci?: string | null } = {}) {
  const { tamu = true, ucapan = [], kunci = KUNCI } = opsi;
  return susunProps(
    {
      projectId: 1,
      acara: susunAcara({ nama1: 'Rani', nama2: 'Dimas' }),
      sesi,
      rsvp: {},
      guest: tamu ? { nama: 'Budi', kategori: '', kuota: 2, qrToken: null, nomorMeja: '' } : null,
      ucapan,
    },
    tautanPratinjau(KUNCI, null),
    new Date('2026-12-07T00:00:00Z'),
    kunci,
  );
}

const kunciLayar = (p: ReturnType<typeof props>) => susunLayar(p, new Date('2026-12-07T00:00:00Z')).map((l) => l.kunci);

test('undangan baru tanpa ucapan tetap punya layar ucapan untuk tamu bertoken', () => {
  const p = props({ ucapan: [] });
  assert.ok(kunciLayar(p).includes('ucapan'), 'tamu harus bisa menulis ucapan pertama');
});

test('tanpa tamu dan tanpa ucapan: layar ucapan tidak dirender (tidak ada yang bisa menulis)', () => {
  const p = props({ tamu: false, ucapan: [] });
  assert.ok(!kunciLayar(p).includes('ucapan'));
});

test('tanpa tamu tetapi sudah ada ucapan: layar ucapan tetap tampil (hanya baca)', () => {
  const p = props({ tamu: false, ucapan: [{ id: '1', nama: 'Sari', pesan: 'Selamat', dibuatPada: '2026-12-01T00:00:00Z' }] });
  assert.ok(kunciLayar(p).includes('ucapan'));
  assert.equal(p.aksiUcapan, null, 'tidak ada form tanpa token');
});

test('aksiRsvp dan aksiUcapan menuju rute berbeda', () => {
  const p = props();
  assert.equal(p.aksiRsvp?.aksi, '/api/rsvp');
  assert.equal(p.aksiUcapan?.aksi, '/api/ucapan');
  assert.equal(p.aksiRsvp?.kunci, KUNCI);
  assert.equal(p.aksiUcapan?.kunci, KUNCI);
});

test('tanpa token: kedua aksi null', () => {
  const p = props({ kunci: null });
  assert.equal(p.aksiRsvp, null);
  assert.equal(p.aksiUcapan, null);
});

test('statusUcapan awalnya null lalu diisi pemanggil', () => {
  assert.equal(props().statusUcapan, null);
  assert.equal({ ...props(), statusUcapan: 'ok' }.statusUcapan, 'ok');
});

test('statusRsvp dan statusUcapan independen', () => {
  const p = { ...props(), statusRsvp: 'ok', statusUcapan: 'Ucapan terlalu pendek' };
  assert.equal(p.statusRsvp, 'ok');
  assert.equal(p.statusUcapan, 'Ucapan terlalu pendek');
});
