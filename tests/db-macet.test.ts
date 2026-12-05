import test from 'node:test';
import assert from 'node:assert/strict';
import { klienTahanMacet } from '../lib/db.ts';

/* Klien palsu: yang pertama macet selamanya (koneksi mati), berikutnya menjawab. */
function pabrik() {
  const dibuat: { macet: boolean; ditutup: boolean; dipanggil: string[] }[] = [];
  const buat = () => {
    const k = { macet: dibuat.length === 0, ditutup: false, dipanggil: [] as string[] };
    dibuat.push(k);
    return {
      unsafe(teks: string) {
        k.dipanggil.push(teks);
        return k.macet ? new Promise<never>(() => {}) : Promise.resolve([{ ok: 1 }]);
      },
      async end() { k.ditutup = true; },
    };
  };
  return { buat, dibuat };
}

test('query baca yang macet: koneksi diganti lalu diulang sekali dan berhasil', async () => {
  const p = pabrik();
  const db = klienTahanMacet(p.buat, 30);
  const r = await db.query('select 1 as ok');
  assert.deepEqual(r, [{ ok: 1 }]);
  assert.equal(p.dibuat.length, 2);
  assert.equal(p.dibuat[0].ditutup, true, 'klien macet ditutup');
});

test('query tulis yang macet tidak diulang, tapi query berikutnya memakai koneksi baru', async () => {
  const p = pabrik();
  const db = klienTahanMacet(p.buat, 30);
  await assert.rejects(db.query('insert into x values (1)'), /tidak menjawab/);
  assert.equal(p.dibuat[1].dipanggil.length, 0, 'insert tidak diulang');
  assert.deepEqual(await db.query('update x set a = 1'), [{ ok: 1 }]);
  assert.equal(p.dibuat.length, 2);
});

test('galat biasa dari database diteruskan tanpa mengganti koneksi', async () => {
  let dibuat = 0;
  const db = klienTahanMacet(() => {
    dibuat++;
    return { unsafe: () => Promise.reject(new Error('relation tidak ada')), end: async () => {} };
  }, 30);
  await assert.rejects(db.query('select * from hilang'), /relation tidak ada/);
  assert.equal(dibuat, 1);
});
