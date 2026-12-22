import Link from 'next/link';
import type { DataPenutup } from '../popup-jawa/tipe';
import type { InfoStage } from './data';
import { Stage } from './umum';

/* Stage terakhir "Quest Complete". Tombol bagikan dari demo sengaja tidak ada: tautan tamu
   bersifat pribadi (berisi token RSVP dan check-in). */

export default function Tamat({ info, d }: { info: InfoStage; d: DataPenutup }) {
  return (
    <>
      <Stage info={info} kicker="Kastil Pelaminan" judul="Quest Complete">
        <p className="pt-tamat-judul">Terima Kasih, Petualang!</p>
        <p className="pt-teks">{d.kalimat}</p>
        <p className="pt-ttd">{d.pasangan}</p>
        {d.turut.length > 0 ? (
          <div className="pt-kredit"><p className="pt-legenda" style={{ margin: 0 }}>Turut Mengundang</p><p>{d.turut.join(' · ')}</p></div>
        ) : null}
        <p className="pt-lanjut">To be continued…</p>
      </Stage>
      <p className="pt-kaki">Undangan digital oleh Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></p>
    </>
  );
}
