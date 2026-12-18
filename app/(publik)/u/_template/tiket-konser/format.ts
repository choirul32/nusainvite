/* Fungsi murni untuk template Tiket Konser: format tanggal/jam, ICS kalender, dan
   penyusun teks kecil. Tanpa React supaya ringan dan mudah diuji. */

const BULAN = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];

type Waktu = { mulai: string; zona: string };

function keDate(iso: string): Date {
  return new Date(String(iso).trim().replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00'));
}

/** Bagian tanggal/jam di zona sesi. null bila tanggalnya tidak terbaca. */
export function bagianWaktu(s: Waktu): { th: string; bl: number; tg: string; jam: string; mnt: string } | null {
  const d = keDate(s.mulai);
  if (Number.isNaN(d.getTime())) return null;
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: s.zona || 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(d).map((x) => [x.type, x.value]),
  );
  return { th: p.year, bl: Number(p.month), tg: p.day, jam: p.hour, mnt: p.minute };
}

/** "20.12.26" */
export function tanggalTitik(s: Waktu | undefined): string {
  const b = s && bagianWaktu(s);
  return b ? `${b.tg}.${String(b.bl).padStart(2, '0')}.${b.th.slice(2)}` : '—';
}

/** "20 DES 26" */
export function tanggalPendek(s: Waktu | undefined): string {
  const b = s && bagianWaktu(s);
  return b ? `${Number(b.tg)} ${BULAN[b.bl - 1]} ${b.th.slice(2)}` : '—';
}

/** "08:00" */
export function jamKolon(s: Waktu | undefined): string {
  const b = s && bagianWaktu(s);
  return b ? `${b.jam}:${b.mnt}` : '—';
}

/** "08.00" */
export function jamTitik(s: Waktu | undefined): string {
  const b = s && bagianWaktu(s);
  return b ? `${b.jam}.${b.mnt}` : '';
}

export function tahunSesi(s: Waktu | undefined): string {
  return (s && bagianWaktu(s)?.th) || '';
}

/** "Minggu, 20 Desember 2026" */
export function tanggalPanjang(s: Waktu): string {
  const d = keDate(s.mulai);
  if (Number.isNaN(d.getTime())) return s.mulai;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: s.zona || 'Asia/Jakarta',
  }).format(d);
}

export function labelZona(zona: string): string {
  if (zona === 'Asia/Makassar') return 'WITA';
  if (zona === 'Asia/Jayapura') return 'WIT';
  return 'WIB';
}

function utc(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function esc(t: string): string {
  return t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Isi berkas .ics untuk satu sesi. Data dasbor tidak punya jam selesai, jadi selesai = mulai + 2 jam. */
export function buatIcs(judul: string, mulaiIso: string, lokasi: string, deskripsi: string): string {
  const mulai = keDate(mulaiIso);
  if (Number.isNaN(mulai.getTime())) return '';
  const selesai = new Date(mulai.getTime() + 2 * 3_600_000);
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nusainvite//Tiket Konser//ID', 'BEGIN:VEVENT',
    `UID:${utc(mulai)}-${esc(judul).replace(/\W+/g, '').slice(0, 24)}@nusainvite`,
    `DTSTAMP:${utc(new Date())}`,
    `SUMMARY:${esc(judul)}`, `DTSTART:${utc(mulai)}`, `DTEND:${utc(selesai)}`,
    `LOCATION:${esc(lokasi)}`, `DESCRIPTION:${esc(deskripsi)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
}

/** Pecah catatan dress code ("Batik / earth tone") menjadi maksimal 3 label swatch. */
export function pecahDresscode(teks: string): string[] {
  return teks
    .split(/[,/·+&;\n]|\bdan\b/i)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 3);
}

export const LABEL_BABAK = ['Opening Night', 'First Duet', 'The Proposal'];

/** Kode panjang di stub tiket: VIP-20122026-RAISA-DIMAS-ADMIT-ONE */
export function kodeStub(nama1: string, nama2: string, s: Waktu | undefined): string {
  const b = s && bagianWaktu(s);
  const tgl = b ? `${b.tg}${String(b.bl).padStart(2, '0')}${b.th}` : 'TOUR';
  const bersih = (n: string) => n.toUpperCase().replace(/[^A-Z0-9]+/g, '').slice(0, 10) || 'MEMPELAI';
  return `VIP-${tgl}-${bersih(nama1)}-${bersih(nama2)}-ADMIT-ONE`;
}

/** Status awal stempel check-in dari jawaban RSVP yang sudah tersimpan. */
export function awalCek(sesi: { jawaban: { status: 'hadir' | 'tidak' } | null }[]): 'hadir' | 'tidak' | null {
  const j = sesi.map((s) => s.jawaban?.status).filter(Boolean);
  if (j.length === 0) return null;
  return j.includes('hadir') ? 'hadir' : 'tidak';
}

/** Angka semu deterministik 0..1 (server dan klien sama, tanpa Math.random saat render). */
export function acak(i: number, k = 0): number {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return Math.round((x - Math.floor(x)) * 1e4) / 1e4;
}

export const WARNA_BABAK: Record<string, string> = {
  'tk-sec-tiket': '#ffb43a',
  'tk-sec-mempelai': '#ff5c86',
  'tk-sec-jadwal': '#8a5cff',
  'tk-sec-kisah': '#ff8a3a',
  'tk-sec-hadiah': '#4aa8ff',
  'tk-sec-rsvp': '#ff4fa3',
};

export const SWATCH = [
  { bg: '#162e58', fg: '', sw: '#4a7ad8' },
  { bg: '#d9a036', fg: '#141622', sw: '#ffc85a' },
  { bg: '#e8dcc8', fg: '#141622', sw: '#fff1d6' },
];
