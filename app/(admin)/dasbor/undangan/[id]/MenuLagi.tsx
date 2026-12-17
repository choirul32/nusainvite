import Link from 'next/link';
import { Ellipsis, ExternalLink } from 'lucide-react';
import { HARGA, type ambilUndanganAdmin } from '@/lib/undangan-admin';
import { Konfirmasi } from '../../_beranda/aksi';
import { arsipkanAksi } from './aksi';
import { rupiah } from './format';

/* Menu ⋯: info pesanan dan aksi jarang. <details> supaya tetap jalan tanpa JS. */

const BARIS = 'flex min-h-11 items-center gap-2 rounded-md px-3 text-[15px] hover:bg-muted lg:min-h-9 lg:text-sm';

export default function MenuLagi({ projectId, u, linkPublik }: {
  projectId: number; u: NonNullable<Awaited<ReturnType<typeof ambilUndanganAdmin>>>; linkPublik: string | null;
}) {
  const ke = (tab: string) => `/dasbor/undangan/${projectId}?tab=${tab}`;
  return (
    <details className="relative">
      <summary
        aria-label="Menu lainnya"
        className="flex size-11 cursor-pointer list-none items-center justify-center rounded-md border bg-card hover:bg-muted lg:size-10 [&::-webkit-details-marker]:hidden"
      >
        <Ellipsis className="size-5" aria-hidden="true" />
      </summary>
      <div className="absolute right-0 z-20 mt-1 flex w-72 flex-col gap-0.5 rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg">
        <p className="px-3 py-2 text-sm text-muted-foreground">
          Klien: {u.klienNama || '—'}<br />
          Order <code>{u.orderKode || '—'}</code> · {rupiah(u.orderHarga ?? HARGA)}<br />
          Template: {u.templateKode}
        </p>
        <div className="my-1 h-px bg-border" />
        {linkPublik ? (
          <a href={linkPublik} target="_blank" rel="noopener" className={BARIS}>
            Buka halaman tamu<ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        ) : null}
        <Link href={ke('alamat')} className={BARIS}>Ganti alamat (/{u.slug || '…'})</Link>
        <Link href={ke('template')} className={BARIS}>Ganti template</Link>
        <Link href={ke('terbit')} className={BARIS}>Status terbit</Link>
        <div className="my-1 h-px bg-border" />
        {u.diarsipPada ? (
          <Konfirmasi
            action={arsipkanAksi.bind(null, projectId, false)}
            label="Keluarkan dari arsip"
            variant="outline"
            judul="Keluarkan dari arsip?"
            teks="Undangan tampil lagi untuk tamu bila sudah terbit dan masa aktifnya belum lewat."
            labelYa="Keluarkan"
          />
        ) : (
          <Konfirmasi
            action={arsipkanAksi.bind(null, projectId, true)}
            label="Arsipkan"
            variant="destructive"
            judul="Arsipkan undangan ini?"
            teks="Tamu tidak bisa membuka undangan lagi. Data tetap tersimpan dan bisa dikeluarkan dari arsip kapan saja."
            labelYa="Arsipkan"
          />
        )}
      </div>
    </details>
  );
}
