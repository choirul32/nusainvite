import test from 'node:test';
import assert from 'node:assert/strict';
import { kePropsTemaBiru } from '../app/(publik)/u/_template/adapter-biru.ts';
import { susunProps, tautanPratinjau } from '../lib/undangan-props.ts';
import { susunAcara } from '../lib/undangan.ts';

/* Fase 2.3: adapter ke template biru (TemaBiru lama). Semua pemetaan diuji di sini,
   karena komponennya sendiri tidak bisa diuji tanpa JSX. */

const KUNCI = 'k'.repeat(40);

const sesi = [
  { id: '1', nama: 'Akad', mulai: '2027-02-20T02:00:00Z', zona: 'Asia/Jakarta', lokasi: 'Masjid' },
  { id: '2', nama: 'Resepsi', mulai: '2027-02-20T11:30:00Z', zona: 'Asia/Jakarta', lokasi: 'Gedung' },
];

function props(ubah: {
  rsvp?: Record<string, { status: 'hadir' | 'tidak'; jumlah: number }>;
  tamu?: { nama: string; nomorMeja: string; qrToken: string | null } | null;
  batas?: string | null;
  musik?: string | null;
  ucapan?: { id: string; nama: string; pesan: string; dibuatPada: string }[];
} = {}) {
  /* Halaman tamu selalu punya QR; tautanPratinjau() untuk pratinjau tidak. */
  const t = { ...tautanPratinjau(KUNCI, ubah.musik ?? null), qr: `/x/to/${KUNCI}/qr` };
  return susunProps(
    {
      projectId: 1,
      acara: susunAcara({
        nama1: 'Rani',
        nama2: 'Dimas',
        batas_rsvp: ubah.batas === undefined ? '2027-02-13T16:59:00Z' : ubah.batas,
        musik_label: 'Akustik',
      }),
      sesi,
      rsvp: ubah.rsvp ?? {},
      guest: ubah.tamu === null
        ? null
        : { nama: 'Budi', kategori: 'Keluarga', kuota: 2, qrToken: 'q'.repeat(40), nomorMeja: 'Meja 7', ...(ubah.tamu ?? {}) },
      ucapan: ubah.ucapan ?? [],
    },
    t,
    new Date('2026-12-07T00:00:00Z'),
    KUNCI,
  );
}

test('waktu tiap sesi dipetakan dari waktuTeks', () => {
  const b = kePropsTemaBiru(props(), { token: KUNCI });
  assert.equal(b.sesi.length, 2);
  assert.match(b.waktu['1'], /Feb 2027/);
  assert.match(b.waktu['2'], /Feb 2027/);
  assert.equal(b.sesi[0].nama, 'Akad');
  assert.equal(b.sesi[0].lokasi, 'Masjid');
});

test('rsvp hanya berisi sesi yang sudah dijawab', () => {
  const b = kePropsTemaBiru(props({ rsvp: { '2': { status: 'hadir', jumlah: 2 } } }), { token: KUNCI });
  assert.equal(b.rsvp['1'], undefined);
  assert.deepEqual(b.rsvp['2'], { status: 'hadir', jumlah: 2 });
});

test('hadir true bila ada satu sesi hadir, false bila tidak semua', () => {
  assert.equal(kePropsTemaBiru(props({ rsvp: { '1': { status: 'hadir', jumlah: 1 } } }), {}).hadir, true);
  assert.equal(kePropsTemaBiru(props({ rsvp: { '1': { status: 'tidak', jumlah: 0 } } }), {}).hadir, false);
  assert.equal(kePropsTemaBiru(props(), {}).hadir, false);
});

test('kadaluarsa adalah kebalikan bisaRsvp', () => {
  assert.equal(kePropsTemaBiru(props(), {}).kadaluarsa, false);
  const lewat = susunProps(
    { projectId: 1, acara: susunAcara({ nama1: 'A', nama2: 'B', batas_rsvp: '2020-01-01T00:00:00Z' }), sesi, rsvp: {}, guest: null },
    tautanPratinjau(KUNCI, null),
    new Date('2026-12-07T00:00:00Z'),
    KUNCI,
  );
  assert.equal(kePropsTemaBiru(lewat, {}).kadaluarsa, true);
});

test('guest dipetakan; qrToken hanya penanda ada-tidaknya QR', () => {
  const dengan = kePropsTemaBiru(props(), {});
  assert.equal(dengan.guest.nama, 'Budi');
  assert.equal(dengan.guest.kuota, 2);
  assert.equal(dengan.guest.qrToken, 'ada');

  const tanpaQr = kePropsTemaBiru(props({ tamu: { nama: 'Budi', nomorMeja: '', qrToken: null } }), {});
  assert.equal(tanpaQr.guest.qrToken, null);
});

test('tanpa tamu: guest kosong dan kuota minimal 1 (tidak NaN/0)', () => {
  const b = kePropsTemaBiru(props({ tamu: null }), {});
  assert.equal(b.guest.nama, '');
  assert.equal(b.guest.kuota, 1, 'kuota 0 akan membuat dropdown jumlah kosong');
  assert.equal(b.guest.qrToken, null);
});

test('musik dan label dipetakan dari tautan + acara', () => {
  const b = kePropsTemaBiru(props({ musik: '/u/xxx/musik' }), {});
  assert.equal(b.musikUrl, '/u/xxx/musik');
  assert.equal(b.musikLabel, 'Akustik');

  const tanpa = kePropsTemaBiru(props(), {});
  assert.equal(tanpa.musikUrl, null);
});

test('token diteruskan hanya bila diberikan (pratinjau tanpa token)', () => {
  assert.equal(kePropsTemaBiru(props(), { token: KUNCI }).token, KUNCI);
  assert.equal(kePropsTemaBiru(props(), {}).token, '');
  assert.equal(kePropsTemaBiru(props(), { pratinjau: true, pratinjauToken: 'p' }).pratinjau, true);
});

test('statusRsvp dan batasTeks diteruskan', () => {
  const p = props();
  const b = kePropsTemaBiru({ ...p, statusRsvp: 'ok' }, {});
  assert.equal(b.statusRsvp, 'ok');
  assert.ok(b.batasTeks);
  assert.equal(kePropsTemaBiru({ ...p, statusRsvp: null }, {}).statusRsvp, undefined);
});

test('tanpa batas RSVP: batasTeks null', () => {
  const b = kePropsTemaBiru(props({ batas: null }), {});
  assert.equal(b.batasTeks, null);
});

test('ucapan, slug, dan aksi buku tamu dipetakan', () => {
  const p = props({ ucapan: [{ id: '9', nama: 'Sari', pesan: 'Selamat!', dibuatPada: '2026-12-01T00:00:00Z' }] });
  const b = kePropsTemaBiru({ ...p, tautan: { ...p.tautan, slug: 'rani-dimas' } }, { token: KUNCI });
  assert.equal(b.slug, 'rani-dimas');
  assert.equal(b.ucapan.length, 1);
  assert.equal(b.ucapan[0].nama, 'Sari');
  assert.ok(b.ucapan[0].waktu.length > 0);
  assert.equal(b.aksiUcapan?.aksi, '/api/ucapan');
  assert.equal(b.aksiUcapan?.kunci, KUNCI);
  assert.equal(b.statusUcapan, undefined);
});
