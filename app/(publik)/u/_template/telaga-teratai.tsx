import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import SusunTaman from './taman/susunan';
import { G } from './telaga-teratai/aset';
import { Acara, Jembatan } from './telaga-teratai/bagian';
import * as P from './telaga-teratai/pulau';

/* Template 24: "Telaga Teratai" (2026-12-24, docs/product/seri-taman.md).

   Fajar di telaga: air diusap tamu, riaknya membuka teratai, koi mengikuti jari, dan kedua mempelai muncul
   di jembatan bunga. Foto mengapung, doa menjadi teratai, tamu yang hadir menghanyutkan lentera. */

export default function TemplateTelagaTeratai(props: UndanganProps) {
  return (
    <SusunTaman
      props={props} kelas="tt-akar" P={P} g={G} Acara={Acara} belakang={<P.Telaga />} depan={<Jembatan />} waktu={{ lagu: 2900, tuntas: 4300 }} waktuSingkat={{ lagu: 300, tuntas: 1900 }}
      kata={{ ulang: 'Kembali ke tepi telaga', judulKebun: 'Tanam teratai', kebun: 'Ketuk atau sapukan jari di kolam ini. Teratai tumbuh setinggi sentuhan Anda.' }}
    />
  );
}

export const entriTelagaTeratai: EntriTemplate = { kode: 'telaga-teratai', nama: 'Telaga Teratai', Komponen: TemplateTelagaTeratai };
daftarkanTemplate(entriTelagaTeratai);
