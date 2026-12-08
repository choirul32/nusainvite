import type { KonfigurasiAcara } from '@/lib/acara';
import { simpanMusikAksi } from './aksi';
import TombolProses from '../../../_komponen/TombolProses';
import { input, label, tombol, tombolSekunder, Kotak, Judul } from './ui';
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

        <form
          action={`/dasbor/undangan/${id}/unggah`}
          method="post"
          encType="multipart/form-data"
          style={{ display: 'grid', gap: 10, marginTop: 6 }}
        >
          <input type="hidden" name="tab" value="musik" />
          <div>
            <label htmlFor="musik" style={label}>BERKAS MUSIK</label>
            <input id="musik" name="musik" type="file" accept="audio/mpeg,audio/mp4,audio/ogg" style={{ fontSize: 12 }} />
          </div>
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
          <div>
            <button type="submit" style={tombol}>Unggah musik</button>
          </div>
        </form>
      </Kotak>

      {ada ? (
        <Kotak>
          <Judul sub="Mengubah label saja tidak perlu mengunggah ulang berkas.">Label musik</Judul>
          <form action={simpanMusikAksi.bind(null, id)} style={{ display: 'grid', gap: 10 }}>
            <input type="hidden" name="aksi" value="label" />
            <input type="hidden" name="musik_path" value={draft.musik_path || ''} />
            <div style={{ maxWidth: 320 }}>
              <label htmlFor="label_ada" style={label}>LABEL</label>
              <input id="label_ada" name="musik_label" defaultValue={teks(draft.musik_label)} maxLength={80} style={input} />
            </div>
            <div>
              <TombolProses gaya={tombolSekunder}>Simpan label</TombolProses>
            </div>
          </form>
          <form action={simpanMusikAksi.bind(null, id)} style={{ marginTop: 10 }}>
            <input type="hidden" name="aksi" value="hapus" />
            <TombolProses
              gaya={{ background: 'transparent', border: 0, color: '#8A1F1F', fontSize: 12.5, padding: 0 }}
              teksProses="Menghapus…"
            >
              Hapus musik latar
            </TombolProses>
          </form>
        </Kotak>
      ) : null}
    </>
  );
}
