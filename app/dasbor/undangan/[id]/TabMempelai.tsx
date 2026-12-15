import type { KonfigurasiAcara } from '@/lib/acara';
import { MAKS_FOTO } from '@/lib/unggah';
import { simpanMempelai, simpanDetailAcara } from './aksi';
import { FormSimpan } from '../../_ui/klien';
import PemilihBerkas from '../../../_komponen/PemilihBerkas';
import FormUnggah from '../../../_komponen/FormUnggah';
import { input, label, tombol, Kotak, Judul, labelHapus, kotakCentang } from './ui';
import { teks, nilaiMempelai } from './format';

const gayaPratinjau: React.CSSProperties = {
  width: '100%', maxWidth: 190, aspectRatio: '4 / 3', objectFit: 'cover',
  borderRadius: 10, border: '1px solid #E4E0D6', background: '#F0F1F6',
  display: 'block', marginBottom: 6,
};

/* Tab "Mempelai & teks": semua kolom teks undangan + foto tunggal.
   Berkas foto diunggah lewat form terpisah ke route handler (bukan server action) karena
   batas body server action 1 MB. */
export default function TabMempelai({
  id,
  draft,
  fotoTunggal,
  galeriLama,
}: {
  id: number;
  draft: KonfigurasiAcara;
  fotoTunggal: { sampul: string; m1: string; m2: string };
  galeriLama: string[];
}) {
  const m1 = nilaiMempelai(draft, 1);
  const m2 = nilaiMempelai(draft, 2);
  const kisah = draft.kisah ?? [];

  return (
    <>
      <Kotak>
        <Judul sub="Tampil di sampul dan boarding pass. Wajib diisi sebelum terbit.">Nama panggilan</Judul>
        <FormSimpan action={simpanDetailAcara.bind(null, id)} className="ds-form">
          <div className="ds-grid2">
            <div>
              <label htmlFor="nama1" style={label}>MEMPELAI 1</label>
              <input id="nama1" name="nama1" autoComplete="off" defaultValue={teks(draft.nama1)} required maxLength={60} placeholder="Rani" style={input} />
            </div>
            <div>
              <label htmlFor="nama2" style={label}>MEMPELAI 2</label>
              <input id="nama2" name="nama2" autoComplete="off" defaultValue={teks(draft.nama2)} required maxLength={60} placeholder="Dimas" style={input} />
            </div>
          </div>
        </FormSimpan>
      </Kotak>

      <Kotak>
        <Judul sub="Nama lengkap tampil di profil & itinerary, bersama nama orang tua dan Instagram.">
          Pasangan
        </Judul>
        <FormSimpan action={simpanMempelai.bind(null, id)} menempel className="ds-form">
          <div className="ds-grid2">
            <div>
              <label htmlFor="m1_nama" style={label}>NAMA LENGKAP MEMPELAI 1</label>
              <input id="m1_nama" name="m1_nama" autoComplete="off" defaultValue={m1.nama} maxLength={80} placeholder="Rani Anggraini, S.Pd." style={input} />
            </div>
            <div>
              <label htmlFor="m2_nama" style={label}>NAMA LENGKAP MEMPELAI 2</label>
              <input id="m2_nama" name="m2_nama" autoComplete="off" defaultValue={m2.nama} maxLength={80} placeholder="Dimas Pratama, S.Kom." style={input} />
            </div>
            <div>
              <label htmlFor="m1_ortu" style={label}>ORANG TUA MEMPELAI 1</label>
              <input id="m1_ortu" name="m1_ortu" autoComplete="off" defaultValue={m1.ortu} maxLength={120} style={input} />
            </div>
            <div>
              <label htmlFor="m2_ortu" style={label}>ORANG TUA MEMPELAI 2</label>
              <input id="m2_ortu" name="m2_ortu" autoComplete="off" defaultValue={m2.ortu} maxLength={120} style={input} />
            </div>
            <div>
              <label htmlFor="m1_ig" style={label}>INSTAGRAM MEMPELAI 1</label>
              <input id="m1_ig" name="m1_ig" autoCapitalize="none" autoComplete="off" spellCheck={false} defaultValue={m1.ig} maxLength={40} placeholder="@nama" style={input} />
            </div>
            <div>
              <label htmlFor="m2_ig" style={label}>INSTAGRAM MEMPELAI 2</label>
              <input id="m2_ig" name="m2_ig" autoCapitalize="none" autoComplete="off" spellCheck={false} defaultValue={m2.ig} maxLength={40} placeholder="@nama" style={input} />
            </div>
          </div>

          <div>
            <label htmlFor="tagline" style={label}>TAGLINE</label>
            <input id="tagline" name="tagline" defaultValue={teks(draft.tagline)} maxLength={60} placeholder="The Wedding of" style={input} />
          </div>

          <div className="ds-grid2">
            <div>
              <label htmlFor="quote_teks" style={label}>KUTIPAN PEMBUKA</label>
              <textarea id="quote_teks" name="quote_teks" defaultValue={teks(draft.quote_teks)} rows={3} maxLength={300} style={input} />
            </div>
            <div>
              <label htmlFor="quote_sumber" style={label}>SUMBER KUTIPAN</label>
              <input id="quote_sumber" name="quote_sumber" defaultValue={teks(draft.quote_sumber)} maxLength={80} style={input} />
              <label htmlFor="dresscode" style={{ ...label, marginTop: 10 }}>DRESS CODE</label>
              <input id="dresscode" name="dresscode" defaultValue={teks(draft.dresscode)} maxLength={80} style={input} />
              <label htmlFor="in_flight" style={{ ...label, marginTop: 10 }}>TEKS IN-FLIGHT (BOARDING PASS)</label>
              <input id="in_flight" name="in_flight" defaultValue={teks(draft.in_flight)} maxLength={40} placeholder="Jamuan Makan" style={input} />
            </div>
          </div>

          <div className="ds-grid2">
            <div>
              <label htmlFor="maps_url" style={label}>TAUTAN GOOGLE MAPS</label>
              <input id="maps_url" name="maps_url" type="url" inputMode="url" autoComplete="off" spellCheck={false} defaultValue={teks(draft.maps_url)} placeholder="https://maps.app.goo.gl/…" style={input} />
            </div>
            <div>
              <label htmlFor="live_url" style={label}>TAUTAN SIARAN LANGSUNG</label>
              <input id="live_url" name="live_url" type="url" inputMode="url" autoComplete="off" spellCheck={false} defaultValue={teks(draft.live_url)} placeholder="https://youtube.com/…" style={input} />
            </div>
          </div>

          <div className="ds-grid2">
            <div>
              <label htmlFor="protokol" style={label}>PROTOKOL / CATATAN UNTUK TAMU</label>
              <textarea id="protokol" name="protokol" defaultValue={teks(draft.protokol)} rows={4} maxLength={400} style={input} />
            </div>
            <div>
              <label htmlFor="parkir" style={label}>PARKIR</label>
              <textarea id="parkir" name="parkir" defaultValue={teks(draft.parkir)} rows={2} maxLength={200} style={input} />
              <label htmlFor="quote_penutup" style={{ ...label, marginTop: 10 }}>KALIMAT PENUTUP</label>
              <textarea id="quote_penutup" name="quote_penutup" defaultValue={teks(draft.quote_penutup)} rows={2} maxLength={200} style={input} />
            </div>
          </div>

          <div>
            <label htmlFor="turut" style={label}>TURUT MENGUNDANG (SATU PER BARIS, MAKS 10)</label>
            <textarea
              id="turut"
              name="turut"
              defaultValue={(draft.turut ?? []).join('\n')}
              rows={3}
              style={input}
              placeholder={'Keluarga Bapak …\nKeluarga Ibu …'}
            />
          </div>

          <fieldset style={{ border: '1px dashed #C9D0E0', borderRadius: 12, padding: 12 }}>
            <legend style={{ fontSize: 12, color: '#55617A', padding: '0 6px' }}>KISAH (MAKS 4)</legend>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: 8, marginBottom: 8 }}>
                <input
                  name={`kisah_tahun_${i}`}
                  defaultValue={kisah[i]?.tahun || ''}
                  maxLength={10}
                  placeholder="2020"
                  aria-label={`Tahun kisah ${i + 1}`}
                  style={input}
                />
                <div style={{ display: 'grid', gap: 6 }}>
                  <input
                    name={`kisah_judul_${i}`}
                    defaultValue={kisah[i]?.judul || ''}
                    maxLength={60}
                    placeholder="Judul (wajib bila ada isi)"
                    aria-label={`Judul kisah ${i + 1}`}
                    style={input}
                  />
                  <textarea
                    name={`kisah_teks_${i}`}
                    defaultValue={kisah[i]?.teks || ''}
                    rows={2}
                    maxLength={240}
                    placeholder="Cerita singkat"
                    aria-label={`Isi kisah ${i + 1}`}
                    style={input}
                  />
                </div>
              </div>
            ))}
          </fieldset>

        </FormSimpan>
      </Kotak>

      <Kotak>
        <Judul sub={`Foto dikecilkan otomatis di browser. Foto baru tampil ke tamu setelah menekan "Terbitkan perubahan". Galeri saat ini ${galeriLama.length} dari ${MAKS_FOTO} foto.`}>
          Foto sampul & mempelai
        </Judul>
        <FormUnggah
          aksi={`/dasbor/undangan/${id}/unggah`}
          gaya={{ display: 'grid', gap: 12 }}
          label="Unggah foto"
          gayaTombol={tombol}
          catatan={
            <span style={{ fontSize: 12, color: '#8B98B0' }}>
              Perlu penyimpanan berkas aktif di server (SUPABASE_SERVICE_ROLE_KEY).
            </span>
          }
        >
          <input type="hidden" name="tab" value="mempelai" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(190px, 100%), 1fr))', gap: 12 }}>
            <div>
              {fotoTunggal.sampul ? (
                <img
                  src={`/dasbor/undangan/${id}/foto/sampul?v=${encodeURIComponent(fotoTunggal.sampul)}`}
                  alt="Foto sampul saat ini"
                  style={gayaPratinjau}
                />
              ) : null}
              <PemilihBerkas nama="foto_sampul" label="Foto sampul (layar pembuka)" jenis="gambar" maksByte={3_500_000} />
              {fotoTunggal.sampul ? (
                <label style={labelHapus}>
                  <input type="checkbox" name="hapus_sampul" value="1" style={kotakCentang} /> Hapus foto sampul (terjadi saat Simpan)
                </label>
              ) : null}
            </div>
            <div>
              {fotoTunggal.m1 ? (
                <img
                  src={`/dasbor/undangan/${id}/foto/m1?v=${encodeURIComponent(fotoTunggal.m1)}`}
                  alt="Foto mempelai 1 saat ini"
                  style={gayaPratinjau}
                />
              ) : null}
              <PemilihBerkas nama="foto_m1" label="Foto mempelai 1" jenis="gambar" maksByte={3_500_000} />
              {fotoTunggal.m1 ? (
                <label style={labelHapus}>
                  <input type="checkbox" name="hapus_m1" value="1" style={kotakCentang} /> Hapus foto (terjadi saat Simpan)
                </label>
              ) : null}
            </div>
            <div>
              {fotoTunggal.m2 ? (
                <img
                  src={`/dasbor/undangan/${id}/foto/m2?v=${encodeURIComponent(fotoTunggal.m2)}`}
                  alt="Foto mempelai 2 saat ini"
                  style={gayaPratinjau}
                />
              ) : null}
              <PemilihBerkas nama="foto_m2" label="Foto mempelai 2" jenis="gambar" maksByte={3_500_000} />
              {fotoTunggal.m2 ? (
                <label style={labelHapus}>
                  <input type="checkbox" name="hapus_m2" value="1" style={kotakCentang} /> Hapus foto (terjadi saat Simpan)
                </label>
              ) : null}
            </div>
          </div>
        </FormUnggah>
      </Kotak>
    </>
  );
}
