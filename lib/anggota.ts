import type { Db } from './db';
import type { Sesi } from './session';

export type Anggota = { projectId: number; nama: string; peran: 'pemilik' | 'petugas' };

/* Anggota pada satu acara tertentu (dipakai saat menukar kode masuk). */
export async function anggotaDi(db: Db, tgId: number, projectId: number): Promise<Anggota | null> {
  const [a] = await db.query<{ nama: string; peran: 'pemilik' | 'petugas' }>(
    `select nama, peran from members where tg_id = $1 and project_id = $2 limit 1`,
    [tgId, projectId],
  );
  if (!a) return null;
  return { projectId, nama: a.nama, peran: a.peran };
}

/* Sesi cookie hanya sah kalau anggota masih terdaftar dengan peran yang sama.
   Setiap route/page memanggil ini, sehingga mencabut anggota dari members
   langsung mematikan sesinya tanpa menunggu cookie kedaluwarsa. */
export async function sesiSah(db: Db, sesi: Sesi | null | undefined): Promise<Sesi | null> {
  if (!sesi) return null;
  const a = await anggotaDi(db, sesi.tgId, sesi.projectId);
  if (!a || a.peran !== sesi.peran) return null;
  return sesi;
}

/* Identitas dari initData Telegram hanya berguna kalau ID-nya terdaftar di members.
   Satu ID bisa terdaftar di beberapa acara; MVP memakai acara terbaru. */
export async function cariAnggota(db: Db, tgId: number): Promise<Anggota | null> {
  const [a] = await db.query<{ project_id: string; nama: string; peran: 'pemilik' | 'petugas' }>(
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
