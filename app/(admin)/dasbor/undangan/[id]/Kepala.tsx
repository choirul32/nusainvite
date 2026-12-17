import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { cn } from '@/components/utils';
import { labelH, type StatusAcara } from '@/lib/acara-dasbor';
import { NADA, type Nada } from '../../_beranda/kartu';

/* Kepala editor v2 (R4). HP: tombol kembali + judul. Laptop: remah roti, nama + chip, dan
   tombol di kanan (menu ⋯, aksi berikutnya). Di layar isian, judul HP = nama layar
   sedangkan judul laptop tetap nama pasangan (nama layar jadi judul kartu isian). */

const STATUS: Record<StatusAcara, { label: string; nada: Nada }> = {
  draf: { label: 'Draf', nada: 'netral' },
  menunggu_acc: { label: 'Menunggu ACC', nada: 'peringatan' },
  disetujui: { label: 'Disetujui', nada: 'info' },
  terbit: { label: 'Terbit', nada: 'sukses' },
  arsip: { label: 'Arsip', nada: 'netral' },
};

export function ChipStatus({ status }: { status: StatusAcara }) {
  return <Chip nada={STATUS[status].nada}>{STATUS[status].label}</Chip>;
}

export function Chip({ nada, children }: { nada: Nada; children: React.ReactNode }) {
  return (
    <span className={cn('inline-flex h-[30px] items-center rounded-full px-3 text-[15px] font-semibold lg:h-[26px] lg:px-2.5 lg:text-[13px]', NADA[nada].latar)}>
      {children}
    </span>
  );
}

export function InfoAcara({ status, h, tanggal, lunas }: { status: StatusAcara; h: number | null; tanggal: string | null; lunas: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2 lg:gap-3">
      <ChipStatus status={status} />
      {!lunas ? <Chip nada="peringatan">Belum lunas</Chip> : null}
      {tanggal ? (
        <span className={cn('text-[15px] lg:text-sm', h != null && h >= 0 && h <= 7 ? 'font-semibold text-bahaya' : 'text-muted-foreground')}>
          {tanggal}{h != null ? ` · ${labelH(h)}` : ''}
        </span>
      ) : null}
    </div>
  );
}

export function KepalaEditor({ nama, judulHp, kembali, remah, info, kanan, kananHp }: {
  nama: string;
  /** Remah roti laptop; yang terakhir tanpa href. */
  remah: { label: string; href?: string }[];
  /** Judul di HP; default nama pasangan. */
  judulHp?: string;
  kembali: { href: string; label: string };
  info: React.ReactNode;
  /** Tombol kanan laptop. */
  kanan: React.ReactNode;
  /** Tombol kanan bilah HP (menu ⋯). */
  kananHp?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-2.5 lg:flex-row lg:items-end lg:gap-4">
      <div className="-mx-2 -mt-2 flex items-center gap-1 lg:hidden">
        <Link href={kembali.href} className="flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-muted" aria-label={`Kembali ke ${kembali.label}`}>
          <ChevronLeft className="size-5" aria-hidden="true" />
        </Link>
        <span className="min-w-0 flex-1 truncate text-[15px] text-muted-foreground">{kembali.label}</span>
        {kananHp}
      </div>
      <div className="min-w-0 flex-1">
        <nav aria-label="Remah roti" className="hidden text-[13px] text-muted-foreground lg:block">
          {remah.map((r, i) => (
            <span key={r.label}>
              {i > 0 ? ' / ' : ''}
              {r.href ? <Link href={r.href} className="hover:text-foreground hover:underline">{r.label}</Link> : <span aria-current="page">{r.label}</span>}
            </span>
          ))}
        </nav>
        <div className="flex flex-col gap-2.5 lg:mt-1.5 lg:flex-row lg:items-center lg:gap-3">
          <h1 className="text-[26px] leading-tight font-bold">
            {judulHp && judulHp !== nama ? <><span className="lg:hidden">{judulHp}</span><span className="hidden lg:inline">{nama}</span></> : nama}
          </h1>
          <div className={cn(judulHp && judulHp !== nama && 'hidden lg:block')}>{info}</div>
        </div>
      </div>
      <div className="hidden items-center gap-2.5 lg:flex">{kanan}</div>
    </header>
  );
}
