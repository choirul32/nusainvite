import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { G } from './rimba-anggrek/aset';
import { Acara } from './rimba-anggrek/bagian';
import * as P from './rimba-anggrek/pulau';
import SusunTaman from './taman/susunan';

/* Template 26: "Rimba Anggrek" (2026-12-24, docs/product/seri-taman.md).

   Tirai daun tiga lapis disibak tamu sampai air terjun terlihat. Kupu-kupu mendatangi jari, foto menjadi
   lorong ke dalam hutan, dan tiap doa dibawa seekor kupu-kupu. */

export default function TemplateRimbaAnggrek(props: UndanganProps) {
  return (
    <SusunTaman
      props={props} kelas="ra-akar" P={P} g={G} Acara={Acara} belakang={<P.Rimba />} waktu={{ lagu: 2800, tuntas: 4000 }} waktuSingkat={{ lagu: 300, tuntas: 1800 }}
      kata={{ ulang: 'Tutup lagi tirai daunnya', judulKebun: 'Tanam anggrek', kebun: 'Ketuk atau sapukan jari di sini. Anggrek tumbuh setinggi sentuhan Anda, lalu kupu-kupu datang.' }}
    />
  );
}

export const entriRimbaAnggrek: EntriTemplate = { kode: 'rimba-anggrek', nama: 'Rimba Anggrek', Komponen: TemplateRimbaAnggrek };
daftarkanTemplate(entriRimbaAnggrek);
