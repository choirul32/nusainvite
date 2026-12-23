import { berkas, GAMBAR, type NamaGambar } from './prosesi';

/** Ilustrasi hiasan; maknanya sudah ada di teks prosesi, jadi alt dikosongkan. */
export function Gambar({ nama, kelas }: { nama: NamaGambar; kelas?: string }) {
  const [l, t] = GAMBAR[nama];
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={kelas} src={berkas(nama)} alt="" width={l} height={t} loading="lazy" />;
}
