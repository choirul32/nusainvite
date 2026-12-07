import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { setujuiDraft } from './setuju-helper.ts';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';
import { rakitIsi, simpanIsi, indeksHapusFoto } from '../lib/isi.ts';
import { ambilAcara } from '../lib/acara.ts';
import { susunAcara } from '../lib/undangan.ts';
import { terbitkanDanSapuMusik } from '../lib/terbit.ts';
import { deteksiGambar, periksaFoto, pathFoto, pathFotoSah, BATAS_FOTO_BYTE } from '../lib/unggah.ts';

const form = (o: Record<string, string | string[]>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) for (const x of Array.isArray(v) ? v : [v]) f.append(k, x);
  return f;
};
const F = (n: string) => `1/0/${n.repeat(8)}-${n.repeat(4)}-${n.repeat(4)}-${n.repeat(4)}-${n.repeat(12)}.jpg`;

test('kolom kosong menghapus kunci, kolom berisi disimpan rapi', () => {
  const r = rakitIsi(form({ tagline: '  The   Wedding of ', quote_teks: 'Ayat\r\nbaris dua', dresscode: '', maps_url: '' }), [], null);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.set.tagline, 'The Wedding of');
  assert.equal(r.set.quote_teks, 'Ayat\nbaris dua');
  assert.ok(r.hapus.includes('dresscode') && r.hapus.includes('maps_url') && r.hapus.includes('galeri') && r.hapus.includes('rekening'));
});

test('tautan hanya boleh https', () => {
  for (const buruk of ['javascript:alert(1)', 'http://maps.example.com', 'data:text/html,x', 'bukan url', '//evil.com']) {
    const r = rakitIsi(form({ maps_url: buruk }), [], null);
    assert.equal(r.ok, false, buruk);
  }
  const ok = rakitIsi(form({ live_url: 'https://youtube.com/watch?v=abc' }), [], null);
  assert.ok(ok.ok && ok.set.live_url === 'https://youtube.com/watch?v=abc');
});

test('mempelai, instagram, dan turut mengundang divalidasi', () => {
  const r = rakitIsi(form({ m1_nama: 'Dimas', m1_ortu: 'Bpk. A', m1_ig: 'dimas.p', turut: 'Keluarga A\n\n  Keluarga B  \n' }), [], null);
  assert.ok(r.ok);
  if (r.ok) {
    assert.deepEqual(r.set.mempelai1, { nama: 'Dimas', ortu: 'Bpk. A', ig: '@dimas.p' });
    assert.ok(r.hapus.includes('mempelai2'), 'mempelai kosong dihapus');
    assert.deepEqual(r.set.turut, ['Keluarga A', 'Keluarga B']);
  }
  assert.equal(rakitIsi(form({ m1_ig: '@bad name!' }), [], null).ok, false);
  assert.equal(rakitIsi(form({ turut: Array.from({ length: 11 }, (_, i) => `K${i}`).join('\n') }), [], null).ok, false);
});

test('kisah: baris kosong dilewati, judul wajib bila ada isi lain', () => {
  const r = rakitIsi(form({ kisah_tahun_0: '2020', kisah_judul_0: 'Bertemu', kisah_teks_0: 'Di kampus', kisah_tahun_2: '2025', kisah_judul_2: 'Lamaran' }), [], null);
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.set.kisah, [{ tahun: '2020', judul: 'Bertemu', teks: 'Di kampus' }, { tahun: '2025', judul: 'Lamaran', teks: '' }]);
  assert.equal(rakitIsi(form({ kisah_tahun_1: '2022' }), [], null).ok, false);
});

test('rekening: nomor angka, bank wajib', () => {
  const ok = rakitIsi(form({ bank: 'BCA', nomor: '123 456-7890', atas_nama: 'Rani' }), [], null);
  assert.ok(ok.ok && JSON.stringify(ok.set.rekening) === JSON.stringify({ bank: 'BCA', nomor: '123 456-7890', atasNama: 'Rani' }));
  assert.equal(rakitIsi(form({ bank: 'BCA', nomor: 'abc' }), [], null).ok, false);
  assert.equal(rakitIsi(form({ nomor: '12345678' }), [], null).ok, false, 'tanpa bank');
});

test('batas panjang dipotong, bukan ditolak', () => {
  const r = rakitIsi(form({ tagline: 'x'.repeat(500), quote_teks: 'y'.repeat(900) }), [], null);
  assert.ok(r.ok);
  if (r.ok) { assert.equal((r.set.tagline as string).length, 60); assert.equal((r.set.quote_teks as string).length, 300); }
});

