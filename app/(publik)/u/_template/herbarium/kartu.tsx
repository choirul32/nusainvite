/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from 'react';
import { KLIP, PENITI, PITA, TANGKAI, type NamaTangkai } from './aset';

/** Cara kertasnya ditahan di lembar: pita linen, klip kuningan, peniti, atau sudut foto. */
export type Pasang = 'pita' | 'klip' | 'peniti' | 'siku';
type Props = { pasang?: Pasang; kelas?: string; /** Tangkai yang terselip di kanan atas dan kiri bawah. */ tangkai?: [NamaTangkai | null, NamaTangkai | null]; children: ReactNode };

const hiasan = (g: typeof PITA, kelas: string, k: number) => <img key={k} className={kelas} src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} />;

/** Label kertas arsip tempat semua tulisan. */
export default function Kartu({ pasang = 'pita', kelas = '', tangkai, children }: Props) {
  return (
    <div className={`hb-kartu hb-${pasang} ${kelas}`}>
      {tangkai?.map((t, i) => (t ? <span key={i} className={`hb-tangkai${i ? ' hb-tangkai-bawah' : ''}`} aria-hidden="true"><img src={TANGKAI[t].src} alt="" width={TANGKAI[t].w} height={TANGKAI[t].h} loading="lazy" draggable={false} /><img src={PITA.src} alt="" width={PITA.w} height={PITA.h} loading="lazy" draggable={false} /></span> : null))}
      <div className="hb-isi">{children}</div>
      {pasang === 'pita' ? [0, 1].map((k) => hiasan(PITA, 'hb-tahan-pita', k)) : pasang === 'klip' ? hiasan(KLIP, 'hb-tahan-klip', 0) : pasang === 'peniti' ? [0, 1].map((k) => hiasan(PENITI, 'hb-tahan-peniti', k)) : pasang === 'siku' ? <span className="hb-siku" aria-hidden="true"><i /><i /><i /><i /></span> : null}
    </div>
  );
}
