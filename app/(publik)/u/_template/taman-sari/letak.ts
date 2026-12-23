/* Fungsi murni kolam Taman Sari: kurva adegan dan pembagian tempat lilin doa. */

export const jepit = (x: number) => Math.min(1, Math.max(0, x));

/** Nilai di titik `p` pada deret [posisi, nilai], dengan peralihan halus. */
export function kurva(p: number, ...t: [number, number][]): number {
  if (p <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    if (p > t[i][0]) continue;
    const [a, u] = t[i - 1];
    const [b, v] = t[i];
    const k = (p - a) / (b - a);
    return u + (v - u) * k * k * (3 - 2 * k);
  }
  return t[t.length - 1][1];
}

/** Mulai dari sini kolam dilihat dari atas dan lilin bisa diketuk. */
export const BATAS_DOA = 0.68;

/** Tempat lilin: [x 0..1, kedalaman 0 (jauh)..1 (dekat)]. */
export const TITIK: [number, number][] = [
  [0.2, 0.34], [0.74, 0.42], [0.47, 0.52], [0.14, 0.62], [0.84, 0.66], [0.36, 0.77],
  [0.66, 0.85], [0.5, 0.68], [0.26, 0.9], [0.9, 0.86], [0.6, 0.6], [0.08, 0.8],
];

export type Doa = { nama: string; pesan: string };
/** `doa` null = lilin hiasan, supaya kolam tidak gelap saat doa masih sedikit. */
export type Tempat = { kunci: string; titik: number; doa: Doa | null };

const MINIMAL = 7;

/* Kunci dari isi, bukan id: doa yang baru dikirim (id lokal) dan versi servernya harus lilin yang sama. */
export const kunciDoa = (d: Doa) => `${d.nama}|${d.pesan.trim()}`;

/** Bagi tempat untuk doa terbaru (`daftar` urut dari yang terbaru). Lilin lama tidak berpindah;
    doa baru mengambil tempat kosong, lalu tempat hiasan. Hiasan hanya dibuat di awal. */
export function susunLilin(daftar: Doa[], lama: Tempat[]): Tempat[] {
  const unik = new Map<string, Doa>();
  for (const d of daftar) {
    if (unik.size >= TITIK.length) break;
    if (!unik.has(kunciDoa(d))) unik.set(kunciDoa(d), d);
  }
  const hasil = lama.filter((l) => l.doa && unik.has(l.kunci));
  let hiasan = lama.filter((l) => !l.doa);
  const kosong = () => {
    const pakai = new Set([...hasil, ...hiasan].map((l) => l.titik));
    return TITIK.findIndex((_, i) => !pakai.has(i));
  };
  for (const [kunci, doa] of unik) {
    if (hasil.some((l) => l.kunci === kunci)) continue;
    let titik = kosong();
    if (titik < 0) { titik = hiasan[0].titik; hiasan = hiasan.slice(1); }
    hasil.push({ kunci, titik, doa });
  }
  if (lama.length === 0) {
    while (hasil.length + hiasan.length < MINIMAL) {
      const titik = kosong();
      hiasan.push({ kunci: `hias-${titik}`, titik, doa: null });
    }
  }
  return [...hasil, ...hiasan];
}

/** Panjang kata terpanjang (minimal 6); CSS memakainya untuk mengecilkan nama. */
export const kataTerpanjang = (teks: string) => Math.max(6, ...teks.split(/\s+/).map((k) => k.length));

/** "09.00 WIB" menjadi ["09.00", "WIB"]. */
export function pisahJam(jam: string): [string, string] {
  const i = jam.lastIndexOf(' ');
  return i < 0 ? [jam, ''] : [jam.slice(0, i), jam.slice(i + 1)];
}

/** "Minggu, 20 Juni 2027": baris hanya boleh patah setelah nama hari. */
export const tanggalRapat = (tanggal: string) => tanggal.replace(/(?<!,) /g, ' ');
