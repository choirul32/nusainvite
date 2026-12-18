import type { CSSProperties, ReactNode, RefObject } from 'react';
import { acak } from './format';

/* Ilustrasi panggung konser (SVG inline, tanpa berkas): dinding LED, lampu sorot, rangka truss,
   siluet penonton, dan lightstick. Foto pasangan (bila ada) menjadi latar panggung. */

type Kepala = [number, number, number, number, number, number]; // cx, cy, r, x badan, y badan, lebar badan
const PENONTON: Kepala[] = [
  [-6, 244, 9.1, -21, 250, 29], [13, 243, 8.8, -1, 249, 28], [35, 245, 8.7, 21, 251, 28], [54, 249, 10.7, 37, 256, 34],
  [76, 251, 9.6, 60, 258, 31], [93, 249, 9.4, 78, 256, 30], [114, 247, 9.5, 99, 254, 30], [135, 245, 9.4, 120, 252, 30],
  [157, 247, 9.2, 143, 253, 29], [177, 245, 9.9, 161, 252, 32], [197, 248, 11, 180, 256, 35], [215, 246, 8.7, 201, 252, 28],
  [235, 246, 10.7, 218, 253, 34], [255, 249, 10.2, 238, 256, 33], [272, 247, 9.7, 257, 254, 31], [296, 249, 9.2, 281, 255, 29],
  [319, 243, 8.4, 306, 249, 27], [342, 250, 10.9, 324, 258, 35], [359, 251, 10.6, 342, 258, 34], [378, 244, 8.7, 364, 250, 28],
  [399, 243, 8, 386, 249, 26],
];
const LENGAN: [number, number, number, number][] = [
  [39, 247, 43.56, 199], [139, 247, 145.3, 200], [161, 249, 171.47, 203], [181, 247, 191.23, 208],
  [211, 248, 204.38, 209], [259, 251, 265.85, 203], [268, 249, 265.28, 209], [374, 246, 364.83, 209],
];
/* Lightstick yang selalu ada (x, y, jeda animasi) + tambahan yang baru muncul setelah panggung diketuk. */
const TONGKAT: [number, number, number][] = [
  [41.6, 190, 0], [143.3, 191, 0.23], [169.5, 194, 0.46], [189.2, 199, 0.69],
  [206.4, 200, 0.92], [263.8, 194, 1.15], [267.3, 200, 1.38], [366.8, 200, 0.21],
];

function Tongkat({ x, y, d, tambahan }: { x: number; y: number; d: number; tambahan?: boolean }) {
  return (
    <g className={`tk-sg-stick${tambahan ? ' tk-extra' : ''}`} style={{ ['--d' as string]: `${d.toFixed(2)}s` } as CSSProperties}>
      <rect x={x - 1.6} y={y} width="3.2" height="10" rx="1.6" fill="#ffe7b0" />
      <circle cx={x} cy={y + 2} r="8" fill="url(#tk-sgStick)" />
    </g>
  );
}

function Kisi() {
  const titik: ReactNode[] = [];
  for (let j = 0; j < 13; j++) {
    for (let i = 0; i < 43; i++) {
      if (acak(j * 43 + i, 9) < 0.4) continue;
      titik.push(<circle key={`${j}-${i}`} cx={14 + i * 9} cy={36 + j * 9} r="1.1" />);
    }
  }
  return <g opacity=".1" fill="#ffb43a">{titik}</g>;
}

function Gradien() {
  return (
    <defs>
      <linearGradient id="tk-sgBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c0a16" /><stop offset=".7" stopColor="#1a1024" /><stop offset="1" stopColor="#07070c" /></linearGradient>
      <linearGradient id="tk-sgCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe2a6" stopOpacity=".75" /><stop offset="1" stopColor="#ffb43a" stopOpacity="0" /></linearGradient>
      <linearGradient id="tk-sgConeR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff7a95" stopOpacity=".55" /><stop offset="1" stopColor="#e0536d" stopOpacity="0" /></linearGradient>
      <radialGradient id="tk-sgSpot" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff1d0" stopOpacity=".95" /><stop offset=".55" stopColor="#ffb43a" stopOpacity=".35" /><stop offset="1" stopColor="#ffb43a" stopOpacity="0" /></radialGradient>
      <linearGradient id="tk-sgShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#07060c" stopOpacity=".92" /><stop offset=".22" stopColor="#0c0a16" stopOpacity=".35" /><stop offset=".6" stopColor="#1a1024" stopOpacity=".15" /><stop offset=".86" stopColor="#07070c" stopOpacity=".85" /></linearGradient>
      <radialGradient id="tk-sgStickR" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffe3ea" /><stop offset=".4" stopColor="#ff5c86" stopOpacity=".85" /><stop offset="1" stopColor="#ff5c86" stopOpacity="0" /></radialGradient>
      <radialGradient id="tk-sgStickB" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#eaf6ff" /><stop offset=".4" stopColor="#5cc8ff" stopOpacity=".85" /><stop offset="1" stopColor="#5cc8ff" stopOpacity="0" /></radialGradient>
      <radialGradient id="tk-sgStick" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff6dc" /><stop offset=".4" stopColor="#ffb43a" stopOpacity=".8" /><stop offset="1" stopColor="#ffb43a" stopOpacity="0" /></radialGradient>
      <filter id="tk-sgBlur"><feGaussianBlur stdDeviation="3" /></filter>
    </defs>
  );
}

