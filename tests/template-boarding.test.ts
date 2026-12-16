import test from 'node:test';
import assert from 'node:assert/strict';
import { susunLayar, navigasi, adaAmplop, adaHitungMundur, teksNomorMeja, sesiTerdekat, type KunciLayar } from '../app/(publik)/u/_template/layar.ts';
import { susunProps, tautanPratinjau } from '../lib/undangan-props.ts';
import { susunAcara } from '../lib/undangan.ts';

/* Fase 2.2: urutan layar template boarding pass dan aturan "layar kosong tidak dirender". */

const SEKARANG = new Date('2026-12-07T00:00:00Z');
const MASA_DEPAN = '2027-02-20T02:00:00Z';
const MASA_LALU = '2026-01-01T02:00:00Z';

const sesi = (mulai = MASA_DEPAN) => [{ id: '1', nama: 'Akad', mulai, zona: 'Asia/Jakarta', lokasi: 'Masjid' }];

function props(ubah: {
  acara?: Record<string, unknown>;
  sesi?: ReturnType<typeof sesi>;
  tamu?: { nama: string; nomorMeja: string; qrToken: string | null } | null;
  ucapan?: { id: string; nama: string; pesan: string; dibuatPada: string }[];
} = {}) {
  return susunProps(
    {
      projectId: 1,
      acara: susunAcara({ nama1: 'Rani', nama2: 'Dimas', ...(ubah.acara ?? {}) }),
      sesi: ubah.sesi ?? sesi(),
      rsvp: {},
      guest: ubah.tamu === null
        ? null
        : { nama: 'Budi', kategori: 'Keluarga', kuota: 2, qrToken: 'q'.repeat(40), nomorMeja: 'Meja 7', ...(ubah.tamu ?? {}) },
      ucapan: ubah.ucapan ?? [],
    },
    tautanPratinjau('t'.repeat(40), null),
    SEKARANG,
  );
}

const kunci = (p: ReturnType<typeof props>) => susunLayar(p, SEKARANG).map((l) => l.kunci);

test('undangan minimal: cover, mempelai, acara, hitung, rsvp', () => {
  assert.deepEqual(kunci(props()), ['cover', 'mempelai', 'acara', 'hitung', 'rsvp']);
});

test('galeri kosong, kisah kosong, amplop kosong tidak menghasilkan layar', () => {
  const p = props();
  assert.equal((p.acara.galeri ?? []).length, 0);
  assert.ok(!kunci(p).includes('galeri'));
  assert.ok(!kunci(p).includes('kisah'));
  assert.ok(!kunci(p).includes('amplop'));
  assert.ok(!kunci(p).includes('ucapan'));
});

test('layar muncul sesuai isi, urutannya tetap', () => {
  const p = props({
    acara: {
      galeri: ['1/0/a.jpg', '1/0/b.jpg'],
      kisah: [{ tahun: '2020', judul: 'Bertemu', teks: 'Di kampus' }],
      rekening: { bank: 'BCA', nomor: '123', atasNama: 'Rani' },
    },
    ucapan: [{ id: '1', nama: 'Sari', pesan: 'Selamat', dibuatPada: '2027-01-01T10:00:00Z' }],
  });
  assert.deepEqual(kunci(p), ['cover', 'mempelai', 'acara', 'hitung', 'kisah', 'galeri', 'amplop', 'rsvp', 'ucapan']);
});

test('tanpa sesi: acara, hitung, dan rsvp tidak dirender', () => {
  assert.deepEqual(kunci(props({ sesi: [] })), ['cover', 'mempelai']);
});

test('semua sesi sudah lewat: hitung mundur hilang, acara tetap ada', () => {
  assert.deepEqual(kunci(props({ sesi: sesi(MASA_LALU) })), ['cover', 'mempelai', 'acara', 'rsvp']);
});

test('hitung mundur ada bila satu sesi masih di depan', () => {
  const dua = [
    { id: '1', nama: 'Akad', mulai: MASA_LALU, zona: 'Asia/Jakarta', lokasi: '' },
    { id: '2', nama: 'Resepsi', mulai: MASA_DEPAN, zona: 'Asia/Jakarta', lokasi: '' },
  ];
  assert.ok(kunci(props({ sesi: dua })).includes('hitung'));
});

