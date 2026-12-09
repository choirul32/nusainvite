import test from 'node:test';
import assert from 'node:assert/strict';
import { buatKunciTamu, bacaKunciTamu, tokenDariKunci } from '../lib/kunci-tamu.ts';
import { siapkanDb } from './bantu.ts';

test('kunci bertanda tangan bisa dibaca kembali', () => {
  const kunci = buatKunciTamu(12, '34');
  assert.match(kunci, /^~v1\.12\.34\./);
  assert.deepEqual(bacaKunciTamu(kunci), { projectId: 12, guestId: '34' });
});

test('kunci yang diubah atau milik tamu lain ditolak', () => {
  const kunci = buatKunciTamu(12, '34');
  const rusak = kunci.slice(0, -1) + (kunci.endsWith('A') ? 'B' : 'A');
  assert.equal(bacaKunciTamu(rusak), null);
  assert.equal(bacaKunciTamu('~v1.12.35.' + kunci.split('.').pop()), null);
  assert.equal(bacaKunciTamu('tokenbiasa'), null);
});

test('tokenDariKunci hanya mengembalikan token tamu pada project yang benar', async () => {
  const { pg, db } = await siapkanDb();
  await pg.exec(`truncate guests, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id) values (1, 1)`);
  const token = 't'.repeat(40);
  await db.query(`insert into guests (id, project_id, nama, token) values (7, 1, 'Budi', $1)`, [token]);

  assert.equal(await tokenDariKunci(db, buatKunciTamu(1, 7)), token);
  assert.equal(await tokenDariKunci(db, buatKunciTamu(2, 7)), null);
  assert.equal(await tokenDariKunci(db, buatKunciTamu(1, 8)), null);
});
