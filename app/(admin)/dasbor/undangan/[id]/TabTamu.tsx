import { ClipboardPaste, Download, MessageCircle, Plus } from 'lucide-react';
import { FormSimpan } from '../../_ui/klien';
import { simpanPesanWa, tambahTamuAksi } from './aksi';
import { TEXTAREA, LABEL, KET, FORM } from './ui';
import { DaftarTamu } from './DaftarTamu';
import { HapusSemuaTamu, IsianTamu, Laci, TempelTamu } from './FormTamu';
import type { TamuBaris } from './tamu-data';
import { PESAN_BAWAAN, PENGINGAT_BAWAAN, isiPesan, type DataPesan } from '@/lib/pesan-wa';

/* Layar "Tamu" (R5): ringkasan + tombol panel (tambah, tempel, template pesan), lalu daftar tamu
   (tabel di kolom lebar, kartu di kolom sempit). Data & tautan WA dirakit di LayarIsi. */
export default function TabTamu({ id, tamu, namaAcara, pesan, contoh }: {
  id: number;
  tamu: TamuBaris[];
  namaAcara: string;
  pesan: { undang: string | null; ingat: string | null };
  contoh: DataPesan;
}) {
  const n = {
    hadir: tamu.filter((t) => t.rsvp === 'hadir').length,
    orang: tamu.reduce((x, t) => x + (t.rsvp === 'hadir' ? t.jumlahHadir : 0), 0),
    tidak: tamu.filter((t) => t.rsvp === 'tidak').length,
    belum: tamu.filter((t) => t.rsvp === null).length,
    kirim: tamu.filter((t) => t.dikirim).length,
  };

  return (
    <div className="@container flex flex-col gap-4">
      <div className="flex flex-col gap-3 @3xl:flex-row @3xl:items-center">
        <p className="flex-1 text-[15px] text-muted-foreground @3xl:text-sm">
          <b className="text-foreground">{tamu.length}</b> tamu · <b className="text-foreground">{n.hadir}</b> hadir ({n.orang} orang) ·{' '}
          <b className="text-foreground">{n.tidak}</b> tidak · <b className="text-foreground">{n.belum}</b> belum RSVP ·{' '}
          <b className="text-foreground">{n.kirim}</b> sudah dikirimi
        </p>
        <div className="grid grid-cols-2 gap-2 @lg:flex @lg:flex-wrap">
          <Laci
            tombol="Template pesan"
            ikon={<MessageCircle aria-hidden />}
            className="order-3 col-span-2 @lg:order-none"
            judul="Template pesan WhatsApp"
            sub="Penanda {nama}, {link}, {tanggal}, {pasangan} diganti otomatis untuk tiap tamu. {link} wajib ada. Kosongkan untuk memakai teks bawaan."
          >
            <FormSimpan action={simpanPesanWa.bind(null, id)} label="Simpan pesan" varian="default" className={FORM}>
              <div>
                <label htmlFor="pesan_wa" className={LABEL}>Pesan undangan</label>
                <textarea id="pesan_wa" name="pesan_wa" className={TEXTAREA} rows={9} maxLength={2000} defaultValue={pesan.undang ?? PESAN_BAWAAN} />
              </div>
              <div>
                <label htmlFor="pesan_pengingat" className={LABEL}>Pesan pengingat RSVP (sudah dikirimi tapi belum menjawab)</label>
                <textarea id="pesan_pengingat" name="pesan_pengingat" className={TEXTAREA} rows={7} maxLength={2000} defaultValue={pesan.ingat ?? PENGINGAT_BAWAAN} />
              </div>
            </FormSimpan>
            <p className={`${LABEL} mt-5`}>Contoh yang diterima {contoh.nama}:</p>
            <p className="rounded-lg border bg-muted/50 p-3 text-sm leading-relaxed whitespace-pre-wrap">{isiPesan(pesan.undang ?? PESAN_BAWAAN, contoh)}</p>
          </Laci>
          <Laci
            tombol="Tempel daftar"
            ikon={<ClipboardPaste aria-hidden />}
            judul="Tempel banyak tamu sekaligus"
            sub="Salin daftar dari catatan, WhatsApp, atau spreadsheet. Periksa pratinjau sebelum menyimpan."
          >
            <TempelTamu id={id} namaAda={tamu.map((t) => t.nama)} />
          </Laci>
          <Laci
            tombol="Tambah tamu"
            ikon={<Plus aria-hidden />}
            varian="default"
            judul="Tambah tamu"
            sub="Nomor WhatsApp dipakai untuk tombol kirim. Tanpa nomor, WhatsApp meminta Anda memilih kontak. Panel tetap terbuka untuk tamu berikutnya."
          >
            <FormSimpan action={tambahTamuAksi.bind(null, id)} label="Tambah tamu" kosongkan varian="default" className={FORM}>
              <IsianTamu />
            </FormSimpan>
          </Laci>
        </div>
      </div>

      <DaftarTamu id={id} tamu={tamu} />

      {tamu.length ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <a className="inline-flex h-11 items-center gap-2 rounded-md px-3 text-sm font-medium hover:bg-muted lg:h-9" href={`/dasbor/undangan/${id}/tamu`} download>
            <Download className="size-4" aria-hidden />Unduh CSV
          </a>
          <HapusSemuaTamu id={id} namaAcara={namaAcara} jumlah={tamu.length} />
        </div>
      ) : null}
      <p className={KET}>Tanda terkirim dicatat saat tombol WhatsApp ditekan, bukan saat pesan benar-benar terkirim.</p>
    </div>
  );
}