test('galeri: hapus, keterangan, tambah baru, batas 6', () => {
  const lama = [F('a'), F('b'), F('c')];
  const r = rakitIsi(form({ ket_0: 'Satu', ket_1: 'Dua', ket_2: 'Tiga', hapus_foto: ['1', '9', 'x'], ket_baru: 'Baru' }), lama, F('d'));
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.deepEqual(r.set.galeri, [F('a'), F('c'), F('d')]);
  assert.deepEqual(r.set.galeri_keterangan, ['Satu', 'Tiga', 'Baru']);
  assert.deepEqual(r.dibuang, [F('b')]);
  assert.deepEqual(indeksHapusFoto(form({ hapus_foto: ['1', '1', '9', '-1', 'x'] }), 3), [1]);

  const penuh = [F('a'), F('b'), F('c'), F('d'), F('e'), F('f')];
  assert.equal(rakitIsi(form({}), penuh, F('1')).ok, false, 'tujuh foto ditolak');
  assert.equal(rakitIsi(form({ hapus_foto: '0' }), penuh, F('1')).ok, true, 'hapus satu lalu tambah boleh');
  const kosong = rakitIsi(form({ hapus_foto: ['0'] }), [F('a')], null);
  assert.ok(kosong.ok && kosong.hapus.includes('galeri') && kosong.hapus.includes('galeri_keterangan'));
});

test('deteksi dan validasi foto dari isi berkas', () => {
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0, 0, 0, 0, 0]);
  const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
  assert.equal(deteksiGambar(jpg), 'image/jpeg');
  assert.equal(deteksiGambar(png), 'image/png');
  assert.equal(deteksiGambar(webp), 'image/webp');
  assert.equal(deteksiGambar(new Uint8Array([0x49, 0x44, 0x33, 4, 0, 0, 0, 0, 0, 0, 0, 0])), null, 'MP3 bukan gambar');
  assert.equal(deteksiGambar(new Uint8Array([0x4d, 0x5a, 0x90, 0, 0, 0, 0, 0, 0, 0, 0, 0])), null, 'exe ditolak');
  assert.equal(periksaFoto(jpg, 'a.jpg').ok, true);
  assert.equal(periksaFoto(jpg, 'a.php').ok, true, 'ekstensi nama tidak dipercaya, hanya isi');
  assert.equal(periksaFoto(new Uint8Array(0), 'a.jpg').ok, false);
  const besar = new Uint8Array(BATAS_FOTO_BYTE + 1); besar.set(jpg);
  assert.equal(periksaFoto(besar, 'b.jpg').ok, false);
  const p = pathFoto(1, 'jpg', () => 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
  assert.equal(pathFotoSah(p), true);
  for (const buruk of ['../x.jpg', '1/0/x.jpg', '1/5/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.jpg', '1/0/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.mp3', null]) assert.equal(pathFotoSah(buruk), false);
});

async function dbBaru() {
  const pg = new PGlite();
  const db: Db = { query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never };
  for (const f of fs.readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql')).sort()) {
    await pg.exec(fs.readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), 'utf8'));
  }
  await db.query(`insert into projects (id, owner_tg_id, slug, draft_config, published_config) values (1, 900, 'a-b', '{"nama1":"A","nama2":"B","tema":"biru"}'::jsonb, '{"nama1":"A","nama2":"B","tema":"biru"}'::jsonb)`);
  await db.query(`insert into event_sessions (project_id, nama, mulai) values (1, 'Akad', now())`);
  return db;
}

test('simpanIsi menggabung ke draft tanpa merusak data lain, lalu terbaca template', async () => {
  const db = await dbBaru();
  const r = rakitIsi(form({
    tagline: 'The Wedding of', quote_teks: 'Ayat', m1_nama: 'Dimas', m1_ortu: 'Bpk. A', bank: 'BCA', nomor: '12345678', atas_nama: 'Rani',
    kisah_judul_0: 'Bertemu', kisah_tahun_0: '2020', turut: 'Keluarga A', ket_0: 'Satu',
  }), [], F('a'));
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.deepEqual(await simpanIsi(db, 1, r), { ok: true });

  const a = await ambilAcara(db, 1);
  assert.equal(a!.draft.nama1, 'A', 'nama pasangan utuh');
  assert.equal(a!.draft.tema, 'biru', 'tema utuh');
  assert.equal(a!.terbit!.tagline, undefined, 'versi terbit belum berubah');

  const acara = susunAcara(a!.draft as unknown as Record<string, unknown>);
  assert.equal(acara.tagline, 'The Wedding of');
  assert.equal(acara.mempelai1.nama, 'Dimas');
  assert.deepEqual(acara.rekening, { bank: 'BCA', nomor: '12345678', atasNama: 'Rani' });
  assert.deepEqual(acara.kisah, [{ tahun: '2020', judul: 'Bertemu', teks: '' }]);
  assert.deepEqual(acara.turut, ['Keluarga A']);
  assert.deepEqual(acara.galeri, [F('a')]);

  // Mengosongkan form menghapus kunci, bukan menyimpan string kosong.
  const kosong = rakitIsi(form({}), [F('a')], null);
  assert.ok(kosong.ok);
  if (kosong.ok) await simpanIsi(db, 1, kosong);
  const b = (await ambilAcara(db, 1))!.draft as unknown as Record<string, unknown>;
  for (const k of ['tagline', 'quote_teks', 'rekening', 'kisah', 'turut', 'mempelai1']) assert.equal(k in b, false, k);
  assert.deepEqual(b.galeri, [F('a')], 'foto tanpa dicentang tetap ada');
  assert.equal(b.nama1, 'A');
  assert.equal((await db.query<{ n: string }>(`select count(*)::text n from audit where aksi = 'isi.simpan'`))[0].n, '2');
});

