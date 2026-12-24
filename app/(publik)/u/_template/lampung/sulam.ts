/* Mesin sulam benang emas. Motif ditulis sebagai kisi teks ('#' emas, 'o' perak, 'r' merah, lainnya
   kosong), lalu tiap sel digambar sebagai satu tusukan benang. Kain disusun berpita mendatar dan
   setangkup kiri-kanan, jadi cukup setengah kain yang dihitung. */

export type Motif = readonly string[];
export type Tusuk = { x: number; y: number; w: string };

/** Susun pita motif menjadi tusukan untuk setengah kain selebar `kolom` sel dan setinggi `baris` sel.
    Kolom 0 tepat di garis tengah kain. */
export function susunKain(pita: readonly Motif[], kolom: number, baris: number): Tusuk[] {
  const hasil: Tusuk[] = [];
  if (pita.length === 0) return hasil;
  let y = 0;
  for (let i = 0; y < baris; i++) {
    const m = pita[i % pita.length];
    for (let r = 0; r < m.length && y < baris; r++, y++) {
      const s = m[r];
      if (s.length === 0) continue;
      for (let x = 0; x < kolom; x++) {
        const w = s[x % s.length];
        if (w === '#' || w === 'o' || w === 'r') hasil.push({ x, y, w });
      }
    }
  }
  return hasil;
}

/** Urutkan dari tengah kain ke tepi. Sedikit acak yang tetap membuat ujung sulaman tidak rata. */
export function urutkan(tusuk: Tusuk[], baris: number): Tusuk[] {
  const jarak = (t: Tusuk) => Math.hypot(t.x, (t.y - baris / 2) * 0.62) + ((t.x * 7 + t.y * 13) % 11) * 0.45;
  return tusuk.map((t) => [jarak(t), t] as const).sort((a, b) => a[0] - b[0]).map(([, t]) => t);
}

const WARNA: Record<string, [string, string, string]> = {
  '#': ['#8a5a17', '#d9a441', '#ffe7a3'],
  o: ['#7d7a78', '#c9c4bd', '#ffffff'],
  r: ['#5e0f16', '#b3262e', '#e8747a'],
};

/** Satu tusukan: bayangan, benang, lalu kilap. Arah miring berselang per baris seperti tusuk satin. */
export function gambarTusuk(c: CanvasRenderingContext2D, t: Tusuk, u: number): void {
  const [gelap, isi, kilap] = WARNA[t.w] ?? WARNA['#'];
  const x = t.x * u;
  const y = t.y * u;
  const miring = t.y % 2 === 0 ? u * 0.12 : -u * 0.12;
  c.fillStyle = gelap;
  c.fillRect(x, y + u * 0.2, u, u * 0.8);
  c.fillStyle = isi;
  c.fillRect(x + u * 0.04, y + u * 0.08 + Math.max(0, miring), u * 0.92, u * 0.62);
  c.fillStyle = kilap;
  c.fillRect(x + u * (0.18 + ((t.x * 5 + t.y * 3) % 4) * 0.1), y + u * 0.2 + Math.max(0, miring), u * 0.34, u * 0.18);
}
