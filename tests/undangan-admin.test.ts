import test from 'node:test';
import assert from 'node:assert/strict';
import {
  slugDari, kodePesananBaru, buatUndangan, daftarUndanganAdmin, ambilUndanganAdmin,
  tandaiLunasUndangan, ringkasDasbor, HARGA,
} from '../lib/undangan-admin.ts';

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

async function siapkan() {
  await pg.exec(`truncate ucapan, revisi, rsvp, checkins, audit, guests, event_sessions, members, orders, projects restart identity cascade`);
}

test('slug dibersihkan dan menghindari kata terpakai', () => {
  assert.equal(slugDari('Rani', 'Dimas', () => 'abcd'), 'rani-dimas');
  assert.equal(slugDari('Rani, S.Pd', 'Dimas & Co', () => 'abcd'), 'rani-s-pd-dimas-co');
  assert.equal(slugDari('Admin', 'App', () => 'abcd'), 'admin-app');
  assert.equal(slugDari('', '', () => 'abcd'), 'undangan');
  assert.equal(slugDari('App', '', () => 'abcd'), 'app-abcd');
  assert.equal(slugDari('Api', 'C', () => 'abcd'), 'api-c', 'slug gabungan tidak bentrok dengan route');
  assert.equal(slugDari('Dasbor', '', () => 'abcd'), 'dasbor-abcd');
});

test('slug aksen dinormalisasi jadi huruf latin biasa', () => {
  assert.equal(slugDari('José', 'Renée', () => 'abcd'), 'jose-renee');
});

test('kode pesanan berawalan NI- dan pendek', () => {
  const k = kodePesananBaru();
  assert.match(k, /^NI-[A-Z2-9]{5}$/);
  assert.match(kodePesananBaru(() => Buffer.alloc(5)), /^NI-/);
});

test('buatUndangan membuat project + order menunggu bayar Rp49.000', async () => {
  await siapkan();
  const h = await buatUndangan(db, { nama1: 'Rani', nama2: 'Dimas', klienNama: 'Rani', templateKode: 'boarding-pass' });
  assert.equal(h.ok, true);
  if (!h.ok) return;

  const [p] = await db.query<{ slug: string; template_kode: string; draft_config: string }>(
    `select slug, template_kode, draft_config::text from projects where id = $1`, [h.projectId],
  );
  assert.equal(p.slug, h.slug);
  assert.equal(p.template_kode, 'boarding-pass');
  assert.deepEqual(JSON.parse(p.draft_config), { nama1: 'Rani', nama2: 'Dimas', tema: 'boarding-pass', tagline: 'The Wedding of' });

  const [o] = await db.query<{ status: string; harga: number; kode: string; nama: string }>(
    `select status, harga, kode, nama from orders where project_id = $1`, [h.projectId],
  );
  assert.equal(o.status, 'menunggu_bayar');
  assert.equal(Number(o.harga), HARGA);
  assert.equal(o.kode, h.kode);
  assert.equal(o.nama, 'Rani');
});

test('dua undangan dengan nama sama mendapat slug berbeda', async () => {
  await siapkan();
  const a = await buatUndangan(db, { nama1: 'Rani', nama2: 'Dimas', klienNama: 'A' });
  const b = await buatUndangan(db, { nama1: 'Rani', nama2: 'Dimas', klienNama: 'B' });
  assert.equal(a.ok && b.ok, true);
  assert.notEqual(a.ok && a.slug, b.ok && b.slug);
});

test('input wajib dan template tak dikenal ditolak', async () => {
  await siapkan();
  assert.match((await buatUndangan(db, { nama1: '', nama2: 'Dimas', klienNama: 'X' }) as { alasan: string }).alasan, /mempelai/);
  assert.match((await buatUndangan(db, { nama1: 'Rani', nama2: 'Dimas', klienNama: '' }) as { alasan: string }).alasan, /klien/);
  assert.match(
    (await buatUndangan(db, { nama1: 'Rani', nama2: 'Dimas', klienNama: 'X', templateKode: 'tidak-ada' }) as { alasan: string }).alasan,
    /Template/,
  );
});

test('daftarUndanganAdmin membawa status order dan nama klien', async () => {
  await siapkan();
  const h = await buatUndangan(db, { nama1: 'Rani', nama2: 'Dimas', klienNama: 'Rani P' });
  assert.equal(h.ok, true);
  const semua = await daftarUndanganAdmin(db);
  assert.equal(semua.length, 1);
  assert.equal(semua[0].nama1, 'Rani');
  assert.equal(semua[0].klienNama, 'Rani P');
  assert.equal(semua[0].orderStatus, 'menunggu_bayar');
  assert.equal(semua[0].publishedAt, null);
  assert.equal(semua[0].disetujui, false);
  const satu = await ambilUndanganAdmin(db, h.ok ? h.projectId : 0);
  assert.equal(satu?.projectId, h.ok ? h.projectId : 0);
  assert.equal(await ambilUndanganAdmin(db, 999), null);
});

test('tandaiLunasUndangan mengubah status dan menulis audit', async () => {
  await siapkan();
  const h = await buatUndangan(db, { nama1: 'Rani', nama2: 'Dimas', klienNama: 'Rani' });
  assert.equal(h.ok, true);
  if (!h.ok) return;
  const l = await tandaiLunasUndangan(db, h.projectId, '1');
  assert.equal(l.ok, true);
  const [o] = await db.query<{ status: string; dibayar_pada: string | null }>(
    `select status, dibayar_pada::text from orders where project_id = $1`, [h.projectId],
  );
  assert.equal(o.status, 'lunas');
  assert.ok(o.dibayar_pada);
  const [a] = await db.query<{ aksi: string }>(
    `select aksi from audit where project_id = $1 and aksi = 'pesanan.lunas'`, [h.projectId],
  );
  assert.ok(a);
  assert.match((await tandaiLunasUndangan(db, 999, '1') as { alasan: string }).alasan, /order/);
});

test('ringkasDasbor menghitung terbit, arsip, belum lunas, disetujui', async () => {
  await siapkan();
  const a = await buatUndangan(db, { nama1: 'A', nama2: 'B', klienNama: 'A' });
  const b = await buatUndangan(db, { nama1: 'C', nama2: 'D', klienNama: 'C' });
  const c = await buatUndangan(db, { nama1: 'E', nama2: 'F', klienNama: 'E' });
  assert.equal(a.ok && b.ok && c.ok, true);
  if (!a.ok || !b.ok || !c.ok) return;

  await db.query(`update projects set published_at = now() where id = $1`, [a.projectId]);
  await db.query(`update projects set published_at = now(), diarsip_pada = now() where id = $1`, [b.projectId]);
  await db.query(`update projects set setuju_hash = 'x' where id = $1`, [c.projectId]);
  await tandaiLunasUndangan(db, c.projectId, '1');

  const r = await ringkasDasbor(db);
  assert.equal(r.totalUndangan, 3);
  assert.equal(r.terbit, 1);
  assert.equal(r.arsip, 1);
  assert.equal(r.belumLunas, 2);
  assert.equal(r.disetujui, 1);
});
