'use client';

import { useRef, useState, type PointerEvent } from 'react';
import { BIDANG_LUKIS, jalurGoresan, MAKS_LUKISAN, tulisLukisan, WARNA_LUKIS, type Goresan, type KodeWarna } from '../../../../../lib/lukisan';

/* Kanvas kecil di buku tamu. Goresan disimpan sebagai titik (bukan gambar) dan digambar sebagai SVG. */

const NAMA: Record<KodeWarna, string> = { a: 'hitam', b: 'merah bata', c: 'kuning tua', d: 'hijau', e: 'biru', f: 'merah muda' };
const JARAK = 5;

type Props = { goresan: Goresan[]; onUbah: (ubah: (g: Goresan[]) => Goresan[]) => void; kunci: boolean };

export default function KanvasLukis({ goresan, onUbah, kunci }: Props) {
  const [warna, setWarna] = useState<KodeWarna>('b');
  const jari = useRef<number | null>(null);
  const penuh = tulisLukisan(goresan).length > MAKS_LUKISAN - 12;

  const titik = (e: PointerEvent<SVGSVGElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    const j = (n: number, maks: number) => Math.round(Math.min(maks, Math.max(0, n * maks)));
    return [j((e.clientX - r.left) / r.width, BIDANG_LUKIS.l), j((e.clientY - r.top) / r.height, BIDANG_LUKIS.t)];
  };
  const mulai = (e: PointerEvent<SVGSVGElement>) => {
    if (kunci || penuh || jari.current !== null || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    jari.current = e.pointerId;
    const p = titik(e);
    onUbah((g) => [...g, { warna, titik: [p] }]);
  };
  const gerak = (e: PointerEvent<SVGSVGElement>) => {
    if (jari.current !== e.pointerId || penuh) return;
    const p = titik(e);
    onUbah((g) => {
      const akhir = g[g.length - 1];
      const q = akhir?.titik[akhir.titik.length - 1];
      if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) < JARAK) return g;
      return [...g.slice(0, -1), { ...akhir, titik: [...akhir.titik, p] }];
    });
  };
  const selesai = () => { jari.current = null; };

  return (
    <div className="gs-melukis">
      <svg
        viewBox={`0 0 ${BIDANG_LUKIS.l} ${BIDANG_LUKIS.t}`} role="img" aria-label="Kanvas lukis"
        onPointerDown={mulai} onPointerMove={gerak} onPointerUp={selesai} onPointerCancel={selesai}
      >
        {goresan.map((g, i) => <path key={i} d={jalurGoresan(g.titik)} fill="none" stroke={WARNA_LUKIS[g.warna]} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />)}
      </svg>
      <div className="gs-warna" role="group" aria-label="Warna cat">
        {(Object.keys(WARNA_LUKIS) as KodeWarna[]).map((w) => (
          <button key={w} type="button" aria-label={`Warna ${NAMA[w]}`} aria-pressed={w === warna} style={{ background: WARNA_LUKIS[w] }} onClick={() => setWarna(w)} />
        ))}
      </div>
      <div className="gs-aksi">
        <button className="gs-tautan" type="button" disabled={goresan.length === 0} onClick={() => onUbah((g) => g.slice(0, -1))}>Urungkan</button>
        <button className="gs-tautan" type="button" disabled={goresan.length === 0} onClick={() => onUbah(() => [])}>Hapus semua</button>
      </div>
      <p role="status">{penuh ? 'Cat sudah habis. Urungkan goresan untuk melukis lagi.' : ''}</p>
    </div>
  );
}
