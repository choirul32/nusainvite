import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { formatWaktu } from '../../../../../lib/waktu.ts';
import { contohProps, MUSIK_DEMO } from '../contoh.ts';

/* Data demo publik (/demo/boarding-pass). Foto contoh dipinjam dari demo Tiket Konser.
   `pratinjau: true` + tanpa aksi form: RSVP hanya disimulasikan di peramban. */
const MULAI = ['2027-06-20T01:00:00Z', '2027-06-20T04:00:00Z'];
const FOTO: Record<string, string> = { sampul: 'galeri-2', m1: 'wanita', m2: 'pria' };

export function propsDemoBoarding(): UndanganProps {
  const p = contohProps({ tamu: true, lengkap: true });
  return {
    ...p,
    acara: {
      ...p.acara,
      qrisPath: '',
      galeri: ['1', '2', '3', '4'],
      galeriKeterangan: ['Museum pertama kita', 'Tertawa di Jalan Asia Afrika', 'Janji', 'Kota yang sama'],
    },
    sesi: p.sesi.map((s, i) => ({ ...s, mulai: MULAI[i], waktuTeks: formatWaktu(MULAI[i], s.zona), jawaban: null })),
    tamu: p.tamu && { ...p.tamu, qrUrl: null },
    aksiRsvp: null,
    aksiUcapan: null,
    pratinjau: true,
    tautan: {
      ...p.tautan,
      qr: null,
      musik: MUSIK_DEMO,
      foto: (slot, n) => `/tiket-konser/foto/${n == null ? FOTO[slot] ?? slot : `galeri-${n + 1}`}.webp`,
    },
  };
}
