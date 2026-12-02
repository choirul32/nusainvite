import type { Db } from './db';

export type KonfigurasiAcara = {
  nama1: string; nama2: string; batas_rsvp?: string | null; peta?: string | null;
};
export type Acara = {
  projectId: number;
  draft: KonfigurasiAcara;
  terbit: KonfigurasiAcara | null;
  publishedAt: string | null;
  sesi: { id: string; nama: string; mulai: string; zona: string; lokasi: string }[];
};

export async function ambilAcara(db: Db, projectId: number): Promise<Acara | null> {
  const [p] = await db.query<{ draft_config: KonfigurasiAcara; published_config: KonfigurasiAcara | null; published_at: string | null }>(
    `select draft_config, published_config, published_at::text from projects where id = $1`,
    [projectId],
  );
  if (!p) return null;
  const sesi = await db.query<{ id: string; nama: string; mulai: string; zona: string; lokasi: string }>(
    `select id::text, nama, mulai::text, zona, lokasi from event_sessions where project_id = $1 order by mulai`,
    [projectId],
  );
  return {
    projectId,
    draft: p.draft_config || { nama1: '', nama2: '' },
    terbit: p.published_config,
    publishedAt: p.published_at,
    sesi,
  };
}

export type HasilSimpan = { ok: true } | { ok: false; alasan: string };

/* Simpan draft. Tamu tetap melihat published_config sampai /terbit dipanggil (ADR-05). */
export async function simpanDraft(db: Db, projectId: number, input: { nama1: string; nama2: string; batasRsvp?: string | null }): Promise<HasilSimpan> {
  const nama1 = input.nama1.trim().slice(0, 60);
  const nama2 = input.nama2.trim().slice(0, 60);
  if (nama1.length < 1 || nama2.length < 1) return { ok: false, alasan: 'nama kedua mempelai wajib diisi' };
  if (input.batasRsvp && Number.isNaN(Date.parse(input.batasRsvp))) return { ok: false, alasan: 'batas RSVP bukan tanggal yang sah' };

  await db.query(
    `update projects
        set draft_config = coalesce(draft_config, '{}'::jsonb) || $2::jsonb
      where id = $1`,
    [projectId, JSON.stringify({ nama1, nama2, ...(input.batasRsvp !== undefined ? { batas_rsvp: input.batasRsvp } : {}) })],
  );
  await db.query(`insert into audit (project_id, aksi, entitas, entitas_id) values ($1::bigint, 'acara.simpan_draft', 'projects', ($1::bigint)::text)`, [projectId]);
  return { ok: true };
}

export async function terbitkan(db: Db, projectId: number): Promise<HasilSimpan> {
  const [p] = await db.query<{ draft_config: KonfigurasiAcara; ada_sesi: string }>(
    `select draft_config, (select count(*)::text from event_sessions where project_id = $1) as ada_sesi
       from projects where id = $1`,
    [projectId],
  );
  if (!p) return { ok: false, alasan: 'acara tidak ditemukan' };
  if (!p.draft_config?.nama1 || !p.draft_config?.nama2) return { ok: false, alasan: 'lengkapi nama pasangan dulu' };
  if (Number(p.ada_sesi) === 0) return { ok: false, alasan: 'acara harus punya minimal satu sesi' };

  await db.query(
    `update projects set published_config = draft_config, published_at = now() where id = $1`,
    [projectId],
  );
  await db.query(`insert into audit (project_id, aksi, entitas, entitas_id) values ($1::bigint, 'acara.terbit', 'projects', ($1::bigint)::text)`, [projectId]);
  return { ok: true };
}
