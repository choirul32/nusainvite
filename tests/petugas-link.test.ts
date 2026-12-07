import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkanDb } from './bantu.ts';
import { buatPetugasLink, cabutPetugasLink, daftarPetugasLink, aksesPetugas, tautanPetugas, tokenBaru } from '../lib/petugas-link.ts';

const { pg, db } = await siapkanDb();

async function siapkan() {
  await pg.exec(`truncate checkins, rsvp, event_sessions, guests, petugas_link, audit, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id, slug) values (1, 900, 'rani-dimas')`);
}

test('buat link petugas: tersimpan, token panjang, masuk daftar', async () => {
  await siapkan();
  const h = await buatPetugasLink(db, { projectId: 1, nama: '  Rio  ' });
  assert.ok(h.ok);
  if (!h.ok) return;
  assert.equal(h.petugas.nama, 'Rio');
  assert.match(h.petugas.token, /^[A-Za-z0-9_-]{32,64}$/);
  const daftar = await daftarPetugasLink(db, 1);
  assert.equal(daftar.length, 1);
  assert.equal(daftar[0].nama, 'Rio');
});

test('nama kosong ditolak, proyek tak ada ditolak', async () => {
  await siapkan();
  assert.equal((await buatPetugasLink(db, { projectId: 1, nama: '   ' })).ok, false);
  assert.equal((await buatPetugasLink(db, { projectId: 99, nama: 'Rio' })).ok, false);
});

test('akses link menandai dibuka sekali; link yang dicabut langsung mati', async () => {
  await siapkan();
  const h = await buatPetugasLink(db, { projectId: 1, nama: 'Rio' });
  assert.ok(h.ok);
  if (!h.ok) return;

  const a1 = await aksesPetugas(db, h.petugas.token);
  assert.ok(a1);
  assert.equal(a1!.projectId, 1);
  assert.equal(a1!.nama, 'Rio');
  assert.equal(a1!.slug, 'rani-dimas');
  const [baris] = await db.query<{ dibuka_pada: string | null }>(`select dibuka_pada::text from petugas_link where id = $1`, [h.petugas.id]);
  assert.ok(baris.dibuka_pada, 'dibuka_pada terisi saat pertama dipakai');

  assert.equal(await cabutPetugasLink(db, 1, h.petugas.id), true);
  assert.equal(await aksesPetugas(db, h.petugas.token), null);
  assert.equal((await daftarPetugasLink(db, 1)).length, 0);
});

test('token ngawur / terlalu pendek tidak pernah cocok', async () => {
  await siapkan();
  assert.equal(await aksesPetugas(db, 'pendek'), null);
  assert.equal(await aksesPetugas(db, 'x'.repeat(200)), null);
  assert.match(tautanPetugas('https://x.test/', 'a-b', tokenBaru()), /^https:\/\/x\.test\/a-b\/s\//);
  assert.match(tautanPetugas('https://x.test', null, 'tok'), /^https:\/\/x\.test\/s\/tok$/);
});
