import test from 'node:test';
import assert from 'node:assert/strict';
import {
  langkahSelesai, statusAcara, hMinus, labelH, daftarAcaraDasbor, buktiMasuk, susunTugas,
} from '../lib/acara-dasbor.ts';
import { buatUndangan } from '../lib/undangan-admin.ts';
import { hashDraft } from '../lib/persetujuan.ts';

import { siapkanDb } from './bantu.ts';
const { pg, db } = await siapkanDb();

const SEKARANG = new Date('2027-03-01T03:00:00Z'); // 1 Mar 10.00 WIB

async function bersih() {
  await pg.exec(`truncate ucapan, revisi, rsvp, checkins, audit, guests, event_sessions, members, orders, projects restart identity cascade`);
}

async function acara(nama1: string, nama2: string, opsi: { status?: string; mulai?: string; setuju?: boolean; terbit?: boolean; arsip?: boolean } = {}) {
  const h = await buatUndangan(db, { nama1, nama2, klienNama: nama1, templateKode: 'boarding-pass' });
  assert.ok(h.ok);
  if (!h.ok) throw new Error('gagal');
  if (opsi.status) await db.query(`update orders set status = $2 where project_id = $1`, [h.projectId, opsi.status]);
  if (opsi.mulai) {
    await db.query(`insert into event_sessions (project_id, nama, mulai, zona, lokasi) values ($1, 'Akad', $2, 'WIB', 'Masjid')`, [h.projectId, opsi.mulai]);
  }
  if (opsi.setuju) await db.query(`update projects set setuju_hash = $2 where id = $1`, [h.projectId, await hashDraft(db, h.projectId)]);
  if (opsi.terbit) await db.query(`update projects set published_at = now(), published_config = draft_config where id = $1`, [h.projectId]);
  if (opsi.arsip) await db.query(`update projects set diarsip_pada = now() where id = $1`, [h.projectId]);
  return h.projectId;
}

test('langkah selesai dihitung dari isi draf', () => {
  assert.deepEqual(langkahSelesai({ draft: {}, jumlahSesi: 0, disetujui: false, terbit: false }), []);
  assert.deepEqual(
    langkahSelesai({
      draft: { nama1: 'A', nama2: 'B', galeri: ['x'], rekening: { nomor: '1' }, musik_path: 'm' },
      jumlahSesi: 1, disetujui: true, terbit: true,
    }),
    ['mempelai', 'acara', 'galeri', 'amplop', 'musik', 'acc', 'terbit'],
  );
  assert.deepEqual(langkahSelesai({ draft: { nama1: 'A', nama2: ' ' }, jumlahSesi: 0, disetujui: false, terbit: false }), []);
});

test('status acara: arsip > terbit > disetujui > menunggu ACC > draf', () => {
  assert.equal(statusAcara({ arsip: true, terbit: true, disetujui: true, pratinjauDikirim: true }), 'arsip');
  assert.equal(statusAcara({ arsip: false, terbit: true, disetujui: false, pratinjauDikirim: false }), 'terbit');
  assert.equal(statusAcara({ arsip: false, terbit: false, disetujui: true, pratinjauDikirim: true }), 'disetujui');
  assert.equal(statusAcara({ arsip: false, terbit: false, disetujui: false, pratinjauDikirim: true }), 'menunggu_acc');
  assert.equal(statusAcara({ arsip: false, terbit: false, disetujui: false, pratinjauDikirim: false }), 'draf');
});

test('H-n memakai tanggal WIB, bukan selisih jam', () => {
  const malam = new Date('2027-03-01T16:30:00Z'); // 1 Mar 23.30 WIB
  assert.equal(hMinus('2027-03-01T17:30:00Z', malam), 1, '00.30 WIB besok = H-1');
  assert.equal(hMinus('2027-03-01T10:00:00Z', malam), 0);
  assert.equal(hMinus('2027-02-27T02:00:00Z', malam), -2);
  assert.equal(labelH(0), 'Hari ini');
  assert.equal(labelH(3), 'H-3');
  assert.equal(labelH(-1), 'Selesai');
});

test('daftar acara: urut tanggal terdekat, kelompok aktif/selesai/arsip, batal disembunyikan', async () => {
  await bersih();
  const jauh = await acara('Jauh', 'A', { status: 'lunas', mulai: '2027-05-01T02:00:00Z' });
  const dekat = await acara('Dekat', 'B', { status: 'lunas', mulai: '2027-03-04T02:00:00Z' });
  const lewat = await acara('Lewat', 'C', { status: 'lunas', mulai: '2027-02-01T02:00:00Z', terbit: true });
  const arsip = await acara('Arsip', 'D', { status: 'lunas', mulai: '2026-01-01T02:00:00Z', arsip: true });
  const tanpa = await acara('Tanpa', 'E');
  await acara('Batal', 'F', { status: 'batal' });

  const d = await daftarAcaraDasbor(db, SEKARANG);
  const ids = d.map((a) => a.projectId);
  assert.deepEqual(ids.slice(0, 2), [dekat, jauh]);
  assert.equal(ids.includes(tanpa), true);
  assert.equal(d.some((a) => a.nama1 === 'Batal'), false);
  assert.equal(d.find((a) => a.projectId === lewat)?.kelompok, 'selesai');
  assert.equal(d.find((a) => a.projectId === arsip)?.kelompok, 'arsip');
  assert.equal(d.find((a) => a.projectId === tanpa)?.lunas, false);
  assert.deepEqual(d.find((a) => a.projectId === dekat)?.selesai, ['mempelai', 'acara']);
});

