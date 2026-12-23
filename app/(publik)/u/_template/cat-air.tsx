import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import HitungMundur from './HitungMundur';
import { susunLayar, sesiTerdekat } from './layar';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { DefCatAir, Kepala, Kartu } from './cat-air/hias';
import { Cover, Mempelai, Acara, Kisah } from './cat-air/bagian-atas';
import { Galeri, Amplop, Rsvp, Ucapan } from './cat-air/bagian-bawah';
import Kerangka from './cat-air/kerangka';
import './cat-air.css';
import './cat-air/pintu.css';

/* Template 7: Cat Air.

   Kertas krem dengan sapuan cat air pastel (persik, sage, biru muda) dan rangkaian bunga.
   Pembukanya kertas bersketsa pensil yang dilukis tamu dengan usapan jari sampai sampul berwarna
   (cat-air/pintu.tsx). Ilustrasi bunga ada di /cat-air/.

   Bagian disusun ke bawah (gulir), bukan layar geser. Perilaku lain (bagian kosong
   disembunyikan, form RSVP/ucapan) sama dengan
   template lain lewat layar.ts; yang berbeda hanya rupa, plus tombol salin rekening/alamat. */

const ISI: Record<string, (p: UndanganProps) => React.ReactNode> = {
  cover: (p) => <Cover p={p} />,
  mempelai: (p) => <Mempelai p={p} />,
  acara: (p) => <Acara p={p} />,
  hitung: (p) => {
    const depan = sesiTerdekat(p.sesi, new Date(p.sekarangIso));
    if (!depan) return null;
    return (
      <Kartu warna="biru">
        <Kepala judul="Menuju Hari Bahagia" sub="Menghitung hari sampai kita bertemu." />
        <HitungMundur target={depan.mulai} label={depan.nama} />
      </Kartu>
    );
  },
  kisah: (p) => <Kisah p={p} />,
  galeri: (p) => <Galeri p={p} />,
  amplop: (p) => <Amplop p={p} />,
  rsvp: (p) => <Rsvp p={p} />,
  ucapan: (p) => <Ucapan p={p} />,
};

export default function TemplateCatAir(props: UndanganProps) {
  /* susunLayar tetap dipakai untuk urutan dan menyembunyikan bagian kosong,
     tetapi bagiannya disusun ke bawah (gulir), bukan digeser per layar. */
  const bagian = susunLayar(props, new Date(props.sekarangIso))
    .map((l) => ({ kunci: l.kunci, nama: l.nama, isi: ISI[l.kunci]?.(props) ?? null }))
    .filter((b) => b.isi !== null);

  return (
    <Kerangka
      tamu={props.tamu?.nama ?? 'Tamu Undangan'}
      musik={props.tautan.musik}
      langsung={props.statusRsvp ? 'rsvp' : props.statusUcapan ? 'ucapan' : null}
    >
      <DefCatAir />
      <main aria-label={`Undangan ${props.acara.nama1} & ${props.acara.nama2}`}>
        {bagian.map((b) => (
          <section key={b.kunci} id={b.kunci} aria-label={b.nama} className={`ca-bagian ca-bagian-${b.kunci}`}>
            {b.isi}
          </section>
        ))}
      </main>
      <footer className="ca-kaki">
        Nusainvite · <Link href="/privasi">Kebijakan privasi</Link>
      </footer>
    </Kerangka>
  );
}

export const entriCatAir: EntriTemplate = {
  kode: 'cat-air',
  nama: 'Cat Air',
  Komponen: TemplateCatAir,
};
daftarkanTemplate(entriCatAir);
