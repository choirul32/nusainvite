/* Pembuat lapisan kertas (teks SVG), diport dari demo. Koordinat 400 x 800; kertas dibuat jauh lebih
   lebar dari layar supaya lapisan yang jauh (mengecil) tetap menutup tepi. Luasnya dipas dengan jarak
   pandang lorong (LUAS); lebih besar dari itu hanya memboroskan memori GPU di HP. Bayangan berupa salinan
   bentuk yang digeser, tanpa filter blur, supaya murah digambar ulang saat skalanya berubah.
   Semua masukan berasal dari kode ini, bukan dari isian pengguna. */

type Luas = [number, number, number, number];
type Bentuk = (bayang: string | null) => string;
/** x0, y0, x1, y1: cukup untuk gerbang adegan berikutnya saat gerbang depan mulai memudar. */
const LUAS: Luas = [-190, -330, 590, 1130];
export type Palet = { daun: string; daunTua: string; bunga: string };
export type Pohon = [string, string];

export function svg(isi: string, vb = '0 0 400 800'): string {
  return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${isi}</svg>`;
}

export function berbayang(gb: Bentuk): string {
  return `<g transform="translate(4 12)">${gb('rgba(84,54,30,.10)')}</g><g transform="translate(1 5)">${gb('rgba(84,54,30,.15)')}</g>${gb(null)}`;
}

function busur(cx: number, w: number, atas: number, bawah: number): string {
  const r = w / 2;
  return `M${cx - r} ${bawah}V${atas + r}A${r} ${r} 0 0 1 ${cx + r} ${atas + r}V${bawah}`;
}

/** Kertas besar berlubang pintu lengkung; tepi lubangnya bergerigi bulat. */
export function bingkai(warna: string, w: number, atas: number, gerigi: number, jahit: string | null, luas: Luas = LUAS): string {
  const [x0, y0, x1, y1] = luas;
  const tepi = busur(200, w, atas, y1);
  const s = berbayang((o) => `<path fill-rule="evenodd" fill="${o ?? warna}" d="M${x0} ${y0}H${x1}V${y1}H${x0}Z${tepi}Z"/>`
    + `<path d="${tepi}" fill="none" stroke="${o ?? warna}" stroke-width="${gerigi}" stroke-linecap="round" stroke-dasharray="0 ${(gerigi * 1.4).toFixed(1)}"/>`);
  return jahit
    ? `${s}<path d="${busur(200, w + 34, atas - 17, y1)}" fill="none" stroke="${jahit}" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 8"/>`
    : s;
}

/** Bukit bergelombang; pohon kecil berdiri tepat di puncaknya. */
export function bukit(warna: string, y0: number, amp: number, langkah: number, fase: number, pohon?: Pohon | null, luas: [number, number, number] = [LUAS[0], LUAS[2], LUAS[3]]): string {
  const tinggi = (i: number) => y0 - amp * (0.5 + 0.5 * Math.sin(i * 2.1 + fase));
  let x = luas[0];
  let y = tinggi(0);
  let punggung = `${x} ${y.toFixed(1)}`;
  const puncak: [number, number][] = [];
  for (let i = 1; x < luas[1]; i++) {
    const nx = x + langkah;
    const ny = tinggi(i);
    punggung += `C${x + langkah / 2} ${y.toFixed(1)} ${nx - langkah / 2} ${ny.toFixed(1)} ${nx} ${ny.toFixed(1)}`;
    if (ny < y0 - amp * 0.62) puncak.push([nx, ny]);
    x = nx; y = ny;
  }
  const hutan = pohon ? puncak.map(([px, py], k) => {
    if (k % 2) return '';
    const t = 34 + (k % 3) * 8;
    return `<path d="M${px - 2} ${(py + 8).toFixed(1)}h4v-12h-4z" fill="${pohon[1]}"/>`
      + `<path d="M${px} ${(py - t).toFixed(1)}L${px + 13} ${(py - 2).toFixed(1)}H${px - 13}Z" fill="${pohon[0]}"/>`;
  }).join('') : '';
  return `${hutan}<path fill="${warna}" d="M${luas[0]} ${luas[2]}L${punggung}V${luas[2]}Z"/>`
    + `<path fill="none" stroke="rgba(255,252,244,.45)" stroke-width="2" d="M${punggung}"/>`;
}

