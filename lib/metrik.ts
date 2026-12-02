import type { Db } from './db.ts';

/* Pencatatan event produk (A22.01). Kegagalan mencatat TIDAK boleh
   menggagalkan permintaan pengguna — semua error ditelan. */

export type NamaMetrik = 'buka_undangan' | 'rsvp_hadir' | 'rsvp_tidak' | 'check_in';

export async function catatMetrik(
  db: Db,
  data: { projectId: number | string; nama: NamaMetrik; guestId?: number | string | null; sessionId?: number | string | null },
): Promise<void> {
  try {
    await db.query(
      `insert into metrik (project_id, nama, guest_id, session_id) values ($1, $2, $3, $4)`,
      [data.projectId, data.nama, data.guestId ?? null, data.sessionId ?? null],
    );
  } catch {
    // tabel metrik belum dimigrasi atau DB sibuk — abaikan
  }
}

/* Varian untuk rute yang hanya tahu id tamu (mis. RSVP publik):
   project_id diambil dari baris guests, tanpa query tambahan. */
export async function catatMetrikTamu(
  db: Db,
  data: { guestId: number | string; nama: NamaMetrik; sessionId?: number | string | null },
): Promise<void> {
  try {
    await db.query(
      `insert into metrik (project_id, nama, guest_id, session_id)
       select g.project_id, $2, g.id, $3 from guests g where g.id = $1`,
      [data.guestId, data.nama, data.sessionId ?? null],
    );
  } catch {
    // abaikan
  }
}

export type RingkasMetrik = { bukaUndangan: number; rsvpHadir: number; rsvpTidak: number; checkIn: number; hari: number };

export async function ringkasMetrik(db: Db, projectId: number | string, hari = 7): Promise<RingkasMetrik> {
  const rows = await db.query<{ nama: string; n: string }>(
    `select nama, count(*)::text n from metrik
      where project_id = $1 and pada >= now() - ($2 || ' days')::interval
      group by nama`,
    [projectId, String(hari)],
  );
  const ambil = (n: string) => Number(rows.find((r) => r.nama === n)?.n ?? 0);
  return { bukaUndangan: ambil('buka_undangan'), rsvpHadir: ambil('rsvp_hadir'), rsvpTidak: ambil('rsvp_tidak'), checkIn: ambil('check_in'), hari };
}
