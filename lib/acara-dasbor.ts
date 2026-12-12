import { bacaJson, type Db } from './db.ts';
import { hashDraft } from './persetujuan.ts';

/* Data beranda "Perlu dikerjakan" dan daftar Acara di dashboard admin
   (docs/ux/dashboard-admin.md). Satu query per halaman; aturan status dan progres
   ada di fungsi murni supaya bisa dites tanpa DB. */

export const LANGKAH = ['mempelai', 'acara', 'galeri', 'amplop', 'musik', 'acc', 'terbit'] as const;
export type Langkah = (typeof LANGKAH)[number];

export type StatusAcara = 'draf' | 'menunggu_acc' | 'disetujui' | 'terbit' | 'arsip';
export type KelompokAcara = 'aktif' | 'selesai' | 'arsip';

export type AcaraDasbor = {
  projectId: number;
  nama1: string;
  nama2: string;
  slug: string | null;
  klienNama: string;
  orderKode: string | null;
  lunas: boolean;
  status: StatusAcara;
  kelompok: KelompokAcara;
  sesiPertama: string | null;
  sesiBerikut: string | null;
  jumlahSesi: number;
  selesai: Langkah[];
  revisiTerbuka: number;
};

type Draft = {
  nama1?: string; nama2?: string; galeri?: string[]; foto_sampul?: string;
  rekening?: { nomor?: string }; qris_path?: string; musik_path?: string;
};

export function langkahSelesai(a: {
  draft: Draft; jumlahSesi: number; disetujui: boolean; terbit: boolean;
}): Langkah[] {
  const d = a.draft;
  const cek: Record<Langkah, boolean> = {
    mempelai: Boolean(d.nama1?.trim() && d.nama2?.trim()),
    acara: a.jumlahSesi > 0,
    galeri: Boolean(d.galeri?.length || d.foto_sampul),
    amplop: Boolean(d.rekening?.nomor || d.qris_path),
    musik: Boolean(d.musik_path),
    acc: a.disetujui,
    terbit: a.terbit,
  };
  return LANGKAH.filter((l) => cek[l]);
}

export function statusAcara(a: { arsip: boolean; terbit: boolean; disetujui: boolean; pratinjauDikirim: boolean }): StatusAcara {
  if (a.arsip) return 'arsip';
  if (a.terbit) return 'terbit';
  if (a.disetujui) return 'disetujui';
  if (a.pratinjauDikirim) return 'menunggu_acc';
  return 'draf';
}

/* Tanggal kalender di WIB, untuk menghitung H-n tanpa terpengaruh zona server. */
const tanggalWib = (d: Date) => new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10);

/* Selisih hari kalender WIB: 0 = hari ini, 3 = H-3, negatif = sudah lewat. */
export function hMinus(iso: string, sekarang = new Date()): number {
  const a = Date.parse(tanggalWib(new Date(iso)));
  const b = Date.parse(tanggalWib(sekarang));
  return Math.round((a - b) / 86_400_000);
}

export function labelH(n: number): string {
  if (n === 0) return 'Hari ini';
  if (n > 0) return `H-${n}`;
  return 'Selesai';
}

type Baris = {
  id: string; slug: string | null; draft_config: unknown; published_at: string | null;
  diarsip_pada: string | null; setuju_hash: string | null; pratinjau: boolean;
  kode: string | null; status: string | null; nama_klien: string | null;
  jumlah_sesi: string; sesi_pertama: string | null; sesi_terakhir: string | null;
  sesi_berikut: string | null; revisi: string;
};

