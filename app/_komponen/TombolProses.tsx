'use client';

import { useFormStatus } from 'react-dom';

/* Tombol submit yang menampilkan keadaan "sedang menyimpan" selama server action
   berjalan. Harus dirender DI DALAM <form> — useFormStatus membaca form induknya,
   jadi komponen ini tidak menerima prop `pending` dari luar.

   Catatan: hanya bekerja untuk <form action={fn}> (server action). Form unggah
   berkas memakai action berupa URL + method="post" (native), sehingga statusnya
   ditangani peramban dan tombol ini tidak dipakai di sana. */

export default function TombolProses({
  children,
  gaya,
  teksProses = 'Menyimpan…',
  nonaktif = false,
}: {
  children: React.ReactNode;
  gaya?: React.CSSProperties;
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
      style={{
        ...gaya,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        opacity: mati ? 0.62 : 1,
        cursor: mati ? 'progress' : gaya?.cursor || 'pointer',
      }}
    >
      {pending ? (
        <>
          <span
            aria-hidden="true"
            style={{
              width: 13,
              height: 13,
              borderRadius: '50%',
              border: '2px solid currentColor',
              borderTopColor: 'transparent',
              display: 'inline-block',
              animation: 'nx-putar .7s linear infinite',
              flex: 'none',
            }}
          />
          {teksProses}
        </>
      ) : (
        children
      )}
    </button>
  );
}
