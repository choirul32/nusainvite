import crypto from 'node:crypto';
import type { Db } from './db';

export type TamuBaru = { id: string; nama: string; token: string };

/* Tambah tamu dari bot/dashboard. Token link 32 byte, QR terpisah (ADR-04). */
export async function tambahTamu(
  db: Db,
  projectId: number,
  input: { nama: string; kategori?: string; kuota?: number },
): Promise<{ ok: true; tamu: TamuBaru } | { ok: false; alasan: string }> {
  const nama = String(input.nama || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  if (nama.length < 2) return { ok: false, alasan: 'nama tamu terlalu pendek' };
  const kuota = Math.trunc(Number(input.kuota ?? 1));
  if (!Number.isFinite(kuota) || kuota < 1 || kuota > 20) return { ok: false, alasan: 'kuota harus 1–20 orang' };

  for (let coba = 0; coba < 3; coba++) {
    const token = crypto.randomBytes(32).toString('base64url');
    const qr = crypto.randomBytes(32).toString('base64url');
    try {
      const [row] = await db.query<{ id: string; token: string }>(
        `insert into guests (project_id, nama, kategori, kuota, token, qr_token)
         values ($1, $2, $3, $4, $5, $6) returning id::text, token`,
        [projectId, nama, (input.kategori || '').slice(0, 60), kuota, token, qr],
      );
      return { ok: true, tamu: { id: row.id, nama, token: row.token } };
    } catch (e) {
      if (!/duplicate key|unique/i.test(String((e as Error).message))) throw e;
    }
  }
  return { ok: false, alasan: 'gagal membuat token unik, coba lagi' };
}

export async function daftarSesi(db: Db, projectId: number) {
  return db.query<{ id: string; nama: string }>(
    `select id::text, nama from event_sessions where project_id = $1 order by mulai`,
    [projectId],
  );
}
