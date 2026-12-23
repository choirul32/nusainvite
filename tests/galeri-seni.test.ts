import test from 'node:test';
import assert from 'node:assert/strict';
import { BARIS, ketemu, KOLOM, potong, sinari } from '../app/(publik)/u/_template/galeri-seni/senter.ts';
import { propsDemoGaleri } from '../app/(publik)/u/_template/galeri-seni/demo.ts';
import { bacaLukisan, jalurGoresan, MAKS_LUKISAN, tulisLukisan, type Goresan } from '../lib/lukisan.ts';
import { daftarUcapan, daftarUcapanAdmin, tambahUcapan } from '../lib/ucapan.ts';
import { siapkanDb } from './bantu.ts';

test('lampu menyala setelah sebagian besar lukisan tersinari, bukan dari satu titik', () => {
  const k = { x: 100, y: 100, l: 200, t: 260 };
  const kena = sinari(new Set(), k, 200, 230, 86);
  assert.ok(kena.size > 0 && !ketemu(kena));
  sinari(kena, k, 150, 150, 86);
  sinari(kena, k, 250, 310, 86);
  assert.ok(ketemu(kena));
  assert.equal(sinari(new Set(), k, 200, 230, 999).size, KOLOM * BARIS);
  assert.equal(sinari(new Set(), k, 900, 900, 86).size, 0);
});

test('potongan foto selalu di dalam gambar', () => {
  assert.deepEqual(potong(1200, 800, 300, 400), [300, 0, 600, 800]);
  assert.deepEqual(potong(600, 1200, 300, 400), [0, 120, 600, 800]);
});

test('lukisan: format bolak-balik, titik di luar bidang dijepit, nilai aneh ditolak', () => {
  const g: Goresan[] = [{ warna: 'a', titik: [[0, 0], [400, 300]] }, { warna: 'f', titik: [[12, 7]] }];
  assert.deepEqual(bacaLukisan(tulisLukisan(g)), g);
  assert.deepEqual(bacaLukisan(tulisLukisan([{ warna: 'b', titik: [[-9, 999]] }])), [{ warna: 'b', titik: [[0, 300]] }]);
  for (const v of [null, '', 'a', 'z0000', 'a000', 'azzzz', 'a0000.', '<b>0000', `a${'0000'.repeat(MAKS_LUKISAN / 4)}`]) assert.equal(bacaLukisan(v), null);
  assert.equal(jalurGoresan([[5, 6]]), 'M5 6h.01');
  for (const u of propsDemoGaleri().ucapan) if (u.lukisan) assert.ok(bacaLukisan(u.lukisan));
});

test('lukisan tersimpan bersama ucapan; yang tidak sah diabaikan tanpa menggagalkan ucapan', async () => {
  const { pg, db } = await siapkanDb();
  await db.query(`insert into projects (id, owner_tg_id, draft_config) values (1, 0, '{}'::jsonb)`);
  await tambahUcapan(db, { projectId: 1, nama: 'Budi', pesan: 'Satu', lukisan: 'a00000101.b0202' });
  assert.equal((await tambahUcapan(db, { projectId: 1, nama: 'Sari', pesan: 'Dua', lukisan: 'a<svg>' })).ok, true);
  for (const daftar of [daftarUcapan, daftarUcapanAdmin]) {
    assert.deepEqual(Object.fromEntries((await daftar(db, 1)).map((u) => [u.nama, u.lukisan])), { Budi: 'a00000101.b0202', Sari: null });
  }
  await assert.rejects(pg.exec(`update ucapan set lukisan = 'x"' where nama = 'Budi'`));
});
