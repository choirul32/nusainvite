import test from 'node:test';
import assert from 'node:assert/strict';
import { terbitkan, ambilAcara, simpanDraft, tambahSesi } from '../lib/acara.ts';
import { terbitkanDanSapuMusik } from '../lib/terbit.ts';
import { hashDraft } from '../lib/persetujuan.ts';

/* Fase 1.6: penerbitan. Syarat baru yang dikunci di sini: slug wajib, masa aktif 12 bulan
   dihitung sekali, dan undangan yang sudah diarsipkan tidak bisa diterbitkan ulang. */

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

async function siapkan(opsi: { slug?: string | null; arsip?: boolean; lunas?: boolean; setuju?: boolean } = {}) {
  const { slug = 'rani-dimas', arsip = false, lunas = true, setuju = true } = opsi;
  await pg.exec(`truncate ucapan, revisi, rsvp, checkins, audit, guests, event_sessions, members, orders, projects restart identity cascade`);
  await db.query(
    `insert into projects (id, owner_tg_id, slug, draft_config, diarsip_pada)
     values (1, 0, $1, '{"nama1":"Rani","nama2":"Dimas"}'::jsonb, $2)`,
    [slug, arsip ? new Date().toISOString() : null],
  );
  await db.query(`insert into event_sessions (project_id, nama, mulai) values (1, 'Akad', '2027-01-22T03:00:00Z')`);
  if (lunas) {
    await db.query(
      `insert into orders (project_id, kode, harga, status) values (1, 'NI-AAAAA', 49000, 'lunas')`,
    );
  } else {
    await db.query(
      `insert into orders (project_id, kode, harga, status) values (1, 'NI-AAAAA', 49000, 'menunggu_bayar')`,
    );
  }
  if (setuju) {
    await db.query(`update projects set setuju_hash = $2 where id = $1`, [1, await hashDraft(db, 1)]);
  }
  await pg.exec(`select setval(pg_get_serial_sequence('projects','id'), 1)`);
}

test('proyek tanpa slug mendapat slug otomatis saat terbit', async () => {
  await siapkan({ slug: null });
  assert.deepEqual(await terbitkan(db, 1), { ok: true });
  const [p] = await db.query<{ slug: string }>(`select slug from projects where id = 1`);
  assert.equal(p.slug, 'rani-dimas', 'slug diambil dari nama draft');
});

test('terbit pertama mengisi expires_at ± 12 bulan', async () => {
  await siapkan();
  assert.deepEqual(await terbitkan(db, 1), { ok: true });
  const [p] = await db.query<{ expires_at: string; published_at: string }>(
    `select expires_at::text, published_at::text from projects where id = 1`,
  );
  const bulan = (new Date(p.expires_at).getTime() - Date.now()) / (30 * 86400_000);
  assert.ok(bulan > 11.5 && bulan < 12.5, `dapat ${bulan} bulan`);
  assert.ok(p.published_at);
});

test('terbit ulang tidak memperpanjang expires_at', async () => {
  await siapkan();
  await terbitkan(db, 1);
  const [a] = await db.query<{ expires_at: string }>(`select expires_at::text from projects where id = 1`);

  await simpanDraft(db, 1, { nama1: 'Rani B', nama2: 'Dimas' });
  await tambahSesi(db, 1, { nama: 'Resepsi', mulai: '2027-01-22 18:00' });
  await db.query(`update projects set setuju_hash = $2 where id = $1`, [1, await hashDraft(db, 1)]);
  assert.deepEqual(await terbitkan(db, 1), { ok: true });

  const [b] = await db.query<{ expires_at: string }>(`select expires_at::text from projects where id = 1`);
  assert.equal(b.expires_at, a.expires_at);
});

test('undangan yang sudah diarsipkan tidak bisa diterbitkan lagi', async () => {
  await siapkan({ arsip: true });
  const h = await terbitkan(db, 1);
  assert.equal(h.ok, false);
  assert.match((h as { alasan: string }).alasan, /diarsipkan/);
});

test('order belum lunas tetap menjadi penghalang pertama', async () => {
  await siapkan({ lunas: false });
  const h = await terbitkan(db, 1);
  assert.equal(h.ok, false);
  assert.match((h as { alasan: string }).alasan, /belum lunas/);
});

test('persetujuan klien tetap wajib', async () => {
  await siapkan({ setuju: false });
  const h = await terbitkan(db, 1);
  assert.equal(h.ok, false);
  assert.match((h as { alasan: string }).alasan, /menyetujui/);
});

test('terbit menyalin draft dan audit tercatat', async () => {
  await siapkan();
  await simpanDraft(db, 1, { nama1: 'Rani C', nama2: 'Dimas' });
  await db.query(`update projects set setuju_hash = $2 where id = $1`, [1, await hashDraft(db, 1)]);
  assert.deepEqual(await terbitkan(db, 1), { ok: true });

  const a = await ambilAcara(db, 1);
  assert.equal(a?.terbit?.nama1, 'Rani C');
  const [audit] = await db.query<{ n: string }>(`select count(*)::text n from audit where aksi = 'acara.terbit'`);
  assert.equal(audit.n, '1');
});

test('terbitkanDanSapuMusik menghapus berkas versi terbit lama, termasuk QRIS', async () => {
  await siapkan();
  const lama = '1/0/11111111-1111-1111-1111-111111111111.jpg';
  const qrisLama = '1/0/22222222-2222-2222-2222-222222222222.jpg';
  const qrisBaru = '1/0/33333333-3333-3333-3333-333333333333.jpg';
  await db.query(
    `update projects set draft_config = $2::text::jsonb, published_config = $3::text::jsonb, published_at = now()
      where id = $1`,
    [
      1,
      JSON.stringify({ nama1: 'Rani', nama2: 'Dimas', galeri: [], qris_path: qrisBaru }),
      JSON.stringify({ nama1: 'Rani', nama2: 'Dimas', galeri: [lama], qris_path: qrisLama }),
    ],
  );
  await db.query(`update projects set setuju_hash = $2 where id = $1`, [1, await hashDraft(db, 1)]);

  const dihapus: string[] = [];
  const h = await terbitkanDanSapuMusik(db, 1, async (p) => { dihapus.push(p); return true; });
  assert.deepEqual(h, { ok: true });
  assert.ok(dihapus.includes(lama), 'foto galeri lama disapu');
  assert.ok(dihapus.includes(qrisLama), 'QRIS lama disapu');
  assert.ok(!dihapus.includes(qrisBaru), 'QRIS yang masih dipakai tidak dihapus');
});

test('terbitkanDanSapuMusik tidak menyapu apa pun bila terbit gagal', async () => {
  await siapkan({ setuju: false });
  const dihapus: string[] = [];
  const h = await terbitkanDanSapuMusik(db, 1, async (p) => { dihapus.push(p); return true; });
  assert.equal(h.ok, false);
  assert.deepEqual(dihapus, []);
});
