/* Ornamen tema Cat Air: ilustrasi bunga di /cat-air/ dan filter "basah" (turbulensi + geser)
   yang dipasang sekali lewat <DefCatAir/> lalu dirujuk oleh noda cat di CSS. */

export function DefCatAir() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden focusable="false">
      <defs>
        <filter id="ca-basah" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="1.4" />
        </filter>
      </defs>
    </svg>
  );
}

/* Bunga sampul, atas dan bawah. data-sketsa dibaca pembuka untuk menggambar versi pensilnya. */
export function BungaSampul() {
  return (['atas', 'bawah'] as const).flatMap((letak) => (['kiri', 'kanan'] as const).map((sisi) => (
    <span key={letak + sisi} className={`ca-sisi ca-sisi-${letak}`} data-sisi={sisi} data-sketsa={`/cat-air/${letak}-sketsa.webp`} aria-hidden />
  )));
}

/* Rangkaian bunga sudut kiri atas; diputar lewat CSS untuk pojok lain. */
export function Rangkai({ className }: { className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`ca-rangkai ${className}`} src="/cat-air/pojok.webp" alt="" width={460} height={464} loading="lazy" />;
}

export function Pembatas() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="ca-pembatas" src="/cat-air/ranting.webp" alt="" width={520} height={89} />;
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
