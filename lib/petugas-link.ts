import { randomBytes } from 'node:crypto';
import type { Db } from './db.ts';

/* Petugas lewat link akses (keputusan produk #7).

   Petugas tidak punya akun dan tidak memakai /app: admin membuat satu link per orang
   dari dashboard, link itu dibuka di HP petugas, petugas memilih sesi lalu memindai QR
   boarding pass. Mencabut = hapus barisnya, jadi link lama langsung mati. */

export const POLA_AKSES = /^[A-Za-z0-9_-]{32,64}$/;

export type Petugas = { id: string; nama: string; token: string; dibukaPada: string | null; dibuatPada: string };

export const tautanPetugas = (appUrl: string, slug: string | null, token: string) =>
  `${appUrl.replace(/\/+$/, '')}/${slug ? `${slug}/` : ''}s/${token}`;

export function tokenBaru(acak: () => Buffer = () => randomBytes(24)): string {
  return acak().toString('base64url');
}

export async function buatPetugasLink(
  db: Db,
  input: { projectId: number; nama: string; acak?: () => Buffer },
): Promise<{ ok: true; petugas: Petugas } | { ok: false; alasan: string }> {
  const nama = String(input.nama || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!nama) return { ok: false, alasan: 'nama petugas wajib diisi' };

  const [p] = await db.query<{ n: string }>(`select count(*)::text n from projects where id = $1`, [input.projectId]);
  if (!p || p.n === '0') return { ok: false, alasan: 'acara tidak ditemukan' };

  const token = tokenBaru(input.acak);
  const [row] = await db.query<{ id: string; nama: string; token: string; dibuat_pada: string }>(
    `insert into petugas_link (project_id, token, nama) values ($1, $2, $3)
     returning id::text, nama, token, dibuat_pada::text`,
    [input.projectId, token, nama],
  );
  await db.query(
    `insert into audit (project_id, aksi, entitas, entitas_id, detail)
     values ($1::bigint, 'petugas.link', 'petugas_link', $2, $3::text::jsonb)`,
    [input.projectId, row.id, JSON.stringify({ nama })],
  );
  return { ok: true, petugas: { id: row.id, nama: row.nama, token: row.token, dibukaPada: null, dibuatPada: row.dibuat_pada } };
}

export async function daftarPetugasLink(db: Db, projectId: number): Promise<Petugas[]> {
  const rows = await db.query<{ id: string; nama: string; token: string; dibuka_pada: string | null; dibuat_pada: string }>(
    `select id::text, nama, token, dibuka_pada::text, dibuat_pada::text
       from petugas_link where project_id = $1 and dicabut_pada is null
      order by dibuat_pada desc, id desc`,
    [projectId],
  );
  return rows.map((r) => ({ id: r.id, nama: r.nama, token: r.token, dibukaPada: r.dibuka_pada, dibuatPada: r.dibuat_pada }));
}

export async function cabutPetugasLink(db: Db, projectId: number, id: string): Promise<boolean> {
  const rows = await db.query<{ id: string }>(
    `update petugas_link set dicabut_pada = now()
      where id = $1 and project_id = $2 and dicabut_pada is null
     returning id::text`,
    [id, projectId],
  );
  if (!rows.length) return false;
  await db.query(
    `insert into audit (project_id, aksi, entitas, entitas_id) values ($1::bigint, 'petugas.cabut', 'petugas_link', $2)`,
    [projectId, id],
  );
  return true;
}

/* Pemegang link yang sah. Sekaligus menandai link pernah dibuka (pertama kali saja). */
export async function aksesPetugas(
  db: Db,
  token: string,
): Promise<{ id: string; projectId: number; nama: string; slug: string | null } | null> {
  if (!POLA_AKSES.test(String(token || ''))) return null;
  const [r] = await db.query<{ id: string; project_id: string; nama: string; slug: string | null }>(
    `update petugas_link a set dibuka_pada = coalesce(a.dibuka_pada, now())
       from projects p
      where a.token = $1 and a.dicabut_pada is null and p.id = a.project_id
     returning a.id::text, a.project_id::text, a.nama, p.slug`,
    [token],
  );
  if (!r) return null;
  return { id: r.id, projectId: Number(r.project_id), nama: r.nama, slug: r.slug };
}
