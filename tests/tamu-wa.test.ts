import test from 'node:test';
import assert from 'node:assert/strict';
import { isiPesan, cekTemplate, nomorWa, tautanWa, pesanPratinjauKlien, PESAN_BAWAAN } from '../lib/pesan-wa.ts';
import { bacaTempel, KUOTA_BAWAAN } from '../lib/tempel-tamu.ts';
import {
  tambahTamu, ubahTamu, hapusTamu, pulihkanTamu, hapusSemuaTamu, hapusBanyakTamu, pulihkanBanyakTamu, tempelTamu, tandaiWa, daftarTamuAdmin,
} from '../lib/tamu.ts';
import { siapkanDb } from './bantu.ts';

const { pg, db } = await siapkanDb();

async function siapkan() {
  await pg.exec(`truncate audit, rsvp, checkins, guests, event_sessions, members, projects restart identity cascade`);
  await db.query(`insert into projects (id, owner_tg_id) values (1, 900), (2, 901)`);
  await db.query(`insert into event_sessions (id, project_id, nama, mulai) values (1, 1, 'Akad', now()), (2, 1, 'Resepsi', now())`);
}

test('nomorWa: format Indonesia ke 62…', () => {
  assert.equal(nomorWa('0812-3456-7890'), '6281234567890');
  assert.equal(nomorWa('+62 812 3456 7890'), '6281234567890');
  assert.equal(nomorWa('812345678'), '62812345678');
  assert.equal(nomorWa(''), '');
  assert.equal(nomorWa('12'), null);
  assert.equal(nomorWa('08abc'), null);
});

test('isiPesan mengganti penanda, tautanWa meng-encode teks', () => {
  const t = isiPesan('Halo {NAMA}, {link} {tanggal} {pasangan} {lain}', { nama: 'Ani', link: 'https://x/y', tanggal: 'Sab, 1 Mei', pasangan: 'A & B' });
  assert.equal(t, 'Halo Ani, https://x/y Sab, 1 Mei A & B {lain}');
  assert.equal(tautanWa('0812345678', 'a b&c'), 'https://wa.me/62812345678?text=a%20b%26c');
  assert.equal(tautanWa('', 'x'), 'https://wa.me/?text=x');
  assert.match(PESAN_BAWAAN, /\{link\}/);
});

test('cekTemplate: kosong = bawaan, tanpa {link} ditolak', () => {
  assert.deepEqual(cekTemplate('   '), { ok: true, nilai: null });
  assert.equal(cekTemplate('Halo {nama}').ok, false);
  assert.deepEqual(cekTemplate(' Hai {nama} {link}\r\n'), { ok: true, nilai: 'Hai {nama} {link}' });
});

test('bacaTempel: pemisah | dan Tab, HP di kolom kedua, baris salah dilewati', () => {
  const r = bacaTempel('Budi Santoso | 3 | 0812 3456 7890\nCitra\t0813-1111-2222\n1. Dewi\nX\nEko | 99\nFajar | 2 | abc\n\nbudi santoso', ['Dewi']);
  assert.deepEqual(r.map((b) => [b.nama, b.kuota, b.hp, b.lewat]), [
    ['Budi Santoso', 3, '6281234567890', ''],
    ['Citra', KUOTA_BAWAAN, '6281311112222', ''],
    ['Dewi', KUOTA_BAWAAN, '', 'nama sudah ada'],
    ['X', KUOTA_BAWAAN, '', 'nama terlalu pendek'],
    ['Eko', KUOTA_BAWAAN, '', 'kuota harus 1–20'],
    ['Fajar', 2, '', 'nomor HP tidak valid'],
    ['budi santoso', KUOTA_BAWAAN, '', 'nama sudah ada'],
  ]);
});

test('tempelTamu menyimpan baris sah dan melewati nama yang sudah ada', async () => {
  await siapkan();
  await tambahTamu(db, 1, { nama: 'Ani' });
  const h = await tempelTamu(db, 1, 'Ani\nBayu | 1 | 0812345678\nCitra');
  assert.deepEqual(h, { masuk: 2, lewat: 1 });
  const d = await daftarTamuAdmin(db, 1);
  assert.deepEqual(d.map((t) => [t.nama, t.kuota, t.hp]), [['Ani', 1, ''], ['Bayu', 1, '62812345678'], ['Citra', 2, '']]);
});

