/* Data & aturan murni layar Tamu (R5), dipakai server dan klien. Sengaja tanpa 'use client'. */

export type TamuBaris = {
  id: string; nama: string; kategori: string; kuota: number; nomorMeja: string; hp: string;
  dibuka: boolean; dikirim: boolean; diingatkan: boolean; rsvp: 'hadir' | 'tidak' | null; jumlahHadir: number;
  /** "10 Des" atau '' (dibentuk di server). */
  dikirimTgl: string; diingatkanTgl: string;
  link: string; waUndang: string; waIngat: string;
};

export const SARING = [
  { nilai: 'semua', label: 'Semua', cocok: () => true },
  { nilai: 'belum-kirim', label: 'Belum dikirim', cocok: (t: TamuBaris) => !t.dikirim },
  { nilai: 'belum-rsvp', label: 'Belum RSVP', cocok: (t: TamuBaris) => t.rsvp === null },
  { nilai: 'hadir', label: 'Hadir', cocok: (t: TamuBaris) => t.rsvp === 'hadir' },
  { nilai: 'tidak', label: 'Tidak hadir', cocok: (t: TamuBaris) => t.rsvp === 'tidak' },
] as const;
export type Saring = (typeof SARING)[number]['nilai'];

export type Kolom = 'nama' | 'meja' | 'rsvp' | 'wa';
export type Urutan = { kolom: Kolom; naik: boolean };

const PERINGKAT_RSVP = { hadir: 0, tidak: 1 } as const;
const kunci: Record<Kolom, (t: TamuBaris) => string | number> = {
  nama: (t) => t.nama.toLowerCase(),
  /* Meja kosong selalu di bawah; "Meja 10" setelah "Meja 9" lewat localeCompare numeric. */
  meja: (t) => t.nomorMeja || '￿',
  rsvp: (t) => (t.rsvp ? PERINGKAT_RSVP[t.rsvp] : 2),
  wa: (t) => (t.dikirim ? (t.diingatkan ? 2 : 1) : 0),
};

export function urutkan(daftar: TamuBaris[], u: Urutan): TamuBaris[] {
  const k = kunci[u.kolom];
  return [...daftar].sort((a, b) => {
    const x = k(a), y = k(b);
    const beda = typeof x === 'number' && typeof y === 'number'
      ? x - y
      : String(x).localeCompare(String(y), 'id', { numeric: true });
    return (u.naik ? beda : -beda) || a.nama.localeCompare(b.nama, 'id');
  });
}

/** 6281234… → 0812 3456 7… supaya mudah dibaca. */
export const hpTampil = (hp: string) => (hp.startsWith('62') ? '0' + hp.slice(2) : hp).replace(/(\d{4})(?=\d)/g, '$1 ');

/* Belum dikirim → undangan. Sudah dikirim tapi belum RSVP → pengingat. Sudah RSVP → kirim ulang undangan. */
export function waTamu(t: TamuBaris) {
  if (!t.dikirim) return { href: t.waUndang, jenis: 'undang' as const, label: 'Kirim', panjang: 'Kirim undangan' };
  if (t.rsvp === null) {
    const label = t.diingatkan ? 'Ingatkan lagi' : 'Ingatkan';
    return { href: t.waIngat, jenis: 'ingat' as const, label, panjang: `${label} RSVP` };
  }
  return { href: t.waUndang, jenis: 'undang' as const, label: 'Kirim ulang', panjang: 'Kirim ulang undangan' };
}

export const teksWa = (t: TamuBaris) =>
  !t.dikirim ? 'Belum dikirim' : t.diingatkan ? `Diingatkan ${t.diingatkanTgl}` : `Terkirim ${t.dikirimTgl}`;
