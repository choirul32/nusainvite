import test from 'node:test';
import assert from 'node:assert/strict';
import { susunBab, susunDiorama, susunMomen, tahunHuruf } from '../app/(publik)/u/_template/diorama-kertas/data.ts';
import { JARAK, susunLapisan } from '../app/(publik)/u/_template/diorama-kertas/adegan.ts';
import { arahLepas, langkahPegas, pekat } from '../app/(publik)/u/_template/diorama-kertas/kamera.ts';
import { contohProps } from '../app/(publik)/u/_template/contoh.ts';

const kosong = { tahun: '', judul: '', teks: '' };
const m = (judul: string) => ({ tahun: '', judul, teks: '' });

test('tahun dengan huruf', () => {
  assert.deepEqual(['2000', '2005', '2010', '2011', '2017', '2026', '2030'].map(tahunHuruf), [
    'dua ribu', 'dua ribu lima', 'dua ribu sepuluh', 'dua ribu sebelas', 'dua ribu tujuh belas', 'dua ribu dua puluh enam', 'dua ribu tiga puluh',
  ]);
  assert.equal(tahunHuruf('1999'), '1999');
});

test('momen kosong dilewati; momen terakhir memakai gerbang bila lebih dari satu', () => {
  const nama = (n: ReturnType<typeof susunMomen>) => n.map((x) => /(\w+)\.webp$/.exec(x.gambar)![1]);
  assert.deepEqual(nama(susunMomen([m('A'), kosong, m('B'), m('C'), m('D'), m('E')])), ['kampus', 'sampul', 'keluarga', 'kampus', 'gerbang']);
  assert.deepEqual(nama(susunMomen([m('A')])), ['kampus']);
});

test('nomor bab dan selang-seling latar mengikuti bab yang ada', () => {
  const b = susunBab({ kisah: false, acara: true, galeri: false, rsvp: true, kasih: false, doa: true });
  assert.deepEqual(b, [{ kunci: 'acara', no: 'I', alt: false }, { kunci: 'rsvp', no: 'II', alt: true }, { kunci: 'doa', no: 'III', alt: false }]);
});

test('susunDiorama: data lengkap memakai foto dasbor, tanpa data adegan dilewati', () => {
  const p = contohProps({ tamu: true, lengkap: true });
  const d = susunDiorama(p);
  assert.equal(d.mempelai[0].gambar, p.tautan.foto('m1'));
  assert.ok(d.hariH && d.tanggal.startsWith(d.hariH.hari) && /\d{4}$/.test(d.tanggal), d.tanggal);
  assert.ok(d.adegan.includes('tanggal'));
  p.acara.fotoMempelai1 = '';
  p.sesi = [];
  const e = susunDiorama(p);
  assert.match(e.mempelai[0].gambar, /(nadya|arka)\.webp$/);
  assert.ok(!e.adegan.includes('tanggal'));
  assert.equal(e.tanggal, '');
  assert.ok(!e.bab.some((b) => b.kunci === 'acara' || b.kunci === 'rsvp'));
});

test('kamera: hanya isi adegan yang dituju terbaca penuh, sisanya tersembunyi', () => {
  const lapis = susunLapisan(['sampul', 'mempelai', 'tanggal']);
  assert.equal(new Set(lapis.map((l) => l.id)).size, lapis.length);
  for (const i of [0, 1, 2]) {
    const isi = lapis.filter((l) => l.jenis === 'isi').map((l) => [l.adegan, pekat(l.jenis, l.z + i * JARAK)]);
    for (const [adegan, o] of isi) assert.equal(o, adegan === i ? 1 : 0, `adegan ${adegan} saat kamera di ${i}`);
  }
  assert.ok(lapis.every((l, i) => i === 0 || l.z > lapis[i - 1].z), 'urut dari yang terjauh');
  assert.ok(!lapis.some((l) => /NaN|undefined/.test(l.html)));
});

test('pegas kamera: teks tujuan terbaca cepat, tidak melewati adegan, dan mewarisi kecepatan jari', () => {
  const jalan = (v: number) => {
    const p = { x: 0, v };
    let terbaca = 0;
    let puncak = 0;
    for (let t = 1; t <= 90; t++) {
      langkahPegas(p, JARAK, 1 / 60, 9, 0.86);
      puncak = Math.max(puncak, p.x);
      if (!terbaca && pekat('isi', p.x - JARAK - 60) > 0.6) terbaca = t / 60;
    }
    return { terbaca, puncak, akhir: p.x };
  };
  const diam = jalan(0);
  const jentik = jalan(3000);
  assert.ok(diam.terbaca < 0.45, `terbaca ${diam.terbaca}`);
  assert.ok(jentik.terbaca < diam.terbaca);
  assert.ok(Math.abs(diam.akhir - JARAK) < 1 && jentik.puncak < JARAK + 120, `puncak ${jentik.puncak}`);
});

test('usapan: jentikan pendek dihitung, seretan yang dibalik dibatalkan', () => {
  assert.equal(arahLepas(20, 700), 1);
  assert.equal(arahLepas(-20, -700), -1);
  assert.equal(arahLepas(90, 0), 1);
  assert.equal(arahLepas(30, 0), 0);
  assert.equal(arahLepas(90, -200), 0);
});
