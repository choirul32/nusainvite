import Link from 'next/link';
import { Check, ChevronRight } from 'lucide-react';
import { cn } from '@/components/utils';
import type { AksiBerikut, Langkah } from '@/lib/acara-dasbor';
import { LAYAR, LANGKAH_EDITOR, type Layar } from './layar';

/* Langkah "Isi undangan" editor v2 (R4). `varian`:
   - 'kartu': ringkasan; baris 52px dengan keterangan tiap langkah.
   - 'samping': kolom kiri laptop saat satu layar terbuka; baris ringkas, layar aktif disorot. */

/* Langkah yang disorot "berikutnya": ikut aksi berikutnya di kepala. */
export function langkahBerikut(aksi: AksiBerikut, selesai: Langkah[]): Langkah | null {
  switch (aksi.jenis) {
    case 'lengkapi': return aksi.langkah;
    case 'kirim_pratinjau':
    case 'revisi':
    case 'tunggu_acc': return 'acc';
    case 'terbitkan': return 'terbit';
    case 'arsip':
    case 'salin': return null;
    case 'lunas': return LANGKAH_EDITOR.find((l) => l.wajib && !selesai.includes(l.kunci))?.kunci ?? null;
  }
}

function Tanda({ cek, wajib, berikut, kecil }: { cek: boolean; wajib: boolean; berikut: boolean; kecil?: boolean }) {
  if (cek) {
    return (
      <span className={cn('flex shrink-0 items-center justify-center rounded-full bg-sukses text-white', kecil ? 'size-5' : 'size-6')}>
        <Check className={kecil ? 'size-3' : 'size-3.5'} strokeWidth={3} aria-hidden="true" />
      </span>
    );
  }
  return (
    <span
      className={cn(
        'mx-0.5 shrink-0 rounded-full border-2',
        kecil ? 'size-4' : 'size-5',
        berikut ? 'border-peringatan' : 'border-muted-foreground/70',
        !wajib && !berikut && 'border-dashed',
      )}
    />
  );
}

export function DaftarLangkah({ projectId, selesai, berikut, ket, aktif, varian }: {
  projectId: number; selesai: Langkah[]; berikut: Langkah | null;
  ket?: Partial<Record<Langkah, string>>; aktif?: Layar | null; varian: 'kartu' | 'samping';
}) {
  const kartu = varian === 'kartu';
  return (
    <ol className={kartu ? '' : 'flex flex-col gap-0.5'}>
      {LANGKAH_EDITOR.map((l) => {
        const cek = selesai.includes(l.kunci);
        const lanjut = !cek && l.kunci === berikut;
        const sekarang = aktif === l.layar;
        const status = cek ? 'selesai' : lanjut ? 'berikutnya' : l.wajib ? 'belum' : 'opsional';
        const kanan = lanjut ? 'berikutnya' : !cek && !l.wajib ? 'opsional' : null;
        return (
          <li key={l.kunci} className={kartu ? 'border-t' : ''}>
            <Link
              href={`/dasbor/undangan/${projectId}?tab=${l.layar}`}
              aria-current={sekarang ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 text-foreground transition-colors hover:bg-muted',
                kartu ? 'min-h-[52px] px-4 py-2 lg:px-[18px]' : 'h-[42px] gap-2.5 rounded-lg px-2.5 text-sm',
                lanjut && kartu && 'bg-peringatan-latar/50',
                sekarang && 'bg-muted font-semibold',
              )}
            >
              <Tanda cek={cek} wajib={l.wajib} berikut={lanjut} kecil={!kartu} />
              <span className="min-w-0 flex-1">
                <span className={cn('block', kartu && 'text-base lg:text-[15px]', lanjut && 'font-semibold')}>{LAYAR[l.layar]}</span>
                {kartu && ket?.[l.kunci] ? (
                  <span className="block truncate text-sm text-muted-foreground">{ket[l.kunci]}</span>
                ) : null}
                <span className="sr-only">, {status}</span>
              </span>
              {kanan ? (
                <span aria-hidden="true" className={cn('shrink-0', kartu ? 'text-[15px] lg:text-sm' : 'text-xs', lanjut ? 'font-semibold text-peringatan' : 'text-muted-foreground')}>
                  {kanan}
                </span>
              ) : null}
              {kartu ? <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" /> : null}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function Progres({ n, besar }: { n: number; besar?: boolean }) {
  const total = LANGKAH_EDITOR.length;
  const persen = Math.round((n / total) * 100);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <p className={cn('font-bold', besar ? 'text-base' : 'text-[13px]')}>{n} dari {total} langkah</p>
        {besar ? <p className="text-[15px] text-muted-foreground lg:text-sm">{persen}%</p> : null}
      </div>
      <div
        role="progressbar"
        aria-label="Progres isi undangan"
        aria-valuenow={n}
        aria-valuemin={0}
        aria-valuemax={total}
        className={cn('overflow-hidden rounded-full bg-muted', besar ? 'h-2' : 'h-1.5')}
      >
        <div className="h-full rounded-full bg-foreground" style={{ width: `${persen}%` }} />
      </div>
    </div>
  );
}
