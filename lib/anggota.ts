import type { Db } from './db';

export type Anggota = { projectId: number; nama: string; peran: 'pemilik' | 'petugas' };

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
