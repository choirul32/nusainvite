import { MAKS_FOTO } from '@/lib/unggah';
import PemilihBerkas from '../../../_komponen/PemilihBerkas';
import FormUnggah from '../../../_komponen/FormUnggah';
import { tombol, tombolSekunder, Kotak, Judul, input, label, labelHapus, kotakCentang } from './ui';

/* Tab "Galeri": tambah satu foto per simpan, hapus yang dicentang, keterangan per foto.
   Berkas lewat route handler unggah (bukan server action) karena batas 1 MB.

   Foto ditampilkan sebagai thumbnail lewat /dasbor/undangan/<id>/foto/<indeks> (rute itu
   membaca draft, bukan versi terbit). Sebelumnya galeri hanya menampilkan teks "Foto 1",
   "Foto 2", sehingga tidak ada cara memastikan foto mana yang sudah terunggah. */

const KOTAK_FOTO: React.CSSProperties = {
  width: '100%', aspectRatio: '4 / 3', objectFit: 'cover',
  borderRadius: 10, border: '1px solid #E4E0D6', background: '#F0F1F6', display: 'block',
};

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
          gaya={{ display: 'grid', gap: 12 }}
          label="Unggah foto"
          gayaTombol={tombol}
          nonaktif={penuh}
          wajibBerkas
          catatan={
            penuh ? (
              <span style={{ fontSize: 12, color: '#8A5B14' }}>Galeri penuh. Hapus satu foto dulu.</span>
            ) : null
          }
        >
          <input type="hidden" name="tab" value="galeri" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: 12 }}>
            <PemilihBerkas
              nama="foto_baru"
              label="BERKAS FOTO"
              jenis="gambar"
              maksByte={3_500_000}
              bantuan="JPG, PNG, atau WebP. Foto besar dikecilkan otomatis di browser."
            />
            <div>
              <label htmlFor="ket_baru" style={label}>KETERANGAN (OPSIONAL)</label>
              <input id="ket_baru" name="ket_baru" maxLength={60} placeholder="Siraman, 2026" style={input} />
            </div>
          </div>
        </FormUnggah>
      </Kotak>

      <Kotak>
        <Judul sub={`Centang foto yang ingin dihapus, lalu simpan. Keterangan disimpan terpisah per foto. ${galeri.length} dari ${MAKS_FOTO} foto terpakai.`}>
          Foto galeri
        </Judul>
        {galeri.length === 0 ? (
          <p style={{ fontSize: 13.5, color: '#8B98B0' }}>Belum ada foto galeri.</p>
        ) : (
          <FormUnggah
            aksi={`/dasbor/undangan/${id}/unggah`}
            gaya={{ display: 'grid', gap: 14 }}
            label="Simpan keterangan & hapus yang dicentang"
            gayaTombol={tombolSekunder}
            catatan={
              <span style={{ fontSize: 12, color: '#8B98B0' }}>
                Mengubah keterangan saja tidak perlu memilih berkas baru.
              </span>
            }
          >
            <input type="hidden" name="tab" value="galeri" />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(190px, 100%), 1fr))', gap: 12 }}>
              {galeri.map((src, i) => (
                <figure key={`${src}-${i}`} style={{ margin: 0, display: 'grid', gap: 6 }}>
                  {/* Kunci cache memakai src: setelah foto diganti, berkas baru punya path
                      baru, jadi gambar tidak tertahan versi lama di browser. */}
                  <img
                    src={`/dasbor/undangan/${id}/foto/${i}?v=${encodeURIComponent(src)}`}
                    alt={keterangan[i] ? `Foto ${i + 1}: ${keterangan[i]}` : `Foto galeri ${i + 1}`}
                    style={KOTAK_FOTO}
                    loading="lazy"
                  />
                  <figcaption style={{ fontSize: 11.5, color: '#8B98B0' }}>Foto {i + 1}</figcaption>
                  <input
                    name={`ket_${i}`}
                    defaultValue={keterangan[i] || ''}
                    maxLength={60}
                    placeholder="Keterangan"
                    aria-label={`Keterangan foto ${i + 1}`}
                    style={input}
                  />
                  <label style={labelHapus}>
                    <input type="checkbox" name="hapus_foto" value={i} style={kotakCentang} /> Hapus foto ini (terjadi saat Simpan)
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
