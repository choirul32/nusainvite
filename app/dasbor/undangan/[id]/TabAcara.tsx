import type { KonfigurasiAcara } from '@/lib/acara';
import { simpanDetailAcara, simpanAcaraSesi, simpanSlug } from './aksi';
import TombolProses from '../../../_komponen/TombolProses';
import { input, label, tombol, tombolSekunder, Kotak, Judul } from './ui';
import { teks, nilaiWaktuWib } from './format';

type Sesi = { id: string; nama: string; mulai: string; zona: string; lokasi: string };

/* Tab "Acara": alamat publik, detail nama + batas RSVP, dan daftar sesi (akad, resepsi, …).
   Simpan sesi memakai lib/acara.tambahSesi/ubahSesi/hapusSesi yang sudah teruji. */
export default function TabAcara({
  id,
  draft,
  sesi,
  slug,
}: {
  id: number;
  draft: KonfigurasiAcara;
  sesi: Sesi[];
  slug: string | null;
}) {
  return (
    <>
      <Kotak>
        <Judul sub="Alamat undangan yang dibagikan: /alamat-ini. Boleh diganti kapan saja — alamat lama otomatis dialihkan, jadi tautan yang sudah terkirim tetap jalan.">
          Alamat publik
        </Judul>
        <form action={simpanSlug.bind(null, id)} style={{ display: 'grid', gap: 12 }}>
          <div style={{ maxWidth: 420 }}>
            <label htmlFor="slug" style={label}>ALAMAT PUBLIK</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ color: '#8B98B0', fontSize: 14 }}>/</span>
              <input
                id="slug"
                name="slug"
                defaultValue={slug || ''}
                placeholder="rani-dimas"
                maxLength={40}
                required
                autoComplete="off"
                spellCheck={false}
                style={{ ...input, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
              />
            </div>
            <p style={{ fontSize: 12, color: '#8B98B0', margin: '6px 0 0' }}>
              Huruf kecil, angka, dan tanda hubung. 3–40 karakter. Huruf besar dan spasi
              otomatis dirapikan.
            </p>
          </div>
          <div>
            <TombolProses gaya={tombolSekunder}>Simpan alamat</TombolProses>
          </div>
        </form>
      </Kotak>

      <Kotak>
        <Judul sub="Nama panggilan tampil di sampul & boarding pass. Nama lengkap dan orang tua diatur di tab Mempelai & teks.">Detail acara</Judul>
        <form action={simpanDetailAcara.bind(null, id)} style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label htmlFor="nama1" style={label}>NAMA PANGGILAN MEMPELAI 1</label>
              <input id="nama1" name="nama1" defaultValue={teks(draft.nama1)} required maxLength={60} style={input} />
            </div>
            <div>
              <label htmlFor="nama2" style={label}>NAMA PANGGILAN MEMPELAI 2</label>
              <input id="nama2" name="nama2" defaultValue={teks(draft.nama2)} required maxLength={60} style={input} />
            </div>
          </div>
          <div style={{ maxWidth: 300 }}>
            <label htmlFor="batas_rsvp" style={label}>BATAS UBAH RSVP (WIB)</label>
            <input
              id="batas_rsvp"
              name="batas_rsvp"
              type="datetime-local"
              defaultValue={nilaiWaktuWib(draft.batas_rsvp)}
              style={input}
            />
          </div>
          <div>
            <TombolProses gaya={tombol}>Simpan detail</TombolProses>
          </div>
        </form>
      </Kotak>

      <Kotak>
        <Judul sub="Setiap sesi punya RSVP dan check-in sendiri. Minimal satu sesi sebelum bisa terbit.">
          Sesi acara
        </Judul>

        {sesi.length === 0 ? (
          <p style={{ fontSize: 13.5, color: '#8A5B14', background: '#FCEBC9', padding: '9px 12px', borderRadius: 10 }}>
            Belum ada sesi. Undangan tidak bisa diterbitkan tanpa sesi.
          </p>
        ) : null}

        <div style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
          {sesi.map((s) => (
            <div key={s.id} style={{ border: '1px solid #F0F1F6', borderRadius: 12, padding: 12 }}>
              <form action={simpanAcaraSesi.bind(null, id)} style={{ display: 'grid', gap: 8 }}>
                <input type="hidden" name="aksi" value="ubah" />
                <input type="hidden" name="sesiId" value={s.id} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px 1fr', gap: 8 }}>
                  <input name="nama" defaultValue={s.nama} maxLength={60} aria-label="Nama sesi" required style={input} />
                  <input
                    name="mulai"
                    type="datetime-local"
                    defaultValue={nilaiWaktuWib(s.mulai)}
                    aria-label="Waktu sesi (WIB)"
                    required
                    style={input}
                  />
                  <input name="lokasi" defaultValue={s.lokasi} maxLength={120} aria-label="Lokasi sesi" style={input} />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <TombolProses gaya={tombolSekunder}>Simpan sesi</TombolProses>
                </div>
              </form>
              <form action={simpanAcaraSesi.bind(null, id)} style={{ marginTop: 6 }}>
                <input type="hidden" name="aksi" value="hapus" />
                <input type="hidden" name="sesiId" value={s.id} />
                <TombolProses
                  gaya={{ background: 'transparent', border: 0, color: '#8A1F1F', fontSize: 12.5, padding: 0 }}
                  teksProses="Menghapus…"
                >
                  Hapus sesi {s.nama}
                </TombolProses>
              </form>
            </div>
          ))}
        </div>

        <form action={simpanAcaraSesi.bind(null, id)} style={{ display: 'grid', gap: 8, borderTop: '1px dashed #E4E0D6', paddingTop: 14 }}>
          <input type="hidden" name="aksi" value="tambah" />
          <div style={{ fontSize: 13, fontWeight: 600, color: '#55617A' }}>Tambah sesi baru</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px 1fr', gap: 8 }}>
            <input name="nama" placeholder="Akad nikah" maxLength={60} aria-label="Nama sesi baru" required style={input} />
            <input name="mulai" type="datetime-local" aria-label="Waktu sesi baru (WIB)" required style={input} />
            <input name="lokasi" placeholder="Masjid Al-Ikhlas" maxLength={120} aria-label="Lokasi sesi baru" style={input} />
          </div>
          <div>
            <TombolProses gaya={tombol}>Tambah sesi</TombolProses>
          </div>
        </form>
      </Kotak>
    </>
  );
}
