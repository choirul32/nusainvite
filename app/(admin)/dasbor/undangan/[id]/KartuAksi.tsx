import Link from 'next/link';
import { Copy, Eye, MessageCircle, Plus, Send } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/components/utils';
import { bolehTanpaAcc, type AksiBerikut, type KeadaanEditor } from '@/lib/acara-dasbor';
import { FormNatif, TombolNatif } from '../../_ui/klien';
import { Konfirmasi } from '../../_beranda/aksi';
import { TOMBOL } from '../../_beranda/gaya';
import { tandaiLunas, terbitkanUndangan } from './aksi';
import { SalinTautan } from './Pratinjau';

/* Aksi berikutnya editor (R4): satu kalimat + satu tombol utama. HP: di kartu progres
   (tombol selebar kartu). Laptop: tombolnya saja di kepala halaman. */

type Props = { aksi: AksiBerikut; projectId: number; keadaan: KeadaanEditor; linkPublik: string | null; orderKode: string | null };

export function teksAksi({ aksi, orderKode }: Pick<Props, 'aksi' | 'orderKode'>): string {
  switch (aksi.jenis) {
    case 'arsip': return 'Undangan ini sudah diarsipkan; masa aktifnya berakhir.';
    case 'lunas': return `Order ${orderKode || ''} belum lunas. Isi undangan boleh dikerjakan, tapi belum bisa terbit.`;
    case 'lengkapi': return aksi.langkah === 'mempelai' ? 'Nama panggilan kedua mempelai belum diisi.' : 'Belum ada sesi acara (akad, resepsi, …).';
    case 'kirim_pratinjau': return aksi.ulang
      ? 'Isi berubah sejak pratinjau terakhir. Kirim ulang supaya klien meng-ACC versi ini.'
      : 'Isi wajib sudah lengkap. Kirim pratinjau ke klien untuk di-ACC.';
    case 'revisi': return `Klien minta ${aksi.jumlah || ''} revisi. Kerjakan, lalu kirim ulang pratinjau.`;
    case 'tunggu_acc': return 'Pratinjau sudah dikirim. Menunggu ACC klien.';
    case 'terbitkan': return aksi.ulang ? 'Klien sudah ACC perubahan. Terbitkan supaya tamu melihat versi baru.' : 'Klien sudah ACC. Undangan siap terbit.';
    case 'salin': return 'Undangan sudah terbit dan tidak ada perubahan tertunda.';
  }
}

/* `penuh`: tombol selebar wadah (kartu progres HP). */
export function TombolAksi({ aksi, projectId, linkPublik, penuh }: Props & { penuh?: boolean }) {
  const ke = (tab: string) => `/dasbor/undangan/${projectId}?tab=${tab}`;
  const lebar = penuh ? 'w-full' : '';
  const tautan = (href: string, ikon: React.ReactNode, label: string, garis = false) => (
    <Button asChild variant={garis ? 'outline' : 'default'} className={cn(TOMBOL, lebar, garis && 'bg-card')}>
      <Link href={href}>{ikon}{label}</Link>
    </Button>
  );

  switch (aksi.jenis) {
    case 'arsip':
      return null;
    case 'lunas':
      return (
        <Konfirmasi
          action={tandaiLunas.bind(null, projectId)}
          label="Tandai lunas"
          centang
          className={lebar}
          judul="Tandai order lunas?"
          teks="Pastikan pembayaran sudah masuk ke rekening."
          labelYa="Ya, lunas"
        />
      );
    case 'lengkapi':
      return aksi.langkah === 'mempelai'
        ? tautan(ke('mempelai'), null, 'Isi nama mempelai')
        : tautan(ke('acara'), <Plus aria-hidden="true" />, 'Tambah sesi');
    case 'kirim_pratinjau':
      return (
        <FormNatif action={`/dasbor/undangan/${projectId}/kirim-pratinjau`} className={lebar}>
          <TombolNatif className={cn(buttonVariants(), TOMBOL, lebar)}>
            <Send aria-hidden="true" />
            {aksi.ulang ? 'Kirim ulang pratinjau' : 'Kirim pratinjau ke klien'}
          </TombolNatif>
        </FormNatif>
      );
    case 'revisi':
      return tautan(ke('persetujuan'), <MessageCircle aria-hidden="true" />, 'Lihat revisi');
    case 'tunggu_acc':
      return tautan(ke('persetujuan'), <Eye aria-hidden="true" />, 'Pratinjau & ACC', true);
    case 'terbitkan':
      return (
        <Konfirmasi
          action={terbitkanUndangan.bind(null, projectId, false)}
          label={aksi.ulang ? 'Terbitkan perubahan' : 'Terbitkan'}
          className={lebar}
          judul={aksi.ulang ? 'Terbitkan perubahan?' : 'Terbitkan undangan?'}
          teks="Tamu langsung melihat versi ini lewat link undangan."
          labelYa="Terbitkan"
        />
      );
    case 'salin':
      return linkPublik ? <SalinTautan teks={linkPublik} className={lebar}><Copy aria-hidden="true" />Salin link</SalinTautan> : null;
  }
}

/* Darurat: semua syarat lain lengkap, hanya ACC yang kurang. */
export function TerbitTanpaAcc({ projectId, keadaan, aksi, className }: Props & { className?: string }) {
  if (!bolehTanpaAcc(keadaan) || aksi.jenis === 'terbitkan') return null;
  return (
    <Konfirmasi
      action={terbitkanUndangan.bind(null, projectId, true)}
      label="Terbitkan tanpa ACC"
      variant="outline"
      className={className}
      judul="Terbitkan tanpa ACC klien?"
      teks="Hanya untuk keadaan darurat. Admin dianggap menyetujui atas nama klien, dan tamu langsung melihat versi ini."
      labelYa="Tetap terbitkan"
    />
  );
}