export const WARNA_TONGKAT = ['url(#tk-sgStickR)', 'url(#tk-sgStickB)', 'url(#tk-sgStick)'];

export function PanggungSvg({ foto, refSvg, refTongkat }: {
  foto: string | null;
  refSvg: RefObject<SVGSVGElement | null>;
  refTongkat: RefObject<SVGGElement | null>;
}) {
  const sorot: [number, string, string][] = [[68, '#ff9db0', '76'], [192, '#fff1d0', '200'], [316, '#ff9db0', '324']];
  return (
    <svg ref={refSvg} className="tk-stage-svg" viewBox="0 0 400 250" role="img" aria-label="Foto kedua mempelai di atas panggung, disorot lampu, di depan penonton ber-lightstick">
      <Gradien />
      <rect width="400" height="250" fill="url(#tk-sgBg)" />
      {foto ? <image href={foto} x="-88" y="-34" width="480" height="300" preserveAspectRatio="xMidYMid slice" /> : null}
      <rect width="400" height="250" fill="url(#tk-sgShade)" />
      <Kisi />
      <g className="tk-sg-cones" filter="url(#tk-sgBlur)">
        <polygon className="tk-sg-cone tk-c1" points="70,22 82,22 210,232 140,232" fill="url(#tk-sgConeR)" />
        <polygon className="tk-sg-cone tk-c2" points="194,22 206,22 245,232 155,232" fill="url(#tk-sgCone)" />
        <polygon className="tk-sg-cone tk-c3" points="318,22 330,22 260,232 190,232" fill="url(#tk-sgConeR)" />
      </g>
      <g stroke="#3a3346" strokeWidth="1.4" fill="none">
        <line x1="0" y1="14" x2="400" y2="14" /><line x1="0" y1="24" x2="400" y2="24" />
        {Array.from({ length: 34 }, (_, i) => <line key={i} x1={i * 12} y1="14" x2={i * 12 + 12} y2="24" />)}
      </g>
      {sorot.map(([x, warna, cx]) => (
        <g key={x}>
          <rect x={x} y="22" width="16" height="9" rx="2" fill="#1d1826" />
          <ellipse cx={cx} cy="31" rx="6" ry="2.4" fill={warna} />
        </g>
      ))}
      <rect x="0" y="226" width="400" height="24" fill="#0e0b15" />
      <rect x="0" y="224" width="400" height="3" fill="#d9a036" opacity=".55" />
      <ellipse cx="200" cy="228" rx="78" ry="10" fill="url(#tk-sgSpot)" />
      <g fill="#040408">
        {PENONTON.map(([cx, cy, r, bx, by, w]) => (
          <g key={cx}>
            <circle cx={cx} cy={cy} r={r} />
            <rect x={bx} y={by} width={w} height="30" rx="8" />
          </g>
        ))}
        {LENGAN.map(([a, b, c, d]) => {
          const s = c >= a ? 1 : -1;
          return <path key={a} d={`M${a} ${b} L${c} ${d} L${c - s * 4} ${d + 2} L${a - s * 5} ${b + 2} Z`} />;
        })}
      </g>
      <g className="tk-sg-sticks" ref={refTongkat}>
        {TONGKAT.map(([x, y, d]) => <Tongkat key={x} x={x} y={y} d={d} />)}
        {Array.from({ length: 18 }, (_, i) => (
          <Tongkat key={`t${i}`} x={Number((12 + i * 21.5 + acak(i, 11) * 8).toFixed(1))} y={Number((192 + acak(i, 12) * 14).toFixed(1))} d={acak(i, 13) * 1.6} tambahan />
        ))}
      </g>
    </svg>
  );
}
