'use client';

import { useState, type ReactNode } from 'react';

/* Form RSVP/ucapan. Tanpa `aksi` (demo) form tetap bisa dicoba, tetapi tidak mengirim apa pun. */
export default function Form({ aksi, kelas, children }: { aksi: string | null; kelas?: string; children: ReactNode }) {
  const [dicoba, setDicoba] = useState(false);
  if (aksi) return <form action={aksi} method="post" className={kelas}>{children}</form>;
  return (
    <form className={kelas} onSubmit={(e) => { e.preventDefault(); setDicoba(true); }}>
      {children}
      {dicoba ? <p className="ca-pesan ca-pesan-ok ca-pesan-coba" role="status">Pratinjau: jawaban tidak dikirim.</p> : null}
    </form>
  );
}
