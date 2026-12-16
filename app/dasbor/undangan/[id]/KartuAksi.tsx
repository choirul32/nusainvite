import Link from 'next/link';
import { bolehTanpaAcc, type AksiBerikut, type KeadaanEditor } from '@/lib/acara-dasbor';
import { FormNatif, Konfirmasi, TombolNatif, TombolSalin } from '../../_ui/klien';
import { tandaiLunas, terbitkanUndangan } from './aksi';

/* ---------- kepala: satu aksi berikutnya ---------- */

export default function KartuAksi({ aksi, projectId, keadaan, linkPublik, orderKode }: {
  aksi: AksiBerikut; projectId: number; keadaan: KeadaanEditor; linkPublik: string | null; orderKode: string | null;
}) {
  const ke = (tab: string) => `/dasbor/undangan/${projectId}?tab=${tab}`;
  let teks: string;
  let tombol: React.ReactNode = null;

  switch (aksi.jenis) {
    case 'arsip':
      teks = 'Undangan ini sudah diarsipkan; masa aktifnya berakhir.';
      break;
    case 'lunas':
      teks = `Order ${orderKode || ''} belum lunas. Isi undangan boleh dikerjakan, tapi belum bisa terbit.`;
      tombol = (
        <Konfirmasi
          action={tandaiLunas.bind(null, projectId)}
          label="Tandai lunas"
          judul="Tandai order lunas?"
          teks="Pastikan pembayaran sudah masuk ke rekening."
          labelYa="Ya, lunas"
          kelas="ds-tombol-gelap"
        />
      );
      break;
    case 'lengkapi':
      teks = aksi.langkah === 'mempelai' ? 'Nama panggilan kedua mempelai belum diisi.' : 'Belum ada sesi acara (akad, resepsi, …).';
      tombol = (
        <Link href={ke(aksi.langkah)} className="ds-tombol ds-tombol-utama">
          {aksi.langkah === 'mempelai' ? 'Isi nama mempelai' : 'Tambah sesi'}
        </Link>
      );
      break;
    case 'kirim_pratinjau':
      teks = aksi.ulang
        ? 'Isi berubah sejak pratinjau terakhir. Kirim ulang supaya klien meng-ACC versi ini.'
        : 'Isi wajib sudah lengkap. Kirim pratinjau ke klien untuk di-ACC.';
      tombol = (
        <FormNatif action={`/dasbor/undangan/${projectId}/kirim-pratinjau`}>
          <TombolNatif>{aksi.ulang ? 'Kirim ulang pratinjau' : 'Kirim pratinjau ke klien'}</TombolNatif>
        </FormNatif>
      );
      break;
    case 'revisi':
      teks = `Klien minta ${aksi.jumlah || ''} revisi. Kerjakan, lalu kirim ulang pratinjau.`;
      tombol = <Link href={ke('persetujuan')} className="ds-tombol ds-tombol-utama">Lihat revisi</Link>;
      break;
    case 'tunggu_acc':
      teks = 'Pratinjau sudah dikirim. Menunggu ACC klien.';
      tombol = <Link href={ke('persetujuan')} className="ds-tombol ds-tombol-garis">Pratinjau & ACC</Link>;
      break;
    case 'terbitkan':
      teks = aksi.ulang ? 'Klien sudah ACC perubahan. Terbitkan supaya tamu melihat versi baru.' : 'Klien sudah ACC. Undangan siap terbit.';
      tombol = (
        <Konfirmasi
          action={terbitkanUndangan.bind(null, projectId, false)}
          label={aksi.ulang ? 'Terbitkan perubahan' : 'Terbitkan'}
          judul={aksi.ulang ? 'Terbitkan perubahan?' : 'Terbitkan undangan?'}
          teks="Tamu langsung melihat versi ini lewat link undangan."
          labelYa="Terbitkan"
          kelas="ds-tombol-hijau"
        />
      );
      break;
    case 'salin':
      teks = 'Undangan sudah terbit dan tidak ada perubahan tertunda.';
      tombol = linkPublik ? <TombolSalin teks={linkPublik} /> : null;
      break;
  }

  return (
    <div className="ds-kartu ds-ed-aksi">
      <p>{teks}</p>
      <div className="ds-aksi">
        {tombol}
        {bolehTanpaAcc(keadaan) && aksi.jenis !== 'terbitkan' ? (
          <Konfirmasi
            action={terbitkanUndangan.bind(null, projectId, true)}
            label="Terbitkan tanpa ACC"
            judul="Terbitkan tanpa ACC klien?"
            teks="Hanya untuk keadaan darurat. Admin dianggap menyetujui atas nama klien, dan tamu langsung melihat versi ini."
            labelYa="Tetap terbitkan"
            kelas="ds-tombol-garis"
          />
        ) : null}
      </div>
    </div>
  );
}
