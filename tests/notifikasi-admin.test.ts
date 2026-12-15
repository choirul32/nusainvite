import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkanDb } from './bantu.ts';
import { beriTahuAdmin, teksPersetujuanWeb } from '../lib/notifikasi.ts';
import { hashDraft, pastikanTokenPratinjau, setujuiLewatToken, mintaRevisiLewatToken } from '../lib/persetujuan.ts';

/* Fase 3.3: admin diberi tahu saat klien menjawab pratinjau lewat web (/p/<token>). */

const { pg, db } = await siapkanDb();

async function siapkan() {
  await pg.exec(`truncate ucapan, revisi, rsvp, checkins, audit, guests, event_sessions, members, orders, projects, admin_users restart identity cascade`);
  await db.query(
    `insert into projects (id, owner_tg_id, slug, draft_config)
     values (1, 0, 'rani-dimas', '{"nama1":"Rani","nama2":"<Dimas>","tema":"boarding-pass"}'::jsonb)`,
  );
  await db.query(`insert into orders (project_id, kode, harga, status) values (1, 'NI-AAAAA', 49000, 'lunas')`);
}

async function denganEnv<T>(env: Record<string, string | undefined>, f: () => Promise<T>): Promise<T> {
  const lama: Record<string, string | undefined> = {};
  for (const k of Object.keys(env)) { lama[k] = process.env[k]; if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; }
  try { return await f(); } finally {
    for (const k of Object.keys(lama)) { if (lama[k] === undefined) delete process.env[k]; else process.env[k] = lama[k]; }
  }
}

function fetchPalsu() {
  const chat: number[] = [];
  const impl = (async (_url: unknown, init?: { body?: string }) => {
    chat.push(JSON.parse(String(init?.body || '{}')).chat_id);
    return new Response(JSON.stringify({ ok: true, result: {} }), { status: 200 });
  }) as typeof fetch;
  return { chat, impl };
}

test('tanpa token bot: tidak memanggil fetch', async () => {
  await siapkan();
  const f = fetchPalsu();
  const n = await denganEnv({ TELEGRAM_BOT_TOKEN: undefined, ADMIN_TG_ID: '900' }, () => beriTahuAdmin(db, 'x', { fetchImpl: f.impl }));
  assert.equal(n, 0);
  assert.deepEqual(f.chat, []);
});

test('tanpa admin ber-tg_id: tidak memanggil fetch', async () => {
  await siapkan();
  const f = fetchPalsu();
  const n = await denganEnv({ TELEGRAM_BOT_TOKEN: '1:abc', ADMIN_TG_ID: undefined }, () => beriTahuAdmin(db, 'x', { fetchImpl: f.impl }));
  assert.equal(n, 0);
  assert.deepEqual(f.chat, []);
});

test('terkirim ke admin env + admin dashboard, tanpa duplikat', async () => {
  await siapkan();
  await db.query(`insert into admin_users (email, nama, kata_sandi, tg_id) values
    ('a@x.test', 'A', 'x', 900), ('b@x.test', 'B', 'x', 901)`);
  const f = fetchPalsu();
  const n = await denganEnv({ TELEGRAM_BOT_TOKEN: '1:abc', ADMIN_TG_ID: '900' }, () => beriTahuAdmin(db, 'x', { fetchImpl: f.impl }));
  assert.equal(n, 2);
  assert.deepEqual(f.chat, [900, 901]);
});

test('Telegram gagal tidak melempar', async () => {
  await siapkan();
  const gagal = (async () => { throw new Error('jaringan'); }) as typeof fetch;
  const n = await denganEnv({ TELEGRAM_BOT_TOKEN: '1:abc', ADMIN_TG_ID: '900' }, () => beriTahuAdmin(db, 'x', { fetchImpl: gagal }));
  assert.equal(n, 0);
});

test('teks setuju: kode pesanan, nama di-escape, tautan dasbor', async () => {
  await siapkan();
  const t = await teksPersetujuanWeb(db, 1, { jenis: 'setuju' }, 'https://nusainvite.web.id/');
  assert.match(t, /menyetujui/);
  assert.match(t, /NI-AAAAA/);
  assert.match(t, /Rani &amp; &lt;Dimas&gt;/);
  assert.match(t, /https:\/\/nusainvite\.web\.id\/dasbor\/undangan\/1/);
});

test('teks revisi: tiap bagian satu baris, catatan panjang dipotong', async () => {
  await siapkan();
  const t = await teksPersetujuanWeb(db, 1, {
    jenis: 'revisi',
    bagian: [{ bagian: 'galeri', catatan: 'tambah <2> foto' }, { bagian: 'teks', catatan: 'x'.repeat(500) }],
  });
  assert.match(t, /revisi/);
  assert.match(t, /galeri<\/b>: tambah &lt;2&gt; foto/);
  assert.ok(!t.includes('x'.repeat(201)), 'catatan dipotong');
});

test('jalur token mengembalikan projectId untuk notifikasi', async () => {
  await siapkan();
  const hash = await hashDraft(db, 1);
  await db.query(`update projects set pratinjau_hash = $2, pratinjau_dikirim_pada = now() where id = $1`, [1, hash]);
  const token = await pastikanTokenPratinjau(db, 1);
  const r = await mintaRevisiLewatToken(db, { token, bagian: [{ bagian: 'galeri', catatan: 'tambah foto' }] });
  assert.equal(r.ok && r.projectId, 1);
  await db.query(`update projects set pratinjau_hash = $2, pratinjau_dikirim_pada = now(), revisi_pada = null where id = $1`, [1, hash]);
  const s = await setujuiLewatToken(db, { token, hashAwal: (hash || '').slice(0, 16) });
  assert.equal(s.ok && s.projectId, 1);
});
