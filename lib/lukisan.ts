/* Lukisan kecil yang digambar tamu bersama ucapannya (template Galeri Seni). Disimpan sebagai teks
   di ucapan.lukisan, bukan gambar: goresan dipisah titik, tiap goresan = huruf warna + titik
   "xxyy" basis 36 di bidang 400×300. Murni, dipakai server (validasi) dan klien (menggambar). */

export const BIDANG_LUKIS = { l: 400, t: 300 } as const;
export const WARNA_LUKIS = { a: '#1d1a17', b: '#a63a24', c: '#c98a1b', d: '#1f5a48', e: '#27457c', f: '#c9778a' } as const;
export type KodeWarna = keyof typeof WARNA_LUKIS;
export type Goresan = { warna: KodeWarna; titik: [number, number][] };

/** Batas panjang teks (kira-kira 1.000 titik); sama dengan batas di database. */
export const MAKS_LUKISAN = 4000;

const jepit = (n: number, maks: number) => Math.round(Math.min(maks, Math.max(0, n)));
const dua = (n: number) => n.toString(36).padStart(2, '0');

export function tulisLukisan(g: Goresan[]): string {
  return g.filter((x) => x.titik.length > 0)
    .map((x) => x.warna + x.titik.map(([a, b]) => dua(jepit(a, BIDANG_LUKIS.l)) + dua(jepit(b, BIDANG_LUKIS.t))).join(''))
    .join('.');
}

/** null bila kosong, terlalu panjang, warnanya tidak dikenal, atau ada titik di luar bidang. */
export function bacaLukisan(v: unknown): Goresan[] | null {
  if (typeof v !== 'string' || !v || v.length > MAKS_LUKISAN) return null;
  const hasil: Goresan[] = [];
  for (const bagian of v.split('.')) {
    if (!/^[a-f](?:[0-9a-z]{4})+$/.test(bagian)) return null;
    const titik: [number, number][] = [];
    for (let i = 1; i < bagian.length; i += 4) {
      const x = parseInt(bagian.slice(i, i + 2), 36);
      const y = parseInt(bagian.slice(i + 2, i + 4), 36);
      if (x > BIDANG_LUKIS.l || y > BIDANG_LUKIS.t) return null;
      titik.push([x, y]);
    }
    hasil.push({ warna: bagian[0] as KodeWarna, titik });
  }
  return hasil;
}

/** Jalur SVG yang dihaluskan lewat titik tengah; satu titik menjadi bintik. */
export function jalurGoresan(titik: [number, number][]): string {
  const [[x0, y0], ...sisa] = titik;
  if (sisa.length === 0) return `M${x0} ${y0}h.01`;
  let d = `M${x0} ${y0}`;
  for (let i = 0; i < sisa.length - 1; i++) {
    const [x, y] = sisa[i];
    const [a, b] = sisa[i + 1];
    d += `Q${x} ${y} ${(x + a) / 2} ${(y + b) / 2}`;
  }
  const [x, y] = sisa[sisa.length - 1];
  return `${d}L${x} ${y}`;
}
