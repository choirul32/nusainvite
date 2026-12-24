import Link from 'next/link';
import type { ComponentType, ReactNode } from 'react';
import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import Rumpun, { type Gambar, type Helai } from '../adat/rumpun';
import { Bagian, FotoOrang, Kutipan, TeksOrang, TeksPenutup } from '../adat/umum';
import { sesiTerdekat } from '../layar';
import { susun } from '../popup-jawa/susun';
import type { DataAcara, DataKado, DataKisah, DataOrang, DataRsvp, DataSampul, DataUcapan, FotoGaleri } from '../popup-jawa/tipe';
import { cincin } from './cincin';
import Panggung, { type GambarPanggung } from './panggung';

/* Susunan halaman seri taman (server component). Template memberi pulau kliennya, gambarnya, dan kata-katanya;
   urutan bagian, hamparan bunga, dan aturan "bagian kosong tidak dirender" dijaga di sini. */

type Waktu = { lagu: number; tuntas: number };
export type PulauTaman = {
  Akar: ComponentType<{ kelas: string; musik: string | null; waktu: Waktu; waktuSingkat: Waktu; selaluPenuh: boolean; pintu: ReactNode; panggung: ReactNode; children: ReactNode }>;
  TombolUlang: ComponentType<{ children?: ReactNode }>;
  HujanBunga: Parameters<typeof Panggung>[0]['HujanBunga'];
  Hampar: Parameters<typeof Panggung>[0]['Hampar'];
  Ketuk: ComponentType;
  KebunKita: ComponentType<{ ajakan: string }>;
  PotretKita: ComponentType<{ helai: Helai[]; nama: string; children: ReactNode }>;
  Pintu: ComponentType<{ d: DataSampul }>;
  Hitung: ComponentType<{ target: string; label: string }>;
  Galeri: ComponentType<{ foto: FotoGaleri[] }>;
  Rsvp: ComponentType<{ d: DataRsvp }>;
  Ucapan: ComponentType<{ d: DataUcapan }>;
  Kado: ComponentType<{ d: DataKado }>;
};
export type GambarTaman = GambarPanggung & { hampar: string; bunga: Gambar[]; daun: Gambar };
type Props = {
  props: UndanganProps; kelas: string; P: PulauTaman; g: GambarTaman; waktu: Waktu; waktuSingkat: Waktu;
  belakang?: ReactNode; depan?: ReactNode;
  Acara: (p: { d: DataAcara }) => ReactNode;
  /** Adegan di kaki penutup. */ akhir?: ReactNode;
  kata: { ulang: string; terima?: ReactNode; kebun: string; judulKebun: string };
  /** Tinggi kotak potret dibagi lebarnya; harus sama dengan --rasio-foto di CSS. */ rasio?: number;
};

function Mempelai({ orang, P, g, rasio }: { orang: [DataOrang, DataOrang]; P: PulauTaman; g: GambarTaman; rasio: number }) {
  return (
    <div className="tm-pasangan">
      {orang.map((o, i) => (
        <article key={i} className="ad-muncul">
          <P.PotretKita helai={cincin(i ? [...g.bunga].reverse() : g.bunga, g.daun, { n: 20, rasio, rx: 47, ry: 47 })} nama={o.nama}><FotoOrang o={o} /></P.PotretKita>
          <TeksOrang o={o} />
        </article>
      ))}
    </div>
  );
}

/** Sulur yang tumbuh dari momen ke momen; bunganya mekar saat momennya terlihat. */
function Kisah({ kisah, g }: { kisah: DataKisah[]; g: GambarTaman }) {
  return (
    <ol className="tm-kisah">
      {kisah.map((k, i) => (
        <li key={i} className="ad-muncul">
          <svg viewBox="0 0 80 300" preserveAspectRatio="none" aria-hidden="true">{[0, 1].map((x) => <path key={x} d="M40 0C70 60 74 90 40 150S6 240 40 300" pathLength={1} vectorEffect="non-scaling-stroke" />)}</svg>
          <Rumpun kelas="tm-buku" jeda={110} mulai={450} helai={[
            { g: g.daun, x: 16, y: 44, t: 46, r: -70, poros: '50% 50%', ayun: 0 }, { g: g.daun, x: 90, y: 60, t: 44, r: 74, poros: '50% 50%', ayun: 0 }, { g: g.daun, x: 40, y: 104, t: 42, r: 190, poros: '50% 50%', ayun: 0 },
            { g: g.bunga[i % g.bunga.length], x: 50, y: 84, t: 68, r: i * 40, poros: '50% 50%', ayun: 5 }, { g: g.bunga[(i + 2) % g.bunga.length], x: 92, y: 98, t: 42, r: 20, poros: '50% 50%', ayun: 6 }, { g: g.bunga[(i + 3) % g.bunga.length], x: 12, y: 96, t: 38, r: -30, poros: '50% 50%', ayun: 6 },
          ]} />
          <div>
            {k.tahun ? <p className="tm-tahun">{k.tahun}</p> : null}
            <h3>{k.judul}</h3>
            {k.teks ? <p>{k.teks}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function SusunTaman({ props, kelas, P, g, waktu, waktuSingkat, belakang, depan, Acara, akhir, kata, rasio = 1.25 }: Props) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  const petak = (geser: number, gugur = 0) => <>{gugur ? <P.HujanBunga butir={g.jatuh} jumlah={gugur} turun={[24, 50]} angin={6} /> : null}<P.Hampar src={g.hampar} geser={geser} /></>;
  return (
    <P.Akar
      kelas={`tm-akar ${kelas}`} musik={props.tautan.musik} waktu={waktu} waktuSingkat={waktuSingkat} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={g} Hampar={P.Hampar} HujanBunga={P.HujanBunga} belakang={belakang} depan={depan} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan" hias={petak(0.55, 9)}><Kutipan d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai" hias={petak(0.1)}><Mempelai orang={d.mempelai} P={P} g={g} rasio={rasio} /></Bagian>
        {terdekat ? <Bagian kunci="hitung"><P.Hitung target={terdekat.mulai} label={terdekat.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat" hias={petak(0.7)}><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami"><Kisah kisah={d.kisah} g={g} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri" hias={petak(0.35)}><P.Galeri foto={d.galeri} /></Bagian> : null}
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir" hias={petak(0.85)}><P.Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan"><P.Ucapan d={d.ucapan} /></Bagian> : null}
        <Bagian kunci="kebun" judul={kata.judulKebun} hias={petak(0.45)}><P.KebunKita ajakan={kata.kebun} /></Bagian>
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" hias={petak(0.62)}><P.Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup" hias={petak(0.05, 14)}><TeksPenutup d={d.penutup} terima={kata.terima} /><P.TombolUlang>{kata.ulang}</P.TombolUlang>{akhir}</Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}
