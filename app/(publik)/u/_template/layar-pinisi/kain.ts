/* Kain panji RSVP: pembagian baris nama dan gambarnya. */

const [L, T] = [720, 400];

/** Bagi nama menjadi paling banyak tiga baris dengan panjang berimbang. */
export function barisNama(nama: string, maks = 15): string[] {
  const kata = nama.trim().split(/\s+/);
  const banyak = Math.min(3, Math.max(1, Math.ceil(nama.length / maks)));
  const target = nama.length / banyak;
  const baris: string[] = [''];
  for (const k of kata) {
    const kini = baris[baris.length - 1];
    if (kini && baris.length < banyak && kini.length + k.length / 2 > target) baris.push(k);
    else baris[baris.length - 1] = kini ? `${kini} ${k}` : k;
  }
  return baris;
}

/** Kain panji di kanvas: nama tamu di bidang polos, dikelilingi tenun kotak lipa' sabbe. */
export function kainPanji(nama: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = L; c.height = T;
  const g = c.getContext('2d');
  if (!g) return c;
  g.fillStyle = '#c51f6e'; g.fillRect(0, 0, L, T);
  /* Tenun kotak di tepi, bidang polos di tengah untuk nama. */
  for (const [w, jarak, tebal] of [['#f2a33a', 40, 9], ['#ffe08a', 40, 2.5], ['#0d6b5c', 80, 6]] as const) {
    g.fillStyle = w; g.globalAlpha = 0.72;
    for (let x = w === '#ffe08a' ? 20 : 6; x < L; x += jarak) g.fillRect(x, 0, tebal, T);
    for (let y = w === '#ffe08a' ? 20 : 6; y < T; y += jarak) g.fillRect(0, y, L, tebal);
  }
  g.globalAlpha = 1;
  g.fillStyle = '#c51f6e'; g.fillRect(58, 58, L - 116, T - 116);
  g.strokeStyle = '#ffd877'; g.lineWidth = 7; g.strokeRect(58, 58, L - 116, T - 116);
  const baris = barisNama(nama);
  let u = baris.length === 1 ? 116 : baris.length === 2 ? 96 : 72;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff6df';
  const huruf = () => { g.font = `700 ${u}px 'PN Charm', cursive`; };
  huruf();
  while (u > 26 && baris.some((b) => g.measureText(b).width > L - 170)) { u -= 4; huruf(); }
  baris.forEach((b, i) => g.fillText(b, L / 2, T / 2 + (i - (baris.length - 1) / 2) * u * 1.12));
  return c;
}
