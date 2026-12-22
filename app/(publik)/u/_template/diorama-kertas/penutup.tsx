import Link from 'next/link';
import type { DataPenutup } from '../popup-jawa/tipe';
import Paralaks from './paralaks';
import TombolUlang from './tombol-ulang';

/* Penutup dengan diorama mini. Tombol bagikan dari demo sengaja tidak ada: tautan tamu bersifat
   pribadi (berisi token RSVP dan check-in). */

export default function Penutup({ d }: { d: DataPenutup }) {
  return (
    <footer className="dk-penutup">
      <div className="dk-mini" aria-hidden="true"><Paralaks jenis="penutup" /></div>
      <div className="dk-penutup-isi">
        <p className="dk-kecil">Lembar Terakhir</p>
        <h2>Terima Kasih</h2>
        <p>{d.kalimat}</p>
        <p className="dk-ttd">{d.pasangan}</p>
        {d.turut.length > 0 ? <div className="dk-kredit"><b>Turut Mengundang</b>{d.turut.join(' · ')}</div> : null}
        <div className="dk-aksi"><TombolUlang /></div>
      </div>
      <p className="dk-kaki">Undangan digital oleh Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></p>
    </footer>
  );
}