export async function daftarAcaraDasbor(db: Db, sekarang = new Date()): Promise<AcaraDasbor[]> {
  const rows = await db.query<Baris>(
    `select p.id::text, p.slug, p.draft_config, p.published_at::text, p.diarsip_pada::text, p.setuju_hash,
            p.pratinjau_token is not null as pratinjau,
            o.kode, o.status, o.nama as nama_klien,
            s.jumlah::text as jumlah_sesi, s.pertama as sesi_pertama, s.terakhir as sesi_terakhir,
            s.berikut as sesi_berikut,
            (select count(*) from revisi r where r.project_id = p.id and r.status = 'terbuka')::text as revisi
       from projects p
       left join lateral (
         select kode, status, nama from orders
          where project_id = p.id order by dibuat_pada desc, id desc limit 1
       ) o on true
       left join lateral (
         select count(*) as jumlah, min(mulai)::text as pertama, max(mulai)::text as terakhir,
                min(mulai) filter (where mulai >= $1::timestamptz - interval '12 hours')::text as berikut
           from event_sessions where project_id = p.id
       ) s on true
      where o.status is null or o.status <> 'batal'`,
    [sekarang.toISOString()],
  );

  /* ACC hanya berlaku untuk versi draf yang disetujui; draf yang diubah sesudahnya
     perlu ACC ulang (sama dengan aturan bolehTerbit). Dicek hanya untuk yang belum terbit. */
  const accSah = new Set<string>();
  for (const r of rows) {
    if (r.setuju_hash && r.published_at == null && r.diarsip_pada == null && r.setuju_hash === (await hashDraft(db, Number(r.id)))) {
      accSah.add(r.id);
    }
  }

  const daftar = rows.map((r): AcaraDasbor => {
    const draft = bacaJson<Draft>(r.draft_config) ?? {};
    const terbit = r.published_at != null;
    const disetujui = terbit ? r.setuju_hash != null : accSah.has(r.id);
    const jumlahSesi = Number(r.jumlah_sesi || 0);
    const arsip = r.diarsip_pada != null;
    const lewat = r.sesi_terakhir != null && hMinus(r.sesi_terakhir, sekarang) < 0;
    return {
      projectId: Number(r.id),
      nama1: String(draft.nama1 || ''),
      nama2: String(draft.nama2 || ''),
      slug: r.slug,
      klienNama: r.nama_klien || '',
      orderKode: r.kode,
      lunas: r.status == null || r.status === 'lunas',
      status: statusAcara({ arsip, terbit, disetujui, pratinjauDikirim: r.pratinjau || r.setuju_hash != null }),
      kelompok: arsip ? 'arsip' : lewat ? 'selesai' : 'aktif',
      sesiPertama: r.sesi_pertama,
      sesiBerikut: r.sesi_berikut,
      jumlahSesi,
      selesai: langkahSelesai({ draft, jumlahSesi, disetujui, terbit }),
      revisiTerbuka: Number(r.revisi || 0),
    };
  });
  return urutkanAcara(daftar);
}

/* Terdekat di atas; acara tanpa tanggal di bawah acara bertanggal; yang sudah lewat
   diurut dari yang paling baru selesai. */
export function urutkanAcara(daftar: AcaraDasbor[]): AcaraDasbor[] {
  const kunci = (a: AcaraDasbor) => a.sesiBerikut ?? a.sesiPertama;
  return [...daftar].sort((a, b) => {
    const ka = kunci(a), kb = kunci(b);
    if (!ka || !kb) return ka ? -1 : kb ? 1 : b.projectId - a.projectId;
    const ta = Date.parse(ka), tb = Date.parse(kb);
    if (a.kelompok === 'aktif' && b.kelompok === 'aktif') return ta - tb;
    return tb - ta;
  });
}

/* ---------- Beranda: tugas urut paling mendesak ---------- */

export type BuktiMasuk = { kode: string; nama: string; harga: number; templateNama: string | null; dibuatPada: string };

export type Tugas =
  | { jenis: 'bukti'; bukti: BuktiMasuk }
  | { jenis: 'revisi'; acara: AcaraDasbor }
  | { jenis: 'siap_terbit'; acara: AcaraDasbor }
  | { jenis: 'segera'; acara: AcaraDasbor; h: number }
  | { jenis: 'data_kurang'; acara: AcaraDasbor; kurang: string[] };

export function susunTugas(bukti: BuktiMasuk[], acara: AcaraDasbor[], sekarang = new Date()): Tugas[] {
  const t: Tugas[] = bukti.map((b) => ({ jenis: 'bukti' as const, bukti: b }));
  const aktif = acara.filter((a) => a.kelompok === 'aktif');

  for (const a of aktif) if (a.revisiTerbuka > 0 && a.status !== 'terbit') t.push({ jenis: 'revisi', acara: a });
  for (const a of aktif) {
    if (a.status === 'disetujui' && a.lunas && a.revisiTerbuka === 0) t.push({ jenis: 'siap_terbit', acara: a });
  }
  const segera = aktif
    .filter((a) => a.sesiBerikut)
    .map((a) => ({ a, h: hMinus(a.sesiBerikut!, sekarang) }))
    .filter((x) => x.h >= 0 && x.h <= 7)
    .sort((x, y) => x.h - y.h);
  for (const x of segera) t.push({ jenis: 'segera', acara: x.a, h: x.h });

  for (const a of aktif) {
    if (a.status === 'terbit' || !a.lunas) continue;
    const kurang = [];
    if (!a.selesai.includes('mempelai')) kurang.push('nama mempelai');
    if (!a.selesai.includes('acara')) kurang.push('sesi acara');
    if (kurang.length) t.push({ jenis: 'data_kurang', acara: a, kurang });
  }
  return t;
}

