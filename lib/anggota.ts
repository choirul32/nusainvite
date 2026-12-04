import type { Db } from './db';
import type { Sesi } from './session';
import { adminTgId } from './admin.ts';

export type PeranAnggota = 'pemilik' | 'klien' | 'petugas';
export type Anggota = { projectId: number; nama: string; peran: PeranAnggota };

/* Anggota pada satu acara tertentu (dipakai saat menukar kode masuk). */
export async function anggotaDi(db: Db, tgId: number, projectId: number): Promise<Anggota | null> {
  const [a] = await db.query<{ nama: string; peran: PeranAnggota }>(
    `select nama, peran from members where tg_id = $1 and project_id = $2 limit 1`,
    [tgId, projectId],
  );
  if (!a) return null;
  return { projectId, nama: a.nama, peran: a.peran };
}

/* Sesi cookie hanya sah kalau identitasnya masih berlaku:
   - admin: ID cocok dengan ADMIN_TG_ID (projectId 0 = belum memilih acara, atau acaranya ada);
   - petugas: masih terdaftar di members untuk acara itu.
   Peran lain (termasuk cookie lama 'pemilik') ditolak. Setiap route/page memanggil ini,
   sehingga mencabut petugas langsung mematikan sesinya tanpa menunggu cookie kedaluwarsa. */
export async function sesiSah(db: Db, sesi: Sesi | null | undefined, admin: number | null = adminTgId()): Promise<Sesi | null> {
  if (!sesi) return null;
  if (sesi.peran === 'admin') {
    if (admin === null || sesi.tgId !== admin) return null;
    if (sesi.projectId === 0) return sesi;
    const [p] = await db.query<{ n: string }>(`select count(*)::text n from projects where id = $1`, [sesi.projectId]);
    return p && p.n !== '0' ? sesi : null;
  }
  if (sesi.peran === 'petugas') {
    const a = await anggotaDi(db, sesi.tgId, sesi.projectId);
    return a && a.peran === 'petugas' ? sesi : null;
  }
  return null;
}

/* Identitas yang boleh dibuat sesi dari kode/initData. projectIdKode = acara tujuan kode
   (null untuk kode admin). Selain admin dan petugas terdaftar: null. */
export async function identitasMasuk(
  db: Db,
  tgId: number,
  projectIdKode: number | null,
): Promise<{ peran: 'admin' | 'petugas'; projectId: number; nama: string } | null> {
  const admin = adminTgId();
  if (admin !== null && tgId === admin) return { peran: 'admin', projectId: 0, nama: 'Admin' };
  if (projectIdKode === null) return null;
  const a = await anggotaDi(db, tgId, projectIdKode);
  if (!a || a.peran !== 'petugas') return null;
  return { peran: 'petugas', projectId: projectIdKode, nama: a.nama };
}

export type BarisAnggota = { tgId: number; nama: string; peran: PeranAnggota; dibuat: string };

export async function daftarAnggota(db: Db, projectId: number): Promise<BarisAnggota[]> {
  const rows = await db.query<{ tg_id: string; nama: string; peran: PeranAnggota; created_at: string }>(
    `select tg_id::text, nama, peran, created_at::text from members where project_id = $1 order by peran, nama`,
    [projectId],
  );
  return rows.map((r) => ({ tgId: Number(r.tg_id), nama: r.nama, peran: r.peran, dibuat: r.created_at }));
}

/* Tambah petugas by ID Telegram. Pemilik tidak bisa ditambah lewat jalur ini:
   satu acara hanya punya satu pemilik (pembuat acara). */
export async function tambahAnggota(
  db: Db,
  projectId: number,
  input: { tgId: number; nama?: string },
): Promise<{ ok: true; anggota: BarisAnggota } | { ok: false; alasan: string }> {
  const tgId = Math.trunc(Number(input.tgId));
  if (!Number.isFinite(tgId) || tgId <= 0) return { ok: false, alasan: 'ID Telegram harus angka, contoh: /petugas 123456789' };
  const nama = String(input.nama || '').replace(/\s+/g, ' ').trim().slice(0, 80);

  const [p] = await db.query<{ n: string }>(`select count(*)::text n from projects where id = $1`, [projectId]);
  if (!p || p.n === '0') return { ok: false, alasan: 'acara tidak ditemukan' };

  const [ada] = await db.query<{ peran: string }>(`select peran from members where project_id = $1 and tg_id = $2`, [projectId, tgId]);
  if (ada && ada.peran !== 'petugas') return { ok: false, alasan: 'ID ini adalah klien acara ini, bukan petugas' };

  const [row] = await db.query<{ tg_id: string; nama: string; peran: 'petugas'; created_at: string }>(
    `insert into members (project_id, tg_id, nama, peran) values ($1, $2, $3, 'petugas')
     on conflict (project_id, tg_id) do update set nama = coalesce(nullif(excluded.nama, ''), members.nama)
     returning tg_id::text, nama, peran, created_at::text`,
    [projectId, tgId, nama],
  );
  await db.query(
    `insert into audit (project_id, aksi, entitas, entitas_id, detail) values ($1::bigint, 'anggota.tambah', 'members', $2::text, $3::text::jsonb)`,
    [projectId, String(tgId), JSON.stringify({ peran: 'petugas' })],
  );
  return { ok: true, anggota: { tgId: Number(row.tg_id), nama: row.nama, peran: row.peran, dibuat: row.created_at } };
}

/* Cabut petugas. Pemilik acara tidak bisa dicabut (kalau pemilik hilang,
   acara tidak ada yang bisa mengelola). */
export async function hapusAnggota(db: Db, projectId: number, tgId: number): Promise<{ ok: true } | { ok: false; alasan: string }> {
  const id = Math.trunc(Number(tgId));
  if (!Number.isFinite(id)) return { ok: false, alasan: 'ID Telegram tidak valid' };
  const [a] = await db.query<{ peran: string }>(`select peran from members where project_id = $1 and tg_id = $2`, [projectId, id]);
  if (!a) return { ok: false, alasan: 'anggota tidak ditemukan di acara ini' };
  if (a.peran !== 'petugas') return { ok: false, alasan: 'klien acara tidak bisa dicabut lewat sini' };

  await db.query(`delete from members where project_id = $1 and tg_id = $2`, [projectId, id]);
  await db.query(
    `insert into audit (project_id, aksi, entitas, entitas_id, detail) values ($1::bigint, 'anggota.cabut', 'members', $2::text, $3::text::jsonb)`,
    [projectId, String(id), JSON.stringify({ peran: a.peran })],
  );
  return { ok: true };
}

/* Identitas dari initData Telegram hanya berguna kalau ID-nya terdaftar di members.
   Satu ID bisa terdaftar di beberapa acara; MVP memakai acara terbaru. */
export async function cariAnggota(db: Db, tgId: number): Promise<Anggota | null> {
  const [a] = await db.query<{ project_id: string; nama: string; peran: PeranAnggota }>(
    `select m.project_id::text, m.nama, m.peran
       from members m join projects p on p.id = m.project_id
      where m.tg_id = $1
      order by p.created_at desc, p.id desc
      limit 1`,
    [tgId],
  );
  if (!a) return null;
  return { projectId: Number(a.project_id), nama: a.nama, peran: a.peran };
}
