import Link from 'next/link';
import { CircleCheck, CircleX, Clock, ReceiptText, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/components/utils';
import type { BarisPesanan as Pesanan } from '@/lib/pesanan-dasbor';
import { ALASAN_TOLAK, rupiah } from '@/lib/jualan';
import { batalPesanan, lunasiPesanan, terbitkanDariPesanan, tolakBuktiPesanan } from './aksi';
import { FotoBukti, Konfirmasi, TolakBukti } from '../_beranda/aksi';
import { NADA, type Nada } from '../_beranda/kartu';
import { TOMBOL } from '../_beranda/gaya';
import { Chip } from '../undangan/[id]/Kepala';

/* Satu pesanan (R7). HP: kartu terpisah, aksi di bawah. Laptop (lg): baris dalam satu kartu, aksi di kanan.
   Server action tetap dari ./aksi.ts. */

const STATUS: Record<string, { label: string; nada: Nada; ikon: LucideIcon }> = {
  menunggu_verifikasi: { label: 'Bukti masuk', nada: 'peringatan', ikon: ReceiptText },
  menunggu_bayar: { label: 'Belum bayar', nada: 'netral', ikon: Clock },
  lunas: { label: 'Lunas', nada: 'info', ikon: CircleCheck },
  batal: { label: 'Batal', nada: 'netral', ikon: CircleX },
};

const waktu = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });

export function BarisPesanan({ o }: { o: Pesanan }) {
  const st = o.terbit
    ? { label: 'Terbit', nada: 'sukses' as Nada, ikon: CircleCheck }
    : STATUS[o.status] || { label: o.status, nada: 'netral' as Nada, ikon: Clock };
  const terbuka = o.status === 'menunggu_verifikasi' || o.status === 'menunggu_bayar';
  const kode = o.kode.toUpperCase();
  const Ikon = st.ikon;

  const lunas = terbuka ? (
    <Konfirmasi
      action={lunasiPesanan.bind(null, o.kode, 'pesanan')}
      label="Lunas"
      centang
      judul={`Tandai ${kode} lunas?`}
      teks={`Pastikan ${rupiah(o.harga)} sudah masuk ke rekening. Acara dibuat dan klien diminta mengirim data lewat bot.`}
      labelYa="Ya, lunas"
    />
  ) : null;

  return (
    <li
      className={cn(
        'flex flex-col gap-3.5 rounded-xl border bg-card p-4 shadow-sm',
        'lg:flex-row lg:items-center lg:gap-4 lg:rounded-none lg:border-0 lg:border-t lg:px-[18px] lg:py-3.5 lg:shadow-none lg:first:border-t-0',
        o.status === 'menunggu_verifikasi' && 'lg:bg-peringatan-latar/40',
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3 lg:items-center lg:gap-3.5">
        {o.bukti && terbuka ? (
          <FotoBukti
            src={`/dasbor/bukti/${encodeURIComponent(o.kode)}`}
            alt={`Bukti bayar ${kode}`}
            className="h-20 w-16 lg:h-14 lg:w-11"
          />
        ) : (
          <div className={cn('flex size-10 shrink-0 items-center justify-center rounded-[10px] lg:size-9', NADA[st.nada].latar)}>
            <Ikon className="size-5 lg:size-[18px]" aria-hidden="true" />
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1 lg:flex-row lg:items-center lg:gap-4">
          <div className="min-w-0 lg:w-[42%] lg:shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-base tabular-nums lg:text-[15px]">{kode}</strong>
              <span className="lg:hidden"><Chip nada={st.nada}>{st.label}</Chip></span>
            </div>
            <p className="truncate text-[15px] text-muted-foreground lg:text-sm">
              {[o.nama || '(tanpa nama)', o.templateNama].filter(Boolean).join(' · ')}
            </p>
            <p className="text-[15px] text-muted-foreground lg:text-[13px]">{waktu(o.dibuatPada)}</p>
          </div>
          <div className="flex flex-col gap-1 lg:min-w-0 lg:flex-1">
            <span className="text-[17px] font-bold tabular-nums lg:text-[15px]">{rupiah(o.harga)}</span>
            <span className="hidden lg:block"><Chip nada={st.nada}>{st.label}</Chip></span>
            {o.catatan ? (
              <p className="line-clamp-2 text-[15px] text-muted-foreground lg:text-[13px]" title={o.catatan}>
                Catatan: {o.catatan}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5 *:flex-1 lg:shrink-0 lg:flex-nowrap lg:*:flex-none">
        {o.status === 'menunggu_verifikasi' ? (
          <TolakBukti action={tolakBuktiPesanan.bind(null, o.kode, 'pesanan')} kode={kode} alasan={ALASAN_TOLAK} />
        ) : null}
        {o.status === 'menunggu_bayar' ? (
          <Konfirmasi
            action={batalPesanan.bind(null, o.kode)}
            label="Batalkan"
            variant="outline"
            judul={`Batalkan ${kode}?`}
            teks="Pesanan ditutup dan klien diberi tahu lewat bot. Klien perlu memesan ulang bila ingin lanjut."
            labelYa="Ya, batalkan"
          >
            <div className="pb-4">
              <Input
                name="alasan"
                placeholder="Alasan batal (opsional)"
                maxLength={200}
                aria-label="Alasan batal (opsional)"
                className="h-11 bg-card text-base"
              />
            </div>
          </Konfirmasi>
        ) : null}
        {lunas}
        {o.projectId ? (
          <Button asChild variant="outline" className={cn(TOMBOL, 'bg-card')}>
            <Link href={`/dasbor/undangan/${o.projectId}`}>Buka acara</Link>
          </Button>
        ) : null}
        {o.status === 'lunas' && o.projectId && !o.terbit ? (
          <Konfirmasi
            action={terbitkanDariPesanan.bind(null, o.kode)}
            label="Terbitkan"
            judul={`Terbitkan ${kode}?`}
            teks="Undangan diterbitkan walaupun klien belum ACC. Pastikan isinya sudah benar."
            labelYa="Ya, terbitkan"
          />
        ) : null}
      </div>
    </li>
  );
}
