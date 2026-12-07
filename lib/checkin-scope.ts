import type { Db } from './db';

export type Hasil =
  | { ok: true; hasil: 'baru' | 'sudah'; nama: string; orang: number; waktu: string; guestId: string }
  | { ok: false; alasan: string };

/* Check-in dari dashboard: pastikan sesi dan tamu benar-benar milik acara ini,
   supaya petugas acara A tidak bisa check-in tamu acara B. */
export async function checkinScope(
  db: Db,
  input: {
    projectId: number;
    sessionId: string;
    /* Petugas akun (Telegram) mengisi tgId; petugas lewat link mengisi linkId. */
    petugasTgId?: number | null;
    petugasLinkId?: string | null;
    qrToken?: string;
    guestId?: string;
  },
): Promise<Hasil> {
  if (!input.sessionId) return { ok: false, alasan: 'sesi belum dipilih' };

  const [s] = await db.query<{ id: string }>(
    `select id::text from event_sessions where id = $1 and project_id = $2`,
    [input.sessionId, input.projectId],
  );
  if (!s) return { ok: false, alasan: 'sesi bukan milik acara ini' };

  const kunci = input.qrToken ? 'g.qr_token = $3' : 'g.id = $3';
  const nilai = input.qrToken || input.guestId || '';
  if (!nilai) return { ok: false, alasan: 'QR atau tamu belum dipilih' };

  const [t] = await db.query<{ id: string; nama: string; status: string | null; jumlah: number | null }>(
    `select g.id::text, g.nama, r.status, r.jumlah_orang as jumlah
       from guests g
       left join rsvp r on r.guest_id = g.id and r.session_id = $2
      where g.project_id = $1 and g.dihapus_pada is null and ${kunci}`,
    [input.projectId, input.sessionId, nilai],
  );
  if (!t) return { ok: false, alasan: 'tamu tidak ditemukan di acara ini' };
  if (t.status !== 'hadir') return { ok: false, alasan: 'tamu belum RSVP hadir untuk sesi ini' };

  const [baru] = await db.query<{ waktu: string }>(
    `insert into checkins (guest_id, session_id, petugas_tg_id, petugas_link_id) values ($1, $2, $3, $4)
     on conflict (guest_id, session_id) do nothing returning waktu::text`,
    [t.id, input.sessionId, input.petugasTgId ?? null, input.petugasLinkId ?? null],
  );
  if (baru) return { ok: true, hasil: 'baru', nama: t.nama, orang: Number(t.jumlah || 0), waktu: baru.waktu, guestId: t.id };

  const [lama] = await db.query<{ waktu: string }>(
    `select waktu::text from checkins where guest_id = $1 and session_id = $2`,
    [t.id, input.sessionId],
  );
  return { ok: true, hasil: 'sudah', nama: t.nama, orang: Number(t.jumlah || 0), waktu: lama.waktu, guestId: t.id };
}
