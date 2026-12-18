import { Kepala } from './umum';
import KartuPos, { type DataSesi } from './kartu-pos';
import Telegram from './telegram';

/* Waktu & tempat: satu kartu pos per sesi (perangko ditempel untuk membuka tombol Maps/kalender)
   dan telegram siaran langsung bila ada tautannya. */

export type DataWaktu = {
  sesi: DataSesi[];
  mapsUrl: string;
  liveUrl: string;
  teksSiaran: string;
};

export default function Waktu({ d }: { d: DataWaktu }) {
  return (
    <section className="sc-kertas sc-m-kanan" style={{ ['--r' as string]: '-.8deg' }}>
      <div className="sc-isi sc-kraft">
        <Kepala label="Rangkaian Acara" judul="Waktu & Tempat" />
        {d.sesi.map((s, i) => <KartuPos key={s.id} d={s} ganjil={i % 2 === 0} mapsUrl={d.mapsUrl} />)}
        {d.liveUrl ? <Telegram teks={d.teksSiaran} url={d.liveUrl} /> : null}
      </div>
    </section>
  );
}
