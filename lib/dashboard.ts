import type { Db } from './db';

export type Ringkasan = {
  diundang: number; dibuka: number; hadir: number; tidak: number; belum: number;
  orangHadir: number; sudahCheckin: number;
  sesi: { id: string; nama: string; hadir: number; orang: number; checkin: number }[];
};

/* Angka di dashboard dan /rekap harus lahir dari satu fungsi ini (definisi KPI di docs/tech). */
export async function ringkasan(db: Db, projectId: number): Promise<Ringkasan> {
  const [g] = await db.query<{ diundang: string; dibuka: string; hadir: string; tidak: string; orang: string }>(
    `with tamu as (
       select g.id, g.dibuka_pada,
              exists (select 1 from rsvp r join event_sessions s on s.id = r.session_id
                       where r.guest_id = g.id and s.project_id = $1 and r.status = 'hadir') as hadir,
              exists (select 1 from rsvp r join event_sessions s on s.id = r.session_id
                       where r.guest_id = g.id and s.project_id = $1) as ada_rsvp
         from guests g
        where g.project_id = $1 and g.dihapus_pada is null
     )
     select count(*)::text as diundang,
            count(*) filter (where dibuka_pada is not null)::text as dibuka,
            count(*) filter (where hadir)::text as hadir,
            count(*) filter (where not hadir and ada_rsvp)::text as tidak,
            coalesce((select sum(r.jumlah_orang) from rsvp r
                       where r.status = 'hadir'
                         and r.session_id = (select id from event_sessions where project_id = $1 order by mulai desc limit 1)), 0)::text as orang
       from tamu`,
    [projectId],
  );
  const [c] = await db.query<{ n: string }>(
    `select count(*)::text n from checkins c
       join event_sessions s on s.id = c.session_id where s.project_id = $1`,
    [projectId],
  );

  const sesi = await db.query<{ id: string; nama: string; hadir: string; orang: string; checkin: string }>(
    `select s.id::text, s.nama,
            count(r.id) filter (where r.status = 'hadir')::text as hadir,
            coalesce(sum(r.jumlah_orang) filter (where r.status = 'hadir'), 0)::text as orang,
            (select count(*) from checkins c where c.session_id = s.id)::text as checkin
       from event_sessions s
       left join rsvp r on r.session_id = s.id
      where s.project_id = $1
      group by s.id, s.nama order by s.mulai`,
    [projectId],
  );

  const diundang = Number(g.diundang), hadir = Number(g.hadir), tidak = Number(g.tidak);
  return {
    diundang,
    dibuka: Number(g.dibuka),
    hadir, tidak,
    belum: Math.max(0, diundang - hadir - tidak),
    orangHadir: Number(g.orang),
    sudahCheckin: Number(c.n),
    sesi: sesi.map((s) => ({ id: s.id, nama: s.nama, hadir: Number(s.hadir), orang: Number(s.orang), checkin: Number(s.checkin) })),
  };
}

export type BarisTamu = {
  id: string; nama: string; kategori: string; kuota: number; status: 'hadir' | 'tidak' | null; dibuka: boolean;
};

/* Dengan sessionId, status dihitung untuk sesi itu saja (mis. check-in Akad tidak terpengaruh jawaban Resepsi).
   Tanpa sessionId, status = jawaban RSVP terbaru di sesi mana pun. */
export async function daftarTamu(db: Db, projectId: number, cari = '', batas = 50, status: '' | 'hadir' | 'tidak' | 'belum' = '', sessionId = '', offset = 0): Promise<BarisTamu[]> {
  const rows = await db.query<{ id: string; nama: string; kategori: string; kuota: number; status: 'hadir' | 'tidak' | null; dibuka: string | null }>(
    `select g.id::text, g.nama, g.kategori, g.kuota, g.dibuka_pada as dibuka,
            (select r.status from rsvp r where r.guest_id = g.id and ($5 = '' or r.session_id::text = $5) order by r.diubah_pada desc limit 1) as status
       from guests g
      where g.project_id = $1 and g.dihapus_pada is null
        and ($2 = '' or g.nama ilike '%' || $2 || '%' or g.kategori ilike '%' || $2 || '%')
        and ($4 = '' or coalesce((select r.status from rsvp r where r.guest_id = g.id and ($5 = '' or r.session_id::text = $5) order by r.diubah_pada desc limit 1), 'belum') = $4)
      order by g.nama, g.id
      limit $3 offset $6`,
    [projectId, cari, batas, status, sessionId, offset],
  );
  return rows.map((x) => ({ id: x.id, nama: x.nama, kategori: x.kategori, kuota: x.kuota, status: x.status, dibuka: !!x.dibuka }));
}

export type BarisCheckin = { nama: string; orang: number; waktu: string; petugas: string };

export async function daftarCheckin(db: Db, projectId: number, sessionId: string, batas = 20): Promise<BarisCheckin[]> {
  const rows = await db.query<{ nama: string; orang: number; waktu: string; petugas: string }>(
    `select g.nama, coalesce(r.jumlah_orang, 0) as orang, c.waktu::text,
            coalesce(m.nama, 'petugas') as petugas
       from checkins c
       join guests g on g.id = c.guest_id
       join event_sessions s on s.id = c.session_id
       left join rsvp r on r.guest_id = c.guest_id and r.session_id = c.session_id
       left join members m on m.project_id = s.project_id and m.tg_id = c.petugas_tg_id
      where s.project_id = $1 and c.session_id = $2
      order by c.waktu desc limit $3`,
    [projectId, sessionId, batas],
  );
  return rows.map((x) => ({ nama: x.nama, orang: Number(x.orang), waktu: x.waktu, petugas: x.petugas }));
}
