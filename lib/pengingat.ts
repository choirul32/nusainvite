import type { Db } from './db';
import { tautanNama, tautanTamu } from './tautan-tamu.ts';

/* Pengingat tamu yang belum menjawab RSVP (checklist A14.04).
   Tamu tidak punya akun Telegram di MVP, jadi pengingat = daftar link pribadi
   yang siap disalin pemilik ke WhatsApp. Dibatasi sekali per 3 hari. */

export const JEDA_PENGINGAT_HARI = 3;

export type TamuBelumJawab = { nama: string; link: string };

export async function tamuBelumJawab(db: Db, projectId: number, appUrl: string, batas = 100): Promise<TamuBelumJawab[]> {
  const rows = await db.query<{ nama: string; token: string; slug: string | null }>(
    `select g.nama, g.token, p.slug
       from guests g join projects p on p.id = g.project_id
      where g.project_id = $1 and g.dihapus_pada is null
        and not exists (
          select 1 from rsvp r join event_sessions s on s.id = r.session_id
           where r.guest_id = g.id and s.project_id = g.project_id)
      order by g.nama
      limit $2`,
    [projectId, batas],
  );
  const dasar = appUrl.replace(/\/+$/, '');
  return rows.map((r) => ({ nama: r.nama, link: tautanNama(dasar, r.slug, r.nama) ?? tautanTamu(dasar, r.slug, r.token) }));
}

export type StatusPengingat = { boleh: boolean; terakhir: string | null; bolehPada: string | null };

export async function statusPengingat(db: Db, projectId: number, sekarang: Date = new Date()): Promise<StatusPengingat> {
  const [r] = await db.query<{ terakhir: string | null }>(
    `select max(waktu)::text as terakhir from audit where project_id = $1 and aksi = 'pengingat.kirim'`,
    [projectId],
  );
  const terakhir = r?.terakhir ?? null;
  if (!terakhir) return { boleh: true, terakhir: null, bolehPada: null };

  const bolehPada = new Date(new Date(terakhir).getTime() + JEDA_PENGINGAT_HARI * 86400000);
  return { boleh: sekarang.getTime() >= bolehPada.getTime(), terakhir, bolehPada: bolehPada.toISOString() };
}

export async function catatPengingat(db: Db, projectId: number, jumlah: number): Promise<void> {
  await db.query(
    `insert into audit (project_id, aksi, entitas, entitas_id, detail)
     values ($1::bigint, 'pengingat.kirim', 'guests', '', $2::text::jsonb)`,
    [projectId, JSON.stringify({ jumlah })],
  );
}

/* Pesan siap tempel ke WhatsApp: sebut jumlah, sertakan link pribadi tiap tamu. */
export function teksPengingat(namaAcara: string, daftar: TamuBelumJawab[]): string {
  if (daftar.length === 0) return '';
  const titik = namaAcara.trim().endsWith('.') ? '' : '.';
  const kepala = `Halo! Kami menunggu konfirmasi kehadiran untuk ${namaAcara}${titik} Mohon balas lewat tautan di bawah ya:`;
  const isi = daftar.map((t, i) => `${i + 1}. ${t.nama} — ${t.link}`).join('\n');
  return `${kepala}\n\n${isi}`;
}
