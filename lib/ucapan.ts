import type { Db } from './db.ts';
import { bacaLukisan, tulisLukisan } from './lukisan.ts';
import { bacaStiker, tulisStiker } from './stiker.ts';

/* Buku ucapan. Ucapan langsung tampil (keputusan produk), admin bisa menyembunyikan.
   Rate limit dan pembatasan panjang dilakukan di route; di sini hanya aturan data.
   Catatan: menulis ucapan BUKAN "undangan dibuka" — metrik kunjungan dicatat di route halaman. */

export type Ucapan = { id: string; nama: string; pesan: string; dibuatPada: string; hidden: boolean; stiker: string | null; lukisan: string | null };

const bersih = (v: unknown, maks: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, maks);

/* Pesan boleh beberapa baris: baris baru dipertahankan, tapi spasi/tab beruntun dirapikan
   supaya ucapan tidak bisa dipakai menggemukkan teks dengan spasi. */
function rapikanPesan(v: unknown, maks: number): string {
  return String(v ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((baris) => baris.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maks);
}

export async function tambahUcapan(
  db: Db,
  input: { projectId: number | string; guestId?: string | null; nama: string; pesan: string; ipHash?: string; stiker?: unknown; lukisan?: unknown },
): Promise<{ ok: true; ucapan: Ucapan } | { ok: false; alasan: string }> {
  const nama = bersih(input.nama, 80);
  const pesan = rapikanPesan(input.pesan, 500);
  if (nama.length < 1) return { ok: false, alasan: 'Nama wajib diisi' };
  if (!pesan) return { ok: false, alasan: 'Ucapan tidak boleh kosong' };

  /* Stiker dan lukisan hanya hiasan: nilai yang tidak sah diabaikan, ucapannya tetap tersimpan. */
  const s = bacaStiker(input.stiker);
  const stiker = s ? tulisStiker(s) : null;
  const l = bacaLukisan(input.lukisan);
  const lukisan = l ? tulisLukisan(l) : null;
  const [u] = await db.query<{ id: string; dibuat_pada: string }>(
    `insert into ucapan (project_id, guest_id, nama, pesan, ip_hash, stiker, lukisan)
     values ($1::bigint, $2, $3, $4, $5, $6, $7) returning id::text, dibuat_pada::text`,
    [input.projectId, input.guestId ?? null, nama, pesan, (input.ipHash || '').slice(0, 64), stiker, lukisan],
  );
  return { ok: true, ucapan: { id: u.id, nama, pesan, dibuatPada: u.dibuat_pada, hidden: false, stiker, lukisan } };
}

/* Ucapan yang tampil di halaman tamu: terbaru dulu, maksimal 100. */
export async function daftarUcapan(db: Db, projectId: number | string, batas = 100): Promise<Ucapan[]> {
  return db.query<Ucapan>(
    `select id::text, nama, pesan, dibuat_pada::text as "dibuatPada", hidden, stiker, lukisan
       from ucapan
      where project_id = $1::bigint and hidden = false
      order by dibuat_pada desc
      limit $2`,
    [projectId, batas],
  );
}

/* Untuk dashboard: semua ucapan, termasuk yang disembunyikan. */
export async function daftarUcapanAdmin(db: Db, projectId: number | string, batas = 200): Promise<Ucapan[]> {
  return db.query<Ucapan>(
    `select id::text, nama, pesan, dibuat_pada::text as "dibuatPada", hidden, stiker, lukisan
       from ucapan
      where project_id = $1::bigint
      order by dibuat_pada desc
      limit $2`,
    [projectId, batas],
  );
}

export async function sembunyikanUcapan(
  db: Db,
  projectId: number,
  ucapanId: string,
  hidden: boolean,
): Promise<boolean> {
  if (!/^\d+$/.test(String(ucapanId || ''))) return false;
  const [r] = await db.query<{ id: string }>(
    `update ucapan set hidden = $3 where id = $1::bigint and project_id = $2 returning id::text`,
    [ucapanId, projectId, hidden],
  );
  return Boolean(r);
}

export async function hapusUcapan(db: Db, projectId: number, ucapanId: string): Promise<boolean> {
  if (!/^\d+$/.test(String(ucapanId || ''))) return false;
  const [r] = await db.query<{ id: string }>(
    `delete from ucapan where id = $1::bigint and project_id = $2 returning id::text`,
    [ucapanId, projectId],
  );
  return Boolean(r);
}
