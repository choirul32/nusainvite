import type { KonfigurasiAcara } from '@/lib/acara';
import { simpanRekening } from './aksi';
import { FormSimpan } from '../../_ui/klien';
import { buttonVariants } from '@/components/ui/button';
import PemilihBerkas from '../../../_komponen/PemilihBerkas';
import FormUnggah from '../../../_komponen/FormUnggah';
import { TOMBOL } from '../../_beranda/gaya';
import { INPUT, TEXTAREA, LABEL, KET, FORM, GRID3, CENTANG, LABEL_HAPUS, Kotak, Judul } from './ui';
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
        <FormSimpan action={simpanRekening.bind(null, id)} menempel className={FORM} varian="default">
          <div className={GRID3}>
            <div>
              <label htmlFor="bank" className={LABEL}>Nama bank / e-wallet</label>
              <input id="bank" name="bank" defaultValue={r?.bank || ''} maxLength={30} placeholder="BCA" className={INPUT} />
            </div>
            <div>
              <label htmlFor="nomor" className={LABEL}>Nomor rekening</label>
              <input id="nomor" name="nomor" inputMode="numeric" autoComplete="off" spellCheck={false} defaultValue={r?.nomor || ''} maxLength={30} placeholder="1234567890" className={INPUT} />
            </div>
            <div>
              <label htmlFor="atas_nama" className={LABEL}>Atas nama</label>
              <input id="atas_nama" name="atas_nama" defaultValue={r?.atasNama || ''} maxLength={60} className={INPUT} />
            </div>
          </div>
          <div>
            <label htmlFor="kado_alamat" className={LABEL}>Alamat kirim kado (opsional)</label>
            <textarea id="kado_alamat" name="kado_alamat" defaultValue={teks(draft.kado_alamat)} rows={2} maxLength={240} className={TEXTAREA} />
          </div>
          <p className={KET}>Kosongkan semua kolom lalu simpan untuk menghapus bagian amplop.</p>
        </FormSimpan>
      </Kotak>

      <Kotak>
        <Judul sub="Satu gambar QRIS per undangan. Unggahan baru menggantikan gambar lama.">QRIS</Judul>
        <FormUnggah
          aksi={`/dasbor/undangan/${id}/unggah`}
          className="grid gap-3"
          label="Simpan QRIS"
          kelasTombol={buttonVariants({ variant: 'default', className: TOMBOL })}
        >
          <input type="hidden" name="tab" value="amplop" />
          <PemilihBerkas nama="foto_qris" label="Gambar QRIS" jenis="gambar" maksSisi={1200} maksByte={3_500_000} />
          {qrisAda ? (
            <label className={LABEL_HAPUS}>
              <input type="checkbox" name="hapus_qris" value="1" className={CENTANG} /> Hapus gambar QRIS (terjadi saat Simpan)
            </label>
          ) : null}
        </FormUnggah>
        {!qrisAda ? <p className={`${KET} mt-3`}>Belum ada QRIS. Tamu hanya melihat rekening bank.</p> : null}
      </Kotak>
    </>
  );
}
