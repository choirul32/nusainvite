import type { Db } from './db';

/* Pembersihan data sesuai kebijakan retensi (docs/security/retensi-data.md):
   - tamu acara yang sudah selesai > umurBulanTamu dihapus permanen (RSVP & check-in ikut terhapus),
   - baris audit lebih tua dari umurBulanAudit dihapus,
   - acara yang belum terbit atau masih dalam masa retensi tidak disentuh.

   Aman dijalankan berulang: semua berbasis tanggal, bukan id. */

export type OpsiBersihkan = {
  umurBulanTamu?: number;   // default 12 bulan setelah acara selesai
  umurBulanAudit?: number;  // default 24 bulan
  terapkan?: boolean;       // false = hitung saja (dry run)
  sekarang?: Date;
};

export type HasilBersihkan = {
  terapkan: boolean;
  acaraTerdampak: number;
  calonTamu: number;
  tamuDihapus: number;
  auditDihapus: number;
  batasTamu: string;
  batasAudit: string;
};

function geserBulan(dari: Date, bulan: number): Date {
  const d = new Date(dari.getTime());
  d.setUTCMonth(d.getUTCMonth() - bulan);
  return d;
}

/* "Acara selesai" = waktu sesi terakhir di acara itu (fallback: waktu terbit). */
const SQL_ACARA_SELESAI = `
  select p.id
    from projects p
   where p.published_at is not null
     and coalesce(
           (select max(s.mulai) from event_sessions s where s.project_id = p.id),
           p.published_at
         ) < $1::timestamptz`;

export async function bersihkanData(db: Db, opsi: OpsiBersihkan = {}): Promise<HasilBersihkan> {
  const umurTamu = Math.max(1, Math.trunc(opsi.umurBulanTamu ?? 12));
  const umurAudit = Math.max(1, Math.trunc(opsi.umurBulanAudit ?? 24));
  const terapkan = Boolean(opsi.terapkan);
  const kini = opsi.sekarang ?? new Date();
  const batasTamu = geserBulan(kini, umurTamu).toISOString();
  const batasAudit = geserBulan(kini, umurAudit).toISOString();

  const acara = await db.query<{ id: string }>(SQL_ACARA_SELESAI, [batasTamu]);
  const ids = acara.map((a) => a.id);

  let calonTamu = 0;
  let tamuDihapus = 0;
  if (ids.length > 0) {
    const [hitung] = await db.query<{ n: string }>(
      `select count(*)::text n from guests where project_id = any($1::bigint[])`,
      [ids],
    );
    calonTamu = Number(hitung?.n ?? 0);

    if (terapkan && calonTamu > 0) {
      const [hasil] = await db.query<{ n: string }>(
        `with dihapus as (delete from guests where project_id = any($1::bigint[]) returning 1)
         select count(*)::text n from dihapus`,
        [ids],
      );
      tamuDihapus = Number(hasil?.n ?? 0);
    }
  }

  let auditDihapus = 0;
  if (terapkan) {
    const [hasil] = await db.query<{ n: string }>(
      `with dihapus as (delete from audit where waktu < $1::timestamptz returning 1)
       select count(*)::text n from dihapus`,
      [batasAudit],
    );
    auditDihapus = Number(hasil?.n ?? 0);
  } else {
    const [hasil] = await db.query<{ n: string }>(`select count(*)::text n from audit where waktu < $1::timestamptz`, [batasAudit]);
    auditDihapus = Number(hasil?.n ?? 0);
  }

  return {
    terapkan,
    acaraTerdampak: ids.length,
    calonTamu,
    tamuDihapus,
    auditDihapus,
    batasTamu,
    batasAudit,
  };
}
