import type { KonfigurasiAcara } from '@/lib/acara';
import { simpanMempelai, simpanDetailAcara } from './aksi';
import { FormSimpan } from '../../_ui/klien';
import FotoMempelai from './FotoMempelai';
import PotongLatar from './PotongLatar';
import { INPUT, TEXTAREA, LABEL, FORM, GRID2, Kotak, Judul } from './ui';
import { teks, nilaiMempelai } from './format';

/* Tab "Mempelai & teks": semua kolom teks undangan + foto tunggal (lihat FotoMempelai). */
export default function TabMempelai({
  id,
  kodeTemplate,
  draft,
  fotoTunggal,
  galeriLama,
}: {
  id: number;
  kodeTemplate: string;
  draft: KonfigurasiAcara;
  fotoTunggal: { sampul: string; m1: string; m2: string; p1: string; p2: string };
  galeriLama: string[];
}) {
  const m1 = nilaiMempelai(draft, 1);
  const m2 = nilaiMempelai(draft, 2);
  const kisah = draft.kisah ?? [];

  return (
    <>
      <Kotak>
        <Judul sub="Tampil di sampul dan boarding pass. Wajib diisi sebelum terbit.">Nama panggilan</Judul>
        <FormSimpan action={simpanDetailAcara.bind(null, id)} className={FORM} varian="default">
          <div className={GRID2}>
            <div>
              <label htmlFor="nama1" className={LABEL}>Mempelai 1</label>
              <input id="nama1" name="nama1" autoComplete="off" defaultValue={teks(draft.nama1)} required maxLength={60} placeholder="Rani" className={INPUT} />
            </div>
            <div>
              <label htmlFor="nama2" className={LABEL}>Mempelai 2</label>
              <input id="nama2" name="nama2" autoComplete="off" defaultValue={teks(draft.nama2)} required maxLength={60} placeholder="Dimas" className={INPUT} />
            </div>
          </div>
        </FormSimpan>
      </Kotak>

      <Kotak>
        <Judul sub="Nama lengkap tampil di profil & itinerary, bersama nama orang tua dan Instagram.">
          Pasangan
        </Judul>
        <FormSimpan action={simpanMempelai.bind(null, id)} menempel className={FORM} varian="default">
          <div className={GRID2}>
            <div>
              <label htmlFor="m1_nama" className={LABEL}>Nama lengkap mempelai 1</label>
              <input id="m1_nama" name="m1_nama" autoComplete="off" defaultValue={m1.nama} maxLength={80} placeholder="Rani Anggraini, S.Pd." className={INPUT} />
            </div>
            <div>
              <label htmlFor="m2_nama" className={LABEL}>Nama lengkap mempelai 2</label>
              <input id="m2_nama" name="m2_nama" autoComplete="off" defaultValue={m2.nama} maxLength={80} placeholder="Dimas Pratama, S.Kom." className={INPUT} />
            </div>
            <div>
              <label htmlFor="m1_ortu" className={LABEL}>Orang tua mempelai 1</label>
              <input id="m1_ortu" name="m1_ortu" autoComplete="off" defaultValue={m1.ortu} maxLength={120} className={INPUT} />
            </div>
            <div>
              <label htmlFor="m2_ortu" className={LABEL}>Orang tua mempelai 2</label>
              <input id="m2_ortu" name="m2_ortu" autoComplete="off" defaultValue={m2.ortu} maxLength={120} className={INPUT} />
            </div>
            <div>
              <label htmlFor="m1_ig" className={LABEL}>Instagram mempelai 1</label>
              <input id="m1_ig" name="m1_ig" autoCapitalize="none" autoComplete="off" spellCheck={false} defaultValue={m1.ig} maxLength={40} placeholder="@nama" className={INPUT} />
            </div>
            <div>
              <label htmlFor="m2_ig" className={LABEL}>Instagram mempelai 2</label>
              <input id="m2_ig" name="m2_ig" autoCapitalize="none" autoComplete="off" spellCheck={false} defaultValue={m2.ig} maxLength={40} placeholder="@nama" className={INPUT} />
            </div>
          </div>

          <div>
            <label htmlFor="tagline" className={LABEL}>Tagline</label>
            <input id="tagline" name="tagline" defaultValue={teks(draft.tagline)} maxLength={60} placeholder="The Wedding of" className={INPUT} />
          </div>

          <div className={GRID2}>
            <div>
              <label htmlFor="quote_teks" className={LABEL}>Kutipan pembuka</label>
              <textarea id="quote_teks" name="quote_teks" defaultValue={teks(draft.quote_teks)} rows={3} maxLength={300} className={TEXTAREA} />
            </div>
            <div>
              <label htmlFor="quote_sumber" className={LABEL}>Sumber kutipan</label>
              <input id="quote_sumber" name="quote_sumber" defaultValue={teks(draft.quote_sumber)} maxLength={80} className={INPUT} />
              <label htmlFor="dresscode" className={`${LABEL} mt-3`}>Dress code</label>
              <input id="dresscode" name="dresscode" defaultValue={teks(draft.dresscode)} maxLength={80} className={INPUT} />
              <label htmlFor="in_flight" className={`${LABEL} mt-3`}>Teks in-flight (boarding pass)</label>
              <input id="in_flight" name="in_flight" defaultValue={teks(draft.in_flight)} maxLength={40} placeholder="Jamuan Makan" className={INPUT} />
            </div>
          </div>

          <div className={GRID2}>
            <div>
              <label htmlFor="maps_url" className={LABEL}>Tautan Google Maps</label>
              <input id="maps_url" name="maps_url" type="url" inputMode="url" autoComplete="off" spellCheck={false} defaultValue={teks(draft.maps_url)} placeholder="https://maps.app.goo.gl/…" className={INPUT} />
            </div>
            <div>
              <label htmlFor="live_url" className={LABEL}>Tautan siaran langsung</label>
              <input id="live_url" name="live_url" type="url" inputMode="url" autoComplete="off" spellCheck={false} defaultValue={teks(draft.live_url)} placeholder="https://youtube.com/…" className={INPUT} />
            </div>
          </div>

          <div className={GRID2}>
            <div>
              <label htmlFor="protokol" className={LABEL}>Protokol / catatan untuk tamu</label>
              <textarea id="protokol" name="protokol" defaultValue={teks(draft.protokol)} rows={4} maxLength={400} className={TEXTAREA} />
            </div>
            <div>
              <label htmlFor="parkir" className={LABEL}>Parkir</label>
              <textarea id="parkir" name="parkir" defaultValue={teks(draft.parkir)} rows={2} maxLength={200} className={TEXTAREA} />
            </div>
            <div className="@md:col-span-2">
              <label htmlFor="quote_penutup" className={LABEL}>Kalimat penutup</label>
              <textarea id="quote_penutup" name="quote_penutup" defaultValue={teks(draft.quote_penutup)} rows={2} maxLength={200} className={TEXTAREA} />
            </div>
          </div>

          <div>
            <label htmlFor="turut" className={LABEL}>Turut mengundang (satu per baris, maks 10)</label>
            <textarea
              id="turut"
              name="turut"
              defaultValue={(draft.turut ?? []).join('\n')}
              rows={3}
              className={TEXTAREA}
              placeholder={'Keluarga Bapak …\nKeluarga Ibu …'}
            />
          </div>

          <fieldset className="rounded-lg border border-dashed p-3">
            <legend className="px-1.5 text-[13px] text-muted-foreground">Kisah (maks 4)</legend>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="mb-3 grid grid-cols-[5rem_1fr] gap-2 last:mb-0">
                <input
                  name={`kisah_tahun_${i}`}
                  defaultValue={kisah[i]?.tahun || ''}
                  maxLength={10}
                  placeholder="2020"
                  aria-label={`Tahun kisah ${i + 1}`}
                  className={INPUT}
                />
                <div className="grid gap-1.5">
                  <input
                    name={`kisah_judul_${i}`}
                    defaultValue={kisah[i]?.judul || ''}
                    maxLength={60}
                    placeholder="Judul (wajib bila ada isi)"
                    aria-label={`Judul kisah ${i + 1}`}
                    className={INPUT}
                  />
                  <textarea
                    name={`kisah_teks_${i}`}
                    defaultValue={kisah[i]?.teks || ''}
                    rows={2}
                    maxLength={240}
                    placeholder="Cerita singkat"
                    aria-label={`Isi kisah ${i + 1}`}
                    className={TEXTAREA}
                  />
                </div>
              </div>
            ))}
          </fieldset>

        </FormSimpan>
      </Kotak>

      <FotoMempelai id={id} fotoTunggal={fotoTunggal} jumlahGaleri={galeriLama.length} />
      <PotongLatar id={id} kodeTemplate={kodeTemplate} foto={fotoTunggal} />
    </>
  );
}
