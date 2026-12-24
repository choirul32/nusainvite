import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import SusunTaman from './taman/susunan';
import { G } from './taman-wijayakusuma/aset';
import { Acara } from './taman-wijayakusuma/bagian';
import * as P from './taman-wijayakusuma/pulau';

/* Template 27: "Taman Wijayakusuma" (2026-12-24, docs/product/seri-taman.md).

   Malam bulan purnama. Kunang-kunang yang disentuh tamu terbang ke kuncup wijayakusuma dan membukanya, lalu
   taman menyala. Foto menyala di dalam lampion, dan nama tamu yang hadir ditulis kunang-kunang. */

export default function TemplateTamanWijayakusuma(props: UndanganProps) {
  return (
    <SusunTaman
      props={props} kelas="tw-akar" P={P} g={G} Acara={Acara} belakang={<P.Malam />} waktu={{ lagu: 2900, tuntas: 4300 }} waktuSingkat={{ lagu: 300, tuntas: 1800 }}
      kata={{ ulang: 'Kembali ke awal malam', judulKebun: 'Tanam bunga malam', kebun: 'Ketuk atau sapukan jari di taman ini. Bunga malam tumbuh setinggi sentuhan Anda, lalu ngengat bulan datang.' }}
    />
  );
}

export const entriTamanWijayakusuma: EntriTemplate = { kode: 'taman-wijayakusuma', nama: 'Taman Wijayakusuma', Komponen: TemplateTamanWijayakusuma };
daftarkanTemplate(entriTamanWijayakusuma);
