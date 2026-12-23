import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import Kerangka from './boarding-pass/kerangka';
import { kePropsBoarding } from './boarding-pass/adapter';
import { daftarkanTemplate, type EntriTemplate } from './index';
import './boarding-pass/dasar.css';
import './boarding-pass/pintu.css';
import './boarding-pass/tiket.css';
import './boarding-pass/layar.css';
import './boarding-pass/form.css';
import './boarding-pass/tegak.css';

/* Template Boarding Pass "Love Airlines", gaya maskapai retro 60-an (Des 2026).
   Kode lama `biru` tetap dikenali lewat alias di index.ts, jadi semua undangan yang
   sudah terbit ikut memakai desain ini tanpa berubah alamat maupun kode.

   Tanpa nama tamu (undangan umum), RSVP dikunci dan layar RSVP menjelaskan bahwa
   konfirmasi hanya lewat tautan pribadi. */
export default function TemplateBoardingPass(props: UndanganProps) {
  const b = kePropsBoarding(props, { token: props.aksiRsvp?.kunci ?? '' });
  return <Kerangka {...b} kadaluarsa={b.kadaluarsa || !props.tamu} />;
}

export const entriBoardingPass: EntriTemplate = {
  kode: 'boarding-pass',
  nama: 'Boarding Pass',
  Komponen: TemplateBoardingPass,
};
daftarkanTemplate(entriBoardingPass);
