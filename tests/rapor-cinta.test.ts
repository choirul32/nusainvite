import test from 'node:test';
import assert from 'node:assert/strict';
import { jenisPasangan, nilaiHuruf, stikerDariId, susunBab, susunRapor, susunSoal } from '../app/(publik)/u/_template/rapor-cinta/data.ts';
import { contohProps } from '../app/(publik)/u/_template/contoh.ts';
import { bacaStiker, tulisStiker } from '../lib/stiker.ts';
import { daftarUcapan, tambahUcapan } from '../lib/ucapan.ts';
import { siapkanDb } from './bantu.ts';

const kosong = { tahun: '', judul: '', teks: '' };
const sesi = { nama: 'Akad', mulai: '2027-06-12T08:00:00+07:00', zona: 'Asia/Jakarta', lokasi: 'Masjid Raya, Jl. Pandanaran 126' };

test('ilustrasi mengikuti isian putra/putri, dan pasangan yang kosong memakai kebalikannya', () => {
  assert.deepEqual(jenisPasangan('Putri dari Bapak A', 'Putra dari Bapak B'), ['p', 'l']);
  assert.deepEqual(jenisPasangan('Putra dari Bapak A', ''), ['l', 'p']);
  assert.deepEqual(jenisPasangan('', 'Putri dari Bapak Putra Wijaya'), ['l', 'p']);
  assert.deepEqual(jenisPasangan('', ''), ['p', 'l']);
});

test('bab kisah melewati momen kosong; bab terakhir memakai gambar cincin', () => {
  const b = susunBab([kosong, { tahun: '2020', judul: 'A', teks: '' }, { tahun: '', judul: '', teks: 'B' }]);
  assert.deepEqual(b.map((x) => x.kelas), ['Bab 1 · 2020', 'Bab 2']);
  assert.match(b[1].gambar, /cincin/);
  assert.doesNotMatch(susunBab([{ tahun: '', judul: 'A', teks: '' }])[0].gambar, /cincin/);
});

test('soal ulangan disusun dari data, kuncinya benar, pilihannya unik', () => {
  const s = susunSoal('Ayu & Bima', sesi, [{ tahun: 'Juni 2027', judul: 'Lamaran', teks: '' }]);
  assert.deepEqual(s.map((x) => x.pilihan[x.jawab]), ['Sabtu, 12 Juni 2027', '2027', 'Masjid Raya']);
  assert.deepEqual(s[0].pilihan, ['Sabtu, 5 Juni 2027', 'Sabtu, 12 Juni 2027', 'Sabtu, 26 Juni 2027']);
  assert.ok(!s[1].pilihan.includes('2028'), 'tahun sesudah acara tidak masuk akal sebagai pilihan');
  for (const x of s) assert.equal(new Set(x.pilihan).size, 3);
  assert.deepEqual(susunSoal('A & B', undefined, []), []);
  assert.equal(susunSoal('A & B', { ...sesi, mulai: 'rusak', lokasi: '' }, [kosong]).length, 0);
});

test('nilai huruf', () => {
  assert.deepEqual([3, 2, 1, 0].map((n) => nilaiHuruf(n, 3)), ['A+', 'A', 'B', 'C']);
  assert.deepEqual([1, 0].map((n) => nilaiHuruf(n, 1)), ['A+', 'C']);
});

test('stiker: format bolak-balik, nilai aneh ditolak, posisi dari id selalu sah', () => {
  assert.deepEqual(bacaStiker('hati:40:70'), { jenis: 'hati', x: 40, y: 70 });
  for (const v of ['hati:5:50', 'hati:50:95', 'jahat:50:50', 'hati:50', 'hati:50:50:1', '', null, 7]) assert.equal(bacaStiker(v), null, String(v));
  for (let i = 0; i < 200; i++) {
    const s = stikerDariId(String(i));
    assert.deepEqual(bacaStiker(tulisStiker(s)), s);
  }
});

test('susunRapor: foto dasbor jadi sisi sekarang, tanpa foto memakai ilustrasi', () => {
  const p = contohProps({ tamu: true, lengkap: true });
  const d = susunRapor(p);
  assert.equal(d.siswa[0].sekarang, p.tautan.foto('m1'));
  assert.match(d.siswa[0].dulu, /anak-p/);
  assert.equal(d.stiker.length, p.ucapan.length);
  p.acara.fotoMempelai2 = '';
  p.sesi = [];
  const e = susunRapor(p);
  assert.match(e.siswa[1].sekarang, /dewasa-l/);
  assert.equal(e.tanggal, '');
});

test('stiker tersimpan bersama ucapan; stiker tidak sah diabaikan tanpa menggagalkan ucapan', async () => {
  const { pg, db } = await siapkanDb();
  await db.query(`insert into projects (id, owner_tg_id, draft_config) values (1, 0, '{}'::jsonb)`);
  await tambahUcapan(db, { projectId: 1, nama: 'Budi', pesan: 'Satu', stiker: 'hati:40:70' });
  const r = await tambahUcapan(db, { projectId: 1, nama: 'Sari', pesan: 'Dua', stiker: '<b>:1:1' });
  assert.equal(r.ok, true);
  const peta = Object.fromEntries((await daftarUcapan(db, 1)).map((u) => [u.nama, u.stiker]));
  assert.deepEqual(peta, { Budi: 'hati:40:70', Sari: null });
  await assert.rejects(pg.exec(`update ucapan set stiker = 'x' where nama = 'Budi'`));
});
