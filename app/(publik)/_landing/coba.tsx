'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Hp from './hp';
import { alamatDemo } from './isi';
import { tautanPesan } from './pesan';

/* Keadaan bersama landing page: nama yang diketik pengunjung dan jendela "coba undangan".
   Di layar kecil undangan memenuhi layar; di layar lebar ia berjalan di dalam mockup HP. */

type Isi = { nama: string; setNama: (n: string) => void; bukaLayar: (kode: string, judul: string) => void; bot: string };
const Konteks = createContext<Isi | null>(null);

export function useCoba(): Isi {
  const k = useContext(Konteks);
  if (!k) throw new Error('useCoba dipakai di luar CobaProvider');
  return k;
}

/** Benar bila mockup di halaman cukup besar untuk dimainkan langsung. */
export const layarLebar = () => window.matchMedia('(min-width: 900px) and (min-height: 600px)').matches;

export default function CobaProvider({ bot, children }: { bot: string; children: ReactNode }) {
  const [nama, setNama] = useState('');
  const [layar, setLayar] = useState<{ kode: string; judul: string } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const bukaLayar = useCallback((kode: string, judul: string) => {
    /* Satu entri riwayat supaya tombol Kembali di Android menutup undangan, bukan meninggalkan halaman. */
    window.history.pushState({ ...window.history.state, coba: kode }, '');
    setLayar({ kode, judul });
  }, []);
  const tutup = () => {
    if (!layar) return;
    setLayar(null);
    if (window.history.state?.coba) window.history.back();
  };

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (layar && !el.open) el.showModal();
    else if (!layar && el.open) el.close();
    document.documentElement.classList.toggle('jn-terkunci', layar !== null);
    if (!layar) return;
    const kembali = () => setLayar(null);
    window.addEventListener('popstate', kembali);
    return () => window.removeEventListener('popstate', kembali);
  }, [layar]);

  const isi = useMemo(() => ({ nama, setNama, bukaLayar, bot }), [nama, bukaLayar, bot]);
  return (
    <Konteks.Provider value={isi}>
      {children}
      <dialog className="jn-layar" ref={dialog} onClose={tutup} aria-label={layar ? `Contoh undangan ${layar.judul}` : undefined}>
        {layar ? (
          <>
            <div className="jn-layar-bilah">
              <button type="button" className="jn-tombol jn-garis" onClick={tutup}>Kembali</button>
              <a className="jn-tombol" href={tautanPesan(bot, layar.kode)} target="_blank" rel="noopener noreferrer">Pesan desain ini</a>
            </div>
            <Hp kode={layar.kode} judul={layar.judul} alamat={alamatDemo(layar.kode, nama)} />
          </>
        ) : null}
      </dialog>
    </Konteks.Provider>
  );
}
