'use client';

import { useFormStatus } from 'react-dom';
import { cn } from '@/components/utils';

/* Tombol submit yang menampilkan keadaan "sedang menyimpan" selama server action
   berjalan. Harus dirender DI DALAM <form> — useFormStatus membaca form induknya,
   jadi komponen ini tidak menerima prop `pending` dari luar.

   Catatan: hanya bekerja untuk <form action={fn}> (server action). Form unggah
   berkas memakai action berupa URL + method="post" (native), sehingga statusnya
   ditangani peramban dan tombol ini tidak dipakai di sana. */

export default function TombolProses({
  children,
  className,
  teksProses = 'Menyimpan…',
  nonaktif = false,
}: {
  children: React.ReactNode;
  className?: string;
  teksProses?: string;
  nonaktif?: boolean;
}) {
  const { pending } = useFormStatus();
  const mati = pending || nonaktif;

  return (
    <button
      type="submit"
      disabled={mati}
      aria-busy={pending || undefined}
      className={cn(className, 'gap-2', pending && 'disabled:cursor-progress')}
    >
      {pending ? (
        <>
          <span aria-hidden="true" className="inline-block size-3.5 flex-none animate-spin rounded-full border-2 border-current border-t-transparent" />
          {teksProses}
        </>
      ) : (
        children
      )}
    </button>
  );
}
