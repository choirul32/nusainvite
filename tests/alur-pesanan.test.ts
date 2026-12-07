import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkanDb } from './bantu.ts';
import { daftarPesanan, ringkasPesanan } from '../lib/pesanan-dasbor.ts';
import { buatPesanan, tandaiLunas } from '../lib/pesanan.ts';
import { terbitkan } from '../lib/acara.ts';

const { pg, db } = await siapkanDb();

async function siapkan() {
  await pg.exec(`truncate audit, orders, event_sessions, members, guests, rsvp, checkins, projects restart identity cascade`);
  await db.query(`insert into templates (kode, nama, harga, aktif) values ('boarding-pass','Boarding Pass',49000,true) on conflict (kode) do nothing`);
}

/* Alur yang diminta: klien pesan di bot → admin lihat di dashboard → tandai lunas →
   undangan muncul dengan template pilihan klien → bisa diisi admin. */

test('pesanan dari bot muncul di dashboard dengan template pilihannya', async () => {
  await siapkan();
  const h = await buatPesanan(db, { tgId: 536847032, nama: 'Choirul', kodeTemplate: 'boarding-pass' });
  assert.ok(h.ok);

  const baris = await daftarPesanan(db);
  assert.equal(baris.length, 1);
  assert.equal(baris[0].status, 'menunggu_bayar');
  assert.equal(baris[0].templateKode, 'boarding-pass');
  assert.equal(baris[0].projectId, null, 'belum ada acara sebelum lunas');
  assert.equal((await ringkasPesanan(db)).menungguBayar, 1);
});

test('tandai lunas membuat acara dengan template yang sama', async () => {
  await siapkan();
  await buatPesanan(db, { tgId: 536847032, nama: 'Choirul', kodeTemplate: 'boarding-pass' });
  const [o] = await db.query<{ kode: string }>(`select kode from orders limit 1`);

  const h = await tandaiLunas(db, o.kode, 900);
  assert.ok(h.ok);
  if (!h.ok) return;

  const [p] = await db.query<{ template_kode: string; draft_config: { tema?: string } }>(
    `select template_kode, draft_config from projects where id = $1`, [h.projectId],
  );
  assert.equal(p.template_kode, 'boarding-pass', 'template klien ikut ke proyek');
  assert.equal(p.draft_config.tema, 'boarding-pass');
});

test('admin bisa menerbitkan walau klien belum menyetujui pratinjau', async () => {
  await siapkan();
  await buatPesanan(db, { tgId: 536847032, nama: 'Choirul', kodeTemplate: 'boarding-pass' });
  const [o] = await db.query<{ kode: string }>(`select kode from orders limit 1`);
  const h = await tandaiLunas(db, o.kode, 900);
  assert.ok(h.ok);
  if (!h.ok) return;

  await db.query(
    `update projects set draft_config = draft_config || '{"nama1":"Rani","nama2":"Dimas"}'::jsonb where id = $1`,
    [h.projectId],
  );
  await db.query(`insert into event_sessions (project_id, nama, mulai) values ($1, 'Akad', '2027-02-20T02:00:00Z')`, [h.projectId]);

  const tolak = await terbitkan(db, h.projectId);
  assert.equal(tolak.ok, false, 'tanpa opsi admin, setujui klien tetap wajib');
  assert.match((tolak as { alasan: string }).alasan, /belum menyetujui/);

  const terbit = await terbitkan(db, h.projectId, { olehAdmin: true });
  assert.equal(terbit.ok, true, 'admin boleh menerbitkan atas nama klien');
  const [p] = await db.query<{ published_at: string | null }>(`select published_at::text from projects where id = $1`, [h.projectId]);
  assert.ok(p.published_at);
});
