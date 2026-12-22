import type { ReactNode } from 'react';
import { Hias } from './umum';

/* Satu lembar pop-up: kertas yang terbuka saat digulir (kelas pj-terbuka ditambahkan Kerangka).
   Tanpa `judul`, kepala lembar dilewati (dipakai lembar kutipan) dan `aria` menjadi nama lembar. */

type Props = {
  kunci: string;
  nomor: string;
  label?: string;
  judul?: string;
  aria?: string;
  children: ReactNode;
};

export default function Lembar({ kunci, nomor, label, judul, aria, children }: Props) {
  const idJudul = `pj-j-${kunci}`;
  return (
    <div className="pj-lipat" id={`pj-hal-${kunci}`}>
      <article className="pj-halaman" aria-labelledby={judul ? idJudul : undefined} aria-label={judul ? undefined : aria}>
        {judul ? (
          <>
            {label ? <p className="pj-lembar">{label}</p> : null}
            <h2 id={idJudul}>{judul}</h2>
            <Hias />
          </>
        ) : null}
        {children}
        <p className="pj-nomor">— {nomor} —</p>
      </article>
    </div>
  );
}