test('amplop dianggap ada bila hanya QRIS atau hanya alamat kado terisi', () => {
  assert.equal(adaAmplop(susunAcara({ qris_path: '1/0/q.webp' })), true);
  assert.equal(adaAmplop(susunAcara({ kado_alamat: 'Jl. Contoh 1' })), true);
  assert.equal(adaAmplop(susunAcara({ rekening: { bank: 'BCA', nomor: '123', atasNama: 'A' } })), true);
  assert.equal(adaAmplop(susunAcara({})), false);
  assert.equal(adaAmplop(susunAcara({ rekening: { bank: '', nomor: '', atasNama: '' } })), false);
});

test('adaHitungMundur mengabaikan tanggal rusak', () => {
  const sesiRusak = [{ id: '1', nama: 'X', mulai: 'rusak', zona: '', lokasi: '', waktuTeks: '', jawaban: null }];
  assert.equal(adaHitungMundur(sesiRusak, SEKARANG), false);
});

test('sesiTerdekat memilih sesi terdekat yang belum lewat, bukan yang paling awal', () => {
  const s = [
    { id: '1', nama: 'Akad', mulai: MASA_LALU, zona: 'Asia/Jakarta', lokasi: '', waktuTeks: '', jawaban: null },
    { id: '2', nama: 'Resepsi', mulai: MASA_DEPAN, zona: 'Asia/Jakarta', lokasi: '', waktuTeks: '', jawaban: null },
    { id: '3', nama: 'Ngunduh', mulai: '2027-06-01T02:00:00Z', zona: 'Asia/Jakarta', lokasi: '', waktuTeks: '', jawaban: null },
  ];
  assert.equal(sesiTerdekat(s, SEKARANG)?.nama, 'Resepsi');
  assert.equal(sesiTerdekat([s[0]], SEKARANG), null, 'semua lewat');
  assert.equal(sesiTerdekat([], SEKARANG), null);
});

test('props membawa sekarangIso sebagai data supaya render deterministik', () => {
  const p = props();
  assert.equal(p.sekarangIso, SEKARANG.toISOString());
  /* Dua pemanggilan dengan acuan sama harus menghasilkan daftar layar yang sama. */
  assert.deepEqual(
    susunLayar(p, new Date(p.sekarangIso)).map((l) => l.kunci),
    susunLayar(p, new Date(p.sekarangIso)).map((l) => l.kunci),
  );
});

test('cover tidak muncul di navigasi', () => {
  const nav = navigasi(susunLayar(props(), SEKARANG));
  assert.ok(!nav.some((l) => l.kunci === 'cover'));
  assert.deepEqual(nav.map((l) => l.kunci), ['mempelai', 'acara', 'hitung', 'rsvp']);
});

test('setiap layar punya nama pendek yang tidak kosong', () => {
  const semua: KunciLayar[] = ['cover', 'mempelai', 'acara', 'hitung', 'kisah', 'galeri', 'amplop', 'rsvp', 'ucapan'];
  const p = props({
    acara: { galeri: ['1/0/a.jpg'], kisah: [{ tahun: '2020', judul: 'A', teks: '' }], qris_path: '1/0/q.webp' },
    ucapan: [{ id: '1', nama: 'Sari', pesan: 'X', dibuatPada: '2027-01-01T10:00:00Z' }],
  });
  const nama = new Map(susunLayar(p, SEKARANG).map((l) => [l.kunci, l.nama]));
  for (const k of semua) {
    assert.ok(nama.get(k), `${k} tidak muncul padahal isinya lengkap`);
    assert.ok((nama.get(k) || '').length > 0);
  }
});

test('nomor meja hanya tampil bila diisi', () => {
  assert.equal(teksNomorMeja(props()), 'Meja 7');
  assert.equal(teksNomorMeja(props({ tamu: { nama: 'Budi', nomorMeja: '   ', qrToken: null } })), null);
  assert.equal(teksNomorMeja(props({ tamu: null })), null);
});
