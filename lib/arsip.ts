import type { Db } from './db.ts';

/* Arsip otomatis acara basi (rencana v3 fase 3.5).

   Aturan: acara diarsipkan bila sesi terakhirnya sudah lewat 12 bulan DAN tidak ada
   pesanan lunas/menunggu verifikasi dalam 24 bulan terakhir. Data tidak dihapus di sini —
   `diarsip_pada` hanya menyembunyikan undangan dari publik dan dashboard tetap bisa
   membukanya. Penghapusan fisik tetap urusan retensi manual (docs/security/retensi-data.md). */

export const BATAS_ARSIP_BULAN = 12;

export async function arsipkanAcaraBasi(
  db: Db,
  opsi: { batasBulan?: number; kering?: boolean } = {},
): Promise<{ jumlah: number; ids: number[] }> {
  const bulan = opsi.batasBulan ?? BATAS_ARSIP_BULAN;
  const rows = await db.query<{ id: string }>(
    `select p.id::text
       from projects p
      where p.diarsip_pada is null
        and exists (select 1 from event_sessions s where s.project_id = p.id)
        and (select max(s.mulai) from event_sessions s where s.project_id = p.id)
            < now() - ($1 || ' months')::interval
        and not exists (
          select 1 from orders o
           where o.project_id = p.id
             and o.status in ('lunas', 'menunggu_verifikasi')
             and o.dibuat_pada > now() - interval '24 months'
        )
      order by p.id`,
    [String(bulan)],
  );
  const ids = rows.map((r) => Number(r.id));
  if (opsi.kering || ids.length === 0) return { jumlah: 0, ids };

  await db.query(`update projects set diarsip_pada = now() where id = any($1::bigint[])`, [ids]);
  await db.query(
    `insert into audit (project_id, aksi, entitas, entitas_id, detail)
     select unnest($1::bigint[]), 'acara.arsip', 'projects', null, $2::text::jsonb`,
    [ids, JSON.stringify({ batasBulan: bulan })],
  ).catch(() => undefined);
  return { jumlah: ids.length, ids };
}

/* Arsip manual dari menu ⋯ editor. Arsip menyembunyikan undangan dari tamu (data tetap);
   mengeluarkan dari arsip membuatnya tampil lagi selama masa aktif belum lewat. */
export async function aturArsip(db: Db, projectId: number, arsip: boolean): Promise<boolean> {
  const r = await db.query<{ id: string }>(
    `update projects set diarsip_pada = ${arsip ? 'coalesce(diarsip_pada, now())' : 'null'} where id = $1 returning id::text`,
    [projectId],
  );
  if (r.length === 0) return false;
  await db.query(
    `insert into audit (project_id, aksi, entitas, entitas_id, detail) values ($1::bigint, $2, 'projects', $1::text, '{"manual":true}'::jsonb)`,
    [projectId, arsip ? 'acara.arsip' : 'acara.buka_arsip'],
  );
  return true;
}
