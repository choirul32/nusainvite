import test from 'node:test';
import assert from 'node:assert/strict';
import { adaPerubahanBelumTerbit, ambilAcara, simpanDraft } from '../lib/acara.ts';

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

/* Undangan terbit membaca published_config, sedangkan dashboard menulis draft_config.
   Selisih keduanya adalah penyebab isian baru "tidak muncul" di halaman tamu; helper
   ini yang membuat dashboard bisa memberi tahu pemiliknya. */

async function siapkan(draft: string, terbit: string | null) {
  await pg.exec(`truncate audit, event_sessions, projects restart identity cascade`);
  await db.query(
    `insert into projects (id, owner_tg_id, slug, draft_config, published_config, published_at)
     values (1, 900, 'rani-dimas', $1::text::jsonb, $2::text::jsonb, $3)`,
    [draft, terbit, terbit ? new Date().toISOString() : null],
  );
}

const lengkap = JSON.stringify({
  nama1: 'Rani', nama2: 'Dimas',
  mempelai1: { nama: 'Rani Anggraini, S.Pd.', ortu: 'Putri Bapak Sutrisno', ig: '@rani' },
  quote_teks: 'QS. Ar-Rum: 21', tagline: 'The Wedding of',
});

test('belum terbit: tidak ada yang dianggap tertunda', async () => {
  await siapkan(lengkap, null);
  const a = await ambilAcara(db, 1);
  assert.equal(adaPerubahanBelumTerbit(a!), false);
});

test('draft sama dengan versi terbit: tidak ada perubahan tertunda', async () => {
  await siapkan(lengkap, lengkap);
  const a = await ambilAcara(db, 1);
  assert.equal(adaPerubahanBelumTerbit(a!), false);
});

test('urutan kunci berbeda tidak dianggap perubahan', async () => {
  const a1 = JSON.stringify({ nama1: 'Rani', nama2: 'Dimas', tagline: 'The Wedding of' });
  const a2 = JSON.stringify({ tagline: 'The Wedding of', nama2: 'Dimas', nama1: 'Rani' });
  await siapkan(a1, a2);
  assert.equal(adaPerubahanBelumTerbit((await ambilAcara(db, 1))!), false);
});

test('isian baru di draft terdeteksi belum terbit', async () => {
  /* Kondisi nyata yang dilaporkan: nama lengkap, orang tua, dan kutipan sudah
     disimpan, tetapi versi terbit masih snapshot lama (hanya nama pasangan). */
  await siapkan(lengkap, JSON.stringify({ nama1: 'Rani', nama2: 'Dimas' }));
  assert.equal(adaPerubahanBelumTerbit((await ambilAcara(db, 1))!), true);
});

test('menyimpan draft lalu menerbitkan menghapus status tertunda', async () => {
  await siapkan(lengkap, JSON.stringify({ nama1: 'Rani', nama2: 'Dimas' }));
  assert.equal(adaPerubahanBelumTerbit((await ambilAcara(db, 1))!), true);
  await simpanDraft(db, 1, { nama1: 'Rani', nama2: 'Dimas' });
  await db.query(`update projects set published_config = draft_config, published_at = now() where id = 1`);
  assert.equal(adaPerubahanBelumTerbit((await ambilAcara(db, 1))!), false);
});
