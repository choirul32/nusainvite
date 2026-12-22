import Link from 'next/link';
import type { DataPenutup } from '../popup-jawa/tipe';
import TombolUlang from './ulang';

/* Penutup "Matur nuwun": kalimat dari dasbor, turut mengundang, tombol ulangi pagelaran, dan
   gunungan ditancapkan (tancep kayon). */

export default function Pungkas({ d }: { d: DataPenutup }) {
  return (
    <>
      <footer className="pw-bab pw-padang pw-pungkas" id="pw-hal-penutup">
        <svg className="pw-pinggir" aria-hidden="true"><rect width="100%" height="34" fill="url(#pw-kb)" /></svg>
        <div>
          <h2>Matur nuwun</h2>
          <p className="pw-pengantar">{d.kalimat}</p>
          {d.turut.length > 0 ? (
            <>
              <h3>Turut mengundang</h3>
              <ul className="pw-turut">{d.turut.map((t, i) => <li key={`${t}-${i}`}>{t}</li>)}</ul>
            </>
          ) : null}
          <p className="pw-ttd">Kami yang berbahagia,<b>{d.pasangan}</b></p>
          <TombolUlang />
          <svg viewBox="0 0 400 520" aria-hidden="true"><use href="#pw-gunungan" width="400" height="640" /></svg>
        </div>
      </footer>
      <p className="pw-sikil">Undangan digital oleh Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></p>
    </>
  );
}
