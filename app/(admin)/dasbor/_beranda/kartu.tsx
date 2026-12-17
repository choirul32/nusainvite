import Link from 'next/link';
import { CircleCheck, Circle, Clock, MessageCircle, ReceiptText, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/utils';
import { labelH, type Tugas } from '@/lib/acara-dasbor';
import { ALASAN_TOLAK, rupiah } from '@/lib/jualan';
import { lunasiPesanan, tolakBuktiPesanan, terbitkanDariBeranda } from '../pesanan/aksi';
import { namaPasangan, tanggalPendek } from '../_ui/komponen';
import { FotoBukti, Konfirmasi, TolakBukti } from './aksi';
import { TOMBOL } from './gaya';

/* Satu baris "Perlu dikerjakan". HP: kartu terpisah. Laptop (lg): baris dalam satu kartu. */

export type Nada = 'peringatan' | 'bahaya' | 'sukses' | 'info' | 'netral';

export const NADA: Record<Nada, { latar: string; teks: string }> = {
  peringatan: { latar: 'bg-peringatan-latar text-peringatan', teks: 'text-peringatan' },
  bahaya: { latar: 'bg-bahaya-latar text-bahaya', teks: 'text-bahaya' },
  sukses: { latar: 'bg-sukses-latar text-sukses', teks: 'text-sukses' },
  info: { latar: 'bg-info-latar text-info', teks: 'text-info' },
  netral: { latar: 'bg-netral-latar text-netral', teks: 'text-netral' },
};

function Ubin({ ikon: Ikon, nada }: { ikon: LucideIcon; nada: Nada }) {
  return (
    <div className={cn('flex size-10 shrink-0 items-center justify-center rounded-[10px] lg:size-9', NADA[nada].latar)}>
      <Ikon className="size-5 lg:size-[18px]" aria-hidden="true" />
    </div>
  );
}

function Teks({ label, nada, nama, ket }: { label: string; nada: Nada; nama: string; ket: string }) {
  return (
    <div className="min-w-0 flex-1">
      <p className={cn('text-[15px] font-bold lg:text-[13px]', NADA[nada].teks)}>{label}</p>
      <p className="mt-0.5 truncate text-base font-semibold lg:text-[15px]">{nama}</p>
      <p className="mt-0.5 text-[15px] text-muted-foreground lg:text-sm">{ket}</p>
    </div>
  );
}

const BARIS =
  'rounded-xl border bg-card p-4 shadow-sm lg:rounded-none lg:border-0 lg:border-t lg:px-[18px] lg:py-3.5 lg:shadow-none lg:first:border-t-0';

/* `hp`: label pendek untuk layar sempit. */
function Tautan({ href, children, hp }: { href: string; children: string; hp?: string }) {
  return (
    <Button asChild variant="outline" className={cn(TOMBOL, 'shrink-0 bg-card')}>
      <Link href={href}>
        {hp ? <><span className="lg:hidden">{hp}</span><span className="hidden lg:inline">{children}</span></> : children}
      </Link>
    </Button>
  );
}

export const kunciTugas = (t: Tugas) => (t.jenis === 'bukti' ? `b-${t.bukti.kode}` : `${t.jenis}-${t.acara.projectId}`);

export function KartuTugas({ t }: { t: Tugas }) {
  if (t.jenis === 'bukti') {
    const b = t.bukti;
    return (
      <li className={cn(BARIS, 'flex flex-col gap-3.5 lg:flex-row lg:items-center lg:bg-peringatan-latar/40')}>
        <div className="flex min-w-0 flex-1 items-start gap-3 lg:items-center lg:gap-3.5">
          <Ubin ikon={ReceiptText} nada="peringatan" />
          <FotoBukti
            src={`/dasbor/bukti/${encodeURIComponent(b.kode)}`}
            alt={`Bukti bayar ${b.kode}`}
            className="order-last h-20 w-16 lg:order-none lg:h-16 lg:w-[52px]"
          />
          <Teks
            label="Bukti bayar masuk"
            nada="peringatan"
            nama={b.nama || '(tanpa nama)'}
            ket={[b.kode, rupiah(b.harga), waktuLalu(b.dibuatPada)].join(' · ')}
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5 lg:flex">
          <TolakBukti action={tolakBuktiPesanan.bind(null, b.kode, 'beranda')} kode={b.kode} alasan={ALASAN_TOLAK} />
          <Konfirmasi
            action={lunasiPesanan.bind(null, b.kode, 'beranda')}
            label="Lunas"
            centang
            judul={`Tandai ${b.kode} lunas?`}
            teks={`Pastikan ${rupiah(b.harga)} sudah masuk ke rekening. Acara dibuat dan klien diminta mengirim data lewat bot.`}
            labelYa="Ya, lunas"
          />
        </div>
      </li>
    );
  }

  const a = t.acara;
  const nama = namaPasangan(a);
  const editor = (tab: string) => `/dasbor/undangan/${a.projectId}?tab=${tab}`;
  const tanggal = a.sesiBerikut || a.sesiPertama;
  const tgl = tanggal ? tanggalPendek(tanggal) : '';
  const baris = (ikon: LucideIcon, nada: Nada, label: string, ket: string, aksi: React.ReactNode) => (
    <li className={cn(BARIS, 'flex items-center gap-3 lg:gap-3.5')}>
      <Ubin ikon={ikon} nada={nada} />
      <Teks label={label} nada={nada} nama={nama} ket={ket} />
      {aksi}
    </li>
  );

  switch (t.jenis) {
    case 'revisi':
      return baris(MessageCircle, 'bahaya', 'Revisi klien', `${a.revisiTerbuka} catatan belum dikerjakan`,
        <Tautan href={editor('persetujuan')} hp="Buka">Buka editor</Tautan>);
    case 'siap_terbit':
      return baris(CircleCheck, 'sukses', 'Siap terbit', ['Klien sudah ACC', tgl].filter(Boolean).join(' · '),
        <Konfirmasi
          action={terbitkanDariBeranda.bind(null, a.projectId)}
          label="Terbitkan"
          className="shrink-0"
          judul={`Terbitkan ${nama}?`}
          teks="Halaman undangan langsung bisa dibuka tamu lewat link."
          labelYa="Ya, terbitkan"
        />);
    case 'segera':
      return baris(Clock, 'info', labelH(t.h), tgl,
        <Tautan href={editor('tamu')}>Cek tamu</Tautan>);
    case 'data_kurang':
      return baris(Circle, 'netral', 'Data belum lengkap', `Kurang: ${t.kurang.join(', ')}`,
        <Tautan href={editor(t.kurang[0] === 'nama mempelai' ? 'mempelai' : 'acara')} hp="Isi">Isi data</Tautan>);
  }
}

function waktuLalu(iso: string): string {
  const menit = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (menit < 60) return `${menit} menit lalu`;
  const jam = Math.round(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  return `${Math.round(jam / 24)} hari lalu`;
}
