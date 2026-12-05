import type { Db } from './db';
import { ambilAcara, type Acara } from './acara.ts';
import { statusPersetujuan, type StatusPersetujuan } from './persetujuan.ts';

/* Satu sumber kebenaran untuk "acara ini sedang di tahap apa": dipakai header dashboard,
   kartu Langkah acara, dan beranda admin. */

export type Keadaan = 'selesai' | 'sekarang' | 'nanti' | 'lewati';
export type Langkah = { kunci: string; label: string; keadaan: Keadaan; wajib: boolean; ket: string; bagian: string };

export type FaktaAcara = {
  nama1: string; nama2: string;
  sesi: { mulai: string }[];
  adaFoto: boolean;
  jumlahTamu: number;
  status: StatusPersetujuan;
  terbit: boolean;
};

const HARI_MS = 86_400_000;

/* Selisih hari kalender WIB dari sekarang ke sesi berikut (atau terakhir bila semua lewat). */
export function hitungMundur(sesi: { mulai: string }[], kini = new Date()): { hari: number | null; label: string } {
  if (sesi.length === 0) return { hari: null, label: 'Tanggal belum ada' };
  const tglWib = (d: Date) => Math.floor((d.getTime() + 7 * 3_600_000) / HARI_MS);
  const waktu = sesi.map((s) => new Date(s.mulai)).filter((d) => !Number.isNaN(d.getTime())).sort((a, b) => a.getTime() - b.getTime());
  if (waktu.length === 0) return { hari: null, label: 'Tanggal belum ada' };
  const berikut = waktu.find((d) => tglWib(d) >= tglWib(kini)) ?? waktu[waktu.length - 1];
  const hari = tglWib(berikut) - tglWib(kini);
  if (hari > 0) return { hari, label: `H-${hari}` };
  if (hari === 0) return { hari, label: 'Hari H' };
  return { hari, label: 'Selesai' };
}

export function wajibLengkap(f: FaktaAcara): { ok: boolean; kurang: string[] } {
  const kurang: string[] = [];
  if (!f.nama1.trim() || !f.nama2.trim()) kurang.push('nama kedua mempelai');
  if (f.sesi.length === 0) kurang.push('minimal 1 sesi');
  if (f.jumlahTamu === 0) kurang.push('minimal 1 tamu');
  return { ok: kurang.length === 0, kurang };
}

/* Label status singkat + nada warna untuk lencana. */
export function statusAcara(f: FaktaAcara, kini = new Date()): { label: string; nada: 'abu' | 'kuning' | 'merah' | 'hijau' | 'biru' } {
  const m = hitungMundur(f.sesi, kini);
  if (f.terbit && m.hari !== null && m.hari < 0) return { label: 'Selesai', nada: 'abu' };
  if (f.status === 'revisi') return { label: 'Klien minta revisi', nada: 'merah' };
  if (f.status === 'menunggu') return { label: 'Menunggu persetujuan', nada: 'kuning' };
  if (f.terbit && f.status === 'berubah') return { label: 'Terbit · ada perubahan', nada: 'kuning' };
  if (f.terbit) return { label: 'Terbit', nada: 'hijau' };
  if (f.status === 'disetujui') return { label: 'Siap terbit', nada: 'biru' };
  if (!wajibLengkap(f).ok) return { label: 'Data belum lengkap', nada: 'abu' };
  return { label: 'Siap kirim pratinjau', nada: 'biru' };
}

export function hitungLangkah(f: FaktaAcara, kini = new Date()): Langkah[] {
  const detail = Boolean(f.nama1.trim() && f.nama2.trim() && f.sesi.length > 0);
  const tamu = f.jumlahTamu > 0;
  const dikirim = f.status !== 'belum';
  const disetujui = f.status === 'disetujui' || (f.terbit && f.status !== 'menunggu' && f.status !== 'revisi');
  const m = hitungMundur(f.sesi, kini);
  const lewat = m.hari !== null && m.hari < 0;

  const daftar: (Omit<Langkah, 'keadaan'> & { selesai: boolean })[] = [];
  const tambah = (kunci: string, label: string, selesai: boolean, wajib: boolean, ket: string, bagian: string) =>
    daftar.push({ kunci, label, wajib, ket, bagian, selesai });

  tambah('detail', 'Detail & sesi', detail, true,
    detail ? `${f.nama1} & ${f.nama2} · ${f.sesi.length} sesi` : 'Isi nama mempelai dan minimal 1 sesi', 'acara:detail');
  tambah('isi', 'Isi & foto', f.adaFoto, false, f.adaFoto ? 'Foto sudah ada' : 'Disarankan: foto, kisah, amplop', 'acara:isi');
  tambah('tamu', 'Daftar tamu', tamu, true, tamu ? `${f.jumlahTamu} tamu` : 'Tambah minimal 1 tamu', 'tamu');
  tambah('pratinjau', 'Kirim pratinjau', dikirim && f.status !== 'berubah', true,
    f.status === 'berubah' ? 'Draft berubah, kirim pratinjau baru' : dikirim ? 'Sudah dikirim ke klien' : 'Kirim ke klien lewat bot', 'acara:terbit');
  tambah('setuju', 'Disetujui klien', disetujui, true,
    f.status === 'revisi' ? 'Klien minta revisi' : disetujui ? 'Disetujui' : 'Menunggu jawaban klien', 'acara:terbit');
  tambah('terbit', 'Terbit', f.terbit, true, f.terbit ? 'Tamu bisa membuka undangan' : 'Terbitkan setelah disetujui', 'acara:terbit');
  tambah('hari', 'Hari H', lewat, true, m.label === 'Tanggal belum ada' ? 'Tanggal belum ada' : `${m.label} · check-in tamu`, 'checkin');

  /* Langkah "sekarang" = langkah wajib pertama yang belum selesai; yang opsional tidak menghalangi. */
  let sudahAdaSekarang = false;
  return daftar.map(({ selesai, ...l }) => {
    let keadaan: Keadaan;
    if (selesai) keadaan = 'selesai';
    else if (!l.wajib) keadaan = 'lewati';
    else if (!sudahAdaSekarang) { keadaan = 'sekarang'; sudahAdaSekarang = true; }
    else keadaan = 'nanti';
    return { ...l, keadaan };
  });
}

/* Tautan dashboard untuk satu bagian ('acara:detail' → tab acara, bagian detail). */
export function tautanBagian(bagian: string): string {
  const [tab, sub] = bagian.split(':');
  return sub ? `/app?tab=${tab}#b=${sub}` : `/app?tab=${tab}`;
}

export async function faktaAcara(db: Db, projectId: number, acara?: Acara | null): Promise<FaktaAcara | null> {
  const a = acara ?? await ambilAcara(db, projectId);
  if (!a) return null;
  const [t] = await db.query<{ n: string }>(
    `select count(*)::text n from guests where project_id = $1 and dihapus_pada is null`, [projectId],
  );
  const d = a.draft;
  return {
    nama1: d.nama1 || '', nama2: d.nama2 || '',
    sesi: a.sesi,
    adaFoto: Boolean(d.foto_sampul || d.foto_mempelai1 || d.foto_mempelai2 || (d.galeri ?? []).length),
    jumlahTamu: Number(t?.n ?? 0),
    status: await statusPersetujuan(db, projectId),
    terbit: Boolean(a.publishedAt),
  };
}
