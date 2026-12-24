import test from 'node:test';
import assert from 'node:assert/strict';
import { jadiBalik, kemajuan, lajuJari, lebarTeks, lipatan, suratUtama, ukurNama } from '../app/(publik)/u/_template/sampul-majalah/lipat.ts';
import { kataUndangan, kunciSel, MAKS_KOLOM, selIsian, susunTekaTeki } from '../app/(publik)/u/_template/sampul-majalah/teka-teki.ts';
import { gumpalanTerbesar, kotakOrang, RASIO_POTONG, rasioPotong, ukuranModel } from '../lib/potong-foto.ts';
import { rakitIsi } from '../lib/isi.ts';
import { susunAcara } from '../lib/undangan.ts';

test('lipatan: rata di awal, garis lipat sampai ke tepi kiri di akhir, tegak di kedua ujung', () => {
  assert.equal(lipatan(0, 400, 800).x, 400);
  assert.equal(lipatan(1, 400, 800).x, 0);
  assert.ok(lipatan(1, 400, 800).k < 0.001 && lipatan(0.5, 400, 800).k > 20);
  assert.equal(lipatan(-3, 400, 800).x, 400);
});

test('geseran: arah yang salah tidak membalik, sentakan balik membatalkan', () => {
  assert.equal(kemajuan(50, 400, true), 0);
  assert.equal(kemajuan(-50, 400, false), 1);
  assert.ok(kemajuan(-260, 400, true) === 0.5);
  assert.equal(jadiBalik(-120, 0, 400, true), true);
  assert.equal(jadiBalik(-40, 0, 400, true), false);
  assert.equal(jadiBalik(-40, -0.9, 400, true), true);
  assert.equal(jadiBalik(-200, 0.9, 400, true), false);
  assert.equal(jadiBalik(120, 0, 400, false), true);
  assert.equal(lajuJari([[0, 300], [1, 290]], 1), -10 / 30);
  assert.equal(lajuJari([[0, 300], [40, 200]], 400), 0);
});

test('nama sampul: selalu muat, "&" tidak terpisah dari namanya', () => {
  for (const n of ['Ayu', 'Rani', 'Christabella Maharani', '& Muhammad Alexandrian', 'Keluarga Besar Bapak Prof. Dr. H. Suryanto Wijaya, M.Sc.', '']) {
    const { baris, ukuran } = ukurNama(n, 35, 4);
    for (const b of baris) assert.ok(lebarTeks(b) * ukuran <= 92.5, `${b} ${ukuran}`);
    assert.ok(!baris.includes('&'));
  }
  assert.deepEqual(ukurNama('Christabella Maharani').baris, ['Christabella', 'Maharani']);
});

test('surat utama: terpanjang dari 10 terbaru, hanya bila surat cukup', () => {
  const d = Array.from({ length: 14 }, (_, i) => ({ pesan: 'x'.repeat(i + 1) }));
  assert.equal(suratUtama(d)?.pesan.length, 10);
  assert.equal(suratUtama(d.slice(0, 2)), null);
});

test('teka-teki: huruf di persilangan sama, muat di kisi, petunjuk acara sesuai urutannya', () => {
  for (const [nama1, nama2, sesi] of [['Rani', 'Dimas', ['Akad nikah', 'Resepsi']], ['Christabella', 'Muhammad Al', ['Akad', 'Resepsi']], ['李', 'Zq', []]] as [string, string, string[]][]) {
    const t = susunTekaTeki(kataUndangan({ nama1, nama2, tanggal: 'Minggu, 20 Juni 2027', sesi }));
    assert.ok(t && t.isian.length >= 4);
    const peta = new Map<string, string>();
    for (const w of t.isian) for (const s of selIsian(w)) {
      assert.ok(s.x >= 0 && s.x < t.kolom && s.y >= 0 && s.y < t.baris && t.kolom <= MAKS_KOLOM);
      assert.equal(peta.get(kunciSel(s.x, s.y)) ?? s.huruf, s.huruf);
      peta.set(kunciSel(s.x, s.y), s.huruf);
    }
  }
  const k = kataUndangan({ nama1: 'A', nama2: 'B', tanggal: '', sesi: ['Akad nikah', 'Resepsi'] });
  assert.equal(k.find((x) => x.kata === 'Resepsi')?.petunjuk, 'Acara kedua kami');
  assert.equal(susunTekaTeki([]), null);
});

test('potong foto: ukuran model kelipatan 32, benda terpisah dibuang, badan dipangkas', () => {
  for (const [l, t] of [[790, 1200], [4000, 500], [100, 100]]) for (const v of ukuranModel(l, t)) assert.ok(v % 32 === 0 && v >= 32 && v <= 1024);
  const [l, t] = [60, 200];
  const a = new Float32Array(l * t);
  for (let y = 20; y < 190; y++) for (let x = 10; x < 40; x++) a[y * l + x] = 1;
  for (let y = 5; y < 9; y++) for (let x = 54; x < 58; x++) a[y * l + x] = 1;
  const g = gumpalanTerbesar(a, l, t);
  assert.equal(g[6 * l + 55], 0);
  assert.equal(g[100 * l + 20], 1);
  const k = kotakOrang(g, l, t, 0.35);
  assert.deepEqual(k, { x: 10, y: 20, l: 30, t: Math.round(30 * RASIO_POTONG) });
  assert.equal(kotakOrang(g, l, t, 0.35, rasioPotong('lampung-pepadun'))?.t, Math.round(30 * 2.3));
  assert.equal(rasioPotong('sampul-majalah'), RASIO_POTONG);
  assert.equal(kotakOrang(new Float32Array(l * t), l, t, 0.35), null);
});

test('foto mempelai diganti atau dihapus: potongan lamanya ikut dibuang, kecuali ada potongan baru', () => {
  const lama = { m1: '1/0/a.jpg', p1: '1/0/p.webp', p2: '1/0/q.webp' };
  const ganti = rakitIsi(new FormData(), [], null, { lama, baru: { m1: '1/0/b.jpg' } });
  assert.ok(ganti.ok && ganti.hapus.includes('potong_mempelai1') && ganti.dibuang.includes('1/0/p.webp') && !ganti.dibuang.includes('1/0/q.webp'));
  const f = new FormData();
  f.set('hapus_m1', '1');
  const hapus = rakitIsi(f, [], null, { lama, baru: {} });
  assert.ok(hapus.ok && hapus.hapus.includes('potong_mempelai1'));
  const baru = rakitIsi(new FormData(), [], null, { lama, baru: { m1: '1/0/b.jpg', p1: '1/0/c.webp' } });
  assert.ok(baru.ok && baru.set.potong_mempelai1 === '1/0/c.webp' && !baru.hapus.includes('potong_mempelai1'));
  assert.equal(susunAcara({ potong_mempelai1: 'x' }).potongMempelai1, 'x');
});
