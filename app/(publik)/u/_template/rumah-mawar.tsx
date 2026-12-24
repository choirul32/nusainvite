import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { G } from './rumah-mawar/aset';
import { Acara } from './rumah-mawar/bagian';
import * as P from './rumah-mawar/pulau';
import SusunTaman from './taman/susunan';

/* Template 23: "Rumah Kaca Mawar" (2026-12-24, docs/product/seri-taman.md).

   Tamu menyiram pintu rumah kaca dengan gembor; mawar merambat di tempat yang tersiram, lalu pintunya
   terbuka. Di dalam: jam yang kelopaknya gugur tiap detik, foto di balik kaca berembun, pot bernama tamu,
   dan buket doa. */

export default function TemplateRumahMawar(props: UndanganProps) {
  return (
    <SusunTaman
      props={props} kelas="rm-akar" P={P} g={G} Acara={Acara} waktu={{ lagu: 3400, tuntas: 4800 }} waktuSingkat={{ lagu: 300, tuntas: 1900 }}
      kata={{ ulang: 'Siram lagi dari awal', judulKebun: 'Tanam bunga Anda', kebun: 'Ketuk atau sapukan jari di kebun ini. Bunga tumbuh setinggi sentuhan Anda.' }}
    />
  );
}

export const entriRumahMawar: EntriTemplate = { kode: 'rumah-mawar', nama: 'Rumah Kaca Mawar', Komponen: TemplateRumahMawar };
daftarkanTemplate(entriRumahMawar);
