import type { Db } from './db.ts';

/* Catatan revisi per bagian dari halaman pratinjau klien (keputusan produk #28).
   Revisi disimpan sebagai baris, bukan satu kolom, supaya admin bisa melihat daftar tugas
   dan menandainya selesai satu per satu. */

export const BAGIAN = ['mempelai', 'acara', 'galeri', 'amplop', 'musik', 'teks', 'template'] as const;
export type Bagian = (typeof BAGIAN)[number];

export type Revisi = {
  id: string;
  bagian: Bagian;
  catatan: string;
  status: 'terbuka' | 'selesai';
  dibuatPada: string;
  selesaiPada: string | null;
};

export function bagianSah(v: unknown): v is Bagian {
  return typeof v === 'string' && (BAGIAN as readonly string[]).includes(v);
}

export async function catatRevisi(
  db: Db,
  projectId: number | string,
  bagian: Bagian,
  catatan: string,
): Promise<{ ok: true; revisi: Revisi } | { ok: false; alasan: string }> {
  if (!bagianSah(bagian)) return { ok: false, alasan: 'Bagian tidak dikenal' };
  const isi = String(catatan || '').replace(/\s+/g, ' ').trim().slice(0, 500);
  if (isi.length < 3) return { ok: false, alasan: 'Tulis dulu apa yang perlu diubah (minimal 3 huruf)' };

  const [r] = await db.query<{ id: string; dibuat_pada: string }>(
    `insert into revisi (project_id, bagian, catatan) values ($1::bigint, $2, $3)
     returning id::text, dibuat_pada::text`,
    [projectId, bagian, isi],
  );
  return {
    ok: true,
    revisi: { id: r.id, bagian, catatan: isi, status: 'terbuka', dibuatPada: r.dibuat_pada, selesaiPada: null },
  };
}

export async function daftarRevisi(db: Db, projectId: number | string): Promise<Revisi[]> {
  return db.query<Revisi>(
    `select id::text, bagian, catatan, status, dibuat_pada::text as "dibuatPada", selesai_pada::text as "selesaiPada"
       from revisi where project_id = $1::bigint
      order by (status = 'terbuka') desc, dibuat_pada desc`,
    [projectId],
  );
}

export async function selesaikanRevisi(db: Db, projectId: number, revisiId: string): Promise<boolean> {
  if (!/^\d+$/.test(String(revisiId || ''))) return false;
  const [r] = await db.query<{ id: string }>(
    `update revisi set status = 'selesai', selesai_pada = now()
      where id = $1::bigint and project_id = $2 and status = 'terbuka'
     returning id::text`,
    [revisiId, projectId],
  );
  return Boolean(r);
}
