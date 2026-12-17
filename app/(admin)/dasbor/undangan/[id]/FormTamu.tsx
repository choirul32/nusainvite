'use client';

import { useDeferredValue, useMemo, useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { useIsMobile } from '@/components/hooks/use-mobile';
import { cn } from '@/components/utils';
import { bacaTempel, KUOTA_BAWAAN, MAKS_BARIS } from '@/lib/tempel-tamu';
import { tampilkanToast } from '../../_ui/klien';
import { kelasV2, type Varian } from '../../_ui/simpan';
import { tempelTamuAksi, hapusSemuaTamuAksi } from './aksi';
import { INPUT, TEXTAREA, LABEL, KET, FORM, GRID2, GRID3 } from './ui';
import { hpTampil, type TamuBaris } from './tamu-data';

/* Form layar Tamu (R5): panel samping, isian tamu, tempel massal, hapus semua. */

/** Panel samping (kanan di laptop, dari bawah di HP) yang dibuka tombol di kepala layar. */
export function Laci({ tombol, ikon, varian = 'outline', judul, sub, className, children }: {
  tombol: string; ikon?: React.ReactNode; varian?: Varian; judul: string; sub?: string; className?: string;
  children: React.ReactNode;
}) {
  const hp = useIsMobile();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant={varian} className={kelasV2(varian, className)}>{ikon}{tombol}</Button>
      </SheetTrigger>
      <Isi hp={hp} judul={judul} sub={sub}>{children}</Isi>
    </Sheet>
  );
}

/** Isi panel, juga dipakai panel "Ubah tamu" yang dibuka dari baris tabel. */
export function Isi({ hp, judul, sub, children }: { hp: boolean; judul: string; sub?: string; children: React.ReactNode }) {
  return (
    <SheetContent
      side={hp ? 'bottom' : 'right'}
      className={cn('@container gap-0 overflow-y-auto', hp ? 'max-h-[90dvh] rounded-t-xl' : 'w-full sm:max-w-lg')}
    >
      <SheetHeader className="border-b pr-12">
        <SheetTitle>{judul}</SheetTitle>
        {sub ? <SheetDescription className="text-pretty">{sub}</SheetDescription> : <SheetDescription className="sr-only">{judul}</SheetDescription>}
      </SheetHeader>
      <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">{children}</div>
    </SheetContent>
  );
}

/** Isian nama/kuota/HP/meja/kategori, dipakai form tambah dan ubah. */
export function IsianTamu({ awal }: { awal?: Partial<TamuBaris> }) {
  const p = awal?.id ?? 'baru';
  return (
    <>
      <div className={GRID2}>
        <div>
          <label htmlFor={`nama-${p}`} className={LABEL}>Nama tamu</label>
          <input id={`nama-${p}`} name="nama" autoComplete="off" required maxLength={120} defaultValue={awal?.nama} placeholder="Budi Santoso" className={INPUT} />
        </div>
        <div>
          <label htmlFor={`hp-${p}`} className={LABEL}>Nomor WhatsApp (opsional)</label>
          <input id={`hp-${p}`} name="hp" type="tel" inputMode="tel" autoComplete="off" maxLength={20} defaultValue={awal?.hp ? hpTampil(awal.hp).replace(/\s/g, '') : ''} placeholder="0812…" className={INPUT} />
        </div>
      </div>
      <div className={GRID3}>
        <div>
          <label htmlFor={`kuota-${p}`} className={LABEL}>Kuota orang</label>
          <input id={`kuota-${p}`} name="kuota" type="number" min={1} max={20} required defaultValue={awal?.kuota ?? KUOTA_BAWAAN} className={INPUT} />
        </div>
        <div>
          <label htmlFor={`meja-${p}`} className={LABEL}>Nomor meja</label>
          <input id={`meja-${p}`} name="nomorMeja" maxLength={20} defaultValue={awal?.nomorMeja} placeholder="Meja 7" className={INPUT} />
        </div>
        <div>
          <label htmlFor={`kategori-${p}`} className={LABEL}>Kategori</label>
          <input id={`kategori-${p}`} name="kategori" maxLength={60} defaultValue={awal?.kategori} placeholder="Keluarga" className={INPUT} />
        </div>
      </div>
    </>
  );
}

