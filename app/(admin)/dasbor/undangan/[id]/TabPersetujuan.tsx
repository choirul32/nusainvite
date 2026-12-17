import type { Revisi } from '@/lib/revisi';
import { selesaikanRevisi } from '@/lib/revisi';
import { MessageCircle } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/components/utils';
import { FormNatif, TombolNatif, TombolKirim } from '../../_ui/klien';
import { TOMBOL } from '../../_beranda/gaya';
import { KET, ITEM, Kotak, Judul, Catatan } from './ui';
import { waktuLengkap } from './format';
import TautanSalin from './TautanSalin';
import { tautanWa, pesanPratinjauKlien } from '@/lib/pesan-wa';

/* Gaya potongan perintah bot. */
const KODE = 'rounded bg-muted px-1 py-0.5 font-mono text-[0.9em] text-foreground';

const BAGIAN: Record<string, string> = {
  mempelai: 'Mempelai & foto',
  acara: 'Acara & sesi',
  galeri: 'Galeri',
  amplop: 'Amplop digital',
  musik: 'Musik',
  teks: 'Teks & kutipan',
  template: 'Template',
};

/* Tab "Persetujuan": kirim pratinjau ke klien, kirim ulang setelah revisi,
   dan daftar catatan revisi per bagian yang bisa dicentang selesai. */
export default function TabPersetujuan({
  id,
  tautanPratinjau,
  klienWa = '',
  revisi,
  galatKirim,
  kodeKlien,
  kodeAktif,
}: {
  id: number;
  tautanPratinjau: string | null;
  klienWa?: string;
  revisi: Revisi[];
  galatKirim?: string;
  /* Kode hanya ditampilkan sekali (setelah dibuat); database menyimpan hash-nya saja. */
  kodeKlien?: string;
  kodeAktif: boolean;
}) {
  const terbuka = revisi.filter((r) => r.status === 'terbuka');

  async function selesai(f: FormData) {
    'use server';
    const { sesiAdminBaru } = await import('@/lib/admin-sekarang');
    const s = await sesiAdminBaru();
    if (!s) return;
    await selesaikanRevisi(s.db, id, String(f.get('revisiId') || ''));
    const { revalidatePath } = await import('next/cache');
    revalidatePath(`/dasbor/undangan/${id}`);
  }

  return (
    <>
      <Kotak>
        <Judul sub="Klien membuka tautan ini tanpa akun, memeriksa undangan, lalu menyetujui atau menulis catatan revisi per bagian.">
          Pratinjau klien
        </Judul>

        <div className="mb-4 rounded-lg border bg-info-latar/50 p-4">
          <h3 className="mb-1.5 text-sm font-semibold text-info">Klien belum punya akun</h3>
          <p className="mb-3 text-[13px] leading-relaxed text-muted-foreground">
            Fitur klien di bot (<code className={KODE}>/rekap</code>, <code className={KODE}>/link</code>,{' '}
            <code className={KODE}>/pratinjau</code>, <code className={KODE}>/notif</code>) butuh identitas Telegram.
            Buat kode, kirim ke klien, lalu klien menjalankan <code className={KODE}>/mulai KODE</code> di bot.
            Kode hanya berlaku sekali.
          </p>

          {kodeKlien ? (
            <div className="mb-3 rounded-lg bg-peringatan-latar p-3 text-peringatan">
              <div className="text-xs font-medium">Kode, hanya tampil sekali</div>
              <div className="text-2xl font-extrabold tracking-widest tabular-nums">{kodeKlien}</div>
              <p className="mt-1.5 text-[13px]">
                Klien menjalankan <code className={KODE}>/mulai {kodeKlien}</code>
              </p>
            </div>
          ) : (
            <p className={cn(KET, 'mb-3')}>
              {kodeAktif ? 'Ada kode aktif yang belum dipakai. Membuat kode baru mematikan kode lama.' : 'Belum ada kode aktif.'}
            </p>
          )}

          <FormNatif action={`/dasbor/undangan/${id}/kode-klien`}>
            <TombolNatif className={buttonVariants({ variant: 'outline', className: cn(TOMBOL, 'bg-card') })}>
              {kodeKlien || kodeAktif ? 'Buat kode baru' : 'Buat kode undangan klien'}
            </TombolNatif>
          </FormNatif>
        </div>

        {tautanPratinjau ? (
          <div className="flex flex-wrap items-center gap-3">
            <TautanSalin nilai={tautanPratinjau} label="Tautan pratinjau klien" />
            <Button asChild className={TOMBOL}>
              <a href={tautanWa(klienWa, pesanPratinjauKlien(tautanPratinjau))} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" />
                Kirim lewat WA
              </a>
            </Button>
          </div>
        ) : (
          <p className={KET}>Tautan pratinjau belum dibuat. Kirim pratinjau untuk membuatnya.</p>
        )}

        <FormNatif action="/api/pratinjau" className="mt-3 flex flex-wrap items-center gap-3">
          {/* PUT tidak bisa dari form HTML; tombol ini memakai POST ke route terpisah. */}
          <input type="hidden" name="projectId" value={id} />
          <TombolNatif
            formAction={`/dasbor/undangan/${id}/kirim-pratinjau`}
            className={buttonVariants({ variant: tautanPratinjau ? 'outline' : 'default', className: cn(TOMBOL, tautanPratinjau && 'bg-card') })}
          >
            {tautanPratinjau ? 'Kirim ulang pratinjau ke klien' : 'Kirim pratinjau ke klien'}
          </TombolNatif>
          <span className={cn(KET, 'min-w-0 flex-1 basis-60')}>
            Terkirim otomatis ke Telegram bila klien sudah terhubung. Selain itu, kirim tautannya lewat WA.
          </span>
        </FormNatif>

        {galatKirim ? <Catatan nada="bahaya" className="mt-3"><span role="alert">{galatKirim}</span></Catatan> : null}
      </Kotak>

      <Kotak>
        <Judul sub={terbuka.length > 0 ? `${terbuka.length} catatan belum selesai.` : 'Tidak ada catatan terbuka.'}>
          Catatan revisi klien
        </Judul>

        {revisi.length === 0 ? (
          <p className={KET}>Belum ada catatan dari klien.</p>
        ) : (
          <div className="grid gap-3">
            {revisi.map((r) => (
              <div key={r.id} className={cn(ITEM, r.status === 'selesai' && 'opacity-60')}>
                <div className="flex flex-wrap items-baseline gap-2">
                  <strong className="text-sm">{BAGIAN[r.bagian] || r.bagian}</strong>
                  <span className="text-xs text-muted-foreground">{waktuLengkap(r.dibuatPada)}</span>
                  {r.status === 'selesai' ? (
                    <span className="rounded-full bg-sukses-latar px-2 py-0.5 text-xs font-medium text-sukses">selesai</span>
                  ) : null}
                </div>
                <p className="mt-1.5 mb-3 text-sm whitespace-pre-wrap">{r.catatan}</p>
                {r.status === 'terbuka' ? (
                  <form action={selesai}>
                    <input type="hidden" name="revisiId" value={r.id} />
                    <TombolKirim className={buttonVariants({ variant: 'outline', className: cn(TOMBOL, 'bg-card') })}>Tandai selesai</TombolKirim>
                  </form>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </Kotak>
    </>
  );
}
