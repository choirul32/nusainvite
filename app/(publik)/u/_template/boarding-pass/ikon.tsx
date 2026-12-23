import type { Sesi } from '@/lib/undangan';

/* Ikon dan pembuat berkas kalender Boarding Pass. Tidak menyentuh state undangan. */

export const IkonPesawatIsi = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M22 12c0-.9-.8-1.5-2-1.5h-5L9.5 2h-2l2.7 8.5H5.5L3.8 8H2.3l1.2 4-1.2 4h1.5l1.7-2.5h4.7L7.5 22h2l5.5-8.5h5c1.2 0 2-.6 2-1.5z" />
  </svg>
);

export const IkonKalender = () => (
  <svg className="lv-ikon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 11h18" />
  </svg>
);

export const IkonPin = () => (
  <svg className="lv-ikon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <path d="M12 21s-7-6.5-7-12a7 7 0 1 1 14 0c0 5.5-7 12-7 12z" /><circle cx="12" cy="9" r="2.4" />
  </svg>
);

export function sisaWaktu(mulai?: string): number {
  if (!mulai) return 0;
  return new Date(mulai).getTime() - Date.now();
}

export function unduhKalender(nama: string, sesi: Sesi[]) {
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = (t: string) => t.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const baris = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nusainvite//ID', 'CALSCALE:GREGORIAN'];
  for (const s of sesi) {
    const awal = new Date(s.mulai);
    if (Number.isNaN(awal.getTime())) continue;
    const akhir = new Date(awal.getTime() + 3 * 3_600_000);
    baris.push(
      'BEGIN:VEVENT',
      `UID:${s.id}@nusainvite`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(awal)}`,
      `DTEND:${fmt(akhir)}`,
      `SUMMARY:${esc(`${s.nama} — ${nama}`)}`,
      `LOCATION:${esc(s.lokasi || '')}`,
      'END:VEVENT',
    );
  }
  baris.push('END:VCALENDAR');
  const url = URL.createObjectURL(new Blob([baris.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'undangan.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
