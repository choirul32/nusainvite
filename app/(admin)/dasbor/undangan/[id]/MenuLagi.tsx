import Link from 'next/link';
import { HARGA, type ambilUndanganAdmin } from '@/lib/undangan-admin';
import { Konfirmasi } from '../../_ui/klien';
import { arsipkanAksi } from './aksi';
import { rupiah } from './format';

/* Menu ⋯: info pesanan dan aksi jarang. */
export default function MenuLagi({ projectId, u, linkPublik }: {
  projectId: number; u: NonNullable<Awaited<ReturnType<typeof ambilUndanganAdmin>>>; linkPublik: string | null;
}) {
  return (
    <details className="ds-lagi">
      <summary aria-label="Menu lainnya">⋯</summary>
      <div className="ds-profil-menu">
        <p>
          Klien: {u.klienNama || '—'}<br />
          Order <code>{u.orderKode || '—'}</code> · {rupiah(u.orderHarga ?? HARGA)}<br />
          Template: {u.templateKode}
        </p>
        {linkPublik ? <a href={linkPublik} target="_blank" rel="noopener">Buka halaman tamu ↗</a> : null}
        <Link href={`/dasbor/undangan/${projectId}?tab=alamat`}>Ganti alamat (/{u.slug || '…'})</Link>
        <Link href={`/dasbor/undangan/${projectId}?tab=persetujuan`}>Pratinjau & ACC</Link>
        <Link href={`/dasbor/undangan/${projectId}?tab=template`}>Ganti template</Link>
        <Link href={`/dasbor/undangan/${projectId}?tab=terbit`}>Status terbit</Link>
        {u.diarsipPada ? (
          <Konfirmasi
            action={arsipkanAksi.bind(null, projectId, false)}
            label="Keluarkan dari arsip"
            judul="Keluarkan dari arsip?"
            teks="Undangan tampil lagi untuk tamu bila sudah terbit dan masa aktifnya belum lewat."
            labelYa="Keluarkan"
            kelas="ds-tombol-garis"
          />
        ) : (
          <Konfirmasi
            action={arsipkanAksi.bind(null, projectId, true)}
            label="Arsipkan"
            judul="Arsipkan undangan ini?"
            teks="Tamu tidak bisa membuka undangan lagi. Data tetap tersimpan dan bisa dikeluarkan dari arsip kapan saja."
            labelYa="Arsipkan"
            kelas="ds-tombol-bahaya"
          />
        )}
      </div>
    </details>
  );
}
