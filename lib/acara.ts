import { bacaJson, type Db } from './db.ts';
import { pastikanSlug, segarkanSlug } from './slug.ts';
import { sudahLunas } from './pesanan.ts';
import { waktuWibKeIso } from './waktu.ts';
import { bolehTerbit } from './persetujuan.ts';

export type KonfigurasiAcara = {
  nama1: string; nama2: string; batas_rsvp?: string | null; peta?: string | null;
  musik_path?: string; musik_label?: string;
  tagline?: string; quote_teks?: string; quote_sumber?: string; quote_penutup?: string;
  mempelai1?: { nama: string; ortu: string; ig: string }; mempelai2?: { nama: string; ortu: string; ig: string };
  dresscode?: string; maps_url?: string; live_url?: string; protokol?: string; parkir?: string; kado_alamat?: string;
  in_flight?: string;
  turut?: string[]; kisah?: { tahun: string; judul: string; teks: string }[];
  rekening?: { bank: string; nomor: string; atasNama: string };
  galeri?: string[]; galeri_keterangan?: string[]; tema?: string;
  foto_sampul?: string; foto_mempelai1?: string; foto_mempelai2?: string; potong_mempelai1?: string; potong_mempelai2?: string; qris_path?: string;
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
  const jenis = (v: unknown) => bacaJson<KonfigurasiAcara>(v) ?? { nama1: '', nama2: '' };
  const sesi = await db.query<{ id: string; nama: string; mulai: string; zona: string; lokasi: string }>(
    `select id::text, nama, mulai::text, zona, lokasi from event_sessions where project_id = $1 order by mulai`,
    [projectId],
  );
  return {
    projectId,
    draft: jenis(p.draft_config),
    terbit: p.published_config ? bacaJson<KonfigurasiAcara>(p.published_config) : null,
    publishedAt: p.published_at,
    sesi,
  };
}

export type HasilSimpan = { ok: true } | { ok: false; alasan: string };

/* JSON dengan kunci diurutkan rekursif, supaya dua konfigurasi yang isinya sama
   tidak dianggap berbeda hanya karena urutan kunci jsonb berubah. */
function urut(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(urut);
  if (v && typeof v === 'object') {
    return Object.fromEntries(
      Object.keys(v as object).sort().map((k) => [k, urut((v as Record<string, unknown>)[k])]),
    );
  }
  return v;
}

/* true bila draft berbeda dari versi terbit. Tamu tetap melihat versi terbit sampai
   pemilik menekan "Terbitkan perubahan", jadi dashboard perlu memberi tahu keadaan ini
   dengan jelas — tanpa itu, isian baru "hilang" dari halaman tamu tanpa penjelasan. */
export function adaPerubahanBelumTerbit(a: Acara): boolean {
  if (!a.publishedAt) return false;
  return JSON.stringify(urut(a.terbit ?? {})) !== JSON.stringify(urut(a.draft));
}

/* Simpan draft. Tamu tetap melihat published_config sampai /terbit dipanggil (ADR-05). */
export async function simpanDraft(db: Db, projectId: number, masukan: { nama1: string; nama2: string; batasRsvp?: string | null }): Promise<HasilSimpan> {
  const input = { ...masukan, batasRsvp: masukan.batasRsvp ? waktuWibKeIso(masukan.batasRsvp) : masukan.batasRsvp };
  const nama1 = input.nama1.trim().slice(0, 60);
  const nama2 = input.nama2.trim().slice(0, 60);
  if (nama1.length < 1 || nama2.length < 1) return { ok: false, alasan: 'nama kedua mempelai wajib diisi' };
  if (input.batasRsvp && Number.isNaN(Date.parse(input.batasRsvp))) return { ok: false, alasan: 'batas RSVP bukan tanggal yang sah' };

  await db.query(
    `update projects
        set draft_config = coalesce(draft_config, '{}'::jsonb) || $2::text::jsonb
      where id = $1`,
    [projectId, JSON.stringify({ nama1, nama2, ...(input.batasRsvp !== undefined ? { batas_rsvp: input.batasRsvp } : {}) })],
  );
  /* Nama berubah = alamat publik ikut berubah selama belum terbit; proyek lama tanpa
     slug dapat slug pertamanya di sini. */
  await segarkanSlug(db, projectId);
  await db.query(`insert into audit (project_id, aksi, entitas, entitas_id) values ($1::bigint, 'acara.simpan_draft', 'projects', ($1::bigint)::text)`, [projectId]);
  return { ok: true };
}

/* Terbitkan draft menjadi versi yang dilihat tamu.
   Syarat: order lunas, nama lengkap, minimal satu sesi, klien menyetujui versi draft ini,
   dan slug publik sudah ada (tanpa slug, undangan tidak punya alamat yang bisa dibagikan).
   Masa aktif 12 bulan dihitung sekali saat terbit pertama; terbit ulang tidak memperpanjang. */