test('tugas beranda urut: bukti → revisi → siap terbit → H≤7 → data kurang', async () => {
  await bersih();
  const revisi = await acara('Revisi', 'A', { status: 'lunas', mulai: '2027-04-01T02:00:00Z' });
  await db.query(`insert into revisi (project_id, bagian, catatan) values ($1, 'galeri', 'ganti foto')`, [revisi]);
  const siap = await acara('Siap', 'B', { status: 'lunas', mulai: '2027-04-02T02:00:00Z', setuju: true });
  const segera = await acara('Segera', 'C', { status: 'lunas', mulai: '2027-03-04T02:00:00Z', terbit: true });
  const kurang = await acara('Kurang', 'D', { status: 'lunas' });
  await acara('BelumBayar', 'E'); // menunggu bayar: bukan tugas
  const bukti = await acara('Bukti', 'F', { status: 'menunggu_verifikasi' });

  const t = susunTugas(await buktiMasuk(db), await daftarAcaraDasbor(db, SEKARANG), SEKARANG);
  assert.deepEqual(t.map((x) => x.jenis), ['bukti', 'revisi', 'siap_terbit', 'segera', 'data_kurang']);
  const [b, r, s, g, k] = t;
  assert.ok(b.jenis === 'bukti' && b.bukti.kode.startsWith('NI-'));
  assert.ok(r.jenis === 'revisi' && r.acara.projectId === revisi && r.acara.revisiTerbuka === 1);
  assert.ok(s.jenis === 'siap_terbit' && s.acara.projectId === siap);
  assert.ok(g.jenis === 'segera' && g.acara.projectId === segera && g.h === 3);
  assert.ok(k.jenis === 'data_kurang' && k.acara.projectId === kurang && k.kurang.join() === 'sesi acara');
  assert.ok(bukti > 0);

  // Draf diubah setelah ACC: persetujuan basi, tidak lagi "siap terbit".
  await db.query(`update projects set draft_config = draft_config || '{"tagline":"baru"}'::jsonb where id = $1`, [siap]);
  const d2 = await daftarAcaraDasbor(db, SEKARANG);
  assert.equal(d2.find((a) => a.projectId === siap)?.status, 'menunggu_acc');
  assert.equal(susunTugas([], d2, SEKARANG).some((x) => x.jenis === 'siap_terbit'), false);
});

test('aksiBerikut: urut lunas → isi → ACC → terbit → salin', async () => {
  const { aksiBerikut, bolehTanpaAcc } = await import('../lib/acara-dasbor.ts');
  const dasar = {
    arsip: false, lunas: true, namaLengkap: true, jumlahSesi: 1,
    persetujuan: 'belum' as const, terbit: false, adaPerubahan: false, revisiTerbuka: 0,
  };
  assert.deepEqual(aksiBerikut({ ...dasar, arsip: true }), { jenis: 'arsip' });
  assert.deepEqual(aksiBerikut({ ...dasar, lunas: false }), { jenis: 'lunas' });
  assert.deepEqual(aksiBerikut({ ...dasar, namaLengkap: false }), { jenis: 'lengkapi', langkah: 'mempelai' });
  assert.deepEqual(aksiBerikut({ ...dasar, jumlahSesi: 0 }), { jenis: 'lengkapi', langkah: 'acara' });
  assert.deepEqual(aksiBerikut(dasar), { jenis: 'kirim_pratinjau', ulang: false });
  assert.deepEqual(aksiBerikut({ ...dasar, persetujuan: 'berubah' }), { jenis: 'kirim_pratinjau', ulang: true });
  assert.deepEqual(aksiBerikut({ ...dasar, persetujuan: 'menunggu' }), { jenis: 'tunggu_acc' });
  assert.deepEqual(aksiBerikut({ ...dasar, persetujuan: 'revisi', revisiTerbuka: 2 }), { jenis: 'revisi', jumlah: 2 });
  assert.deepEqual(aksiBerikut({ ...dasar, persetujuan: 'disetujui' }), { jenis: 'terbitkan', ulang: false });
  assert.deepEqual(aksiBerikut({ ...dasar, terbit: true, persetujuan: 'disetujui' }), { jenis: 'salin' });
  assert.deepEqual(aksiBerikut({ ...dasar, terbit: true, adaPerubahan: true, persetujuan: 'disetujui' }), { jenis: 'terbitkan', ulang: true });

  assert.equal(bolehTanpaAcc(dasar), true);
  assert.equal(bolehTanpaAcc({ ...dasar, persetujuan: 'disetujui' }), false);
  assert.equal(bolehTanpaAcc({ ...dasar, lunas: false }), false);
  assert.equal(bolehTanpaAcc({ ...dasar, terbit: true }), false);
  assert.equal(bolehTanpaAcc({ ...dasar, terbit: true, adaPerubahan: true }), true);
});
