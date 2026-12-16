import { LANGKAH, type AcaraDasbor, type StatusAcara } from '@/lib/acara-dasbor';

/* Komponen dashboard tanpa interaksi (aman dipakai di server component).
   Gaya ada di ../dasbor.css. */

const STATUS: Record<StatusAcara, { label: string; kelas: string }> = {
  draf: { label: 'Draf', kelas: '' },
  menunggu_acc: { label: 'Menunggu ACC', kelas: 'ds-chip-kuning' },
  disetujui: { label: 'Disetujui', kelas: 'ds-chip-biru' },
  terbit: { label: 'Terbit', kelas: 'ds-chip-hijau' },
  arsip: { label: 'Arsip', kelas: '' },
};

export function Chip({ children, warna }: { children: React.ReactNode; warna?: 'hijau' | 'kuning' | 'merah' | 'biru' }) {
  return <span className={`ds-chip${warna ? ` ds-chip-${warna}` : ''}`}>{children}</span>;
}

export function ChipStatus({ status }: { status: StatusAcara }) {
  const s = STATUS[status];
  return <span className={`ds-chip ${s.kelas}`}>{s.label}</span>;
}

export function Progres({ acara }: { acara: AcaraDasbor }) {
  const n = acara.selesai.length;
  return (
    <div className="ds-progres">
      <div className="ds-progres-batang" aria-hidden="true">
        <i style={{ width: `${(n / LANGKAH.length) * 100}%` }} />
      </div>
      <span>{n}/{LANGKAH.length} langkah</span>
    </div>
  );
}

export const namaPasangan = (a: { nama1: string; nama2: string }) =>
  a.nama1 || a.nama2 ? `${a.nama1 || '…'} & ${a.nama2 || '…'}` : '(nama belum diisi)';

export function tanggalPendek(iso: string): string {
  return new Date(iso).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
}