export async function terbitkan(
  db: Db,
  projectId: number,
  opsi: { olehAdmin?: boolean } = {},
): Promise<HasilSimpan> {
  const [p] = await db.query<{ draft_config: unknown; ada_sesi: string; slug: string | null; diarsip_pada: string | null }>(
    `select draft_config, slug, diarsip_pada::text,
            (select count(*)::text from event_sessions where project_id = $1) as ada_sesi
       from projects where id = $1`,
    [projectId],
  );
  if (!p) return { ok: false, alasan: 'acara tidak ditemukan' };
  if (p.diarsip_pada) return { ok: false, alasan: 'undangan sudah diarsipkan — masa aktifnya berakhir' };
  if (!(await sudahLunas(db, projectId))) return { ok: false, alasan: 'pesanan belum lunas — selesaikan pembayaran dulu' };
  if (!p.slug && !(await pastikanSlug(db, projectId))) return { ok: false, alasan: 'slug publik belum diatur' };
  const draft = bacaJson<KonfigurasiAcara>(p.draft_config);
  if (!draft?.nama1 || !draft?.nama2) return { ok: false, alasan: 'lengkapi nama pasangan dulu' };
  if (Number(p.ada_sesi) === 0) return { ok: false, alasan: 'acara harus punya minimal satu sesi' };
  if (!(await bolehTerbit(db, projectId))) {
    /* Setujui-klien itu gerbang kualitas, bukan syarat mutlak: admin boleh menerbitkan
       atas namanya sendiri (mis. klien tidak bisa dihubungi). Keputusan dicatat di audit. */
    if (!opsi.olehAdmin) return { ok: false, alasan: 'klien belum menyetujui versi draft ini — kirim pratinjau dulu' };
  }

  /* Template ikut terbit: ganti template hanya mengubah draft.tema (lihat gantiTemplate). */
  await db.query(
    `update projects
        set published_config = draft_config,
            template_kode = coalesce((select t.kode from templates t where t.kode = draft_config->>'tema' and t.aktif), template_kode),
            published_at = coalesce(published_at, now()),
            expires_at = coalesce(expires_at, now() + interval '12 months')
      where id = $1`,
    [projectId],
  );
  await db.query(`insert into audit (project_id, aksi, entitas, entitas_id) values ($1::bigint, 'acara.terbit', 'projects', ($1::bigint)::text)`, [projectId]);
  return { ok: true };
}

export async function tambahSesi(db: Db, projectId: number, input: { nama: string; mulai: string; lokasi?: string; zona?: string }): Promise<HasilSimpan> {
  const nama = input.nama.trim().slice(0, 40);
  if (!nama) return { ok: false, alasan: 'nama sesi wajib' };
  const mulai = waktuWibKeIso(input.mulai);
  if (Number.isNaN(Date.parse(mulai))) return { ok: false, alasan: 'waktu sesi tidak sah' };
  await db.query(
    `insert into event_sessions (project_id, nama, mulai, lokasi, zona) values ($1, $2, $3, $4, $5)`,
    [projectId, nama, mulai, (input.lokasi || '').slice(0, 120), input.zona || 'Asia/Jakarta'],
  );
  await db.query(`insert into audit (project_id, aksi, entitas) values ($1::bigint, 'sesi.tambah', 'event_sessions')`, [projectId]);
  return { ok: true };
}

export async function hapusSesi(db: Db, projectId: number, sessionId: string): Promise<HasilSimpan> {
  const [s] = await db.query<{ n: string }>(
    `select count(*)::text n from event_sessions where id = $1 and project_id = $2`,
    [sessionId, projectId],
  );
  if (!s || s.n === '0') return { ok: false, alasan: 'sesi tidak ditemukan di acara ini' };
  await db.query(`delete from event_sessions where id = $1 and project_id = $2`, [sessionId, projectId]);
  await db.query(`insert into audit (project_id, aksi, entitas, entitas_id) values ($1::bigint, 'sesi.hapus', 'event_sessions', $2::text)`, [projectId, sessionId]);
  return { ok: true };
}

