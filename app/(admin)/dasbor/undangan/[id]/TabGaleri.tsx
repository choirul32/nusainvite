import { MAKS_FOTO } from '@/lib/unggah';
import { buttonVariants } from '@/components/ui/button';
import PemilihBerkas from '../../../_komponen/PemilihBerkas';
import FormUnggah from '../../../_komponen/FormUnggah';
import { TOMBOL } from '../../_beranda/gaya';
import { INPUT, LABEL, KET, GRID2, CENTANG, LABEL_HAPUS, Kotak, Judul, Catatan } from './ui';

/* Tab "Galeri": tambah satu foto per simpan, hapus yang dicentang, keterangan per foto.
   Berkas lewat route handler unggah (bukan server action) karena batas 1 MB.

   Foto ditampilkan sebagai thumbnail lewat /dasbor/undangan/<id>/foto/<indeks> (rute itu
   membaca draft, bukan versi terbit). */
export default function TabGaleri({
  id,
  galeri,
  keterangan,
}: {
  id: number;
  galeri: string[];
  keterangan: string[];
}) {
  const penuh = galeri.length >= MAKS_FOTO;

  return (
    <>
      <Kotak>
        <Judul sub={`Maksimal ${MAKS_FOTO} foto. Foto pertama yang diunggah tidak otomatis jadi sampul — atur sampul di tab Mempelai.`}>
          Tambah foto
        </Judul>
        <FormUnggah
          aksi={`/dasbor/undangan/${id}/unggah`}
          className="grid gap-3"
          label="Unggah foto"
          kelasTombol={buttonVariants({ variant: 'default', className: TOMBOL })}
          nonaktif={penuh}
          wajibBerkas
          catatan={penuh ? <Catatan>Galeri penuh. Hapus satu foto dulu.</Catatan> : null}
        >
          <input type="hidden" name="tab" value="galeri" />
          <div className={GRID2}>
            <PemilihBerkas
              nama="foto_baru"
              label="Berkas foto"
              jenis="gambar"
              maksByte={3_500_000}
              bantuan="JPG, PNG, atau WebP. Foto besar dikecilkan otomatis di browser."
            />
            <div>
              <label htmlFor="ket_baru" className={LABEL}>Keterangan (opsional)</label>
              <input id="ket_baru" name="ket_baru" maxLength={60} placeholder="Siraman, 2026" className={INPUT} />
            </div>
          </div>
        </FormUnggah>
      </Kotak>

      <Kotak>
        <Judul sub={`Centang foto yang ingin dihapus, lalu simpan. Keterangan disimpan terpisah per foto. ${galeri.length} dari ${MAKS_FOTO} foto terpakai.`}>
          Foto galeri
        </Judul>
        {galeri.length === 0 ? (
          <p className={KET}>Belum ada foto galeri.</p>
        ) : (
          <FormUnggah
            aksi={`/dasbor/undangan/${id}/unggah`}
            className="grid gap-4"
            label="Simpan keterangan & hapus yang dicentang"
            kelasTombol={buttonVariants({ variant: 'outline', className: `${TOMBOL} bg-card` })}
            catatan={<span className={KET}>Mengubah keterangan saja tidak perlu memilih berkas baru.</span>}
          >
            <input type="hidden" name="tab" value="galeri" />
            <div className="grid grid-cols-2 gap-3 @md:grid-cols-3">
              {galeri.map((src, i) => (
                <figure key={`${src}-${i}`} className="m-0 grid gap-1.5">
                  {/* Kunci cache memakai src: setelah foto diganti, berkas baru punya path
                      baru, jadi gambar tidak tertahan versi lama di browser. */}
                  <img
                    src={`/dasbor/undangan/${id}/foto/${i}?v=${encodeURIComponent(src)}`}
                    alt={keterangan[i] ? `Foto ${i + 1}: ${keterangan[i]}` : `Foto galeri ${i + 1}`}
                    className="block aspect-[4/3] w-full rounded-md border bg-muted object-cover"
                    loading="lazy"
                  />
                  <figcaption className="text-xs text-muted-foreground">Foto {i + 1}</figcaption>
                  <input
                    name={`ket_${i}`}
                    defaultValue={keterangan[i] || ''}
                    maxLength={60}
                    placeholder="Keterangan"
                    aria-label={`Keterangan foto ${i + 1}`}
                    className={INPUT}
                  />
                  <label className={LABEL_HAPUS}>
                    <input type="checkbox" name="hapus_foto" value={i} className={CENTANG} /> Hapus foto ini (terjadi saat Simpan)
                  </label>
                </figure>
              ))}
            </div>
          </FormUnggah>
        )}
      </Kotak>
    </>
  );
}
