import Link from 'next/link';
import { CalendarX, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/components/utils';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { daftarAcaraDasbor, hMinus, labelH, type AcaraDasbor, type KelompokAcara } from '@/lib/acara-dasbor';
import { namaPasangan, tanggalPendek } from '../_ui/komponen';
import { NADA } from '../_beranda/kartu';
import { TOMBOL } from '../_beranda/gaya';
import { Chip, ChipStatus } from './[id]/Kepala';
import { Progres } from './[id]/Langkah';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Acara — Dashboard' };

const KELOMPOK: { nilai: KelompokAcara; label: string }[] = [
  { nilai: 'aktif', label: 'Aktif' },
  { nilai: 'selesai', label: 'Selesai' },
  { nilai: 'arsip', label: 'Arsip' },
];

/* Daftar acara v2 (R6): urut tanggal (terdekat di atas), cari + saring Aktif/Selesai/Arsip.
   HP: kartu terpisah. Laptop (lg): baris dalam satu kartu, seperti Beranda. */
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
    <div className="ds-v2 flex flex-col gap-4 lg:gap-5">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[15px] text-muted-foreground lg:text-sm">{jumlah.aktif} aktif · urut tanggal terdekat</p>
          <h1 className="mt-1 text-[26px] leading-tight font-bold lg:text-[28px]">Acara</h1>
        </div>
        <Button asChild className={TOMBOL}>
          <Link href="/dasbor/undangan/baru"><Plus aria-hidden="true" />Acara baru</Link>
        </Button>
      </header>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <form action="/dasbor/undangan" method="get" role="search" className="relative flex-1">
          {kelompok !== 'aktif' ? <input type="hidden" name="k" value={kelompok} /> : null}
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            name="q"
            defaultValue={p.q || ''}
            placeholder="Cari nama, klien, kode order"
            aria-label="Cari acara"
            className="h-11 bg-card pl-9 text-base lg:h-10 lg:text-sm"
          />
        </form>
        <nav aria-label="Saring acara" className="flex gap-1 rounded-xl bg-muted p-1">
          {KELOMPOK.map((k) => {
            const aktif = k.nilai === kelompok;
            return (
              <Link
                key={k.nilai}
                href={href(k.nilai)}
                aria-current={aktif ? 'page' : undefined}
                className={cn(
                  'flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-[15px] font-semibold text-muted-foreground lg:h-8 lg:text-sm',
                  aktif ? 'bg-card text-foreground shadow-sm' : 'hover:text-foreground',
                )}
              >
                {k.label}
                <span className="text-[13px] font-normal text-muted-foreground">{jumlah[k.nilai]}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {daftar.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border bg-card px-6 py-10 text-center shadow-sm">
          <CalendarX className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="text-base font-semibold">
            {cari ? 'Tidak ada yang cocok' : kelompok === 'aktif' ? 'Belum ada acara aktif' : 'Kosong'}
          </p>
          <p className="text-[15px] text-muted-foreground">
            {cari ? `Tidak ada acara ${KELOMPOK.find((k) => k.nilai === kelompok)!.label.toLowerCase()} untuk “${p.q}”.`
              : kelompok === 'aktif' ? 'Buat acara baru setelah pesanan lunas.' : 'Belum ada acara di sini.'}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3 lg:gap-0 lg:overflow-hidden lg:rounded-xl lg:border lg:bg-card lg:shadow-sm">
          {daftar.map((a) => <BarisAcara key={a.projectId} a={a} sekarang={sekarang} />)}
        </ul>
      )}
    </div>
  );
}

function BarisAcara({ a, sekarang }: { a: AcaraDasbor; sekarang: Date }) {
  const tanggal = a.sesiBerikut || a.sesiPertama;
  const h = a.sesiBerikut && a.kelompok === 'aktif' ? hMinus(a.sesiBerikut, sekarang) : null;
  return (
    <li className="rounded-xl border bg-card shadow-sm lg:rounded-none lg:border-0 lg:border-t lg:shadow-none lg:first:border-t-0">
      <Link
        href={`/dasbor/undangan/${a.projectId}`}
        className="flex items-start gap-3 rounded-xl p-4 hover:bg-muted/50 lg:items-center lg:gap-4 lg:rounded-none lg:px-[18px] lg:py-3.5"
      >
        <span
          className={cn(
            'flex h-11 w-14 shrink-0 items-center justify-center rounded-lg text-[13px] font-bold',
            NADA[h != null && h >= 0 && h <= 7 ? 'info' : 'netral'].latar,
          )}
        >
          {h != null && h >= 0 ? labelH(h) : '—'}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-4">
          <div className="min-w-0 lg:w-[40%] lg:shrink-0">
            <span className="block truncate text-base font-semibold lg:text-[15px]">{namaPasangan(a)}</span>
            <span className="block text-[15px] text-muted-foreground lg:text-sm">
              {tanggal ? tanggalPendek(tanggal) : 'Tanggal belum diisi'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <ChipStatus status={a.status} />
            {!a.lunas ? <Chip nada="peringatan">Belum lunas</Chip> : null}
            {a.revisiTerbuka > 0 ? <Chip nada="bahaya">{a.revisiTerbuka} revisi</Chip> : null}
          </div>
          {a.status === 'terbit' || a.status === 'arsip' ? null : (
            <div className="mt-1 w-full lg:mt-0 lg:ml-auto lg:w-36 lg:shrink-0">
              <Progres n={a.selesai.length} />
            </div>
          )}
        </div>
      </Link>
    </li>
  );
}
