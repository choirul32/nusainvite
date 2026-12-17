import { cn } from '@/components/utils';

/* Kelas & komponen kecil isian editor v2 (R4b), Tailwind + token shadcn.

   Modul ini BUKAN client component. Kalau ditandai 'use client', semua ekspornya menjadi
   client reference dan server component tidak bisa memanggil fungsi murni seperti `teks()`.
   Komponen yang butuh event handler punya berkas 'use client' sendiri. */

/* Isian ≥44px di HP, 40px di laptop; teks 16px di HP supaya iOS tidak memperbesar layar. */
export const INPUT =
  'h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-base text-foreground shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50 lg:h-10 lg:text-sm';
export const TEXTAREA = cn(INPUT, 'h-auto min-h-24 py-2.5 lg:h-auto');
export const SELECT = cn(INPUT, 'pr-8');
export const INPUT_FILE = cn(INPUT, 'h-auto py-2 file:mr-3 file:rounded file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-foreground lg:h-auto');
export const LABEL = 'mb-1.5 block text-[13px] font-medium text-muted-foreground';
export const KET = 'text-[13px] text-muted-foreground';
export const FORM = 'grid gap-3';
/* Kolom mengikuti lebar Kotak (container query), bukan layar: di laptop kolom isian diapit
   langkah + pratinjau, jadi lebar layar menipu. */
export const GRID2 = 'grid gap-3 @md:grid-cols-2';
export const GRID3 = 'grid gap-3 @xl:grid-cols-3';
/* Kartu item dalam daftar (sesi, lagu, petugas, foto). */
export const ITEM = 'rounded-lg border bg-background/60 p-3';
/* Label checkbox hapus: area ketuk 44px. */
export const LABEL_HAPUS = 'flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-bahaya';
export const CENTANG = 'size-5 shrink-0 accent-bahaya';

export function Kotak({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cn('@container mb-4 rounded-xl border bg-card p-4 text-card-foreground lg:p-5', className)}>{children}</section>;
}

export function Judul({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h2 className="text-base font-semibold">{children}</h2>
      {sub ? <p className={cn(KET, 'mt-1 text-pretty')}>{sub}</p> : null}
    </div>
  );
}

/* Kotak pemberitahuan pendek. */
export function Catatan({ children, nada = 'peringatan', className }: {
  children: React.ReactNode; nada?: 'peringatan' | 'info' | 'sukses' | 'bahaya'; className?: string;
}) {
  const warna = {
    peringatan: 'bg-peringatan-latar text-peringatan',
    info: 'bg-info-latar text-info',
    sukses: 'bg-sukses-latar text-sukses',
    bahaya: 'bg-bahaya-latar text-bahaya',
  }[nada];
  return <p className={cn('rounded-md px-3 py-2.5 text-sm', warna, className)}>{children}</p>;
}
