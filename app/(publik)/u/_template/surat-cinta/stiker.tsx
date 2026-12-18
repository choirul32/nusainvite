import { inisialNama } from './format';

/* Stiker pengantin scrapbook: dua potret saling hadap. Dasbor tidak punya foto potongan tanpa latar,
   jadi selalu memakai mode cadangan (foto kotak bertepi putih + selotip). Tanpa foto: stiker inisial.
   Dipakai di sampul amplop dan di kepala kertas kop. Kelas wanita/pria hanya penanda kiri/kanan. */

export type Potret = { nama: string; foto: string | null };

function Satu({ p, sisi }: { p: Potret; sisi: 'wanita' | 'pria' }) {
  return (
    <figure className={`sc-potret sc-${sisi}`}>
      {p.foto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="sc-kotak" src={p.foto} alt={p.nama} decoding="async" />
      ) : (
        <span className="sc-stiker-bingkai" role="img" aria-label={p.nama}>
          <span className="sc-stiker-inisial" aria-hidden="true">{inisialNama(p.nama)}</span>
        </span>
      )}
    </figure>
  );
}

export default function Stiker({ potret }: { potret: [Potret, Potret] }) {
  return (
    <div className="sc-stiker">
      <Satu p={potret[0]} sisi="wanita" />
      <Satu p={potret[1]} sisi="pria" />
    </div>
  );
}
