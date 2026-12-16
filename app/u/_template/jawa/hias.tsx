/* Bentuk gunungan (kayon) dalam viewBox 200×260. Dipakai untuk clip foto dan garis emas. */
const GUNUNGAN = 'M100 8C128 40 178 90 186 150C192 196 160 226 130 232H70C40 226 8 196 14 150C22 90 72 40 100 8Z';

export function Gunungan({ foto }: { foto: string | null }) {
  return (
    <svg className="jw-gunungan" viewBox="0 0 200 260" role="img" aria-label="Gunungan">
      <defs>
        <clipPath id="jw-klip">
          <path d={GUNUNGAN} />
        </clipPath>
        <linearGradient id="jw-langit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F7EBD3" />
          <stop offset="1" stopColor="#E3C48E" />
        </linearGradient>
      </defs>
      <g clipPath="url(#jw-klip)">
        <rect width="200" height="260" fill="url(#jw-langit)" />
        {foto ? (
          <image href={foto} x="0" y="0" width="200" height="240" preserveAspectRatio="xMidYMid slice" />
        ) : (
          <>
            <circle cx="100" cy="92" r="22" fill="#F9E2A6" />
            <path d="M-4 176L40 120L70 150L104 104L150 158L176 132L210 170V240H-4Z" fill="#B98A7E" opacity="0.55" />
            <path d="M-4 196L34 160L72 184L118 146L162 186L210 160V240H-4Z" fill="#8E4A48" opacity="0.7" />
            {/* joglo: atap bertingkat + tiang */}
            <path d="M62 200L84 184H116L138 200Z M74 184L92 172H108L126 184Z" fill="#5B1A1E" />
            <path d="M70 200H130V224H70Z" fill="#6E2A2C" />
            <path d="M78 204V224M92 204V224M108 204V224M122 204V224" stroke="#D9B776" strokeWidth="1.2" />
            <path d="M-4 222C40 214 160 214 210 222V240H-4Z" fill="#5B1A1E" />
          </>
        )}
      </g>
      <path d={GUNUNGAN} fill="none" stroke="#D9B776" strokeWidth="3" />
      <path d={GUNUNGAN} fill="none" stroke="#B98A3E" strokeWidth="1" transform="translate(100 130) scale(0.93) translate(-100 -130)" />
      {/* lawang (gerbang) di kaki gunungan */}
      <path d="M58 232H142L134 250H66Z" fill="#5B1A1E" stroke="#D9B776" strokeWidth="1.5" />
      <path d="M92 250V238H108V250" fill="none" stroke="#D9B776" strokeWidth="1.2" />
    </svg>
  );
}

/* Pembatas: garis emas + belah ketupat + kuncup, khas ukiran Jawa. */
export function Pembatas() {
  return (
    <svg className="jw-pembatas" width="150" height="22" viewBox="0 0 150 22" aria-hidden>
      <path d="M2 11h48M100 11h48" stroke="currentColor" strokeWidth="1" />
      <path d="M75 2l9 9-9 9-9-9z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M75 7l4 4-4 4-4-4z" fill="currentColor" />
      <path d="M52 11c5-6 10-6 13 0-3 6-8 6-13 0zM98 11c-5-6-10-6-13 0 3 6 8 6 13 0z" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="50" cy="11" r="1.6" fill="currentColor" />
      <circle cx="100" cy="11" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function Kepala({ judul, sub }: { judul: string; sub?: string }) {
  return (
    <header className="jw-kepala">
      <h2 className="jw-judul">{judul}</h2>
      <Pembatas />
      {sub ? <p className="jw-sub">{sub}</p> : null}
    </header>
  );
}

export function Kartu({ children, gelap }: { children: React.ReactNode; gelap?: boolean }) {
  return (
    <div className={`jw-kartu${gelap ? ' jw-kartu-gelap' : ''}`}>
      <span className="jw-sudut jw-sudut-a" aria-hidden />
      <span className="jw-sudut jw-sudut-b" aria-hidden />
      <span className="jw-sudut jw-sudut-c" aria-hidden />
      <span className="jw-sudut jw-sudut-d" aria-hidden />
      {children}
    </div>
  );
}
