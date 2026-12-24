'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { bunyiKibar } from './bunyi';
import { Kibar } from './kibar';

/* Galeri: foto menjadi bendera yang berkibar di tiang. Diusap ke samping, bendera berganti; makin cepat
   usapannya makin kencang anginnya. */
export default function BenderaGaleri({ foto }: { foto: FotoGaleri[] }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const mesin = useRef<Kibar | null>(null);
  const gambar = useRef(new Map<string, Promise<HTMLImageElement>>());
  const usap = useRef<{ x: number; t: number } | null>(null);
  const urutan = useRef(0);
  const [ke, setKe] = useState(0);
  const [besar, setBesar] = useState<number | null>(null);

  const pasang = useCallback(async (i: number, arah: number) => {
    const src = foto[i].src;
    const nomor = ++urutan.current;
    if (!gambar.current.has(src)) gambar.current.set(src, (async () => { const im = new Image(); im.src = src; await im.decode(); return im; })());
    const im = await gambar.current.get(src)?.catch(() => null);
    if (im && nomor === urutan.current) mesin.current?.ganti(im, arah);
  }, [foto]);

  useEffect(() => {
    if (!kanvas.current) return;
    mesin.current = new Kibar(kanvas.current, kurangiGerak());
    void pasang(0, 1);
    return () => { mesin.current?.lepas(); mesin.current = null; };
  }, [pasang]);

  const geser = (n: number) => { const i = (ke + n + foto.length) % foto.length; setKe(i); bunyiKibar(i); void pasang(i, n); };

  return (
    <>
      <div className="pn-bendera">
        <canvas
          ref={kanvas} role="img" aria-label={foto[ke].alt}
          onPointerDown={(e) => { usap.current = { x: e.clientX, t: e.timeStamp }; }}
          onPointerMove={(e) => { if (usap.current) mesin.current?.tiup(Math.abs(e.movementX) * 0.012); }}
          onPointerUp={(e) => {
            const a = usap.current;
            usap.current = null;
            if (!a) return;
            const d = e.clientX - a.x;
            if (Math.abs(d) > 32 && foto.length > 1) geser(d < 0 ? 1 : -1); else if (Math.abs(d) < 8) setBesar(ke);
          }}
        />
      </div>
      <p className="pn-ket" aria-live="polite">{foto[ke].ket || `Foto ${ke + 1} dari ${foto.length}`}</p>
      <div className="ad-baris">
        {foto.length > 1 ? <button className="ad-tombol" type="button" onClick={() => geser(-1)}>Sebelumnya</button> : null}
        {foto.length > 1 ? <button className="ad-tombol" type="button" onClick={() => geser(1)}>Berikutnya</button> : null}
        <button className="ad-tombol" type="button" onClick={() => setBesar(ke)}>Perbesar</button>
      </div>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
