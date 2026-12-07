import { MAKS_FOTO } from '@/lib/unggah';
import FotoKecil from './FotoKecil';
import { tombol, tombolSekunder, Kotak, Judul, input, label } from './ui';

/* Tab "Galeri": tambah satu foto per simpan, hapus yang dicentang, keterangan per foto.
   Berkas lewat route handler unggah (bukan server action) karena batas 1 MB. */
export default function TabGaleri({
  id,
  galeri,
  keterangan,
}: {
  id: number;
  galeri: string[];
  keterangan: string[];
}) {
  return (
    <>
      <Kotak>
        <Judul sub={`Maksimal ${MAKS_FOTO} foto. Foto pertama yang diunggah tidak otomatis jadi sampul — atur sampul di tab Mempelai.`}>
          Tambah foto
        </Judul>
        <form
          action={`/dasbor/undangan/${id}/unggah`}
          method="post"
          encType="multipart/form-data"
          style={{ display: 'grid', gap: 10 }}
        >
          <input type="hidden" name="tab" value="galeri" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <FotoKecil nama="foto_baru" label="Berkas foto" />
            <div>
              <label htmlFor="ket_baru" style={label}>KETERANGAN (OPSIONAL)</label>
              <input id="ket_baru" name="ket_baru" maxLength={60} placeholder="Siraman, 2026" style={input} />
            </div>
          </div>
          <div>
            <button type="submit" style={tombol} disabled={galeri.length >= MAKS_FOTO}>
              Unggah foto
            </button>
            {galeri.length >= MAKS_FOTO ? (
              <span style={{ fontSize: 12, color: '#8A5B14', marginLeft: 10 }}>Galeri penuh. Hapus satu foto dulu.</span>
            ) : null}
          </div>
        </form>
      </Kotak>

      <Kotak>
        <Judul sub="Centang untuk menghapus. Keterangan disimpan terpisah per foto.">Foto galeri</Judul>
        {galeri.length === 0 ? (
          <p style={{ fontSize: 13.5, color: '#8B98B0' }}>Belum ada foto galeri.</p>
        ) : (
          <form
            action={`/dasbor/undangan/${id}/unggah`}
            method="post"
            encType="multipart/form-data"
            style={{ display: 'grid', gap: 10 }}
          >
            <input type="hidden" name="tab" value="galeri" />
            {galeri.map((src, i) => (
              <div key={`${src}-${i}`} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, alignItems: 'center' }}>
                <div style={{ fontSize: 12.5, color: '#55617A' }}>Foto {i + 1}</div>
                <input
                  name={`ket_${i}`}
                  defaultValue={keterangan[i] || ''}
                  maxLength={60}
                  placeholder="Keterangan"
                  aria-label={`Keterangan foto ${i + 1}`}
                  style={input}
                />
                <label style={{ fontSize: 12, color: '#8A1F1F', display: 'flex', gap: 6, whiteSpace: 'nowrap' }}>
                  <input type="checkbox" name="hapus_foto" value={i} /> hapus
                </label>
              </div>
            ))}
            <div>
              <button type="submit" style={tombolSekunder}>Simpan keterangan & hapus yang dicentang</button>
            </div>
          </form>
        )}
      </Kotak>
    </>
  );
}
