'use client';

import { ExternalLink, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/components/utils';
import { TOMBOL } from '../../_beranda/gaya';

/* Pratinjau draf editor v2 (R4). `versi` berubah tiap draf tersimpan, jadi iframe dimuat
   ulang setelah Simpan. Laptop lebar: bingkai HP di kolom kanan. HP: tombol + layar penuh. */

const url = (src: string, versi: string) => `${src}?v=${encodeURIComponent(versi)}`;

/* Halaman undangan dirender selebar 375px lalu diperkecil ke bingkai 234px. */
export function PanelPratinjau({ src, versi }: { src: string; versi: string }) {
  const u = url(src, versi);
  return (
    <aside aria-label="Pratinjau undangan" className="sticky top-6 flex flex-col items-center gap-2.5">
      <p className="flex w-full items-center justify-between text-[13px] text-muted-foreground">
        <span className="font-semibold text-foreground">Pratinjau</span>
        <a href={src} target="_blank" rel="noopener" className="inline-flex items-center gap-1 hover:text-foreground">
          Buka<ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      </p>
      <div className="h-[486px] w-[250px] overflow-hidden rounded-[32px] border-8 border-foreground bg-card">
        <iframe
          key={u}
          src={u}
          title="Pratinjau undangan"
          loading="lazy"
          className="h-[750px] w-[375px] origin-top-left scale-[0.624] border-0"
        />
      </div>
      <p className="text-[13px] text-muted-foreground">Diperbarui setelah Simpan</p>
    </aside>
  );
}

export function TombolPratinjau({ src, versi, className }: { src: string; versi: string; className?: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className={cn(TOMBOL, 'bg-card', className)}>
          <Eye aria-hidden="true" />Lihat pratinjau
        </Button>
      </DialogTrigger>
      <DialogContent className="flex h-dvh max-w-none flex-col gap-0 rounded-none p-0 sm:max-w-none">
        <div className="flex min-h-14 items-center border-b px-4 pr-14">
          <DialogTitle className="text-base">Pratinjau draf</DialogTitle>
        </div>
        <iframe src={url(src, versi)} title="Pratinjau undangan (layar penuh)" className="w-full flex-1 border-0" />
      </DialogContent>
    </Dialog>
  );
}

export function SalinTautan({ teks, className, children }: { teks: string; className?: string; children: React.ReactNode }) {
  return (
    <Button
      type="button"
      className={cn(TOMBOL, className)}
      onClick={() => navigator.clipboard.writeText(teks).then(
        () => toast.success('Link tersalin'),
        () => toast.error(`Gagal menyalin. Salin manual: ${teks}`),
      )}
    >
      {children}
    </Button>
  );
}
