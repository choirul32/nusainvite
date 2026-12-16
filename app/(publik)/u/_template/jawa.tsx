import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import LayarGeser, { type LayarIsi } from './LayarGeser';
import HitungMundur from './HitungMundur';
import { susunLayar, navigasi, sesiTerdekat } from './layar';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { Kepala, Kartu } from './jawa/hias';
import { Cover, Mempelai, Acara, Kisah } from './jawa/bagian-atas';
import { Galeri, Amplop, Rsvp, Ucapan } from './jawa/bagian-bawah';
import './jawa.css';

/* Template 4: Jawa Klasik.

   Nuansa keraton: marun tua, krem, dan emas; gunungan wayang sebagai bingkai sampul,
   siluet gunung dan joglo, pola kawung tipis di latar, foto mempelai dalam bingkai lengkung.
   Terinspirasi tema adat Jawa yang laris di pasar, tetapi dibuat ringan: semua ornamen
   SVG/CSS inline, tanpa video latar, tanpa font eksternal.

   Perilaku (layar geser, layar kosong disembunyikan, form RSVP/ucapan) sama dengan
   template lain lewat layar.ts — yang berbeda hanya rupa. */

const ISI: Record<string, (p: UndanganProps) => React.ReactNode> = {
  cover: (p) => <Cover p={p} />,
  mempelai: (p) => <Mempelai p={p} />,
  acara: (p) => <Acara p={p} />,
  hitung: (p) => {
    const depan = sesiTerdekat(p.sesi, new Date(p.sekarangIso));
    if (!depan) return null;
    return (
      <Kartu gelap>
        <Kepala judul="Ngantos Dinten Bahagia" sub="Menghitung hari menuju hari bahagia." />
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

export default function TemplateJawa(props: UndanganProps) {
  const semua = susunLayar(props, new Date(props.sekarangIso));
  const layar: LayarIsi[] = semua.map((l) => ({
    kunci: l.kunci,
    nama: l.nama,
    isi: ISI[l.kunci]?.(props) ?? null,
  }));
  const nav = navigasi(semua);

  return (
    <div className="jw-akar">
      {props.tautan.musik ? <audio src={props.tautan.musik} autoPlay loop preload="none" style={{ display: 'none' }} /> : null}
      <LayarGeser layar={layar} label={`Undangan ${props.acara.nama1} & ${props.acara.nama2}`} />
      <div className="bp-sr" aria-hidden>{nav.map((n) => n.nama).join(' · ')}</div>
      <footer className="jw-kaki">
        Nusainvite · <Link href="/privasi">Kebijakan privasi</Link>
      </footer>
    </div>
  );
}

export const entriJawa: EntriTemplate = {
  kode: 'jawa',
  nama: 'Jawa Klasik',
  Komponen: TemplateJawa,
};
daftarkanTemplate(entriJawa);
