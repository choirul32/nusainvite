import Hitung from '../popup-jawa/hitung';
import type { DataPeta, InfoStage } from './data';
import PetaInteraktif from './peta-interaktif';
import { Stage } from './umum';

/* Stage Prolog: kutipan dari dasbor, peta empat titik, dan hitung mundur ke sesi terdekat. */

export default function Prolog({ info, d }: { info: InfoStage; d: DataPeta }) {
  const { nama1, nama2 } = d.judul;
  return (
    <Stage info={info} kicker="Peta Dunia" judul="Peta Petualangan Cinta" lencana="Prolog">
      {d.kutipan ? (
        <figure className="pt-gulung-kutipan">
          <blockquote>“{d.kutipan.teks}”</blockquote>
          {d.kutipan.sumber ? <figcaption><cite>{d.kutipan.sumber}</cite></figcaption> : null}
        </figure>
      ) : null}
      <p className="pt-pengantar">Ketuk tiap titik di peta untuk menelusuri jejak perjalanan <b>{nama1}</b> &amp; <b>{nama2}</b>.</p>
      <PetaInteraktif titik={d.titik} />
      {d.acara ? (
        <>
          <p className="pt-timer-judul">Menuju Final Stage</p>
          <Hitung mulai={d.acara.sesi.map((s) => s.mulaiIso)} sekarangIso={d.acara.sekarangIso} teksSelesai="Quest telah selesai. Terima kasih atas doa restunya." />
          <p className="pt-timer-tgl">{d.judul.tanggal}</p>
        </>
      ) : null}
    </Stage>
  );
}
