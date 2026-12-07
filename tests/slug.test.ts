import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkanDb } from './bantu.ts';
import { slugDari, slugUnik, pastikanSlug, segarkanSlug, bersihkan } from '../lib/slug.ts';
import { simpanDraft } from '../lib/acara.ts';

const { pg, db } = await siapkanDb();

async function siapkan() {
  await pg.exec(`truncate audit, orders, event_sessions, members, projects restart identity cascade`);
}

test('bersihkan & slugDari: huruf, tanda baca, kata terpakai', () => {
  assert.equal(bersihkan('Rani, S.Pd'), 'rani-s-pd');
  assert.equal(slugDari('Rani', 'Dimas', () => 'abcd'), 'rani-dimas');
  assert.equal(slugDari('', '', () => 'abcd'), 'undangan');
  assert.equal(slugDari('App', '', () => 'abcd'), 'app-abcd', 'bentrok route diberi akhiran');
  assert.equal(slugDari('S', '', () => 'abcd'), 'undangan-abcd', 'terlalu pendek');
});

test('slugUnik menghindari slug proyek lain, tapi boleh sama dengan diri sendiri', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id, slug) values (1, 900, 'rani-dimas')`);
  assert.notEqual(await slugUnik(db, 'Rani', 'Dimas'), 'rani-dimas');
  assert.equal(await slugUnik(db, 'Rani', 'Dimas', 1), 'rani-dimas');
  assert.equal(await slugUnik(db, 'Budi', 'Ani'), 'budi-ani');
});

test('pastikanSlug mengisi proyek lama dari nama draft dan idempoten', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id, draft_config) values (1, 900, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb)`);
  assert.equal(await pastikanSlug(db, 1), 'rani-dimas');
  assert.equal(await pastikanSlug(db, 1), 'rani-dimas', 'tidak berubah saat dipanggil lagi');
  const [p] = await db.query<{ slug: string }>(`select slug from projects where id = 1`);
  assert.equal(p.slug, 'rani-dimas');
});

test('pastikanSlug tanpa nama memakai slug netral, bukan null', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id) values (1, 900)`);
  const slug = await pastikanSlug(db, 1);
  assert.equal(slug, 'undangan');
});

test('segarkanSlug: ikut nama sebelum terbit, beku setelah terbit', async () => {
  await siapkan();
  await db.query(`insert into projects (id, owner_tg_id, draft_config, slug) values (1, 900, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, 'rani-dimas')`);

  await simpanDraft(db, 1, { nama1: 'Rani', nama2: 'Wijaya' });
  assert.equal((await db.query<{ slug: string }>(`select slug from projects where id = 1`))[0].slug, 'rani-wijaya');

  await db.query(`update projects set published_at = now() where id = 1`);
  await simpanDraft(db, 1, { nama1: 'Rani', nama2: 'Kurnia' });
  assert.equal((await db.query<{ slug: string }>(`select slug from projects where id = 1`))[0].slug, 'rani-wijaya', 'slug terbit tidak berubah');
  assert.equal(await segarkanSlug(db, 1), 'rani-wijaya');
});
