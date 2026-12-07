import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { setujuiDraft } from './setuju-helper.ts';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { deteksiMusik, periksaMusik, pathMusik, pathMusikSah, BATAS_MUSIK_BYTE } from '../lib/unggah.ts';
import { ambilAcara, simpanMusik, hapusMusik } from '../lib/acara.ts';
import { terbitkanDanSapuMusik } from '../lib/terbit.ts';

const bytes = (...b: number[]) => new Uint8Array([...b, ...new Array(Math.max(0, 16 - b.length)).fill(0)]);

test('jenis musik dikenali dari isi berkas, bukan nama/MIME', () => {
  assert.equal(deteksiMusik(bytes(0x49, 0x44, 0x33, 0x04)), 'audio/mpeg', 'MP3 ber-ID3');
  assert.equal(deteksiMusik(bytes(0xff, 0xfb, 0x90, 0x00)), 'audio/mpeg', 'frame MP3');
  assert.equal(deteksiMusik(bytes(0, 0, 0, 0x20, 0x66, 0x74, 0x79, 0x70)), 'audio/mp4', 'M4A (ftyp)');
  assert.equal(deteksiMusik(bytes(0x4f, 0x67, 0x67, 0x53)), 'audio/ogg', 'OGG');
  assert.equal(deteksiMusik(bytes(0xff, 0xd8, 0xff, 0xe0)), null, 'JPEG bukan musik');
  assert.equal(deteksiMusik(bytes(0x4d, 0x5a, 0x90, 0x00)), null, 'berkas .exe ditolak');
  assert.equal(deteksiMusik(bytes(0xff, 0xe1, 0x00, 0x00)), null, 'sync tapi layer 00 (tidak sah)');
  assert.equal(deteksiMusik(new Uint8Array([1, 2])), null, 'terlalu pendek');
});

test('periksaMusik menolak kosong, kebesaran, dan bukan musik', () => {
  assert.deepEqual(periksaMusik(bytes(0x49, 0x44, 0x33), 'lagu.mp3'), { ok: true, tipe: 'audio/mpeg', ekstensi: 'mp3', ukuran: 16 });
  assert.equal(periksaMusik(new Uint8Array(0), 'a.mp3').ok, false);
  assert.equal(periksaMusik(bytes(0x49, 0x44, 0x33), '').ok, false);
  const besar = new Uint8Array(BATAS_MUSIK_BYTE + 1);
  besar.set([0x49, 0x44, 0x33]);
  const h = periksaMusik(besar, 'besar.mp3');
  assert.equal(h.ok, false);
  const palsu = periksaMusik(bytes(0xff, 0xd8, 0xff), 'foto-disamarkan.mp3');
  assert.equal(palsu.ok, false, 'ekstensi .mp3 tidak cukup');
});

test('path musik 3 tingkat dan aman dari path traversal', () => {
  const p = pathMusik(12, 'mp3', () => '6f1c2a9e-4b7d-4c1e-9a02-3f5d8c7b1a44');
  assert.equal(p, '12/0/6f1c2a9e-4b7d-4c1e-9a02-3f5d8c7b1a44.mp3');
  assert.equal(pathMusikSah(p), true);
  for (const buruk of ['../etc/passwd', '12/0/../../x.mp3', '12/5/6f1c2a9e-4b7d-4c1e-9a02-3f5d8c7b1a44.mp3', '12/0/x.mp3', '12/0/6f1c2a9e-4b7d-4c1e-9a02-3f5d8c7b1a44.php', '', null, 7]) {
    assert.equal(pathMusikSah(buruk), false, String(buruk));
  }
});

test('simpan/hapus musik: objek lama yang masih dipakai versi terbit tidak boleh dihapus', async () => {
  const pg = new PGlite();
  const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
  for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
    await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
  }
  await db.query(`insert into projects (id, owner_tg_id, draft_config, published_config) values (1, 900, '{"nama1":"A","nama2":"B"}'::jsonb, '{"nama1":"A","nama2":"B"}'::jsonb)`);
  const A = '1/0/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.mp3';
  const B = '1/0/bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb.mp3';
  const C = '1/0/cccccccc-cccc-cccc-cccc-cccccccccccc.mp3';

  assert.deepEqual(await simpanMusik(db, 1, { path: A, label: ' Lagu A ' }), { ok: true, lama: null });
  let a = await ambilAcara(db, 1);
  assert.equal(a!.draft.musik_path, A);
  assert.equal(a!.draft.musik_label, 'Lagu A');
  assert.equal(a!.terbit!.musik_path, undefined, 'tamu belum mendengar sebelum terbit');

  // Terbit: A dipakai tamu. Mengganti ke B tidak boleh menghapus A.
  await db.query(`update projects set published_config = draft_config where id = 1`);
  assert.deepEqual(await simpanMusik(db, 1, { path: B }), { ok: true, lama: null });
  // Mengganti B -> C: B hanya draft, boleh dihapus.
  assert.deepEqual(await simpanMusik(db, 1, { path: C }), { ok: true, lama: B });
  // Lepas: C hanya draft -> boleh dihapus; A masih terbit -> aman.
  assert.deepEqual(await hapusMusik(db, 1), { ok: true, lama: C });
  a = await ambilAcara(db, 1);
  assert.equal(a!.draft.musik_path, undefined);
  assert.equal(a!.terbit!.musik_path, A);
  assert.equal((await db.query<{ n: string }>(`select count(*)::text n from audit where aksi like 'musik.%'`))[0].n, '4');
});

test('terbit menyapu lagu terbit lama hanya bila sudah tidak dipakai', async () => {
  const pg = new PGlite();
  const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
  for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
    await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
  }
  const A = '1/0/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.mp3';
  const B = '1/0/bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb.mp3';
  await db.query(`insert into projects (id, owner_tg_id, slug, draft_config, published_config) values
    (1, 900, 'a-b', $1::text::jsonb, $1::text::jsonb)`, [JSON.stringify({ nama1: 'A', nama2: 'B', musik_path: A })]);
  await db.query(`insert into event_sessions (project_id, nama, mulai) values (1, 'Akad', now())`);
  const dihapus: string[] = [];
  const hapus = async (p: string) => { dihapus.push(p); return true; };

  // Terbit tanpa mengganti lagu: tidak ada yang dihapus.
  await setujuiDraft(db, 1);
  assert.deepEqual(await terbitkanDanSapuMusik(db, 1, hapus), { ok: true });
  assert.deepEqual(dihapus, []);

  // Ganti ke B lalu terbit: A (terbit lama) disapu.
  await simpanMusik(db, 1, { path: B });
  await setujuiDraft(db, 1);
  assert.deepEqual(await terbitkanDanSapuMusik(db, 1, hapus), { ok: true });
  assert.deepEqual(dihapus, [A]);

  // Lepas musik lalu terbit: B disapu.
  await hapusMusik(db, 1);
  await setujuiDraft(db, 1);
  await terbitkanDanSapuMusik(db, 1, hapus);
  assert.deepEqual(dihapus, [A, B]);
});
