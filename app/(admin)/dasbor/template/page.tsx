import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/components/utils';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { contohProps } from '@/app/(publik)/u/_template/contoh';
import { daftarTerdaftar } from '@/app/(publik)/u/_template/index';
import '@/app/(publik)/u/_template/daftar';
import { TOMBOL } from '../_beranda/gaya';
import { Catatan } from '../undangan/[id]/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Template — Dashboard' };

/* Pratinjau template memakai data contoh (tanpa DB), supaya admin bisa memeriksa hasil render
   sebelum/ketika memilih template untuk sebuah undangan. Daftar template dibaca dari registry
   kode, bukan dari tabel `templates`, supaya hanya template yang benar-benar punya komponen
   yang tampil. */
export default async function HalamanTemplate({ searchParams }: {
  searchParams: Promise<{ kode?: string; tamu?: string }>;
}) {
  const s = await sesiAdminBaru();
  if (!s) return null;
  const p = await searchParams;
  /* `biru` adalah kode lama untuk komponen yang sekarang bernama boarding-pass. */
  const diminta = p.kode || 'boarding-pass';
  const kode = diminta === 'biru' ? 'boarding-pass' : diminta;
  const tampilkanTamu = p.tamu !== '0';

  const props = contohProps({ tamu: tampilkanTamu, lengkap: true });

  /* Daftar diambil dari registry, bukan ditulis tangan: template yang belum punya komponen
     tidak boleh muncul di sini. */
  const daftar = daftarTerdaftar().map((t) => ({ kode: t.kode, nama: t.nama }));

  /* Pencarian harus PERSIS: kode tak dikenal tampil sebagai pesan "belum ada komponen",
     bukan diam-diam jatuh ke template bawaan. */
  const tepat = daftarTerdaftar().find((t) => t.kode === kode) ?? null;

  const href = (k: string, tamu: boolean) => `/dasbor/template?kode=${k}&tamu=${tamu ? '1' : '0'}`;

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <header>
        <h1 className="text-[26px] leading-tight font-bold lg:text-[28px]">Template</h1>
        <p className="mt-2 max-w-2xl text-[15px] text-pretty text-muted-foreground lg:text-sm">
          Pratinjau memakai data contoh. Template adalah komponen kode: tidak ada editor warna atau
          drag-and-drop, dan menambah template berarti menambah komponen.
        </p>
      </header>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <nav aria-label="Pilih template" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0">
          <div className="flex w-max min-w-full gap-1 rounded-xl bg-muted p-1">
            {daftar.map((t) => (
              <Link
                key={t.kode}
                href={href(t.kode, tampilkanTamu)}
                aria-current={kode === t.kode ? 'page' : undefined}
                className={cn(
                  'flex h-9 flex-1 items-center justify-center rounded-lg px-3 text-[15px] font-semibold whitespace-nowrap text-muted-foreground lg:h-8 lg:text-sm',
                  kode === t.kode ? 'bg-card text-foreground shadow-sm' : 'hover:text-foreground',
                )}
              >
                {t.nama}
              </Link>
            ))}
          </div>
        </nav>
        <Link href={href(kode, !tampilkanTamu)} className={buttonVariants({ variant: 'outline', className: cn(TOMBOL, 'bg-card lg:ml-auto') })}>
          {tampilkanTamu ? 'Lihat tanpa nama tamu' : 'Lihat dengan nama tamu'}
        </Link>
      </div>

      {!tepat ? (
        <Catatan nada="bahaya">
          Template <code className="font-mono">{kode}</code> belum punya komponen. Yang tersedia: {daftar.map((t) => t.kode).join(', ')}.
        </Catatan>
      ) : (
        <section aria-label={`Pratinjau ${tepat.nama}`}>
          <p className="mb-2 text-[13px] text-muted-foreground">
            Pratinjau di bawah adalah halaman tamu sesungguhnya (landscape). Geser ke samping.
          </p>
          {/* contain: template memakai position:fixed (layar penuh); kotak ini jadi wadahnya. */}
          <div className="relative h-[620px] overflow-hidden rounded-2xl border bg-[#FAF9F5] [contain:layout_paint]">
            {tepat.Komponen(props)}
          </div>
        </section>
      )}
    </div>
  );
}