/* Ubah sesi yang sudah ada. RSVP dan check-in lama tetap menempel ke id sesi. */
export async function ubahSesi(
  db: Db,
  projectId: number,
  input: { id: string; nama: string; mulai: string; lokasi?: string; zona?: string },
): Promise<HasilSimpan> {
  const nama = String(input.nama || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (nama.length < 2) return { ok: false, alasan: 'nama sesi terlalu pendek' };
  const kapan = new Date(waktuWibKeIso(String(input.mulai || '')));
  if (Number.isNaN(kapan.getTime())) return { ok: false, alasan: 'waktu sesi tidak valid' };

  const [s] = await db.query<{ id: string }>(
    `update event_sessions set nama = $3, mulai = $4, lokasi = $5, zona = $6
      where id = $1 and project_id = $2 returning id::text`,
    [input.id, projectId, nama, kapan.toISOString(), (input.lokasi || '').slice(0, 120), input.zona || 'Asia/Jakarta'],
  );
  if (!s) return { ok: false, alasan: 'sesi tidak ditemukan di acara ini' };
  await db.query(`insert into audit (project_id, aksi, entitas, entitas_id) values ($1::bigint, 'sesi.ubah', 'event_sessions', $2::text)`, [projectId, input.id]);
  return { ok: true };
}

/* Pilih tema tampilan undangan. Langsung berlaku untuk draft dan versi terbit,
   supaya pemilik tidak perlu menerbitkan ulang hanya untuk ganti tampilan. */
export async function ubahTema(db: Db, projectId: number, tema: 'boarding' | 'biru'): Promise<HasilSimpan> {
  if (!['boarding', 'biru'].includes(tema)) return { ok: false, alasan: 'tema tidak dikenal' };
  const [p] = await db.query<{ draft: unknown }>(
    `select draft_config draft from projects where id = $1`, [projectId],
  );
  if (!p) return { ok: false, alasan: 'acara tidak ditemukan' };

  /* Hanya draft: tema baru berlaku untuk tamu setelah admin menerbitkan. */
  const draft = { ...(bacaJson<Record<string, unknown>>(p.draft) ?? {}), tema };
  await db.query(`update projects set draft_config = $2::text::jsonb where id = $1`,
    [projectId, JSON.stringify(draft)]);
  await db.query(`insert into audit (project_id, aksi, entitas, entitas_id, detail) values ($1::bigint, 'acara.tema', 'projects', $1::text, $2::text::jsonb)`,
    [projectId, JSON.stringify({ tema })]);
  return { ok: true };
}

/* Ganti template dari dashboard. Hanya draft (tema): tamu melihat template baru setelah
   terbit ulang, dan draft yang berubah otomatis meminta ACC klien lagi. */
export async function gantiTemplate(db: Db, projectId: number, kode: string): Promise<HasilSimpan> {
  const [t] = await db.query<{ kode: string }>(`select kode from templates where kode = $1 and aktif`, [kode]);
  if (!t) return { ok: false, alasan: 'template tidak dikenal' };
  const [p] = await db.query<{ id: string }>(
    `update projects set draft_config = coalesce(draft_config, '{}'::jsonb) || jsonb_build_object('tema', $2::text)
      where id = $1 returning id::text`,
    [projectId, t.kode],
  );
  if (!p) return { ok: false, alasan: 'acara tidak ditemukan' };
  await db.query(`insert into audit (project_id, aksi, entitas, entitas_id, detail) values ($1::bigint, 'acara.template', 'projects', $1::text, $2::text::jsonb)`,
    [projectId, JSON.stringify({ kode: t.kode })]);
  return { ok: true };
}

export type BarisAudit = { aksi: string; entitas: string; waktu: string; aktor: string | null };
export async function daftarAudit(db: Db, projectId: number, batas = 8): Promise<BarisAudit[]> {
  return db.query<BarisAudit>(
    `select a.aksi, a.entitas, a.waktu::text,
            coalesce(m.nama, nullif(a.aktor_tg_id, 0)::text) as aktor
       from audit a left join members m on m.tg_id = a.aktor_tg_id and m.project_id = a.project_id
      where a.project_id = $1 order by a.waktu desc limit $2`,
    [projectId, batas],
  );
}

/* Musik latar: path objek di storage disimpan di draft (berlaku untuk tamu setelah diterbitkan,
   seperti data acara lain). `lama` hanya diisi bila objek lama boleh dihapus — yaitu tidak
   lagi dipakai versi terbit, supaya undangan yang sudah terbit tidak kehilangan musiknya. */
export async function simpanMusik(
  db: Db,
  projectId: number,
  input: { path: string; label?: string },
): Promise<{ ok: true; lama: string | null } | { ok: false; alasan: string }> {
  const [p] = await db.query<{ lama: string | null; terbit: string | null }>(
    `select draft_config->>'musik_path' as lama, published_config->>'musik_path' as terbit from projects where id = $1`,
    [projectId],
  );
  if (!p) return { ok: false, alasan: 'acara tidak ditemukan' };
  await db.query(
    `update projects set draft_config = coalesce(draft_config, '{}'::jsonb) || $2::text::jsonb where id = $1`,
    [projectId, JSON.stringify({ musik_path: input.path, musik_label: String(input.label || '').trim().slice(0, 80) })],
  );
  await db.query(`insert into audit (project_id, aksi, entitas, entitas_id) values ($1::bigint, 'musik.ganti', 'storage', $2)`, [projectId, input.path]);
  return { ok: true, lama: p.lama && p.lama !== p.terbit && p.lama !== input.path ? p.lama : null };
}

export async function hapusMusik(db: Db, projectId: number): Promise<{ ok: true; lama: string | null } | { ok: false; alasan: string }> {
  const [p] = await db.query<{ lama: string | null; terbit: string | null }>(
    `select draft_config->>'musik_path' as lama, published_config->>'musik_path' as terbit from projects where id = $1`,
    [projectId],
  );
  if (!p) return { ok: false, alasan: 'acara tidak ditemukan' };
  await db.query(
    `update projects set draft_config = (coalesce(draft_config, '{}'::jsonb) - 'musik_path') - 'musik_label' where id = $1`,
    [projectId],
  );
  await db.query(`insert into audit (project_id, aksi, entitas, entitas_id) values ($1::bigint, 'musik.hapus', 'storage', $2)`, [projectId, p.lama || '']);
  return { ok: true, lama: p.lama && p.lama !== p.terbit ? p.lama : null };
}
