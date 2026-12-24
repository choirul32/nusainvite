/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { Bagian, Kutipan, TeksPenutup } from './adat/umum';
import { ALAS, ANGGREK, G, JATUH, SENJA } from './kain-sutra/aset';
import { Acara, Hias, Kisah, Mempelai } from './kain-sutra/bagian';
import * as P from './kain-sutra/pulau';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import Panggung from './taman/panggung';

/* Template 30: "Kain Sutra" (2026-12-24, docs/product/seri-laris.md).

   Tamu mencubit selubung sutra dan menariknya sampai jatuh; di baliknya kedua mempelai. Pita dari kain yang
   sama mengalir di sepanjang halaman, dan tiap foto tersingkap saat dilewati. Tenang: tanpa tokoh dan permainan. */

export default function TemplateKainSutra(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  /* Pita sutra menyambung hanya bila nomor bagiannya berurutan, jadi dihitung dari bagian yang benar-benar tampil. */
  const isi: [kunci: string, judul: string | undefined, node: ReactNode, jendela?: string][] = [];
  if (d.kutipan) isi.push(['kutipan', undefined, <><img className="ks-anggrek ad-m" src={ANGGREK.src} alt="" width={ANGGREK.w} height={ANGGREK.h} loading="lazy" draggable={false} /><Kutipan d={d.kutipan} /></>, 'ks-kanan']);
  isi.push(['mempelai', 'Kedua mempelai', <Mempelai key="m" d={d.mempelai} />]);
  if (terdekat) isi.push(['hitung', undefined, <P.Hitung key="h" target={terdekat.mulai} label={terdekat.nama} />, '']);
  if (d.acara) isi.push(['acara', 'Waktu dan tempat', <Acara key="a" d={d.acara} />, 'ks-kanan']);
  if (d.kisah.length > 0) isi.push(['kisah', 'Kisah kami', <Kisah key="k" kisah={d.kisah} />, '']);
  if (d.galeri.length > 0) isi.push(['galeri', 'Galeri', <P.Galeri key="g" foto={d.galeri} />]);
  if (d.rsvp) isi.push(['rsvp', 'Konfirmasi hadir', <P.Rsvp key="r" d={d.rsvp} />, 'ks-kanan']);
  if (d.ucapan) isi.push(['ucapan', 'Doa dan ucapan', <P.Ucapan key="u" d={d.ucapan} />, '']);
  if (d.kado) isi.push(['kado', 'Tanda kasih', <P.Kado key="d" d={d.kado} />, 'ks-kanan']);
  return (
    <P.Akar
      pintuUtama kelas="tm-akar ks-akar" musik={props.tautan.musik} waktu={{ lagu: 1500, tuntas: 3000 }} waktuSingkat={{ lagu: 300, tuntas: 2600 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={() => null} HujanBunga={P.HujanBunga} belakang={<><i className="ks-sudut" aria-hidden="true" /><i className="ks-sudut ks-balik" aria-hidden="true" /></>} depan={<img className="ks-alas" src={ALAS.src} alt="" width={ALAS.w} height={ALAS.h} draggable={false} />} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {isi.map(([kunci, judul, node, jendela], i) => <Bagian key={kunci} kunci={kunci} judul={judul} hias={<>{jendela === undefined ? null : <P.Jendela kelas={jendela} />}<Hias ke={i} /><P.Pita ke={i} /></>}>{node}</Bagian>)}
        <Bagian kunci="penutup" hias={<><img className="ks-senja" src={SENJA.src} alt="" width={SENJA.w} height={SENJA.h} loading="lazy" draggable={false} /><P.Pita ke={isi.length} ujung /><P.HujanBunga butir={JATUH} jumlah={6} turun={[16, 30]} angin={5} /></>}>
          <i className="ks-sudut" aria-hidden="true" /><i className="ks-sudut ks-balik" aria-hidden="true" /><TeksPenutup d={d.penutup} /><P.TombolUlang>Selubungi lagi</P.TombolUlang>
        </Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
    </P.Akar>
  );
}

export const entriKainSutra: EntriTemplate = { kode: 'kain-sutra', nama: 'Kain Sutra', Komponen: TemplateKainSutra };
daftarkanTemplate(entriKainSutra);
