import type { KonfigurasiAcara } from '@/lib/acara';
import { simpanDetailAcara, simpanAcaraSesi, hapusSesiAksi } from './aksi';
import { FormSimpan, HapusUrungkan } from '../../_ui/klien';
import { input, label, Kotak, Judul } from './ui';
import { nilaiWaktuWib } from './format';

type Sesi = { id: string; nama: string; mulai: string; zona: string; lokasi: string };

/* Tab "Acara": alamat publik, detail nama + batas RSVP, dan daftar sesi (akad, resepsi, …).
   Simpan sesi memakai lib/acara.tambahSesi/ubahSesi/hapusSesi yang sudah teruji. */
export default function TabAcara({
  id,
  draft,
  sesi,
}: {
  id: number;
  draft: KonfigurasiAcara;
  sesi: Sesi[];
}) {
  return (
    <>
      <Kotak>
        <Judul sub="Setelah batas ini tamu tidak bisa mengubah RSVP. Kosongkan bila tidak ada batas.">Batas RSVP</Judul>
        <FormSimpan action={simpanDetailAcara.bind(null, id)} className="ds-form">
          <div style={{ maxWidth: 300 }}>
            <label htmlFor="batas_rsvp" style={label}>BATAS UBAH RSVP (WIB)</label>
            <input id="batas_rsvp" name="batas_rsvp" type="datetime-local" defaultValue={nilaiWaktuWib(draft.batas_rsvp)} style={input} />
          </div>
        </FormSimpan>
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
            <HapusUrungkan
              key={s.id}
              gaya={{ border: '1px solid #F0F1F6', borderRadius: 12, padding: 12 }}
              label={`Hapus sesi ${s.nama}`}
              teks={`Sesi ${s.nama} dihapus`}
              hapus={hapusSesiAksi.bind(null, id, s.id)}
            >
              <FormSimpan action={simpanAcaraSesi.bind(null, id)} label="Simpan sesi" kelasTombol="ds-tombol-garis" className="ds-form">
                <input type="hidden" name="aksi" value="ubah" />
                <input type="hidden" name="sesiId" value={s.id} />
                <div className="ds-grid3">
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
              </FormSimpan>
            </HapusUrungkan>
          ))}
        </div>

        <FormSimpan action={simpanAcaraSesi.bind(null, id)} label="Tambah sesi" kosongkan className="ds-form ds-form-garis">
          <input type="hidden" name="aksi" value="tambah" />
          <div style={{ fontSize: 13, fontWeight: 600, color: '#55617A' }}>Tambah sesi baru</div>
          <div className="ds-grid3">
            <input name="nama" placeholder="Akad nikah" maxLength={60} aria-label="Nama sesi baru" required style={input} />
            <input name="mulai" type="datetime-local" aria-label="Waktu sesi baru (WIB)" required style={input} />
            <input name="lokasi" placeholder="Masjid Al-Ikhlas" maxLength={120} aria-label="Lokasi sesi baru" style={input} />
          </div>
        </FormSimpan>
      </Kotak>
    </>
  );
}
