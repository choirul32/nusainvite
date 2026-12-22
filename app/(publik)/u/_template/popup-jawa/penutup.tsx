import type { DataPenutup } from './tipe';
import { gaya } from './umum';

/* Penutup: kalimat dari dasbor, turut mengundang, tokoh pengantin, dan tanda tangan. */

export default function Penutup({ d }: { d: DataPenutup }) {
  return (
    <>
      <p className="pj-teks-tengah">{d.kalimat}</p>
      {d.turut.length > 0 ? (
        <>
          <p className="pj-lembar" style={{ marginBottom: 6 }}>Turut mengundang</p>
          <ul className="pj-turut">
            {d.turut.map((t, i) => <li key={`${t}-${i}`}>{t}</li>)}
          </ul>
        </>
      ) : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="pj-penutup-tokoh pj-pop" style={gaya({ '--d': 0 })} src="/popup-jawa/l4-tokoh.webp" alt="" loading="lazy" width={700} height={1067} />
      <div className="pj-ttd pj-pop" style={gaya({ '--d': 1 })}>
        <p className="pj-miring" style={{ margin: '10px 0 0', fontSize: 'calc(1.1*var(--pj-r))' }}>Kami yang berbahagia,</p>
        <h3>{d.pasangan}</h3>
        <p style={{ margin: 0, fontSize: 'calc(.84*var(--pj-r))', color: 'var(--tinta2)' }}>beserta keluarga</p>
      </div>
    </>
  );
}
