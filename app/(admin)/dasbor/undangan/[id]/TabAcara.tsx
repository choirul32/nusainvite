import type { KonfigurasiAcara } from '@/lib/acara';
import { simpanDetailAcara, simpanAcaraSesi, hapusSesiAksi } from './aksi';
import { FormSimpan, HapusUrungkan } from '../../_ui/klien';
import { INPUT, LABEL, FORM, GRID3, ITEM, Kotak, Judul, Catatan } from './ui';
import { nilaiWaktuWib } from './format';

type Sesi = { id: string; nama: string; mulai: string; zona: string; lokasi: string };

/* Tab "Acara": batas RSVP dan daftar sesi (akad, resepsi, …).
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
        <FormSimpan action={simpanDetailAcara.bind(null, id)} className={FORM} varian="default">
          <div className="max-w-xs">
            <label htmlFor="batas_rsvp" className={LABEL}>Batas ubah RSVP (WIB)</label>
            <input id="batas_rsvp" name="batas_rsvp" type="datetime-local" defaultValue={nilaiWaktuWib(draft.batas_rsvp)} className={INPUT} />
          </div>
        </FormSimpan>
      </Kotak>

      <Kotak>
        <Judul sub="Setiap sesi punya RSVP dan check-in sendiri. Minimal satu sesi sebelum bisa terbit.">
          Sesi acara
        </Judul>

        {sesi.length === 0 ? (
          <Catatan className="mb-4">Belum ada sesi. Undangan tidak bisa diterbitkan tanpa sesi.</Catatan>
        ) : null}

        <div className="mb-5 grid gap-3">
          {sesi.map((s) => (
            <HapusUrungkan
              key={s.id}
              v2
              className={ITEM}
              label={`Hapus sesi ${s.nama}`}
              teks={`Sesi ${s.nama} dihapus`}
              hapus={hapusSesiAksi.bind(null, id, s.id)}
            >
              <FormSimpan action={simpanAcaraSesi.bind(null, id)} label="Simpan sesi" varian="outline" className={FORM}>
                <input type="hidden" name="aksi" value="ubah" />
                <input type="hidden" name="sesiId" value={s.id} />
                <div className={GRID3}>
                  <div>
                    <label htmlFor={`nama-${s.id}`} className={LABEL}>Nama sesi</label>
                    <input id={`nama-${s.id}`} name="nama" defaultValue={s.nama} maxLength={60} required className={INPUT} />
                  </div>
                  <div>
                    <label htmlFor={`mulai-${s.id}`} className={LABEL}>Waktu (WIB)</label>
                    <input id={`mulai-${s.id}`} name="mulai" type="datetime-local" defaultValue={nilaiWaktuWib(s.mulai)} required className={INPUT} />
                  </div>
                  <div>
                    <label htmlFor={`lokasi-${s.id}`} className={LABEL}>Lokasi</label>
                    <input id={`lokasi-${s.id}`} name="lokasi" defaultValue={s.lokasi} maxLength={120} className={INPUT} />
                  </div>
                </div>
              </FormSimpan>
            </HapusUrungkan>
          ))}
        </div>

        <FormSimpan action={simpanAcaraSesi.bind(null, id)} label="Tambah sesi" kosongkan varian="default" className={`${FORM} border-t border-dashed pt-4`}>
          <input type="hidden" name="aksi" value="tambah" />
          <h3 className="text-sm font-semibold">Tambah sesi baru</h3>
          <div className={GRID3}>
            <div>
              <label htmlFor="nama-baru" className={LABEL}>Nama sesi</label>
              <input id="nama-baru" name="nama" placeholder="Akad nikah" maxLength={60} required className={INPUT} />
            </div>
            <div>
              <label htmlFor="mulai-baru" className={LABEL}>Waktu (WIB)</label>
              <input id="mulai-baru" name="mulai" type="datetime-local" required className={INPUT} />
            </div>
            <div>
              <label htmlFor="lokasi-baru" className={LABEL}>Lokasi</label>
              <input id="lokasi-baru" name="lokasi" placeholder="Masjid Al-Ikhlas" maxLength={120} className={INPUT} />
            </div>
          </div>
        </FormSimpan>
      </Kotak>
    </>
  );
}
