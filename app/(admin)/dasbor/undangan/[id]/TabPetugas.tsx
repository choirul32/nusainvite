import TautanSalin from './TautanSalin';
import { Konfirmasi, FormNatif, TombolNatif } from '../../_ui/klien';
import { input, label, Kotak, Judul } from './ui';

type Petugas = { id: string; nama: string; token: string; dasarUrl: string; slug: string | null };

/* Tab "Petugas": link akses per orang. Petugas tidak punya akun; link yang dicabut
   langsung mati. Petugas memilih sesi, memindai QR, dan check-in tercatat. */
export default function TabPetugas({ id, petugas }: { id: number; petugas: Petugas[] }) {
  return (
    <>
      <Kotak>
        <Judul sub="Bagikan satu link per petugas. Link hanya bisa check-in di acara ini, tanpa akun dan tanpa aplikasi.">
          Petugas check-in ({petugas.length})
        </Judul>

        {petugas.length === 0 ? (
          <p style={{ fontSize: 13.5, color: '#8B98B0' }}>Belum ada petugas. Buat link di bawah untuk orang pertama.</p>
        ) : (
          <div style={{ display: 'grid', gap: 10 }}>
            {petugas.map((p) => (
              <div key={p.id} style={{ border: '1px solid #E4E7EE', borderRadius: 10, padding: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center', marginBottom: 6 }}>
                  <b style={{ fontSize: 14 }}>{p.nama}</b>
                  <Konfirmasi
                    action={`/dasbor/undangan/${id}/petugas`}
                    label="Cabut"
                    judul={`Cabut link ${p.nama}?`}
                    teks="Link yang sudah dibagikan langsung tidak berlaku."
                    labelYa="Cabut"
                    kelas="ds-tombol-bahaya"
                  >
                    <input type="hidden" name="aksi" value="cabut" />
                    <input type="hidden" name="id" value={p.id} />
                  </Konfirmasi>
                </div>
                <TautanSalin nilai={`${p.dasarUrl}/${p.slug ? `${p.slug}/` : ''}s/${p.token}`} label={`Link check-in ${p.nama}`} />
              </div>
            ))}
          </div>
        )}
      </Kotak>

      <Kotak>
        <Judul sub="Nama ini yang muncul di rekap check-in dan di halaman petugas.">Tambah petugas</Judul>
        <FormNatif action={`/dasbor/undangan/${id}/petugas`} style={{ display: 'grid', gap: 8, maxWidth: 380 }}>
          <input type="hidden" name="aksi" value="tambah" />
          <label style={{ display: 'block' }}>
            <span style={label}>Nama petugas</span>
            <input name="nama" required maxLength={80} placeholder="Mis. Rio (penerima tamu)" style={input} />
          </label>
          <TombolNatif>Buat link check-in</TombolNatif>
        </FormNatif>
        <p style={{ fontSize: 12, color: '#8B98B0', marginTop: 10 }}>
          Tidak perlu ID Telegram. Kalau petugas kehilangan HP-nya, cabut link lalu buat baru.
        </p>
      </Kotak>
    </>
  );
}
