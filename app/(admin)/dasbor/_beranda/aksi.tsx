'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Check, ImageIcon, ImageOff } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/components/utils';
import { FormNatif, TombolNatif } from '../_ui/form';
import { TOMBOL } from './gaya';

/* Aksi kartu Beranda v2 (shadcn Dialog). Server action tetap dari ../pesanan/aksi.ts.
   Ukuran tombol di ./gaya.ts. */

type Aksi = (f: FormData) => void | Promise<void>;


function TombolProses({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'default' | 'destructive' }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending} aria-busy={pending || undefined} className={TOMBOL}>
      {pending ? 'Memproses…' : children}
    </Button>
  );
}

function Batal() {
  return (
    <DialogClose asChild>
      <Button type="button" variant="outline" className={cn(TOMBOL, 'bg-card')}>Batal</Button>
    </DialogClose>
  );
}

/* Aksi penting (Lunas, Terbitkan) lewat dialog konfirmasi dulu.
   `action` berupa URL = form native POST; `children` = input tersembunyi tambahan. */
export function Konfirmasi({ action, label, judul, teks, labelYa, centang, className, variant = 'default', children }: {
  action: Aksi | string; label: string; judul: string; teks: string; labelYa: string; centang?: boolean; className?: string;
  /** Gaya tombol pembuka; tombol Ya ikut merah bila `destructive`. */
  variant?: 'default' | 'outline' | 'destructive'; children?: React.ReactNode;
}) {
  const varYa = variant === 'destructive' ? 'destructive' : 'default';
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={variant} className={cn(TOMBOL, variant === 'outline' && 'bg-card', className)}>
          {centang ? <Check aria-hidden="true" /> : null}
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{judul}</DialogTitle>
          <DialogDescription className="text-[15px]">{teks}</DialogDescription>
        </DialogHeader>
        {typeof action === 'string' ? (
          <FormNatif action={action}>
            {children}
            <DialogFooter>
              <Batal />
              <TombolNatif className={buttonVariants({ variant: varYa, className: TOMBOL })}>{labelYa}</TombolNatif>
            </DialogFooter>
          </FormNatif>
        ) : (
          <form action={action}>
            {children}
            <DialogFooter>
              <Batal />
              <TombolProses variant={varYa}>{labelYa}</TombolProses>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* Tolak bukti: alasan cepat atau tulis sendiri; dikirim ke klien lewat bot. */
export function TolakBukti({ action, kode, alasan, className }: {
  action: Aksi; kode: string; alasan: Record<string, string>; className?: string;
}) {
  const [pilih, setPilih] = useState('');
  const opsi = [...Object.entries(alasan).map(([k, a]) => [k, a.charAt(0).toUpperCase() + a.slice(1)]), ['lainnya', 'Lainnya']];
  return (
    <Dialog onOpenChange={(b) => { if (!b) setPilih(''); }}>
      <DialogTrigger asChild>
        <Button variant="outline" className={cn(TOMBOL, 'bg-card', className)}>Tolak</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tolak bukti {kode}?</DialogTitle>
          <DialogDescription className="text-[15px]">
            Klien diberi tahu alasannya lewat bot dan bisa mengirim ulang bukti.
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="grid gap-4">
          <fieldset className="grid gap-2">
            <legend className="sr-only">Alasan penolakan</legend>
            {opsi.map(([k, teks]) => (
              <label
                key={k}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 text-[15px] has-checked:border-ring has-checked:bg-muted"
              >
                <input type="radio" name="alasan" value={k} required onChange={() => setPilih(k)} className="size-4 accent-[var(--ring)]" />
                {teks}
              </label>
            ))}
            {pilih === 'lainnya' ? (
              <input
                name="lainnya"
                placeholder="Tulis alasannya"
                maxLength={200}
                required
                autoFocus
                aria-label="Alasan lain"
                className="h-11 rounded-lg border border-input bg-card px-3 text-[15px] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              />
            ) : null}
          </fieldset>
          <DialogFooter>
            <Batal />
            <TombolProses variant="destructive">Tolak bukti</TombolProses>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* Gambar kecil bukti bayar; ketuk untuk memperbesar. Foto dialirkan dari Telegram. */
export function FotoBukti({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [gagal, setGagal] = useState(false);
  const kotak = cn('flex shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-muted-foreground', className);
  if (gagal) {
    return (
      <div className={kotak} title="Foto tidak bisa dimuat. Cek di Telegram.">
        <ImageOff className="size-5" aria-hidden="true" />
        <span className="sr-only">Foto tidak bisa dimuat. Cek di Telegram.</span>
      </div>
    );
  }
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" aria-label={`Perbesar ${alt}`} className={cn(kotak, 'relative cursor-zoom-in p-0')}>
          <ImageIcon className="absolute size-5" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element -- dialirkan dari Telegram, bukan aset statis */}
          <img
            src={src}
            alt=""
            className="relative size-full object-cover"
            onError={() => setGagal(true)}
            /* Gagal sebelum hidrasi tidak memicu onError React; cek ulang saat terpasang. */
            ref={(el) => { if (el?.complete && el.naturalWidth === 0) setGagal(true); }}
          />
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] p-2 sm:max-w-xl">
        <DialogTitle className="sr-only">{alt}</DialogTitle>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="max-h-[85vh] w-full rounded-md object-contain" />
      </DialogContent>
    </Dialog>
  );
}
