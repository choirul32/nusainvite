import crypto from 'node:crypto';
import type { Db } from './db';
import { nomorWa } from './pesan-wa.ts';
import { bacaTempel } from './tempel-tamu.ts';

export type TamuBaru = { id: string; nama: string; token: string };

function rapikanTamu(input: { nama: string; kuota?: number; nomorMeja?: string; hp?: string }):
  { ok: true; nama: string; kuota: number; meja: string; hp: string } | { ok: false; alasan: string } {
  const nama = String(input.nama || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  if (nama.length < 2) return { ok: false, alasan: 'nama tamu terlalu pendek' };
  const kuota = Math.trunc(Number(input.kuota ?? 1));
  if (!Number.isFinite(kuota) || kuota < 1 || kuota > 20) return { ok: false, alasan: 'kuota harus 1–20 orang' };
  const meja = String(input.nomorMeja || '').replace(/\s+/g, ' ').trim().slice(0, 20);
  const hp = nomorWa(input.hp || '');
  if (hp === null) return { ok: false, alasan: 'nomor HP tidak valid (contoh: 0812 3456 7890)' };
  return { ok: true, nama, kuota, meja, hp };
}

/* Tambah tamu dari bot/dashboard. Token link 32 byte, QR terpisah (ADR-04). */
export async function tambahTamu(
  db: Db,
  projectId: number,
  input: { nama: string; kategori?: string; kuota?: number; nomorMeja?: string; hp?: string },
): Promise<{ ok: true; tamu: TamuBaru } | { ok: false; alasan: string }> {
  const v = rapikanTamu(input);
  if (!v.ok) return v;
  const { nama, kuota, meja, hp } = v;

  for (let coba = 0; coba < 3; coba++) {
    const token = crypto.randomBytes(32).toString('base64url');
    const qr = crypto.randomBytes(32).toString('base64url');
    try {
      const [row] = await db.query<{ id: string; token: string }>(
        `insert into guests (project_id, nama, kategori, kuota, token, qr_token, nomor_meja, hp)
         values ($1, $2, $3, $4, $5, $6, $7, $8) returning id::text, token`,
        [projectId, nama, (input.kategori || '').trim().slice(0, 60), kuota, token, qr, meja, hp],
      );
      return { ok: true, tamu: { id: row.id, nama, token: row.token } };
    } catch (e) {
      if (!/duplicate key|unique/i.test(String((e as Error).message))) throw e;
    }
  }
  return { ok: false, alasan: 'gagal membuat token unik, coba lagi' };
}

/* Ubah nomor meja satu tamu. Nomor meja tercetak di boarding pass dan terlihat petugas saat scan. */
export async function ubahMejaTamu(
  db: Db,
  projectId: number,
  guestId: string,
  nomorMeja: string,
): Promise<{ ok: true } | { ok: false; alasan: string }> {
  const id = String(guestId || '').trim();
  if (!/^\d+$/.test(id)) return { ok: false, alasan: 'tamu tidak dikenal' };
  const meja = String(nomorMeja || '').replace(/\s+/g, ' ').trim().slice(0, 20);
  const [r] = await db.query<{ id: string }>(
    `update guests set nomor_meja = $3 where id = $1::bigint and project_id = $2 and dihapus_pada is null returning id::text`,
    [id, projectId, meja],
  );
  if (!r) return { ok: false, alasan: 'tamu tidak ditemukan di undangan ini' };
  return { ok: true };
}

export async function daftarSesi(db: Db, projectId: number) {
  return db.query<{ id: string; nama: string }>(
    `select id::text, nama from event_sessions where project_id = $1 order by mulai`,
    [projectId],
  );
}

const idTamu = (x: string) => (/^\d+$/.test(String(x || '').trim()) ? String(x).trim() : null);

/* Ubah data satu tamu dari dashboard (nama, kuota, HP, meja, kategori). */
export async function ubahTamu(
  db: Db,
  projectId: number,
  guestId: string,
  input: { nama: string; kategori?: string; kuota?: number; nomorMeja?: string; hp?: string },
): Promise<{ ok: true } | { ok: false; alasan: string }> {
  const id = idTamu(guestId);
  if (!id) return { ok: false, alasan: 'tamu tidak dikenal' };
  const v = rapikanTamu(input);
  if (!v.ok) return v;
  const [r] = await db.query<{ id: string }>(
    `update guests set nama = $3, kuota = $4, nomor_meja = $5, hp = $6, kategori = $7
      where id = $1::bigint and project_id = $2 and dihapus_pada is null returning id::text`,
    [id, projectId, v.nama, v.kuota, v.meja, v.hp, (input.kategori || '').trim().slice(0, 60)],
  );
  return r ? { ok: true } : { ok: false, alasan: 'tamu tidak ditemukan di undangan ini' };
}

/* Hapus lunak: baris tetap ada supaya bisa diurungkan; retensi membersihkan nanti. */
export async function hapusTamu(db: Db, projectId: number, guestId: string): Promise<string | null> {
  const id = idTamu(guestId);
  if (!id) return null;
  const [r] = await db.query<{ nama: string }>(
    `update guests set dihapus_pada = now() where id = $1::bigint and project_id = $2 and dihapus_pada is null returning nama`,
    [id, projectId],
  );
  return r?.nama ?? null;
}

export async function pulihkanTamu(db: Db, projectId: number, guestId: string): Promise<boolean> {
  const id = idTamu(guestId);
  if (!id) return false;
  const r = await db.query(
    `update guests set dihapus_pada = null where id = $1::bigint and project_id = $2 and dihapus_pada is not null returning id`,
    [id, projectId],
  );
  return r.length > 0;
}

/* Hapus/pulihkan banyak (pilihan di tabel tamu). Id disaring angka dulu, jadi aman digabung. */
const daftarId = (ids: string[]) => ids.map(idTamu).filter((x): x is string => !!x).slice(0, 1000).join(',');

export async function hapusBanyakTamu(db: Db, projectId: number, ids: string[]): Promise<string[]> {
  const gabung = daftarId(ids);
  if (!gabung) return [];
  const r = await db.query<{ id: string }>(
    `update guests set dihapus_pada = now()
      where id = any(string_to_array($1, ',')::bigint[]) and project_id = $2 and dihapus_pada is null returning id::text`,
    [gabung, projectId],
  );
  return r.map((x) => x.id);
}

export async function pulihkanBanyakTamu(db: Db, projectId: number, ids: string[]): Promise<number> {
  const gabung = daftarId(ids);
  if (!gabung) return 0;
  const r = await db.query(
    `update guests set dihapus_pada = null
      where id = any(string_to_array($1, ',')::bigint[]) and project_id = $2 and dihapus_pada is not null returning id`,
    [gabung, projectId],
  );
  return r.length;
}

export async function hapusSemuaTamu(db: Db, projectId: number): Promise<number> {
  const r = await db.query(
    `update guests set dihapus_pada = now() where project_id = $1 and dihapus_pada is null returning id`,
    [projectId],
  );
  return r.length;
}

/* Simpan hasil tempel massal. Teks mentah diurai ulang di server; nama yang sudah ada dilewati. */
export async function tempelTamu(db: Db, projectId: number, teks: string): Promise<{ masuk: number; lewat: number }> {
  const ada = await db.query<{ nama: string }>(
    `select nama from guests where project_id = $1 and dihapus_pada is null`,
    [projectId],
  );
  const baris = bacaTempel(teks, ada.map((a) => a.nama));
  let masuk = 0;
  for (const b of baris) {
    if (b.lewat) continue;
    const h = await tambahTamu(db, projectId, { nama: b.nama, kuota: b.kuota, hp: b.hp });
    if (h.ok) masuk++;
  }
  return { masuk, lewat: baris.length - masuk };
}

/* Tanda ✓ setelah admin menekan tombol WhatsApp. Waktu pertama dipertahankan. */
export async function tandaiWa(db: Db, projectId: number, guestId: string, jenis: 'undang' | 'ingat'): Promise<void> {
  const id = idTamu(guestId);
  if (!id) return;
  const kolom = jenis === 'ingat' ? 'wa_diingatkan_pada' : 'wa_dikirim_pada';
  await db.query(
    `update guests set ${kolom} = coalesce(${kolom}, now()) where id = $1::bigint and project_id = $2 and dihapus_pada is null`,
    [id, projectId],
  );
}

export type TamuAdmin = {
  id: string; nama: string; kategori: string; kuota: number; nomorMeja: string; hp: string; token: string;
  dibuka: boolean; dikirim: boolean; diingatkan: boolean;
  /** Waktu tombol WhatsApp pertama kali ditekan (ISO UTC), null = belum. */
  dikirimPada: string | null; diingatkanPada: string | null;
  /** hadir = minimal satu sesi hadir; tidak = sudah menjawab, tidak ada sesi hadir; null = belum RSVP. */
  rsvp: 'hadir' | 'tidak' | null;
  jumlahHadir: number;
};

export async function daftarTamuAdmin(db: Db, projectId: number, batas = 1000): Promise<TamuAdmin[]> {
  return db.query<TamuAdmin>(
    `select g.id::text, g.nama, g.kategori, g.kuota, g.nomor_meja as "nomorMeja", g.hp, g.token,
            g.dibuka_pada is not null as dibuka,
            g.wa_dikirim_pada is not null as dikirim,
            g.wa_diingatkan_pada is not null as diingatkan,
            to_char(g.wa_dikirim_pada at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as "dikirimPada",
            to_char(g.wa_diingatkan_pada at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as "diingatkanPada",
            case when r.n is null then null when r.hadir > 0 then 'hadir' else 'tidak' end as rsvp,
            coalesce(r.orang, 0)::int as "jumlahHadir"
       from guests g
       left join lateral (
         select count(*) n, count(*) filter (where x.status = 'hadir') hadir,
                max(x.jumlah_orang) filter (where x.status = 'hadir') orang
           from rsvp x join event_sessions s on s.id = x.session_id and s.project_id = g.project_id
          where x.guest_id = g.id
         having count(*) > 0
       ) r on true
      where g.project_id = $1 and g.dihapus_pada is null
      order by lower(g.nama)
      limit $2`,
    [projectId, batas],
  );
}
