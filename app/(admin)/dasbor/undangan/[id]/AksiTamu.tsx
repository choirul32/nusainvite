'use client';

import { useState, useTransition } from 'react';
import { Check, Send } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useIsMobile } from '@/components/hooks/use-mobile';
import { cn } from '@/components/utils';
import { FormSimpan, TombolSalin, tampilkanToast } from '../../_ui/klien';
import { kelasV2 } from '../../_ui/simpan';
import { ubahTamuAksi, hapusTamuAksi, pulihkanTamuAksi, tandaiWaAksi } from './aksi';
import { FORM } from './ui';
import { Isi, IsianTamu } from './FormTamu';
import { waTamu, type TamuBaris } from './tamu-data';

/* Aksi per tamu (R5): tombol WhatsApp, panel ubah/hapus, dan antrean kirim WA untuk tamu terpilih. */

const tandai = (id: number, t: TamuBaris, jenis: 'undang' | 'ingat') =>
  tandaiWaAksi(id, t.id, jenis).catch(() => tampilkanToast('Tanda terkirim gagal disimpan', true));

/** Tombol WhatsApp: membuka wa.me di tab baru dan mencatat waktu kirim. `ringkas` = ikon ✓ untuk kirim ulang (kartu HP). */
export function TombolWa({ id, t, ringkas, className }: { id: number; t: TamuBaris; ringkas?: boolean; className?: string }) {
  const wa = waTamu(t);
  const ulang = wa.label === 'Kirim ulang';
  return (
    <a
      href={wa.href}
      target="_blank"
      rel="noopener"
      aria-label={`${wa.panjang} ke ${t.nama}`}
      title={ulang && ringkas ? 'Sudah dikirim. Klik untuk kirim ulang.' : undefined}
      onClick={() => { void tandai(id, t, wa.jenis); }}
      className={buttonVariants({
        variant: 'outline',
        className: cn('bg-card', ringkas && ulang ? 'size-11 p-0 text-sukses lg:size-9' : 'h-11 px-3 lg:h-8 lg:px-2.5 lg:text-[13px]', className),
      })}
    >
      {ringkas && ulang ? <Check className="size-5" aria-hidden /> : <>{!t.dikirim ? <Send aria-hidden /> : null}{wa.label}</>}
    </a>
  );
}

/** Panel ubah satu tamu: isian, salin link pribadi, hapus (+ Urungkan). */
export function UbahTamu({ id, t, tutup }: { id: number; t: TamuBaris | null; tutup: () => void }) {
  const hp = useIsMobile();
  const [proses, mulai] = useTransition();

  function hapus(x: TamuBaris) {
    mulai(async () => {
      const h = await hapusTamuAksi(id, x.id);
      tampilkanToast(h.pesan, !h.ok, h.ok
        ? () => { pulihkanTamuAksi(id, x.id).then((r) => tampilkanToast(r.pesan, !r.ok), () => tampilkanToast('Gagal mengembalikan tamu', true)); }
        : undefined);
      if (h.ok) tutup();
    });
  }

  return (
    <Sheet open={!!t} onOpenChange={(b) => { if (!b) tutup(); }}>
      {t ? (
        <Isi hp={hp} judul={t.nama} sub="Ubah data tamu. Link pribadinya tidak berubah.">
          <FormSimpan key={t.id} action={ubahTamuAksi.bind(null, id)} varian="default" className={FORM}>
            <input type="hidden" name="tamuId" value={t.id} />
            <IsianTamu awal={t} />
          </FormSimpan>
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4">
            <TombolSalin teks={t.link} label="Salin link tamu" varian="outline" />
            <Button
              type="button"
              variant="ghost"
              className={cn(kelasV2('outline'), 'ml-auto bg-transparent text-bahaya hover:bg-bahaya-latar hover:text-bahaya')}
              onClick={() => hapus(t)}
              disabled={proses}
            >
              {proses ? 'Menghapus…' : 'Hapus tamu'}
            </Button>
          </div>
        </Isi>
      ) : null}
    </Sheet>
  );
}

/* Browser hanya mengizinkan satu jendela WhatsApp per klik, jadi tamu terpilih dikirimi bergiliran:
   tiap klik membuka chat satu tamu, mencatatnya, lalu menyiapkan tamu berikutnya. */
export function AntreanWa({ id, daftar, buka, setBuka, selesai }: {
  id: number; daftar: TamuBaris[]; buka: boolean; setBuka: (b: boolean) => void; selesai: () => void;
}) {
  const [i, setI] = useState(0);
  const [dibuka, setDibuka] = useState<string[]>([]);
  const t = daftar[i];
  const wa = t ? waTamu(t) : null;

  function tutup(b: boolean) {
    setBuka(b);
    if (!b) {
      if (dibuka.length) selesai();
      setI(0);
      setDibuka([]);
    }
  }

  return (
    <Dialog open={buka} onOpenChange={tutup}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Kirim WhatsApp ke {daftar.length} tamu</DialogTitle>
          <DialogDescription>
            Browser hanya membuka satu chat per klik. Kirim pesannya di WhatsApp, kembali ke sini, lalu lanjutkan ke tamu berikutnya.
          </DialogDescription>
        </DialogHeader>

        <ol className="max-h-56 overflow-y-auto rounded-lg border text-sm" aria-label="Urutan kirim">
          {daftar.map((x, n) => (
            <li key={x.id} aria-current={n === i ? 'step' : undefined} className={cn('flex items-center gap-2 border-b px-3 py-2 last:border-b-0', n === i && 'bg-muted font-semibold')}>
              <span className="w-6 text-muted-foreground tabular-nums">{n + 1}.</span>
              <span className="min-w-0 flex-1 truncate">{x.nama}</span>
              {dibuka.includes(x.id) ? <span className="text-sukses">✓ dibuka</span> : n < i ? <span className="text-muted-foreground">dilewati</span> : null}
            </li>
          ))}
        </ol>

        <DialogFooter className="items-center">
          {t && wa ? (
            <>
              <span className="mr-auto text-sm text-muted-foreground" aria-live="polite">{i + 1} dari {daftar.length}</span>
              <Button type="button" variant="ghost" className={kelasV2('outline', 'bg-transparent')} onClick={() => setI(i + 1)}>Lewati</Button>
              <a
                href={wa.href}
                target="_blank"
                rel="noopener"
                className={buttonVariants({ className: kelasV2('default', 'max-w-full') })}
                onClick={() => { void tandai(id, t, wa.jenis); setDibuka((d) => [...d, t.id]); setI(i + 1); }}
              >
                <Send aria-hidden /><span className="truncate">{wa.label} ke {t.nama}</span>
              </a>
            </>
          ) : (
            <>
              <span className="mr-auto text-sm" aria-live="polite">Selesai · {dibuka.length} chat dibuka</span>
              <Button type="button" className={kelasV2('default')} onClick={() => tutup(false)}>Tutup</Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
