'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import Sampul, { type DataSampul } from './sampul';
import { BarAtas, Dock, type ItemDock } from './dock';
import Encore from './encore';
import { KonserKonteks, type Konser, type StatusCek } from './konteks';
import { ledakKonfeti, useBabak, useReveal } from './pakai-efek';
import { efek } from './bunyi';
import { acak } from './format';

/* Kerangka halaman: akar bergaya, panggung ambient, sampul, bar atas, dock, toast, musik.
   Bagian-bagian isi (server component) dimasukkan sebagai children. */

type Props = {
  sampul: DataSampul;
  dock: ItemDock[];
  musik: string | null;
  awalCek: StatusCek;
  children: ReactNode;
};

export default function Kerangka({ sampul, dock, musik, awalCek, children }: Props) {
  const akar = useRef<HTMLDivElement>(null);
  const cahaya = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [toast, setToast] = useState({ teks: '', tampil: false });
  const [cek, setCek] = useState<StatusCek>(awalCek);
  const [encoreMain, setEncoreMain] = useState(false);
  const [stubTampil, setStubTampil] = useState(false);
  const [musikMain, setMusikMain] = useState(false);
  const timerToast = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const { aktif, warnaLampu } = useBabak(cahaya, dock.map((d) => d.id));
  useReveal(akar);

  useEffect(() => () => clearTimeout(timerToast.current), []);

  const tampilToast = useCallback((teks: string) => {
    setToast({ teks, tampil: true });
    clearTimeout(timerToast.current);
    timerToast.current = setTimeout(() => setToast((t) => ({ ...t, tampil: false })), 2600);
  }, []);

  const mulaiMusik = useCallback(() => {
    const a = audio.current;
    if (!a || !a.paused || !efek.aktif) return;
    a.play().then(() => setMusikMain(true)).catch(() => { /* diblokir peramban: tamu bisa menekan tombol musik */ });
  }, []);

  const ketukMusik = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      efek.aktif = true;
      a.play().then(() => setMusikMain(true)).catch(() => setMusikMain(false));
    } else {
      a.pause();
      efek.aktif = false;
      setMusikMain(false);
    }
  };

  const konfeti = useCallback<Konser['konfeti']>((x, y, jumlah, sebar) => ledakKonfeti(akar.current, x, y, jumlah, sebar), []);
  const encore = useCallback(() => setEncoreMain(true), []);
  const encoreSelesai = useCallback(() => setEncoreMain(false), []);

  const nilai = useMemo<Konser>(() => ({
    toast: tampilToast,
    konfeti,
    encore,
    warnaLampu,
    cek,
    setCek,
  }), [tampilToast, konfeti, encore, warnaLampu, cek]);

  return (
    <KonserKonteks.Provider value={nilai}>
      <div className="tk-akar" ref={akar}>
        {musik ? <audio ref={audio} src={musik} loop preload="none" style={{ display: 'none' }} /> : null}

        <div className="tk-stage-ambient" aria-hidden="true">
          <div className="tk-babak-light" ref={cahaya} />
          <div className="tk-spotlight tk-left" />
          <div className="tk-spotlight tk-right" />
          <div>
            {Array.from({ length: 24 }, (_, i) => {
              const ukuran = acak(i, 4) * 5 + 2;
              return (
                <span
                  key={i}
                  className="tk-particle"
                  style={{
                    width: ukuran, height: ukuran, left: `${acak(i, 5) * 100}%`,
                    animationDuration: `${acak(i, 6) * 10 + 9}s`, animationDelay: `${acak(i, 7) * 8}s`,
                  }}
                />
              );
            })}
          </div>
        </div>

        <div className={`tk-toast${toast.tampil ? ' tk-show' : ''}`} role="status">{toast.teks}</div>

        {encoreMain ? <Encore konfeti={konfeti} onSelesai={encoreSelesai} /> : null}

        <Sampul d={sampul} onBuka={mulaiMusik} onSelesai={() => { setStubTampil(true); mulaiMusik(); }} />

        <main className="tk-stage-wrapper">
          <BarAtas
            namaTamu={sampul.tamu}
            tampil={stubTampil}
            cek={cek}
            musikAda={Boolean(musik)}
            musikMain={musikMain}
            onMusik={ketukMusik}
          />
          {children}
        </main>

        <footer className="tk-kaki">
          Nusainvite · <Link href="/privasi">Kebijakan privasi</Link>
        </footer>
        <Dock item={dock} aktif={aktif} />
      </div>
    </KonserKonteks.Provider>
  );
}
