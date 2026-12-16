import type { Revisi } from '@/lib/revisi';
import { selesaikanRevisi } from '@/lib/revisi';
import { FormNatif, TombolNatif, TombolKirim } from '../../_ui/klien';
import { Kotak, Judul } from './ui';
import { waktuLengkap } from './format';
import TautanSalin from './TautanSalin';
import { tautanWa, pesanPratinjauKlien } from '@/lib/pesan-wa';

const LABEL: Record<string, string> = {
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

        <div style={{ background: '#F4F7FB', border: '1px solid #D8E2F0', borderRadius: 12, padding: 14, marginBottom: 14 }}>
          <div style={{ fontSize: 11, letterSpacing: '.1em', color: '#2C5FA8', marginBottom: 6 }}>
            KLIEN BELUM PUNYA AKUN
          </div>
          <p style={{ fontSize: 12.8, color: '#3b4a63', margin: '0 0 10px', lineHeight: 1.7 }}>
            Fitur klien di bot (<code>/rekap</code>, <code>/link</code>, <code>/pratinjau</code>,{' '}
            <code>/notif</code>) butuh identitas Telegram. Buat kode, kirim ke klien, lalu klien
            menjalankan <code>/mulai KODE</code> di bot. Kode hanya berlaku sekali.
          </p>

          {kodeKlien ? (
            <div style={{ background: '#FCEBC9', border: '1px solid #E8D39A', borderRadius: 10, padding: 12, marginBottom: 10 }}>
              <div style={{ fontSize: 10.5, letterSpacing: '.1em', color: '#8A5B14' }}>KODE · HANYA TAMPIL SEKALI</div>
              <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '.12em', fontVariantNumeric: 'tabular-nums' }}>
                {kodeKlien}
              </div>
              <p style={{ fontSize: 12.5, color: '#8A5B14', margin: '6px 0 0' }}>
                Klien menjalankan <code>/mulai {kodeKlien}</code>
              </p>
            </div>
          ) : (
            <p style={{ fontSize: 12.5, color: '#8B98B0', margin: '0 0 10px' }}>
              {kodeAktif ? 'Ada kode aktif yang belum dipakai. Membuat kode baru mematikan kode lama.' : 'Belum ada kode aktif.'}
            </p>
          )}

          <FormNatif action={`/dasbor/undangan/${id}/kode-klien`}>
            <TombolNatif kelas="ds-tombol-gelap">
              {kodeKlien || kodeAktif ? 'Buat kode baru' : 'Buat kode undangan klien'}
            </TombolNatif>
          </FormNatif>
        </div>

        {tautanPratinjau ? (
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <TautanSalin nilai={tautanPratinjau} label="Tautan pratinjau klien" />
            <a
              className="ds-tombol"
              style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
              href={tautanWa(klienWa, pesanPratinjauKlien(tautanPratinjau))}
              target="_blank"
              rel="noopener noreferrer"
            >
              Kirim lewat WA
            </a>
          </div>
        ) : (
          <p style={{ fontSize: 13, color: '#8B98B0', margin: 0 }}>
            Tautan pratinjau belum dibuat. Kirim pratinjau untuk membuatnya.
          </p>
        )}

        <FormNatif
          action="/api/pratinjau"
          style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 12, flexWrap: 'wrap' }}
        >
          {/* PUT tidak bisa dari form HTML; tombol ini memakai POST ke route terpisah. */}
          <input type="hidden" name="projectId" value={id} />
          <TombolNatif formAction={`/dasbor/undangan/${id}/kirim-pratinjau`}>
            {tautanPratinjau ? 'Kirim ulang pratinjau ke klien' : 'Kirim pratinjau ke klien'}
          </TombolNatif>
          <span style={{ fontSize: 12.5, color: '#8B98B0' }}>
            Terkirim otomatis ke Telegram bila klien sudah terhubung. Selain itu, kirim tautannya lewat WA.
          </span>
        </FormNatif>

        {galatKirim ? (
          <p role="alert" style={{ background: '#FDECEC', color: '#8A1F1F', padding: '9px 12px', borderRadius: 10, fontSize: 13, marginTop: 10 }}>
            {galatKirim}
          </p>
        ) : null}
      </Kotak>

      <Kotak>
        <Judul sub={terbuka.length > 0 ? `${terbuka.length} catatan belum selesai.` : 'Tidak ada catatan terbuka.'}>
          Catatan revisi klien
        </Judul>

        {revisi.length === 0 ? (
          <p style={{ fontSize: 13.5, color: '#8B98B0' }}>Belum ada catatan dari klien.</p>
        ) : (
          <div style={{ display: 'grid', gap: 10 }}>
            {revisi.map((r) => (
              <div
                key={r.id}
                style={{
                  border: '1px solid #F0F1F6', borderRadius: 12, padding: 12,
                  background: r.status === 'selesai' ? '#FAFAFA' : '#fff',
                  opacity: r.status === 'selesai' ? 0.6 : 1,
                }}
              >
                <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 13 }}>{LABEL[r.bagian] || r.bagian}</strong>
                  <span style={{ fontSize: 11.5, color: '#8B98B0' }}>{waktuLengkap(r.dibuatPada)}</span>
                  {r.status === 'selesai' ? (
                    <span style={{ fontSize: 11, background: '#D5EBDD', color: '#1B7A4B', padding: '2px 7px', borderRadius: 999 }}>
                      selesai
                    </span>
                  ) : null}
                </div>
                <p style={{ fontSize: 13.5, margin: '6px 0 8px', whiteSpace: 'pre-wrap' }}>{r.catatan}</p>
                {r.status === 'terbuka' ? (
                  <form action={selesai}>
                    <input type="hidden" name="revisiId" value={r.id} />
                    <TombolKirim kelas="ds-tombol-garis">Tandai selesai</TombolKirim>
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