test('ubah, hapus, urungkan, dan hapus semua tamu', async () => {
  await siapkan();
  const a = await tambahTamu(db, 1, { nama: 'Ani' });
  const b = await tambahTamu(db, 1, { nama: 'Bayu' });
  assert.ok(a.ok && b.ok);
  if (!a.ok || !b.ok) return;

  assert.deepEqual(await ubahTamu(db, 1, a.tamu.id, { nama: 'Ani R', kuota: 4, hp: '0812345678', nomorMeja: 'Meja 3' }), { ok: true });
  assert.equal((await ubahTamu(db, 1, a.tamu.id, { nama: 'Ani', hp: 'salah' })).ok, false);
  assert.equal((await ubahTamu(db, 2, a.tamu.id, { nama: 'Ani' })).ok, false, 'tamu acara lain tidak boleh diubah');

  assert.equal(await hapusTamu(db, 2, a.tamu.id), null);
  assert.equal(await hapusTamu(db, 1, a.tamu.id), 'Ani R');
  assert.deepEqual((await daftarTamuAdmin(db, 1)).map((t) => t.nama), ['Bayu']);
  assert.equal(await pulihkanTamu(db, 1, a.tamu.id), true);
  const ani = (await daftarTamuAdmin(db, 1)).find((t) => t.nama === 'Ani R');
  assert.deepEqual([ani?.kuota, ani?.hp, ani?.nomorMeja], [4, '62812345678', 'Meja 3']);

  assert.equal(await hapusSemuaTamu(db, 1), 2);
  assert.equal((await daftarTamuAdmin(db, 1)).length, 0);
});

test('daftarTamuAdmin: status RSVP dan tanda WhatsApp', async () => {
  await siapkan();
  const ids: string[] = [];
  for (const nama of ['Ani', 'Bayu', 'Citra']) {
    const h = await tambahTamu(db, 1, { nama, kuota: 2 });
    if (h.ok) ids.push(h.tamu.id);
  }
  await db.query(
    `insert into rsvp (guest_id, session_id, status, jumlah_orang) values ($1, 1, 'tidak', 0), ($1, 2, 'hadir', 2), ($2, 1, 'tidak', 0)`,
    [ids[0], ids[1]],
  );
  await tandaiWa(db, 1, ids[2], 'undang');
  await tandaiWa(db, 2, ids[1], 'undang');

  const d = await daftarTamuAdmin(db, 1);
  assert.deepEqual(d.map((t) => [t.nama, t.rsvp, t.jumlahHadir, t.dikirim]), [
    ['Ani', 'hadir', 2, false],
    ['Bayu', 'tidak', 0, false],
    ['Citra', null, 0, true],
  ]);
  assert.match(d[2].dikirimPada ?? '', /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
  assert.equal(d[0].dikirimPada, null);
});

test('hapusBanyakTamu/pulihkanBanyakTamu: hanya tamu acara itu, id aneh diabaikan', async () => {
  await siapkan();
  const ids: string[] = [];
  for (const nama of ['Ani', 'Bayu', 'Citra']) {
    const h = await tambahTamu(db, 1, { nama, kuota: 1 });
    if (h.ok) ids.push(h.tamu.id);
  }
  assert.deepEqual(await hapusBanyakTamu(db, 2, ids), []);
  const hapus = await hapusBanyakTamu(db, 1, [ids[0], ids[2], '1; drop table guests', '']);
  assert.equal(hapus.length, 2);
  assert.deepEqual((await daftarTamuAdmin(db, 1)).map((t) => t.nama), ['Bayu']);
  assert.equal(await pulihkanBanyakTamu(db, 1, hapus), 2);
  assert.equal((await daftarTamuAdmin(db, 1)).length, 3);
});

test('pesan pratinjau klien memuat tautan dan ter-encode di wa.me', () => {
  const t = 'https://nusainvite.test/p/abc_DEF-123';
  const u = tautanWa('08123456789', pesanPratinjauKlien(t));
  assert.ok(u.startsWith('https://wa.me/628123456789?text='));
  assert.ok(u.includes(encodeURIComponent(t)));
  assert.ok(!u.includes(' ') && !u.includes('\n'));
  assert.ok(tautanWa('', pesanPratinjauKlien(t)).startsWith('https://wa.me/?text='));
});
