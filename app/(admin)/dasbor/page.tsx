import Link from 'next/link';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { buktiMasuk, daftarAcaraDasbor, susunTugas, labelH, type Tugas } from '@/lib/acara-dasbor';
import { ALASAN_TOLAK, rupiah } from '@/lib/jualan';
import { lunasiPesanan, tolakBuktiPesanan, terbitkanDariBeranda } from './pesanan/aksi';
import { Konfirmasi, TolakBukti, FotoBukti } from './_ui/klien';
import { Chip, ChipStatus, namaPasangan, tanggalPendek } from './_ui/komponen';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Beranda — Dashboard' };

/* Beranda: daftar "Perlu dikerjakan" urut paling mendesak, satu aksi per kartu.
   Angka ringkasan dikecilkan di bawah. */
export default async function Beranda() {
  const s = await sesiAdminBaru();
  if (!s) return null;
  const sekarang = new Date();
  const [bukti, acara] = await Promise.all([buktiMasuk(s.db), daftarAcaraDasbor(s.db, sekarang)]);
  const tugas = susunTugas(bukti, acara, sekarang);
  const aktif = acara.filter((a) => a.kelompok === 'aktif');

  return (
    <>
      <div className="ds-judul">
        <h1>Perlu dikerjakan</h1>
        <Link href="/dasbor/undangan/baru" className="ds-tombol ds-tombol-garis">+ Acara</Link>
      </div>

      {tugas.length === 0 ? (
        <p className="ds-kosong">Semua beres. Tidak ada bukti, revisi, atau acara yang perlu ditindak.</p>
      ) : (
        <div className="ds-daftar">
          {tugas.map((t) => <KartuTugas key={kunci(t)} t={t} />)}
        </div>
      )}

      <h2 className="ds-bagian">Ringkasan</h2>
      <div className="ds-angka">
        <div><small>Acara aktif</small><b>{aktif.length}</b></div>
        <div><small>Terbit</small><b>{aktif.filter((a) => a.status === 'terbit').length}</b></div>
        <div><small>Menunggu ACC</small><b>{aktif.filter((a) => a.status === 'menunggu_acc').length}</b></div>
        <div><small>Belum lunas</small><b>{aktif.filter((a) => !a.lunas).length}</b></div>
      </div>
    </>
  );
}

const kunci = (t: Tugas) => (t.jenis === 'bukti' ? `b-${t.bukti.kode}` : `${t.jenis}-${t.acara.projectId}`);

function KartuTugas({ t }: { t: Tugas }) {
  if (t.jenis === 'bukti') {
    const b = t.bukti;
    return (
      <article className="ds-kartu ds-tugas ds-tugas-bukti">
        <div className="ds-bukti">
          <FotoBukti src={`/dasbor/bukti/${encodeURIComponent(b.kode)}`} alt={`Bukti bayar ${b.kode}`} />
          <div style={{ minWidth: 0 }}>
            <Chip warna="merah">Bukti bayar masuk</Chip>
            <div className="ds-nominal" style={{ marginTop: 6 }}>{rupiah(b.harga)}</div>
            <p className="ds-ket">{b.kode} · {b.nama || '(tanpa nama)'}</p>
            <p className="ds-ket">{[b.templateNama, waktuLalu(b.dibuatPada)].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
        <div className="ds-aksi">
          <TolakBukti action={tolakBuktiPesanan.bind(null, b.kode, 'beranda')} kode={b.kode} alasan={ALASAN_TOLAK} />
          <Konfirmasi
            action={lunasiPesanan.bind(null, b.kode, 'beranda')}
            label="✓ Lunas"
            kelas="ds-tombol-hijau"
            judul={`Tandai ${b.kode} lunas?`}
            teks={`Pastikan ${rupiah(b.harga)} sudah masuk ke rekening. Acara dibuat dan klien diminta mengirim data lewat bot.`}
            labelYa="Ya, lunas"
          />
        </div>
      </article>
    );
  }

  const a = t.acara;
  const editor = (tab?: string) => `/dasbor/undangan/${a.projectId}${tab ? `?tab=${tab}` : ''}`;
  const tanggal = a.sesiBerikut || a.sesiPertama;
  const kepala = (
    <div className="ds-baris" style={{ justifyContent: 'space-between' }}>
      <h3>{namaPasangan(a)}</h3>
      <ChipStatus status={a.status} />
    </div>
  );
  const ket = tanggal ? <p className="ds-ket">{tanggalPendek(tanggal)}</p> : null;

  if (t.jenis === 'revisi') {
    return (
      <article className="ds-kartu ds-tugas ds-tugas-revisi">
        <Chip warna="kuning">Revisi dari klien</Chip>
        <div style={{ marginTop: 8 }}>{kepala}</div>
        <p className="ds-ket">{a.revisiTerbuka} catatan revisi belum dikerjakan.</p>
        <div className="ds-aksi">
          <Link href={editor('persetujuan')} className="ds-tombol ds-tombol-utama">Kerjakan revisi</Link>
        </div>
      </article>
    );
  }

  if (t.jenis === 'siap_terbit') {
    return (
      <article className="ds-kartu ds-tugas ds-tugas-siap_terbit">
        <Chip warna="hijau">Siap terbit</Chip>
        <div style={{ marginTop: 8 }}>{kepala}</div>
        {ket}
        <p className="ds-ket">Klien sudah menyetujui pratinjau.</p>
        <div className="ds-aksi">
          <Konfirmasi
            action={terbitkanDariBeranda.bind(null, a.projectId)}
            label="Terbitkan"
            judul={`Terbitkan ${namaPasangan(a)}?`}
            teks="Halaman undangan langsung bisa dibuka tamu lewat link."
            labelYa="Ya, terbitkan"
          />
        </div>
      </article>
    );
  }

  if (t.jenis === 'segera') {
    return (
      <article className="ds-kartu ds-tugas ds-tugas-segera">
        <Chip warna="biru">{labelH(t.h)}</Chip>
        <div style={{ marginTop: 8 }}>{kepala}</div>
        {ket}
        <div className="ds-aksi">
          <Link href={editor('tamu')} className="ds-tombol ds-tombol-garis">Cek tamu &amp; RSVP</Link>
        </div>
      </article>
    );
  }

  return (
    <article className="ds-kartu ds-tugas">
      <Chip>Data belum lengkap</Chip>
      <div style={{ marginTop: 8 }}>{kepala}</div>
      <p className="ds-ket">Kurang: {t.kurang.join(', ')}.</p>
      <div className="ds-aksi">
        <Link href={editor(t.kurang[0] === 'nama mempelai' ? 'mempelai' : 'acara')} className="ds-tombol ds-tombol-garis">
          Lengkapi
        </Link>
      </div>
    </article>
  );
}

function waktuLalu(iso: string): string {
  const menit = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (menit < 60) return `${menit} menit lalu`;
  const jam = Math.round(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  return `${Math.round(jam / 24)} hari lalu`;
}
