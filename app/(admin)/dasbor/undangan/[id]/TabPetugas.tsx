import { cn } from '@/components/utils';
import { buttonVariants } from '@/components/ui/button';
import TautanSalin from './TautanSalin';
import { FormNatif, TombolNatif } from '../../_ui/klien';
import { Konfirmasi } from '../../_beranda/aksi';
import { TOMBOL } from '../../_beranda/gaya';
import { INPUT, LABEL, KET, ITEM, Kotak, Judul } from './ui';

type Petugas = { id: string; nama: string; token: string; dasarUrl: string; slug: string | null };

/* Tab "Petugas": link akses per orang. Petugas tidak punya akun; link yang dicabut
   langsung mati. Petugas memilih sesi, memindai QR, dan check-in tercatat. */
export default function TabPetugas({ id, petugas }: { id: number; petugas: Petugas[] }) {
  return (
    <>
      <Kotak>
        <Judul sub="Bagikan satu link per petugas. Link hanya bisa check-in di acara ini, tanpa akun dan tanpa aplikasi.">
          Petugas check-in ({petugas.length})
        </Judul>

        {petugas.length === 0 ? (
          <p className={KET}>Belum ada petugas. Buat link di bawah untuk orang pertama.</p>
        ) : (
          <div className="grid gap-3">
            {petugas.map((p) => (
              <div key={p.id} className={ITEM}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <b className="text-sm">{p.nama}</b>
                  <Konfirmasi
                    action={`/dasbor/undangan/${id}/petugas`}
                    label="Cabut"
                    judul={`Cabut link ${p.nama}?`}
                    teks="Link yang sudah dibagikan langsung tidak berlaku."
                    labelYa="Cabut"
                    variant="destructive"
                  >
                    <input type="hidden" name="aksi" value="cabut" />
                    <input type="hidden" name="id" value={p.id} />
                  </Konfirmasi>
                </div>
                <TautanSalin nilai={`${p.dasarUrl}/${p.slug ? `${p.slug}/` : ''}s/${p.token}`} label={`Link check-in ${p.nama}`} />
              </div>
            ))}
          </div>
        )}
      </Kotak>

      <Kotak>
        <Judul sub="Nama ini yang muncul di rekap check-in dan di halaman petugas.">Tambah petugas</Judul>
        <FormNatif action={`/dasbor/undangan/${id}/petugas`} className="grid max-w-sm gap-3">
          <input type="hidden" name="aksi" value="tambah" />
          <div>
            <label htmlFor="nama-petugas" className={LABEL}>Nama petugas</label>
            <input id="nama-petugas" name="nama" required maxLength={80} placeholder="Mis. Rio (penerima tamu)" className={INPUT} />
          </div>
          <TombolNatif className={buttonVariants({ variant: 'default', className: cn(TOMBOL, 'justify-self-start') })}>Buat link check-in</TombolNatif>
        </FormNatif>
        <p className={`${KET} mt-3`}>
          Tidak perlu ID Telegram. Kalau petugas kehilangan HP-nya, cabut link lalu buat baru.
        </p>
      </Kotak>
    </>
  );
}
