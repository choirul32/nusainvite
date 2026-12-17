import { buttonVariants } from '@/components/ui/button';
import { FormSimpan } from '../../_ui/klien';
import { TOMBOL } from '../../_beranda/gaya';
import { tambahTamuAksi, simpanPesanWa } from './aksi';
import { TEXTAREA, LABEL, FORM, Kotak, Judul } from './ui';
import { DaftarTamu, IsianTamu, TempelTamu, HapusSemuaTamu, type TamuBaris } from './TamuKlien';
import { PESAN_BAWAAN, PENGINGAT_BAWAAN, isiPesan, type DataPesan } from '@/lib/pesan-wa';

/* Layar "Tamu" (T3): ringkasan, daftar tamu + WhatsApp per tamu, tambah satu/tempel massal,
   template pesan WhatsApp per acara, dan hapus semua. Data & tautan WA dirakit di page.tsx. */
export default function TabTamu({ id, tamu, namaAcara, pesan, contoh }: {
  id: number;
  tamu: TamuBaris[];
  namaAcara: string;
  pesan: { undang: string | null; ingat: string | null };
  contoh: DataPesan;
}) {
  const jumlah = {
    kirim: tamu.filter((t) => t.dikirim).length,
    hadir: tamu.filter((t) => t.rsvp === 'hadir').length,
    orang: tamu.reduce((n, t) => n + (t.rsvp === 'hadir' ? t.jumlahHadir : 0), 0),
    belum: tamu.filter((t) => t.rsvp === null).length,
  };

  return (
    <>
      <Kotak>
        <p className="mb-3 text-sm">
          <b>{tamu.length}</b> tamu · <b>{jumlah.kirim}</b> sudah dikirimi · <b>{jumlah.hadir}</b> hadir ({jumlah.orang} orang) · <b>{jumlah.belum}</b> belum RSVP
        </p>
        <div className="flex flex-wrap gap-2">
          <a className={buttonVariants({ variant: 'default', className: TOMBOL })} href="#tambah-tamu">Tambah tamu</a>
          {tamu.length ? (
            <a className={buttonVariants({ variant: 'outline', className: `${TOMBOL} bg-card` })} href={`/dasbor/undangan/${id}/tamu`} download>Unduh CSV</a>
          ) : null}
        </div>
      </Kotak>

      <DaftarTamu id={id} tamu={tamu} />

      <h2 className="mt-6 mb-3 text-lg font-semibold" id="tambah-tamu">Tambah tamu</h2>
      <Kotak>
        <Judul sub="Nomor WhatsApp dipakai untuk tombol kirim. Tanpa nomor, WhatsApp meminta Anda memilih kontak.">Satu tamu</Judul>
        <FormSimpan action={tambahTamuAksi.bind(null, id)} label="Tambah tamu" kosongkan varian="default" className={FORM}>
          <IsianTamu />
        </FormSimpan>
      </Kotak>
      <Kotak>
        <Judul sub="Salin daftar dari catatan, WhatsApp, atau spreadsheet. Periksa pratinjau sebelum menyimpan.">Tempel banyak sekaligus</Judul>
        <TempelTamu id={id} namaAda={tamu.map((t) => t.nama)} />
      </Kotak>

      <h2 className="mt-6 mb-3 text-lg font-semibold">Pesan WhatsApp</h2>
      <Kotak>
        <Judul sub="Penanda {nama}, {link}, {tanggal}, {pasangan} diganti otomatis untuk tiap tamu. {link} wajib ada. Kosongkan untuk memakai teks bawaan.">
          Template pesan acara ini
        </Judul>
        <FormSimpan action={simpanPesanWa.bind(null, id)} label="Simpan pesan" varian="default" className={FORM}>
          <div>
            <label htmlFor="pesan_wa" className={LABEL}>Pesan undangan</label>
            <textarea id="pesan_wa" name="pesan_wa" className={TEXTAREA} rows={9} maxLength={2000} defaultValue={pesan.undang ?? PESAN_BAWAAN} />
          </div>
          <div>
            <label htmlFor="pesan_pengingat" className={LABEL}>Pesan pengingat RSVP (tamu yang sudah dikirimi tapi belum menjawab)</label>
            <textarea id="pesan_pengingat" name="pesan_pengingat" className={TEXTAREA} rows={7} maxLength={2000} defaultValue={pesan.ingat ?? PENGINGAT_BAWAAN} />
          </div>
        </FormSimpan>
        <p className={`${LABEL} mt-4`}>Contoh yang diterima {contoh.nama}:</p>
        <p className="rounded-lg border bg-muted/50 p-3 text-sm leading-relaxed whitespace-pre-wrap">{isiPesan(pesan.undang ?? PESAN_BAWAAN, contoh)}</p>
      </Kotak>

      {tamu.length ? (
        <div className="mt-6">
          <HapusSemuaTamu id={id} namaAcara={namaAcara} jumlah={tamu.length} />
        </div>
      ) : null}
    </>
  );
}
