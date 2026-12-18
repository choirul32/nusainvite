/* Kumpulan simbol SVG (ikon, segel lilin, cap pos, pita, pena) yang dipanggil lewat <use href="#sc-...">.
   Satu salinan per halaman; teks segel dan cap datang dari data mempelai. */

type Props = { inisial: string; capMelingkar: string; capHari: string; capTahun: string };

const DAUN = [
  ['-160', '-28'], ['-138', '26'], ['-118', '-28'], ['-96', '26'], ['-76', '-28'], ['-55', '26'],
];

const IKON: [string, string][] = [
  ['pin', 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z M14.5 9.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'],
  ['kalender', 'M5.5 5h13A2 2 0 0 1 20.5 7v11.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3.5 10h17M8 3v4M16 3v4'],
  ['peta', 'M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4zM9 4v14M15 6v14'],
  ['salin', 'M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5'],
  ['bagi', 'M20.5 5.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM8.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM20.5 18.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM8.3 10.8l7.4-4M8.3 13.2l7.4 4'],
  ['not', 'M9 18V5l11-2v13M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM20 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'],
  ['jeda', 'M8 5v14M16 5v14'],
  ['ig', 'M8.5 3.5h7a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-7a5 5 0 0 1-5-5v-7a5 5 0 0 1 5-5zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z'],
  ['tutup', 'M6 6l12 12M18 6 6 18'],
  ['kunci', 'M7 10.5h10a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5.5a2 2 0 0 1 2-2zM8 10.5V8a4 4 0 0 1 8 0v2.5'],
  ['hati', 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z'],
  ['balik', 'M4 12a8 8 0 0 1 13.7-5.6L20 9M20 4v5h-5M20 12a8 8 0 0 1-13.7 5.6L4 15M4 20v-5h5'],
  ['kiri', 'M15 5 8 12l7 7'],
  ['kanan', 'm9 5 7 7-7 7'],
  ['unduh', 'M12 4v11M7 10l5 5 5-5M5 20h14'],
  ['ulang', 'M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5'],
];

export default function Simbol({ inisial, capMelingkar, capHari, capTahun }: Props) {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <path id="sc-daun" d="M0 0C5-6 13-6 18 0C13 6 5 6 0 0Z" />
        <radialGradient id="sc-g-lilin" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#b8343f" /><stop offset=".55" stopColor="#8e1d2e" /><stop offset="1" stopColor="#4e0914" />
        </radialGradient>
        <linearGradient id="sc-g-kuningan" x1="0" x2="1"><stop offset="0" stopColor="#7a5a25" /><stop offset=".45" stopColor="#e3c27e" /><stop offset="1" stopColor="#6d4f1f" /></linearGradient>
        <linearGradient id="sc-g-pita" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#b23646" /><stop offset="1" stopColor="#6e1424" /></linearGradient>
        <path id="sc-jalur-cap" d="M50 50m-34 0a34 34 0 1 1 68 0a34 34 0 1 1 -68 0" />
      </defs>
      <symbol id="sc-cabang" viewBox="0 0 120 120">
        <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><path d="M57 108C30 100 13 78 13 56c0-17 7-30 18-40" /></g>
        <g fill="currentColor">
          {DAUN.map(([putar, miring]) => (
            <use key={putar} href="#sc-daun" transform={`rotate(${putar} 60 60) translate(60 14) rotate(${miring})`} />
          ))}
          <use href="#sc-daun" transform="rotate(-36 60 60) translate(60 14) rotate(-20) scale(.8)" />
        </g>
      </symbol>
      <symbol id="sc-lilin" viewBox="0 0 100 100">
        <path fill="url(#sc-g-lilin)" d="M50 3c6 0 9 3 14 4s9-1 13 3 2 8 5 12 7 6 7 11-3 8-2 13 4 9 2 14-7 6-9 10-1 9-6 12-9 0-13 3-6 7-11 7-8-4-13-4-9 3-13 0-3-8-6-11-9-4-11-9 2-8 1-13-6-8-5-13 5-7 7-11 0-9 4-12 8-1 13-4 9-6 14-6z" />
        <ellipse cx="34" cy="27" rx="11" ry="5" fill="#fff" opacity=".18" transform="rotate(-30 34 27)" />
      </symbol>
      <symbol id="sc-segel" viewBox="0 0 100 100">
        <use href="#sc-lilin" width="100" height="100" />
        <circle cx="50" cy="50" r="31" fill="none" stroke="#5a0b17" strokeWidth="2" opacity=".55" />
        <circle cx="50" cy="50" r="27" fill="none" stroke="#d8707a" strokeWidth="1" opacity=".35" />
        <text x="50" y="57" textAnchor="middle" fontFamily="'SC Pinyon', cursive" fontSize="25" fill="#5a0b17" opacity=".75">{inisial}</text>
        <text x="49.4" y="56.2" textAnchor="middle" fontFamily="'SC Pinyon', cursive" fontSize="25" fill="#e48b93" opacity=".45">{inisial}</text>
      </symbol>
      <symbol id="sc-cap" viewBox="0 0 100 100">
        <g fill="none" stroke="currentColor"><circle cx="50" cy="50" r="46" strokeWidth="2.2" /><circle cx="50" cy="50" r="26" strokeWidth="1.4" /></g>
        <text fontFamily="'SC Spline Mono', monospace" fontSize="9.6" fontWeight="500" letterSpacing="1.6" fill="currentColor"><textPath href="#sc-jalur-cap">{capMelingkar}</textPath></text>
        <text x="50" y="47" textAnchor="middle" fontFamily="'SC Spline Mono', monospace" fontSize="9" fill="currentColor">{capHari}</text>
        <text x="50" y="59" textAnchor="middle" fontFamily="'SC Spline Mono', monospace" fontSize="9" fill="currentColor">{capTahun}</text>
      </symbol>
      <symbol id="sc-pena" viewBox="0 0 40 40"><path d="M37 3C24 6 13 15 8 28l4 1C17 18 26 10 37 3z" fill="#f4ead6" stroke="currentColor" strokeWidth="1.2" /><path d="M8 28 5 37l5-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M14 22c5-1 9-4 13-9" stroke="currentColor" strokeWidth=".8" fill="none" opacity=".6" /></symbol>
      <symbol id="sc-pita" viewBox="0 0 118 86"><g fill="url(#sc-g-pita)" stroke="#5a0b17" strokeWidth="1"><path d="M59 40C42 20 14 8 8 22s14 32 51 22z" /><path d="M59 40C76 20 104 8 110 22S96 54 59 44z" /><path d="M55 46 34 82l14-4 6 8 9-38z" /><path d="M63 46l21 36-14-4-6 8-9-38z" /></g><ellipse cx="59" cy="42" rx="9" ry="8" fill="#8e1d2e" stroke="#5a0b17" /><path d="M20 22c8-2 20 6 30 15M98 22c-8-2-20 6-30 15" stroke="#e48b93" strokeWidth="1.2" fill="none" opacity=".5" /></symbol>
      <symbol id="sc-stempel" viewBox="0 0 54 90"><rect x="17" y="0" width="20" height="44" rx="10" fill="#4a2a18" /><rect x="19" y="3" width="5" height="38" rx="2.5" fill="#fff" opacity=".15" /><path d="M12 44h30l4 14H8z" fill="url(#sc-g-kuningan)" /><rect x="6" y="58" width="42" height="20" rx="3" fill="url(#sc-g-kuningan)" /></symbol>
      <symbol id="sc-i-putar" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5L8 5.5z" fill="currentColor" /></symbol>
      {IKON.map(([id, d]) => (
        <symbol key={id} id={`sc-i-${id}`} viewBox="0 0 24 24"><path d={d} strokeWidth={id === 'jeda' ? 2.6 : undefined} /></symbol>
      ))}
      <symbol id="sc-i-pendopo" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M3 13 16 5l13 8M6 12h20l-3 4H9z" /><path d="M10 16v10M22 16v10M16 16v10M5 26h22" /></g></symbol>
      <symbol id="sc-i-cincin" viewBox="0 0 32 32"><g fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="19" r="7" /><circle cx="20" cy="19" r="7" /><path d="m14 6 2-3 2 3-2 3z" /></g></symbol>
    </svg>
  );
}
