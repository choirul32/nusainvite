import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { hitungLangkah, hitungMundur, statusAcara, wajibLengkap, tautanBagian, type FaktaAcara } from '../lib/langkah-acara.ts';
import { aksiBerikutnya, daftarBeranda } from '../lib/beranda.ts';
import { prosesPesananAdmin, type BotDeps } from '../lib/bot.ts';

const KINI = new Date('2027-01-10T05:00:00Z'); // 10 Jan 12.00 WIB
const dasar: FaktaAcara = { nama1: 'Rani', nama2: 'Dimas', sesi: [{ mulai: '2027-01-22T03:00:00Z' }], adaFoto: false, jumlahTamu: 3, status: 'belum', terbit: false };

test('hitung mundur memakai tanggal WIB', () => {
  assert.equal(hitungMundur([], KINI).label, 'Tanggal belum ada');
  assert.equal(hitungMundur([{ mulai: '2027-01-22T03:00:00Z' }], KINI).label, 'H-12');
  assert.equal(hitungMundur([{ mulai: '2027-01-10T16:30:00Z' }], KINI).label, 'Hari H', '23.30 WIB masih hari yang sama');
  assert.equal(hitungMundur([{ mulai: '2027-01-10T17:30:00Z' }], KINI).label, 'H-1', '00.30 WIB sudah besok');
  assert.equal(hitungMundur([{ mulai: '2027-01-09T03:00:00Z' }], KINI).label, 'Selesai');
  assert.equal(hitungMundur([{ mulai: '2027-01-09T03:00:00Z' }, { mulai: '2027-01-10T12:00:00Z' }], KINI).label, 'Hari H');
});

test('syarat wajib sebelum kirim pratinjau: nama, sesi, tamu', () => {
  assert.deepEqual(wajibLengkap(dasar), { ok: true, kurang: [] });
  const k = wajibLengkap({ ...dasar, nama2: '', sesi: [], jumlahTamu: 0 });
  assert.equal(k.ok, false);
  assert.deepEqual(k.kurang, ['nama kedua mempelai', 'minimal 1 sesi', 'minimal 1 tamu']);
});

test('langkah: yang wajib pertama belum selesai jadi "sekarang"; foto opsional tidak menghalangi', () => {
  const l = hitungLangkah(dasar, KINI);
  const keadaan = Object.fromEntries(l.map((x) => [x.kunci, x.keadaan]));
  assert.deepEqual(keadaan, { detail: 'selesai', isi: 'lewati', tamu: 'selesai', pratinjau: 'sekarang', setuju: 'nanti', terbit: 'nanti', hari: 'nanti' });
  const kosong = hitungLangkah({ ...dasar, sesi: [], jumlahTamu: 0 }, KINI);
  assert.equal(kosong.find((x) => x.keadaan === 'sekarang')!.kunci, 'detail');
  const terbit = hitungLangkah({ ...dasar, status: 'disetujui', terbit: true, adaFoto: true }, KINI);
  assert.equal(terbit.find((x) => x.keadaan === 'sekarang')!.kunci, 'hari');
});

test('status acara untuk lencana', () => {
  assert.equal(statusAcara({ ...dasar, jumlahTamu: 0 }, KINI).label, 'Data belum lengkap');
  assert.equal(statusAcara(dasar, KINI).label, 'Siap kirim pratinjau');
  assert.equal(statusAcara({ ...dasar, status: 'revisi' }, KINI).label, 'Klien minta revisi');
  assert.equal(statusAcara({ ...dasar, status: 'disetujui' }, KINI).label, 'Siap terbit');
  assert.equal(statusAcara({ ...dasar, status: 'disetujui', terbit: true }, KINI).label, 'Terbit');
  assert.equal(statusAcara({ ...dasar, terbit: true, sesi: [{ mulai: '2027-01-01T03:00:00Z' }] }, KINI).label, 'Selesai');
});

test('tautan bagian', () => {
  assert.equal(tautanBagian('acara:terbit'), '/app?tab=acara#b=terbit');
  assert.equal(tautanBagian('tamu'), '/app?tab=tamu');
});

