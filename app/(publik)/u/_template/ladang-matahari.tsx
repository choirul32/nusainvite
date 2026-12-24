import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { G } from './ladang-matahari/aset';
import { Acara } from './ladang-matahari/bagian';
import * as P from './ladang-matahari/pulau';
import SusunTaman from './taman/susunan';

/* Template 25: "Ladang Matahari" (2026-12-24, docs/product/seri-taman.md).

   Tamu menarik matahari naik; langit terang dan seluruh ladang mendongak. Hitung mundurnya biji yang tersusun
   spiral, foto dijemur di tali bunga, dan doa tamu terbang sebagai benih dandelion. */

export default function TemplateLadangMatahari(props: UndanganProps) {
  return (
    <SusunTaman
      props={props} kelas="lm-akar" P={P} g={G} Acara={Acara} belakang={<P.Barisan />} waktu={{ lagu: 2900, tuntas: 4200 }} waktuSingkat={{ lagu: 300, tuntas: 1800 }}
      kata={{ ulang: 'Tunggu matahari terbit lagi', judulKebun: 'Tanam bunga Anda', kebun: 'Ketuk atau sapukan jari di ladang ini. Bunga tumbuh setinggi sentuhan Anda.' }}
    />
  );
}

export const entriLadangMatahari: EntriTemplate = { kode: 'ladang-matahari', nama: 'Ladang Matahari', Komponen: TemplateLadangMatahari };
daftarkanTemplate(entriLadangMatahari);
