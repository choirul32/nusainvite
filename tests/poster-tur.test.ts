import test from 'node:test';
import assert from 'node:assert/strict';
import { barisNama, gayaStiker, rentang, tarik, tintaHitam, tintaMerah, ukuranNama } from '../app/(publik)/u/_template/poster-tur/cetak.ts';

test('nama dipecah menjadi baris pendek tanpa memotong kata', () => {
  assert.deepEqual(barisNama('Rani'), ['Rani']);
  assert.deepEqual(barisNama('Muhammad Rizky'), ['Muhammad', 'Rizky']);
  assert.deepEqual(barisNama('Siti Nur Aisyah'), ['Siti Nur', 'Aisyah']);
  assert.deepEqual(barisNama('Kusumawardhani Ayu Dewi'), ['Kusumawardhani', 'Ayu Dewi']);
  assert.deepEqual(barisNama('   '), ['Mempelai']);
  assert.deepEqual(ukuranNama(['Rani'], ['Dimas']), { lebar: 3.31, baris: 2 });
});

test('rentang membuang ujung histogram dan aman untuk foto polos', () => {
  const h = new Array(256).fill(0);
  h[0] = 1; h[60] = 500; h[180] = 500; h[255] = 1;
  assert.deepEqual(rentang(h), [60, 180]);
  assert.deepEqual(rentang(new Array(256).fill(0).map((_, i) => (i === 90 ? 100 : 0))), [0, 255]);
});

test('kertas tetap bersih, hitam hanya di bagian gelap', () => {
  assert.equal(tintaMerah(0), 0);
  assert.equal(tintaMerah(1), 1);
  assert.equal(tintaHitam(0.45), 0);
  assert.equal(tintaHitam(1), 1);
});

test('rakel hanya bergerak maju dan berhenti di ujung', () => {
  assert.equal(tarik(0, 0, 50, 100), 0.5);
  assert.equal(tarik(0.5, 0, 20, 100), 0.5);
  assert.equal(tarik(0.5, 0.5, 900, 100), 1);
});

test('gaya stiker tetap untuk id yang sama', () => {
  for (const id of ['1', 'a7f3', 'lokal-1766']) {
    const g = gayaStiker(id);
    assert.deepEqual(g, gayaStiker(id));
    assert.ok(g.rupa >= 0 && g.rupa < 4 && Math.abs(g.miring) <= 4);
  }
});
