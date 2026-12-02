import fs from 'node:fs';
import path from 'node:path';
import { getDb, dbSiap } from '@/lib/db';
import { daftarCadangan } from '@/lib/status';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Status layanan · Nusainvite',
  robots: { index: false, follow: false },
};

function bacaBuild(): string {
  try {
    return fs.readFileSync(path.join(process.cwd(), '.next', 'BUILD_ID'), 'utf8').trim();
  } catch {
    return 'dev';
  }
}

export default async function HalamanStatus() {
  const build = bacaBuild();
  const sekarang = new Date();
  let sehat = false;
  let jumlah: { proyek: number; tamu: number; rsvp: number } | null = null;
  let migrasiTerakhir: string | null = null;

  if (dbSiap()) {
    try {
      const db = await getDb();
      const [r] = await db.query<{ proyek: string; tamu: string; rsvp: string }>(
        `select (select count(*) from projects)::text proyek,
                (select count(*) from guests where dihapus_pada is null)::text tamu,
                (select count(*) from rsvp)::text rsvp`,
      );
      jumlah = { proyek: Number(r.proyek), tamu: Number(r.tamu), rsvp: Number(r.rsvp) };
      const [m] = await db.query<{ nama: string; diterapkan: string }>(
        `select nama, diterapkan::text from schema_migrations order by nama desc limit 1`,
      ).catch(() => []);
      migrasiTerakhir = m ? `${m.nama} · ${m.diterapkan.slice(0, 16)}` : null;
      sehat = true;
    } catch {
      sehat = false;
    }
  }

  const cadangan = daftarCadangan();

  const Baris = ({ label, nilai }: { label: string; nilai: string }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '9px 0', borderBottom: '1px solid #E4E0D6' }}>
      <span style={{ color: '#4B5670', fontSize: 13 }}>{label}</span>
      <span style={{ fontWeight: 700, fontSize: 13, textAlign: 'right' }}>{nilai}</span>
    </div>
  );

  return (
    <main className="nx-wrap" style={{ paddingBottom: 32 }}>
      <div className="nx-head" style={{ marginBottom: 12 }}>
        <div className="nx-eyebrow">STATUS LAYANAN</div>
        <div className="nx-title" style={{ fontSize: 24, marginTop: 8 }}>
          {sehat ? 'Semua sistem normal' : 'Database tidak terjangkau'}
        </div>
        <div className="nx-sub" style={{ marginTop: 6 }}>
          Diperiksa {sekarang.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB
        </div>
      </div>

      <div className="nx-card" style={{ padding: 14 }}>
        <Baris label="Web" nilai="aktif" />
        <Baris label="Database" nilai={sehat ? 'terhubung' : 'gagal'} />
        <Baris label="Versi build" nilai={build} />
        <Baris label="Migrasi terakhir" nilai={migrasiTerakhir || 'belum tercatat'} />
        {jumlah && <Baris label="Acara · tamu · RSVP" nilai={`${jumlah.proyek} · ${jumlah.tamu} · ${jumlah.rsvp}`} />}
        <Baris label="Cadangan terakhir" nilai={cadangan ? `${cadangan.berkas} (${cadangan.ukuran})` : 'belum ada'} />
      </div>

      <p className="nx-field-help" style={{ marginTop: 12 }}>
        Halaman ini hanya menampilkan angka agregat — tidak ada nama tamu atau tautan undangan.
        Bila kamu melihat &ldquo;gagal&rdquo; di sini, kirim tangkapan layar ke admin.
      </p>
    </main>
  );
}
