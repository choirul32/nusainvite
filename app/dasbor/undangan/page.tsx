import Link from 'next/link';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { daftarAcaraDasbor, hMinus, labelH, type KelompokAcara } from '@/lib/acara-dasbor';
import { Chip, ChipStatus, Progres, namaPasangan, tanggalPendek } from '../_ui/komponen';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Acara — Dashboard' };

const KELOMPOK: { nilai: KelompokAcara; label: string }[] = [
  { nilai: 'aktif', label: 'Aktif' },
  { nilai: 'selesai', label: 'Selesai' },
  { nilai: 'arsip', label: 'Arsip' },
];

/* Daftar acara: kartu urut tanggal (terdekat di atas), cari + filter Aktif/Selesai/Arsip. */
export default async function DaftarAcara({ searchParams }: { searchParams: Promise<{ q?: string; k?: string }> }) {
  const s = await sesiAdminBaru();
  if (!s) return null;
  const p = await searchParams;
  const kelompok = KELOMPOK.some((k) => k.nilai === p.k) ? (p.k as KelompokAcara) : 'aktif';
  const cari = (p.q || '').trim().toLowerCase();
  const sekarang = new Date();

  const semua = await daftarAcaraDasbor(s.db, sekarang);
  const jumlah = Object.fromEntries(KELOMPOK.map((k) => [k.nilai, semua.filter((a) => a.kelompok === k.nilai).length]));
  const daftar = semua.filter((a) =>
    a.kelompok === kelompok &&
    (!cari || `${a.nama1} ${a.nama2} ${a.klienNama} ${a.slug || ''} ${a.orderKode || ''}`.toLowerCase().includes(cari)));

  const href = (k: KelompokAcara) => {
    const q = new URLSearchParams();
    if (k !== 'aktif') q.set('k', k);
    if (p.q) q.set('q', p.q);
    return q.size ? `/dasbor/undangan?${q}` : '/dasbor/undangan';
  };

  return (
    <>
      <div className="ds-judul">
        <h1>Acara</h1>
        <Link href="/dasbor/undangan/baru" className="ds-tombol ds-tombol-utama">+ Acara baru</Link>
      </div>

      <form action="/dasbor/undangan" method="get" className="ds-cari" role="search">
        {kelompok !== 'aktif' ? <input type="hidden" name="k" value={kelompok} /> : null}
        <input
          className="ds-input"
          type="search"
          name="q"
          defaultValue={p.q || ''}
          placeholder="Cari nama, klien, kode order"
          aria-label="Cari acara"
        />
        <button type="submit" className="ds-tombol ds-tombol-gelap">Cari</button>
      </form>

      <nav className="ds-saring" aria-label="Saring acara">
        {KELOMPOK.map((k) => (
          <Link key={k.nilai} href={href(k.nilai)} aria-current={k.nilai === kelompok ? 'true' : undefined}>
            {k.label} ({jumlah[k.nilai]})
          </Link>
        ))}
      </nav>

      {daftar.length === 0 ? (
        <p className="ds-kosong">
          {cari ? 'Tidak ada acara yang cocok dengan pencarian.' : kelompok === 'aktif' ? 'Belum ada acara aktif.' : 'Kosong.'}
        </p>
      ) : (
        <div className="ds-daftar">
          {daftar.map((a) => {
            const tanggal = a.sesiBerikut || a.sesiPertama;
            const h = a.sesiBerikut ? hMinus(a.sesiBerikut, sekarang) : null;
            return (
              <Link key={a.projectId} href={`/dasbor/undangan/${a.projectId}`} className="ds-kartu">
                <div className="ds-baris" style={{ justifyContent: 'space-between' }}>
                  <h2>{namaPasangan(a)}</h2>
                  <ChipStatus status={a.status} />
                </div>
                <div className="ds-baris" style={{ marginTop: 6 }}>
                  <span className="ds-ket" style={{ margin: 0 }}>{tanggal ? tanggalPendek(tanggal) : 'Tanggal belum diisi'}</span>
                  {h != null && h >= 0 && a.kelompok === 'aktif' ? <Chip warna={h <= 7 ? 'biru' : undefined}>{labelH(h)}</Chip> : null}
                  {!a.lunas ? <Chip warna="merah">Belum lunas</Chip> : null}
                  {a.revisiTerbuka > 0 ? <Chip warna="kuning">{a.revisiTerbuka} revisi</Chip> : null}
                </div>
                <Progres acara={a} />
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
