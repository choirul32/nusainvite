import type { KonfigurasiAcara } from '@/lib/acara';
import { simpanMusikAksi, hapusMusikAksi, pulihkanMusikAksi } from './aksi';
import FormUnggah from '../../../_komponen/FormUnggah';
import PemilihBerkas from '../../../_komponen/PemilihBerkas';
import { FormSimpan, HapusUrungkan } from '../../_ui/klien';
import { buttonVariants } from '@/components/ui/button';
import { TOMBOL } from '../../_beranda/gaya';
import { INPUT, LABEL, FORM, KET, Kotak, Judul, Catatan } from './ui';
import { teks } from './format';

/* Tab "Musik": unggah MP3/M4A/OGG (maks 4 MB, lewat route handler) dan label yang tampil di pemutar. */
export default function TabMusik({ id, draft }: { id: number; draft: KonfigurasiAcara }) {
  const ada = Boolean(draft.musik_path);

  return (
    <>
      <Kotak>
        <Judul sub="Berkas maksimal 4 MB (MP3 128 kbps ± 4 menit). Musik baru berlaku untuk tamu setelah undangan diterbitkan ulang.">
          Musik latar
        </Judul>

        {ada ? (
          <Catatan nada="sukses">
            Musik terpasang{draft.musik_label ? `: ${draft.musik_label}` : ''}.
          </Catatan>
        ) : (
          <p className={KET}>Belum ada musik latar.</p>
        )}

        <FormUnggah
          aksi={`/dasbor/undangan/${id}/unggah`}
          className={`${FORM} mt-3`}
          label="Unggah musik"
          kelasTombol={buttonVariants({ variant: 'default', className: TOMBOL })}
          wajibBerkas
        >
          <input type="hidden" name="tab" value="musik" />
          <PemilihBerkas
            nama="musik"
            label="Berkas musik"
            jenis="audio"
            maksByte={4_000_000}
            bantuan="MP3, M4A, atau OGG. Maksimal 4 MB — bisa didengarkan dulu sebelum disimpan."
          />
          <div className="max-w-xs">
            <label htmlFor="musik_label" className={LABEL}>Label (opsional)</label>
            <input
              id="musik_label"
              name="musik_label"
              defaultValue={teks(draft.musik_label)}
              maxLength={80}
              placeholder="Akustik — Nadin Amizah"
              className={INPUT}
            />
          </div>
        </FormUnggah>
      </Kotak>

      {ada ? (
        <Kotak>
          <Judul sub="Mengubah label saja tidak perlu mengunggah ulang berkas.">Label musik</Judul>
          <FormSimpan action={simpanMusikAksi.bind(null, id)} label="Simpan label" varian="outline" className={FORM}>
            <input type="hidden" name="aksi" value="label" />
            <input type="hidden" name="musik_path" value={draft.musik_path || ''} />
            <div className="max-w-xs">
              <label htmlFor="label_ada" className={LABEL}>Label</label>
              <input id="label_ada" name="musik_label" defaultValue={teks(draft.musik_label)} maxLength={80} className={INPUT} />
            </div>
          </FormSimpan>
          <HapusUrungkan
            v2
            label="Hapus musik latar"
            teks="Musik dihapus"
            hapus={hapusMusikAksi.bind(null, id)}
            pulihkan={pulihkanMusikAksi.bind(null, id, draft.musik_path || '', teks(draft.musik_label))}
          />
        </Kotak>
      ) : null}
    </>
  );
}
