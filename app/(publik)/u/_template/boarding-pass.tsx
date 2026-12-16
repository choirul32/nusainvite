import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import TemaBiru from './tema-biru';
import { kePropsTemaBiru } from './adapter-biru';
import { daftarkanTemplate, type EntriTemplate } from './index';
import '../../tema-biru.css';
import './tema-biru/animasi.css';
import './tema-biru/pas.css';

/* Template Boarding Pass.

   Desain tiket lama sudah dipensiunkan: template `boarding-pass` sekarang memakai
   desain Biru Senja (tema-biru). Kode lama `biru` tetap dikenali lewat alias di
   index.ts, jadi undangan yang sudah terbit tidak berubah alamat maupun kode.

   PENTING: TemaBiru adalah client component ('use client'). Props yang menyeberang ke client
   harus bisa diserialisasi, jadi adapter TIDAK boleh mengirim fungsi (`urlFoto`) di sini.
   Sebagai gantinya kita kirim `token` (string) dan TemaBiru menyusun URL sendiri. */

function tokenDariTautan(p: UndanganProps): string {
  /* tautan.foto('sampul') berbentuk /{slug}/to/{token}/foto/sampul atau /u/{token}/foto/sampul.
     Token adalah segmen sebelum "foto". Tanpa tamu (undangan umum) tidak ada token. */
  if (!p.tamu) return '';
  const contoh = p.tautan.foto('sampul');
  const bagian = contoh.split('/').filter(Boolean);
  const i = bagian.lastIndexOf('foto');
  return i > 0 ? bagian[i - 1] : '';
}

export default function TemplateBoardingPass(props: UndanganProps) {
  /* Kunci form = token tamu untuk tautan token, atau kunci bertanda tangan untuk
     tautan berbasis nama (/{slug}?to=nama) supaya token asli tidak ikut dirender. */
  const b = kePropsTemaBiru(props, { token: props.aksiRsvp?.kunci ?? tokenDariTautan(props) });

  /* Tanpa nama tamu (undangan umum): TemaBiru tetap tampil, tetapi RSVP dikunci
     (kadaluarsa) dan diberi penjelasan, karena form butuh tautan personal. */
  if (!props.tamu) {
    return (
      <>
        <TemaBiru {...b} kadaluarsa />
        <p style={{ textAlign: 'center', fontSize: 12, color: '#55617A', padding: '0 16px 24px' }}>
          Ingin mengonfirmasi kehadiran? Buka tautan pribadi yang dikirim tuan rumah.
          {' · '}
          <Link href="/privasi" style={{ color: '#4b5670' }}>Kebijakan privasi</Link>
        </p>
      </>
    );
  }

  return <TemaBiru {...b} />;
}

export const entriBoardingPass: EntriTemplate = {
  kode: 'boarding-pass',
  nama: 'Boarding Pass',
  Komponen: TemplateBoardingPass,
};
daftarkanTemplate(entriBoardingPass);
