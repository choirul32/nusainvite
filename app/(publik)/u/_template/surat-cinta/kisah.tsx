import { Kepala } from './umum';
import KisahKlien from './kisah-klien';

/* Kisah: bundel surat kecil diikat pita; tarik pita supaya surat terurai (interaksi di kisah-klien). */

export type DataKisah = { tahun: string; judul: string; teks: string };

export default function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <section className="sc-kertas sc-m-kiri" style={{ ['--r' as string]: '-1deg' }}>
      <div className="sc-isi sc-surat">
        <Kepala label="Lembaran Kenangan" judul="Kisah Kami" />
        <KisahKlien kisah={kisah} />
      </div>
    </section>
  );
}
