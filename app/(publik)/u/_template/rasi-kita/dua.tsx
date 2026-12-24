import type { CSSProperties } from 'react';
import { Bintang } from './hiasan';
import { PRIA, WANITA, type Sosok } from './rasi';

/* Dua sosok dari bintang dan bidang prisma. Dipakai di pembuka (disambung jari) dan di langit penutup. */
export const KUNCI = [...WANITA.utama.map((k) => `w${k}`), ...PRIA.utama.map((k) => `p${k}`)];
export const letak = (k: string) => (k[0] === 'w' ? WANITA : PRIA).titik[k[1]];

type Props = { nyala: ReadonlySet<string>; /** Bintang berikutnya yang ditunjuk pendar. */ tunjuk?: string };

function Badan({ s, awal, nyala, tunjuk }: Props & { s: Sosok; awal: 'w' | 'p' }) {
  const t = (k: string) => s.titik[k];
  return (
    <g className={`rk-sosok rk-sosok-${awal}`}>
      {s.bidang.map(([b, w], i) => {
        const [x, y] = [0, 1].map((j) => (t(b[0])[j] + t(b[1])[j] + t(b[2])[j]) / 3);
        const gaya = { '--i': i, '--dx': `${((x - 200) * 1.9).toFixed(0)}px`, '--dy': `${((y - 178) * 1.5 - 40).toFixed(0)}px`, '--r': `${((i * 67) % 240) - 120}deg` } as CSSProperties;
        return <polygon key={b} className="rk-keping" points={[...b].map((k) => t(k).join(' ')).join(' ')} fill={w} style={gaya} />;
      })}
      {s.garis.map((g) => {
        const d = `M${t(g[0]).join(' ')}L${t(g[1]).join(' ')}`;
        return <g key={g}><path className="rk-samar" d={d} /><path className={`rk-ruas${nyala.has(awal + g[0]) && nyala.has(awal + g[1]) ? ' rk-nyala' : ''}`} pathLength={1} d={d} /></g>;
      })}
      {s.utama.map((k) => <Bintang key={k} x={t(k)[0]} y={t(k)[1]} r={17} delapan kelas={`rk-pokok${nyala.has(awal + k) ? ' rk-nyala' : ''}${tunjuk === awal + k ? ' rk-tunjuk' : ''}`} />)}
    </g>
  );
}

export const DuaSosok = (p: Props) => <><Badan {...p} s={WANITA} awal="w" /><Badan {...p} s={PRIA} awal="p" /><g className="rk-jumpa"><Bintang x={200} y={178} r={34} delapan /></g></>;
