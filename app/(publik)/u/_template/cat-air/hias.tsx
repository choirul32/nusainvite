/* Ornamen tema Cat Air. Semua digambar di sini (SVG), tanpa berkas gambar.
   Filter "basah" (turbulensi + geser) dipasang sekali lewat <DefCatAir/> di akar,
   lalu dirujuk lewat id oleh noda cat dan rangkaian bunga. */

export function DefCatAir() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden focusable="false">
      <defs>
        <filter id="ca-basah" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="1.4" />
        </filter>
        <filter id="ca-tepi" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

/* Satu kuntum: lima kelopak elips mengelilingi putik. */
function Kuntum({ x, y, r, warna, putar = 0 }: { x: number; y: number; r: number; warna: string; putar?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${putar})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.55} rx={r * 0.42} ry={r * 0.6} fill={warna} opacity="0.78" transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.2} fill="#e9b872" />
    </g>
  );
}

function Daun({ d, warna }: { d: string; warna: string }) {
  return <path d={d} fill={warna} opacity="0.7" />;
}

/* Rangkaian bunga sudut (viewBox 160×160, menghadap kanan-bawah). Diputar lewat CSS
   untuk pojok lain, jadi satu gambar cukup. */
export function Rangkai({ className }: { className: string }) {
  return (
    <svg className={`ca-rangkai ${className}`} viewBox="0 0 160 160" aria-hidden focusable="false">
      <g filter="url(#ca-basah)">
        {/* Noda dijaga di dalam viewBox supaya tepi filter tidak terpotong jadi kotak. */}
        <circle cx="44" cy="44" r="30" fill="#f6d6c8" opacity="0.55" />
        <circle cx="80" cy="34" r="20" fill="#dfe8d3" opacity="0.6" />
      </g>
      <g filter="url(#ca-tepi)">
        <Daun d="M20 30C50 40 80 70 110 120C80 100 50 80 20 30Z" warna="#9db08c" />
        <Daun d="M30 18C70 14 110 26 150 50C110 46 70 40 30 18Z" warna="#b7c6a3" />
        <Daun d="M16 40C14 80 26 110 48 150C40 110 30 80 16 40Z" warna="#8fa57f" />
        <Kuntum x={38} y={36} r={22} warna="#eaa592" putar={10} />
        <Kuntum x={72} y={30} r={14} warna="#f2c2b0" putar={40} />
        <Kuntum x={30} y={74} r={13} warna="#f0b9a6" putar={-20} />
        <Kuntum x={96} y={60} r={9} warna="#e7c6d6" />
      </g>
    </svg>
  );
}

/* Pembatas: sapuan kuas tipis dengan daun kecil di tengah. */
export function Pembatas() {
  return (
    <svg className="ca-pembatas" width="160" height="24" viewBox="0 0 160 24" aria-hidden focusable="false">
      <path d="M4 13C40 8 60 16 72 12M88 12C100 16 120 8 156 13" stroke="currentColor" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <path d="M80 4C86 8 86 16 80 20C74 16 74 8 80 4Z" fill="currentColor" opacity="0.75" />
      <circle cx="70" cy="12" r="1.8" fill="currentColor" />
      <circle cx="90" cy="12" r="1.8" fill="currentColor" />
    </svg>
  );
}

export function Kepala({ judul, sub }: { judul: string; sub?: string }) {
  return (
    <header className="ca-kepala">
      <h2 className="ca-judul">{judul}</h2>
      <Pembatas />
      {sub ? <p className="ca-sub">{sub}</p> : null}
    </header>
  );
}

/* Kartu kertas cat air: noda warna samar di belakang, bunga di dua pojok. */
export function Kartu({ children, warna = 'persik' }: { children: React.ReactNode; warna?: 'persik' | 'sage' | 'biru' }) {
  return (
    <div className={`ca-kartu ca-kartu-${warna}`}>
      <Rangkai className="ca-rangkai-a" />
      <Rangkai className="ca-rangkai-b" />
      <div className="ca-kartu-isi">{children}</div>
    </div>
  );
}
