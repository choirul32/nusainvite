'use client';

import { Fragment, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { cn } from '@/components/utils';
import { tampilkanToast } from '../dasbor/_ui/klien';

/* Form unggah berkas dengan umpan balik "Mengunggah… n%".
   Form dikirim lewat XMLHttpRequest supaya progres unggah bisa dibaca. Route unggah
   membalas redirect 303 ke dashboard dengan ?ok=/?err=. Halaman tidak dimuat ulang:
   pesannya dibaca dari URL akhir (responseURL) dan tampil sebagai toast, lalu data
   disegarkan lewat router.refresh() supaya posisi layar tetap. */
export default function FormUnggah({
  aksi,
  children,
  className,
  label,
  kelasTombol,
  nonaktif = false,
  wajibBerkas = false,
  catatan,
}: {
  aksi: string;
  children: React.ReactNode;
  className?: string;
  label: string;
  kelasTombol?: string;
  nonaktif?: boolean;
  /** Form yang hanya menambah/mengganti berkas. Form yang bisa dipakai untuk menghapus
      tanpa berkas baru (QRIS, foto mempelai) membiarkannya false. */
  wajibBerkas?: boolean;
  catatan?: React.ReactNode;
}) {
  const acuan = useRef<HTMLFormElement>(null);
  const router = useRouter();
  /* Dinaikkan setelah unggah berhasil: isi form (pemilih berkas + pratinjaunya) dipasang ulang kosong. */
  const [putaran, setPutaran] = useState(0);
  const [sedang, setSedang] = useState(false);
  const [persen, setPersen] = useState(0);
  const [menyimpan, setMenyimpan] = useState(false);
  const [galat, setGalat] = useState('');

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sedang || nonaktif || !acuan.current) return;
    const form = acuan.current;
    const data = new FormData(form);

    /* Form yang hanya menambah/mengganti berkas wajib membawa satu berkas. Form yang juga
       bisa dipakai untuk menghapus (QRIS, foto mempelai) tidak wajib, supaya "centang hapus
       lalu simpan" tidak diblokir dengan pesan "pilih berkas dulu". */
    if (wajibBerkas) {
      const adaBerkas = [...data.values()].some((v) => v instanceof File && v.size > 0);
      if (!adaBerkas) {
        setGalat('Pilih berkas dulu sebelum mengunggah.');
        return;
      }
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', form.action);
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) setPersen(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
    };
    /* Sampai 99% itu kirim byte; sisanya server memvalidasi dan menyimpan ke storage.
       Tanpa fase ini, tombol terlihat menggantung di 99% tanpa penjelasan. */
    xhr.upload.onload = () => setMenyimpan(true);
    xhr.onload = () => {
      setSedang(false);
      setMenyimpan(false);
      if (xhr.status >= 200 && xhr.status < 400 && xhr.responseURL) {
        const q = new URL(xhr.responseURL).searchParams;
        const salah = q.get('err');
        if (salah) {
          /* Gagal: berkas pilihan dibiarkan supaya bisa langsung dicoba lagi. */
          setGalat(salah);
          tampilkanToast(salah, true);
          return;
        }
        tampilkanToast(q.get('ok') || 'Tersimpan');
        setPutaran((n) => n + 1);
        router.refresh();
        return;
      }
      setGalat(`Gagal mengunggah (kode ${xhr.status}). Coba lagi.`);
    };
    xhr.onerror = () => {
      setSedang(false);
      setMenyimpan(false);
      setGalat('Koneksi bermasalah saat mengunggah. Coba lagi.');
    };
    setGalat('');
    setPersen(0);
    setMenyimpan(false);
    setSedang(true);
    xhr.send(data);
  }

  const mati = sedang || nonaktif;

  return (
    <form ref={acuan} action={aksi} method="post" encType="multipart/form-data" className={className} onSubmit={kirim}>
      <Fragment key={putaran}>{children}</Fragment>
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="submit"
          disabled={mati}
          className={cn(kelasTombol, sedang && 'cursor-progress')}
          aria-busy={sedang || undefined}
        >
          {sedang ? (
            <>
              <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
              {menyimpan ? 'Menyimpan…' : `Mengunggah… ${persen}%`}
            </>
          ) : (
            label
          )}
        </button>
        {catatan}
      </div>
      {sedang ? (
        <div className="grid gap-1">
          {/* Bilah progres: persentase saja mudah terlewat, apalagi saat unggahan cepat. */}
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={menyimpan ? 100 : persen}
            className="h-1.5 overflow-hidden rounded-full bg-muted"
          >
            <div
              className={cn('h-full transition-[width] duration-200', menyimpan ? 'bg-sukses' : 'bg-primary')}
              style={{ width: `${menyimpan ? 100 : Math.max(3, persen)}%` }}
            />
          </div>
          <p role="status" className="text-[13px] text-muted-foreground">
            {menyimpan
              ? 'Berkas terkirim. Server sedang memvalidasi dan menyimpan…'
              : `Mengunggah berkas… ${persen}%. Jangan tutup halaman ini.`}
          </p>
        </div>
      ) : null}
      {galat ? (
        <p role="alert" className="rounded-md bg-bahaya-latar px-3 py-2 text-sm text-bahaya">
          {galat}
        </p>
      ) : null}
    </form>
  );
}
