import type { Db } from './db.ts';
import { ringkasan } from './dashboard.ts';
import { kirimPesan } from './telegram-api.ts';

/* Rekap harian untuk pemilik acara (checklist A14.03).
   Dikirim sekali sehari setelah pukul 08.00 WIB, hanya kalau acara sudah terbit
   dan ada aktivitas (RSVP masuk atau check-in). Aman dipanggil berulang:
   penanda 'rekap.harian' per hari disimpan di tabel audit. */

export const JAM_KIRIM_WIB = 8;

/* Tanggal (YYYY-MM-DD) menurut zona Asia/Jakarta — titik acuan "sekali sehari". */
export function hariWIB(sekarang: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(sekarang);
}

export function jamWIB(sekarang: Date): number {
  const bagian = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hour12: false }).format(sekarang);
  return Number(bagian);
}

export type TargetRekap = { projectId: number; ownerTgId: number };

export async function proyekPerluRekap(db: Db, sekarang: Date = new Date()): Promise<TargetRekap[]> {
  if (jamWIB(sekarang) < JAM_KIRIM_WIB) return [];
  const hari = hariWIB(sekarang);
  const rows = await db.query<{ id: string; owner_tg_id: string }>(
    `select p.id::text, p.owner_tg_id::text
       from projects p
      where p.published_at is not null
        and coalesce((p.notif->>'rekap')::boolean, true)
        and exists (select 1 from guests g where g.project_id = p.id and g.dihapus_pada is null)
        and (
          exists (select 1 from rsvp r join event_sessions s on s.id = r.session_id where s.project_id = p.id)
          or exists (select 1 from checkins c join event_sessions s on s.id = c.session_id where s.project_id = p.id)
        )
        and not exists (
          select 1 from audit a
           where a.project_id = p.id and a.aksi = 'rekap.harian'
             and a.detail->>'hari' = $1
        )
      order by p.id`,
    [hari],
  );
  return rows.map((r) => ({ projectId: Number(r.id), ownerTgId: Number(r.owner_tg_id) }));
}

export function teksRekapHarian(namaAcara: string, r: Awaited<ReturnType<typeof ringkasan>>): string {
  const baris = r.sesi.map((s) => `• ${s.nama}: ${s.hadir} tamu, ${s.orang} orang, ${s.checkin} check-in`).join('\n');
  return `<b>Rekap harian — ${namaAcara}</b>\n` +
    `Diundang ${r.diundang} · Hadir ${r.hadir} · Tidak ${r.tidak} · Belum ${r.belum}\n` +
    `Akan datang ${r.orangHadir} orang · Check-in ${r.sudahCheckin}\n` +
    (baris ? `\n${baris}` : '');
}

export async function kirimRekapHarian(deps: {
  db: Db; botToken: string; appUrl?: string; sekarang?: Date; fetchImpl?: typeof fetch;
}): Promise<{ terkirim: number; dilewat: number }> {
  const sekarang = deps.sekarang ?? new Date();
  const hari = hariWIB(sekarang);
  const target = await proyekPerluRekap(deps.db, sekarang);
  let terkirim = 0;

  for (const t of target) {
    try {
      const [p] = await deps.db.query<{ nama1: string; nama2: string }>(
        `select coalesce(published_config->>'nama1','') as nama1, coalesce(published_config->>'nama2','') as nama2
           from projects where id = $1`,
        [t.projectId],
      );
      const namaAcara = [p?.nama1, p?.nama2].filter(Boolean).join(' & ') || `Acara #${t.projectId}`;
      const r = await ringkasan(deps.db, t.projectId);
      await kirimPesan(deps.botToken, { chat_id: t.ownerTgId, text: teksRekapHarian(namaAcara, r), parse_mode: 'HTML' }, { fetchImpl: deps.fetchImpl });
      await deps.db.query(
        `insert into audit (project_id, aksi, entitas, entitas_id, detail)
         values ($1::bigint, 'rekap.harian', 'projects', $2::text, $3::text::jsonb)`,
        [t.projectId, String(t.projectId), JSON.stringify({ hari })],
      );
      terkirim += 1;
    } catch {
      // satu acara gagal tidak menghentikan acara lain; dicoba lagi pada putaran berikutnya
    }
  }
  return { terkirim, dilewat: target.length - terkirim };
}
