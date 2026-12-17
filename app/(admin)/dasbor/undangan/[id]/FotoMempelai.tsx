import { MAKS_FOTO } from '@/lib/unggah';
import { buttonVariants } from '@/components/ui/button';
import PemilihBerkas from '../../../_komponen/PemilihBerkas';
import FormUnggah from '../../../_komponen/FormUnggah';
import { TOMBOL } from '../../_beranda/gaya';
import { GRID3, CENTANG, LABEL_HAPUS, KET, Kotak, Judul } from './ui';

type Foto = { kunci: 'sampul' | 'm1' | 'm2'; versi: string; label: string; alt: string; hapusLabel: string };

/* Kotak "Foto sampul & mempelai". Berkas lewat route handler unggah (bukan server action)
   karena batas body server action 1 MB. */
export default function FotoMempelai({
  id,
  fotoTunggal,
  jumlahGaleri,
}: {
  id: number;
  fotoTunggal: { sampul: string; m1: string; m2: string };
  jumlahGaleri: number;
}) {
  const daftar: Foto[] = [
    { kunci: 'sampul', versi: fotoTunggal.sampul, label: 'Foto sampul (layar pembuka)', alt: 'Foto sampul saat ini', hapusLabel: 'Hapus foto sampul (terjadi saat Simpan)' },
    { kunci: 'm1', versi: fotoTunggal.m1, label: 'Foto mempelai 1', alt: 'Foto mempelai 1 saat ini', hapusLabel: 'Hapus foto (terjadi saat Simpan)' },
    { kunci: 'm2', versi: fotoTunggal.m2, label: 'Foto mempelai 2', alt: 'Foto mempelai 2 saat ini', hapusLabel: 'Hapus foto (terjadi saat Simpan)' },
  ];

  return (
    <Kotak>
      <Judul sub={`Foto dikecilkan otomatis di browser. Foto baru tampil ke tamu setelah menekan "Terbitkan perubahan". Galeri saat ini ${jumlahGaleri} dari ${MAKS_FOTO} foto.`}>
        Foto sampul & mempelai
      </Judul>
      <FormUnggah
        aksi={`/dasbor/undangan/${id}/unggah`}
        className="grid gap-3"
        label="Unggah foto"
        kelasTombol={buttonVariants({ variant: 'default', className: TOMBOL })}
        catatan={<span className={KET}>Perlu penyimpanan berkas aktif di server (SUPABASE_SERVICE_ROLE_KEY).</span>}
      >
        <input type="hidden" name="tab" value="mempelai" />
        <div className={GRID3}>
          {daftar.map((f) => (
            <div key={f.kunci}>
              {f.versi ? (
                <img
                  src={`/dasbor/undangan/${id}/foto/${f.kunci}?v=${encodeURIComponent(f.versi)}`}
                  alt={f.alt}
                  className="mb-2 block aspect-[4/3] w-full max-w-48 rounded-md border bg-muted object-cover"
                />
              ) : null}
              <PemilihBerkas nama={`foto_${f.kunci}`} label={f.label} jenis="gambar" maksByte={3_500_000} />
              {f.versi ? (
                <label className={LABEL_HAPUS}>
                  <input type="checkbox" name={`hapus_${f.kunci}`} value="1" className={CENTANG} /> {f.hapusLabel}
                </label>
              ) : null}
            </div>
          ))}
        </div>
      </FormUnggah>
    </Kotak>
  );
}
