import type { KonfigurasiAcara } from '@/lib/acara';
import { simpanMusikAksi, hapusMusikAksi, pulihkanMusikAksi } from './aksi';
import FormUnggah from '../../../_komponen/FormUnggah';
import PemilihBerkas from '../../../_komponen/PemilihBerkas';
import { FormSimpan, HapusUrungkan } from '../../_ui/klien';
import { input, label, tombol, Kotak, Judul } from './ui';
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
          <p style={{ fontSize: 13.5, color: '#1B7A4B', background: '#D5EBDD', padding: '9px 12px', borderRadius: 10 }}>
            Musik terpasang{draft.musik_label ? `: ${draft.musik_label}` : ''}.
          </p>
        ) : (
          <p style={{ fontSize: 13.5, color: '#8B98B0' }}>Belum ada musik latar.</p>
        )}

        <FormUnggah
          aksi={`/dasbor/undangan/${id}/unggah`}
          gaya={{ display: 'grid', gap: 10, marginTop: 6 }}
          label="Unggah musik"
          gayaTombol={tombol}
          wajibBerkas
        >
          <input type="hidden" name="tab" value="musik" />
          <PemilihBerkas
            nama="musik"
            label="BERKAS MUSIK"
            jenis="audio"
            maksByte={4_000_000}
            bantuan="MP3, M4A, atau OGG. Maksimal 4 MB — bisa didengarkan dulu sebelum disimpan."
          />
          <div style={{ maxWidth: 320 }}>
            <label htmlFor="musik_label" style={label}>LABEL (OPSIONAL)</label>
            <input
              id="musik_label"
              name="musik_label"
              defaultValue={teks(draft.musik_label)}
              maxLength={80}
              placeholder="Akustik — Nadin Amizah"
              style={input}
            />
          </div>
        </FormUnggah>
      </Kotak>

      {ada ? (
        <Kotak>
          <Judul sub="Mengubah label saja tidak perlu mengunggah ulang berkas.">Label musik</Judul>
          <FormSimpan action={simpanMusikAksi.bind(null, id)} label="Simpan label" kelasTombol="ds-tombol-garis" className="ds-form">
            <input type="hidden" name="aksi" value="label" />
            <input type="hidden" name="musik_path" value={draft.musik_path || ''} />
            <div style={{ maxWidth: 320 }}>
              <label htmlFor="label_ada" style={label}>LABEL</label>
              <input id="label_ada" name="musik_label" defaultValue={teks(draft.musik_label)} maxLength={80} style={input} />
            </div>
          </FormSimpan>
          <HapusUrungkan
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
