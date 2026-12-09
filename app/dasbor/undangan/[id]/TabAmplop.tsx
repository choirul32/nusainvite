import type { KonfigurasiAcara } from '@/lib/acara';
import { simpanRekening } from './aksi';
import PemilihBerkas from '../../../_komponen/PemilihBerkas';
import FormUnggah from '../../../_komponen/FormUnggah';
import TombolProses from '../../../_komponen/TombolProses';
import { input, label, tombol, Kotak, Judul } from './ui';
import { teks } from './format';

/* Tab "Amplop digital": rekening bank dan satu gambar QRIS.
   Form rekening hanya membawa kolom amplop; server menyaring kunci agar tidak menimpa tab lain. */
export default function TabAmplop({
  id,
  draft,
  qrisAda,
}: {
  id: number;
  draft: KonfigurasiAcara;
  qrisAda: boolean;
}) {
  const r = draft.rekening;

  return (
    <>
      <Kotak>
        <Judul sub="Tampil di bagian amplop digital. Nomor rekening bisa disalin tamu dengan satu ketuk.">
          Rekening bank
        </Judul>
        <form action={simpanRekening.bind(null, id)} style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div>
              <label htmlFor="bank" style={label}>NAMA BANK / EWALLET</label>
              <input id="bank" name="bank" defaultValue={r?.bank || ''} maxLength={30} placeholder="BCA" style={input} />
            </div>
            <div>
              <label htmlFor="nomor" style={label}>NOMOR REKENING</label>
              <input id="nomor" name="nomor" defaultValue={r?.nomor || ''} maxLength={30} placeholder="1234567890" style={input} />
            </div>
            <div>
              <label htmlFor="atas_nama" style={label}>ATAS NAMA</label>
              <input id="atas_nama" name="atas_nama" defaultValue={r?.atasNama || ''} maxLength={60} style={input} />
            </div>
          </div>
          <div>
            <label htmlFor="kado_alamat" style={label}>ALAMAT KIRIM KADO (OPSIONAL)</label>
            <textarea id="kado_alamat" name="kado_alamat" defaultValue={teks(draft.kado_alamat)} rows={2} maxLength={240} style={input} />
          </div>
          <div style={{ fontSize: 12, color: '#8B98B0' }}>
            Kosongkan semua kolom lalu simpan untuk menghapus bagian amplop.
          </div>
          <div>
            <TombolProses gaya={tombol}>Simpan amplop</TombolProses>
          </div>
        </form>
      </Kotak>

      <Kotak>
        <Judul sub="Satu gambar QRIS per undangan. Unggahan baru menggantikan gambar lama.">QRIS</Judul>
        <FormUnggah
          aksi={`/dasbor/undangan/${id}/unggah`}
          gaya={{ display: 'grid', gap: 10 }}
          label="Simpan QRIS"
          gayaTombol={tombol}
        >
          <input type="hidden" name="tab" value="amplop" />
          <PemilihBerkas nama="foto_qris" label="Gambar QRIS" jenis="gambar" maksSisi={1200} maksByte={3_500_000} />
          {qrisAda ? (
            <label style={{ fontSize: 12, color: '#8A1F1F', display: 'flex', gap: 6 }}>
              <input type="checkbox" name="hapus_qris" value="1" /> hapus gambar QRIS
            </label>
          ) : null}
        </FormUnggah>
        {!qrisAda ? (
          <p style={{ fontSize: 12, color: '#8B98B0', marginBottom: 0 }}>
            Belum ada QRIS. Tamu hanya melihat rekening bank.
          </p>
        ) : null}
      </Kotak>
    </>
  );
}
