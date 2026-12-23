import type { Ucapan } from '@/lib/ucapan';
import Lukisan from '@/components/Lukisan';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/components/utils';
import { ubahUcapan } from './aksi';
import { TombolKirim } from '../../_ui/klien';
import { Konfirmasi } from '../../_beranda/aksi';
import { TOMBOL } from '../../_beranda/gaya';
import { ITEM, KET, Kotak, Judul } from './ui';
import { waktuLengkap } from './format';

/* Tab "Ucapan": semua ucapan tamu, termasuk yang disembunyikan. Ucapan langsung tampil
   di halaman tamu; tombol di sini untuk menyembunyikan (mis. spam) atau menghapus. */
export default function TabUcapan({ id, ucapan }: { id: number; ucapan: Ucapan[] }) {
  const tampil = ucapan.filter((u) => !u.hidden).length;

  return (
    <Kotak>
      <Judul sub={`${tampil} tampil di undangan, ${ucapan.length - tampil} disembunyikan. Ucapan terbaru di atas.`}>
        Buku ucapan
      </Judul>

      {ucapan.length === 0 ? (
        <p className={KET}>
          Belum ada ucapan. Ucapan tamu muncul di sini otomatis setelah undangan terbit.
        </p>
      ) : (
        <div className="grid gap-3">
          {ucapan.map((u) => (
            <div key={u.id} className={cn(ITEM, u.hidden && 'opacity-65')}>
              <div className="flex flex-wrap items-baseline gap-2">
                <strong className="text-sm">{u.nama}</strong>
                <span className="text-xs text-muted-foreground">{waktuLengkap(u.dibuatPada)}</span>
                {u.hidden ? (
                  <span className="rounded-full bg-netral-latar px-2 py-0.5 text-xs font-medium text-netral">disembunyikan</span>
                ) : null}
              </div>
              <p className="mt-1.5 mb-3 text-sm leading-relaxed whitespace-pre-wrap">{u.pesan}</p>
              {u.lukisan ? <Lukisan teks={u.lukisan} label={`Lukisan dari ${u.nama}`} className="mb-3 block w-48 max-w-full rounded border bg-white" /> : null}
              <div className="flex flex-wrap gap-2">
                <form action={ubahUcapan.bind(null, id)}>
                  <input type="hidden" name="ucapanId" value={u.id} />
                  <input type="hidden" name="aksi" value={u.hidden ? 'tampilkan' : 'sembunyikan'} />
                  <TombolKirim className={buttonVariants({ variant: 'outline', className: cn(TOMBOL, 'bg-card') })}>
                    {u.hidden ? 'Tampilkan' : 'Sembunyikan'}
                  </TombolKirim>
                </form>
                <Konfirmasi
                  action={ubahUcapan.bind(null, id)}
                  label="Hapus permanen"
                  judul="Hapus ucapan ini?"
                  teks={`Ucapan dari ${u.nama} dihapus permanen dan tidak bisa dikembalikan.`}
                  labelYa="Hapus"
                  variant="destructive"
                >
                  <input type="hidden" name="ucapanId" value={u.id} />
                  <input type="hidden" name="aksi" value="hapus" />
                </Konfirmasi>
              </div>
            </div>
          ))}
        </div>
      )}
    </Kotak>
  );
}
