import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/components/utils';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { buatUndangan, HARGA } from '@/lib/undangan-admin';
import { daftarTemplate } from '@/lib/pesanan';
import { PilihTemplate } from '../../_ui/klien';
import { TOMBOL } from '../../_beranda/gaya';
import TombolProses from '../../../_komponen/TombolProses';
import { Catatan, INPUT, LABEL, SELECT } from '../[id]/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Buat undangan — Dashboard' };

/* Buat undangan v2 (R9): satu kartu isian, server action POST biasa (tanpa JS). */
export default async function BuatUndangan({ searchParams }: {
  searchParams: Promise<{ err?: string }>;
}) {
  const s = await sesiAdminBaru();
  if (!s) return null;
  const p = await searchParams;
  const templates = await daftarTemplate(s.db);

  /* Server action: menerima form POST biasa dari browser (tanpa JS). */
  async function simpan(f: FormData) {
    'use server';
    const s = await sesiAdminBaru();
    if (!s) redirect('/masuk');
    const h = await buatUndangan(s.db, {
      nama1: String(f.get('nama1') || ''),
      nama2: String(f.get('nama2') || ''),
      klienNama: String(f.get('klienNama') || ''),
      klienWa: String(f.get('klienWa') || ''),
      templateKode: String(f.get('templateKode') || 'boarding-pass'),
    });
    if (!h.ok) redirect(`/dasbor/undangan/baru?err=${encodeURIComponent(h.alasan)}`);
    redirect(`/dasbor/undangan/${h.projectId}`);
  }

  return (
    <div className="flex max-w-xl flex-col gap-4 lg:gap-5">
      <header>
        <Link href="/dasbor/undangan" className="-ml-1 inline-flex min-h-11 items-center gap-1 text-[15px] text-muted-foreground hover:text-foreground lg:min-h-9 lg:text-sm">
          <ChevronLeft className="size-4" aria-hidden="true" />Semua undangan
        </Link>
        <h1 className="mt-1 text-[26px] leading-tight font-bold lg:text-[28px]">Buat undangan</h1>
        <p className="mt-2 text-[15px] text-pretty text-muted-foreground lg:text-sm">
          Order dibuat otomatis dengan status <strong className="font-semibold text-foreground">menunggu bayar</strong> ({rupiah(HARGA)}).
          Undangan baru tampil ke tamu setelah order lunas, klien menyetujui, dan kamu menekan terbitkan.
        </p>
      </header>

      {p.err ? <Catatan nada="bahaya"><span role="alert">{p.err}</span></Catatan> : null}

      <form action={simpan} className="@container grid gap-4 rounded-xl border bg-card p-4 shadow-sm lg:p-5">
        <div>
          <label htmlFor="klienNama" className={LABEL}>Nama klien / pemesan</label>
          <input id="klienNama" name="klienNama" autoComplete="off" required maxLength={80} placeholder="Rani" className={INPUT} />
        </div>
        <div>
          <label htmlFor="klienWa" className={LABEL}>Nomor WhatsApp klien (opsional)</label>
          <input id="klienWa" name="klienWa" type="tel" inputMode="tel" autoComplete="off" maxLength={20} placeholder="08123456789" className={INPUT} />
        </div>
        <div className="grid gap-4 @md:grid-cols-2 @md:gap-3">
          <div>
            <label htmlFor="nama1" className={LABEL}>Nama mempelai 1</label>
            <input id="nama1" name="nama1" autoComplete="off" required maxLength={60} placeholder="Rani" className={INPUT} />
          </div>
          <div>
            <label htmlFor="nama2" className={LABEL}>Nama mempelai 2</label>
            <input id="nama2" name="nama2" autoComplete="off" required maxLength={60} placeholder="Dimas" className={INPUT} />
          </div>
        </div>
        <div>
          <label htmlFor="templateKode" className={LABEL}>Template</label>
          <PilihTemplate templates={templates} awal="boarding-pass" className={SELECT} />
        </div>
        <TombolProses className={buttonVariants({ className: cn(TOMBOL, 'w-full @md:w-auto @md:justify-self-start') })} teksProses="Membuat…">
          Buat undangan
        </TombolProses>
      </form>
    </div>
  );
}

function rupiah(n: number) {
  return 'Rp' + n.toLocaleString('id-ID');
}