export async function buktiMasuk(db: Db): Promise<BuktiMasuk[]> {
  const rows = await db.query<{ kode: string; nama: string | null; harga: string | number; template_nama: string | null; dibuat_pada: string }>(
    `select o.kode, o.nama, o.harga, t.nama as template_nama, o.dibuat_pada::text
       from orders o left join templates t on t.id = o.template_id
      where o.status = 'menunggu_verifikasi'
      order by o.dibuat_pada asc`,
  );
  return rows.map((r) => ({
    kode: r.kode, nama: r.nama || '', harga: Number(r.harga), templateNama: r.template_nama, dibuatPada: r.dibuat_pada,
  }));
}

/* ---------- Editor: satu tombol "aksi berikutnya" di kepala ---------- */

/* Sama dengan StatusPersetujuan di lib/persetujuan.ts (tidak diimpor sebagai tipe supaya
   modul ini tetap ringan dipakai tes). */
type Persetujuan = 'belum' | 'menunggu' | 'revisi' | 'disetujui' | 'berubah';

export type AksiBerikut =
  | { jenis: 'arsip' }
  | { jenis: 'lunas' }
  | { jenis: 'lengkapi'; langkah: 'mempelai' | 'acara' }
  | { jenis: 'salin' }
  | { jenis: 'terbitkan'; ulang: boolean }
  | { jenis: 'revisi'; jumlah: number }
  | { jenis: 'tunggu_acc' }
  | { jenis: 'kirim_pratinjau'; ulang: boolean };

export type KeadaanEditor = {
  arsip: boolean; lunas: boolean; namaLengkap: boolean; jumlahSesi: number;
  persetujuan: Persetujuan; terbit: boolean; adaPerubahan: boolean; revisiTerbuka: number;
};

/* Urutan mengikuti syarat terbit (docs/ux/dashboard-admin.md): lunas → isi wajib → ACC → terbit. */
export function aksiBerikut(k: KeadaanEditor): AksiBerikut {
  if (k.arsip) return { jenis: 'arsip' };
  if (!k.lunas) return { jenis: 'lunas' };
  if (!k.namaLengkap) return { jenis: 'lengkapi', langkah: 'mempelai' };
  if (k.jumlahSesi === 0) return { jenis: 'lengkapi', langkah: 'acara' };
  if (k.terbit && !k.adaPerubahan) return { jenis: 'salin' };
  if (k.persetujuan === 'disetujui') return { jenis: 'terbitkan', ulang: k.terbit };
  if (k.persetujuan === 'revisi') return { jenis: 'revisi', jumlah: k.revisiTerbuka };
  if (k.persetujuan === 'menunggu') return { jenis: 'tunggu_acc' };
  return { jenis: 'kirim_pratinjau', ulang: k.persetujuan === 'berubah' };
}

/* "Terbitkan tanpa ACC" untuk darurat: semua syarat lain terpenuhi, hanya ACC yang kurang. */
export function bolehTanpaAcc(k: KeadaanEditor): boolean {
  return !k.arsip && k.lunas && k.namaLengkap && k.jumlahSesi > 0
    && k.persetujuan !== 'disetujui' && (!k.terbit || k.adaPerubahan);
}

/* Sesi terdekat yang belum lewat (toleransi 12 jam, sama dengan daftar Acara);
   bila semua sudah lewat, sesi terakhir. */
export function sesiBerikutDari(mulai: string[], sekarang = new Date()): string | null {
  const urut = [...mulai].sort((a, b) => Date.parse(a) - Date.parse(b));
  const batas = sekarang.getTime() - 12 * 3600_000;
  return urut.find((m) => Date.parse(m) >= batas) ?? urut.at(-1) ?? null;
}