const daun = (warna: string) => `<path fill="${warna}" d="M0 0C9-7 21-7 30 0C21 7 9 7 0 0Z"/>`;

function kembang(y: number, warna: string): string {
  const kelopak = [0, 1, 2, 3, 4].map((k) => `<circle cx="${(Math.cos(k * 1.2566) * 7).toFixed(1)}" cy="${(Math.sin(k * 1.2566) * 7).toFixed(1)}" r="6.5" fill="${warna}"/>`);
  return `<g transform="translate(0 ${y})">${kelopak.join('')}<circle r="4" fill="#f6e3b8"/></g>`;
}

function tangkai(x: number, y: number, sudut: number, pj: number, warna: string, n: number, bunga: string | null): string {
  let s = `<g transform="translate(${x} ${y}) rotate(${sudut})"><path d="M0 0Q7 ${-pj / 2} 0 ${-pj}" fill="none" stroke="${warna}" stroke-width="3" stroke-linecap="round"/>`;
  for (let k = 1; k <= n; k++) {
    s += `<g transform="translate(0 ${((-pj * k) / (n + 1)).toFixed(1)}) rotate(${k % 2 ? -38 : -142})">${daun(warna)}</g>`;
  }
  return `${s}<g transform="translate(0 ${-pj}) rotate(-90)">${daun(warna)}</g>${bunga ? kembang(-pj - 10, bunga) : ''}</g>`;
}

/** Bagian yang berayun sendiri: pembungkus HTML supaya digerakkan compositor tanpa menggambar ulang SVG. */
export function ayun(isi: string, kelas: string): string {
  return `<div class="dk-ayun ${kelas}">${svg(isi)}</div>`;
}

/** Semak di kedua pojok bawah; sisi kanan dicerminkan dengan sudut sedikit berbeda. */
export function semak(p: Palet): string {
  const satu = (sudut: number): Bentuk => (o) => {
    const d = o ?? p.daun;
    const b = o ? null : p.bunga;
    return `<path fill="${o ?? p.daunTua}" d="M-190 1130V745Q-50 645 70 735Q130 775 155 1130Z"/>`
      + tangkai(10, 760, sudut, 150, d, 6, b) + tangkai(55, 770, 12, 118, d, 5, null)
      + tangkai(-25, 780, -44, 130, d, 5, b) + tangkai(110, 800, 30, 92, d, 4, b);
  };
  return ayun(berbayang(satu(-22)), 'dk-semak-kiri')
    + ayun(`<g transform="translate(400 0) scale(-1 1)">${berbayang(satu(-14))}</g>`, 'dk-semak-kanan');
}

/** Tangkai yang menggantung di lengkung gerbang dalam. */
export function gantung(p: Palet): string {
  const sisi = (x1: number, s1: number, x2: number, s2: number) => berbayang((o) => {
    const w = o ?? p.daun;
    return tangkai(x1, 300, s1, 86, w, 4, o ? null : p.bunga) + tangkai(x2, 236, s2, 60, w, 3, null);
  });
  return ayun(sisi(58, 196, 78, 214), 'dk-gantung-kiri') + ayun(sisi(342, 164, 322, 146), 'dk-gantung-kanan');
}

export function awan(cx: number, cy: number, sk: number, warna = '#fffaf2'): string {
  return berbayang((o) => `<g fill="${o ?? warna}" transform="translate(${cx} ${cy}) scale(${sk})"><circle cx="-24" cy="0" r="16"/><circle cx="0" cy="-10" r="23"/><circle cx="25" cy="0" r="15"/><rect x="-40" y="-2" width="80" height="17" rx="8.5"/></g>`);
}

export function mentari(cx: number, cy: number, r: number, warna: string): string {
  const bulat = (k: number, sisa: string) => `<circle cx="${cx}" cy="${cy}" r="${(r * k).toFixed(1)}" ${sisa}/>`;
  return bulat(1.55, `fill="${warna}" opacity=".22"`) + bulat(1.25, `fill="${warna}" opacity=".3"`)
    + berbayang((o) => bulat(1, `fill="${o ?? warna}"`));
}

export function burung(x: number, y: number, sk: number): string {
  return `<path transform="translate(${x} ${y}) scale(${sk})" d="M-12 0Q-6-7 0 0Q6-7 12 0" fill="none" stroke="#7d6b5c" stroke-width="2.4" stroke-linecap="round"/>`;
}