test('terbit menyapu foto yang dibuang dari versi terbit, bukan yang masih dipakai', async () => {
  const db = await dbBaru();
  const A = F('a'), B = F('b'), C = F('c');
  await db.query(`update projects set published_config = $1::text::jsonb, draft_config = $1::text::jsonb where id = 1`, [JSON.stringify({ nama1: 'A', nama2: 'B', galeri: [A, B] })]);
  const dihapus: string[] = [];
  const hapus = async (p: string) => { dihapus.push(p); return true; };

  // Draft: buang B, tambah C. Terbit -> hanya B yang disapu.
  const r = rakitIsi(form({ hapus_foto: '1' }), [A, B], C);
  assert.ok(r.ok);
  if (r.ok) await simpanIsi(db, 1, r);
  await setujuiDraft(db, 1);
  assert.deepEqual(await terbitkanDanSapuMusik(db, 1, hapus), { ok: true });
  assert.deepEqual(dihapus, [B]);
});

test('foto tunggal (sampul/mempelai): ganti, hapus, dan dibiarkan', () => {
  const S1 = F('1'), M1 = F('2'), M1b = F('3');
  // Ganti foto mempelai 1 (lama M1 -> baru M1b), sampul dibiarkan, m2 dicentang hapus tapi tidak ada.
  const r = rakitIsi(form({ hapus_m2: '1' }), [], null, { lama: { sampul: S1, m1: M1 }, baru: { m1: M1b } });
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.set.foto_mempelai1, M1b);
  assert.equal('foto_sampul' in r.set, false, 'sampul tak disentuh');
  assert.equal(r.hapus.includes('foto_sampul'), false);
  assert.ok(r.hapus.includes('foto_mempelai2'));
  assert.deepEqual(r.dibuang, [M1]);

  const hapusSampul = rakitIsi(form({ hapus_sampul: '1' }), [], null, { lama: { sampul: S1 }, baru: {} });
  assert.ok(hapusSampul.ok && hapusSampul.hapus.includes('foto_sampul') && JSON.stringify(hapusSampul.dibuang) === JSON.stringify([S1]));

  const sama = rakitIsi(form({}), [], null, { lama: { sampul: S1 }, baru: { sampul: S1 } });
  assert.ok(sama.ok && sama.dibuang.length === 0);
});

test('susunAcara membaca foto sampul dan mempelai; terbit menyapu foto tunggal yang diganti', async () => {
  const db = await dbBaru();
  const S1 = F('1'), S2 = F('2');
  await db.query(`update projects set published_config = $1::text::jsonb, draft_config = $1::text::jsonb where id = 1`, [JSON.stringify({ nama1: 'A', nama2: 'B', foto_sampul: S1, foto_mempelai1: F('4') })]);
  const acara = susunAcara((await ambilAcara(db, 1))!.draft as unknown as Record<string, unknown>);
  assert.equal(acara.fotoSampul, S1);
  assert.equal(acara.fotoMempelai1, F('4'));
  assert.equal(acara.fotoMempelai2, '');

  const dihapus: string[] = [];
  const r = rakitIsi(form({}), [], null, { lama: { sampul: S1 }, baru: { sampul: S2 } });
  assert.ok(r.ok);
  if (r.ok) await simpanIsi(db, 1, r);
  assert.equal(((await ambilAcara(db, 1))!.draft as unknown as Record<string, string>).foto_sampul, S2);
  await setujuiDraft(db, 1);
  await terbitkanDanSapuMusik(db, 1, async (p) => { dihapus.push(p); return true; });
  assert.deepEqual(dihapus, [S1], 'hanya sampul lama yang disapu; mempelai1 tetap');
});