/* Tempel daftar: pratinjau dihitung di browser dengan pengurai yang sama dengan server. */
export function TempelTamu({ id, namaAda }: { id: number; namaAda: string[] }) {
  const [teks, setTeks] = useState('');
  const [proses, mulai] = useTransition();
  const tunda = useDeferredValue(teks);
  const baris = useMemo(() => bacaTempel(tunda, namaAda), [tunda, namaAda]);
  const sah = baris.filter((b) => !b.lewat).length;

  function simpan(e: React.FormEvent) {
    e.preventDefault();
    const f = new FormData();
    f.set('daftar', teks);
    mulai(async () => {
      try {
        const h = await tempelTamuAksi(id, f);
        tampilkanToast(h.pesan, !h.ok);
        if (h.ok) setTeks('');
      } catch {
        tampilkanToast('Gagal menyimpan. Periksa koneksi lalu coba lagi.', true);
      }
    });
  }

  return (
    <form onSubmit={simpan} className={FORM}>
      <div>
        <label htmlFor="tempel" className={LABEL}>Satu tamu per baris: Nama | kuota | nomor HP</label>
        <textarea
          id="tempel"
          className={cn(TEXTAREA, 'min-h-40')}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder={'Budi Santoso | 2 | 0812 3456 7890\nKeluarga Pak Rahmat | 4\nSiti Aminah'}
        />
        <p className={cn(KET, 'mt-1.5')}>Kuota dan nomor boleh dikosongkan (bawaan {KUOTA_BAWAAN}). Bisa ditempel dari Excel/Sheets. Maks. {MAKS_BARIS} baris.</p>
      </div>

      {baris.length > 0 ? (
        <div className="max-h-72 overflow-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-muted text-xs text-muted-foreground">
              <tr><th className="px-3 py-2 font-semibold">Nama</th><th className="px-3 py-2 font-semibold">Kuota</th><th className="px-3 py-2 font-semibold">HP</th><th className="px-3 py-2 font-semibold">Status</th></tr>
            </thead>
            <tbody>
              {baris.slice(0, 100).map((b) => (
                <tr key={b.baris} className={cn('border-t', b.lewat && 'text-muted-foreground line-through decoration-muted-foreground/50')}>
                  <td className="px-3 py-2">{b.nama || '—'}</td>
                  <td className="px-3 py-2">{b.kuota}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{b.hp ? hpTampil(b.hp) : '—'}</td>
                  <td className={cn('px-3 py-2', b.lewat ? 'text-peringatan no-underline' : 'text-sukses')}>{b.lewat ? `Dilewati: ${b.lewat}` : 'Baru'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {baris.length > 100 ? <p className={cn(KET, 'border-t px-3 py-2')}>…dan {baris.length - 100} baris lagi.</p> : null}
        </div>
      ) : null}

      <div className="flex gap-2">
        <Button type="submit" className={kelasV2('default')} disabled={proses || sah === 0}>
          {proses ? 'Menyimpan…' : sah ? `Simpan ${sah} tamu` : 'Simpan'}
        </Button>
      </div>
    </form>
  );
}

/* Hapus semua tamu: tombol aktif hanya setelah nama acara diketik persis. */
export function HapusSemuaTamu({ id, namaAcara, jumlah }: { id: number; namaAcara: string; jumlah: number }) {
  const [buka, setBuka] = useState(false);
  const [ketik, setKetik] = useState('');
  const [proses, mulai] = useTransition();
  const cocok = ketik.trim().toLowerCase() === namaAcara.trim().toLowerCase();

  function hapus(e: React.FormEvent) {
    e.preventDefault();
    const f = new FormData();
    f.set('konfirmasi', ketik);
    mulai(async () => {
      const h = await hapusSemuaTamuAksi(id, f);
      tampilkanToast(h.pesan, !h.ok);
      if (h.ok) { setKetik(''); setBuka(false); }
    });
  }

  if (jumlah === 0 || !namaAcara) return null;
  return (
    <Dialog open={buka} onOpenChange={setBuka}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="h-11 px-3 text-bahaya hover:bg-bahaya-latar hover:text-bahaya lg:h-9">Hapus semua tamu</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus semua {jumlah} tamu?</DialogTitle>
          <DialogDescription>Link undangan pribadi mereka berhenti berfungsi. Ketik <b className="text-foreground">{namaAcara}</b> untuk melanjutkan.</DialogDescription>
        </DialogHeader>
        <form onSubmit={hapus} className={FORM}>
          <input className={INPUT} value={ketik} onChange={(e) => setKetik(e.target.value)} aria-label="Ketik nama acara" autoComplete="off" />
          <DialogFooter>
            <Button type="button" variant="outline" className={kelasV2('outline')} onClick={() => setBuka(false)}>Batal</Button>
            <Button type="submit" variant="destructive" className={kelasV2('destructive')} disabled={!cocok || proses}>
              {proses ? 'Menghapus…' : 'Hapus semua'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