test('aksi berikutnya diprioritaskan: revisi > siap terbit > hari H dekat > data kurang', () => {
  assert.equal(aksiBerikutnya({ ...dasar, status: 'revisi' }, KINI).prioritas, 0);
  assert.equal(aksiBerikutnya({ ...dasar, status: 'disetujui' }, KINI).prioritas, 1);
  const dekat = aksiBerikutnya({ ...dasar, sesi: [{ mulai: '2027-01-14T03:00:00Z' }], jumlahTamu: 0 }, KINI);
  assert.equal(dekat.prioritas, 2);
  assert.match(dekat.aksi, /lengkapi minimal 1 tamu/);
  const kurang = aksiBerikutnya({ ...dasar, jumlahTamu: 0 }, KINI);
  assert.equal(kurang.prioritas, 3);
  assert.equal(kurang.bagian, 'tamu');
});

/* ---------- dengan database ---------- */
const pg = new PGlite();
const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
  await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
}
let kiriman: { metode: string; body: Record<string, unknown> }[] = [];
const deps: BotDeps = {
  db, appUrl: 'https://nusainvite.test', botToken: 'tkn', adminTgId: 777,
  fetchImpl: (async (url: string, opt: { body: string }) => {
    kiriman.push({ metode: String(url).split('/').pop()!, body: JSON.parse(opt.body) });
    return { ok: true, status: 200, json: async () => ({ ok: true, result: { message_id: 1 } }) } as never;
  }) as never,
};

test('beranda: acara diurutkan dari yang paling mendesak', async () => {
  await pg.exec(`truncate guests, event_sessions, members, orders, projects restart identity cascade`);
  // 1: data belum lengkap, 2: klien minta revisi, 3: siap terbit
  await db.query(`insert into projects (id, owner_tg_id, draft_config) values
    (1, 1, '{"nama1":"A","nama2":""}'::jsonb), (2, 2, '{"nama1":"B","nama2":"C"}'::jsonb), (3, 3, '{"nama1":"D","nama2":"E"}'::jsonb)`);
  await db.query(`update projects set pratinjau_hash = 'x', pratinjau_dikirim_pada = now(), revisi_pada = now() + interval '1 minute' where id = 2`);
  await db.query(`insert into event_sessions (project_id, nama, mulai) values (2, 'Akad', now() + interval '30 days'), (3, 'Akad', now() + interval '30 days')`);
  const { hashDraft } = await import('../lib/persetujuan.ts');
  await db.query(`update projects set setuju_hash = $1 where id = 3`, [await hashDraft(db, 3)]);
  const b = await daftarBeranda(db);
  assert.deepEqual(b.map((x) => x.projectId), [2, 3, 1]);
  assert.equal(b[0].status.label, 'Klien minta revisi');
  assert.equal(b[1].aksi, 'Terbitkan undangan');
  assert.equal(b[1].bagian, 'acara:terbit');
});

test('Lunas/Tolak dari web: sama dengan bot, menolak pesanan lunas', async () => {
  await pg.exec(`truncate guests, event_sessions, members, orders, projects, audit restart identity cascade`);
  await db.query(`insert into orders (tg_id, nama, kode, harga, status, bukti_file_id) values (4321, 'Uji', 'NI-WEB01', 1000, 'menunggu_verifikasi', 'f1'), (4322, 'Uji2', 'NI-WEB02', 1000, 'menunggu_bayar', null)`);
  kiriman = [];
  const h = await prosesPesananAdmin(deps, 'lunas', 'NI-WEB01', 777);
  assert.equal(h.ok, true);
  assert.ok(kiriman.some((k) => k.body.chat_id === 4321 && /diterima ✅/.test(String(k.body.text))));
  assert.equal((await db.query(`select 1 from members where tg_id = 4321 and peran = 'klien'`)).length, 1);

  const tolakLunas = await prosesPesananAdmin(deps, 'tolak', 'NI-WEB01', 777);
  assert.equal(tolakLunas.ok, false);
  assert.match(tolakLunas.pesan, /sudah lunas/);

  kiriman = [];
  const t = await prosesPesananAdmin(deps, 'tolak', 'NI-WEB02', 777);
  assert.equal(t.ok, true);
  const [o] = await db.query<{ status: string }>(`select status from orders where kode = 'NI-WEB02'`);
  assert.equal(o.status, 'batal');
  assert.ok(kiriman.some((k) => k.body.chat_id === 4322 && /dibatalkan/.test(String(k.body.text))));
});
