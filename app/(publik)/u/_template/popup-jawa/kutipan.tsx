import type { DataKutipan } from './tipe';
import { Hias, gaya } from './umum';

/* Lembar pembuka: kutipan dari dasbor (tanpa ayat bawaan). Tidak dirender bila kosong. */

export default function Kutipan({ d }: { d: DataKutipan }) {
  return (
    <>
      <Hias pop />
      <blockquote className="pj-pop" style={gaya({ '--d': 1, margin: 0 })}>
        <p className="pj-ayat">“{d.teks}”</p>
        {d.sumber ? <p>{d.sumber}</p> : null}
      </blockquote>
    </>
  );
}
