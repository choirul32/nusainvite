/* Fungsi murni alat hapus latar: ukuran masukan model, pembersihan alfa, dan pemangkasan hasil. */

/** Ukuran masukan MODNet: sisi pendek ±512, kelipatan 32, sisi panjang dibatasi. */
export function ukuranModel(l: number, t: number): [number, number] {
  const k = Math.min(512 / Math.min(l, t), 1024 / Math.max(l, t));
  const bulat = (x: number) => Math.max(32, Math.round((x * k) / 32) * 32);
  return [bulat(l), bulat(t)];
}

/** Hanya sisakan gumpalan terbesar (orangnya). Lampu atau benda latar yang terpisah dibuang. */
export function gumpalanTerbesar(alfa: Float32Array, l: number, t: number, ambang = 0.35): Float32Array {
  const label = new Int32Array(l * t);
  const antre = new Int32Array(l * t);
  let terbaik = 0;
  let luas = 0;
  let nomor = 0;
  for (let awal = 0; awal < alfa.length; awal++) {
    if (label[awal] || alfa[awal] < ambang) continue;
    nomor++;
    let ujung = 0;
    label[awal] = nomor;
    antre[ujung++] = awal;
    for (let i = 0; i < ujung; i++) {
      const p = antre[i];
      const x = p % l;
      for (const [q, sah] of [[p - 1, x > 0], [p + 1, x < l - 1], [p - l, p >= l], [p + l, p + l < alfa.length]] as const) {
        if (sah && !label[q] && alfa[q] >= ambang) { label[q] = nomor; antre[ujung++] = q; }
      }
    }
    if (ujung > luas) { luas = ujung; terbaik = nomor; }
  }
  /* Tepi halus (rambut) di bawah ambang tetap dipakai bila berdekatan dengan gumpalan terpilih. */
  const R = 6;
  const dekat = new Uint8Array(l * t);
  for (let y = 0; y < t; y++) {
    for (let x = 0; x < l; x++) {
      if (label[y * l + x] !== terbaik || !terbaik) continue;
      const tepi = x === 0 || x === l - 1 || y === 0 || y === t - 1
        || label[y * l + x - 1] !== terbaik || label[y * l + x + 1] !== terbaik || label[(y - 1) * l + x] !== terbaik || label[(y + 1) * l + x] !== terbaik;
      if (!tepi) { dekat[y * l + x] = 1; continue; }
      for (let b = Math.max(0, y - R); b <= Math.min(t - 1, y + R); b++) dekat.fill(1, b * l + Math.max(0, x - R), b * l + Math.min(l - 1, x + R) + 1);
    }
  }
  return alfa.map((v, i) => (dekat[i] && (label[i] === terbaik || v < ambang) ? v : 0));
}

export type Kotak = { x: number; y: number; l: number; t: number };

/** Perbandingan tinggi/lebar terbesar hasil potongan: foto seluruh badan dipangkas sampai pinggang. */
export const RASIO_POTONG = 1.35;

/** Template yang mempelainya berdiri memakai potongan sampai paha. */
const RASIO_TEMPLATE: Record<string, number> = { 'lampung-pepadun': 2.3, 'payung-geulis': 2.3, 'taman-jepun': 2.3, 'suntiang': 2.3, 'palang-pintu': 2.3, 'layar-pinisi': 2.3, 'rumah-mawar': 2.3, 'telaga-teratai': 2.3, 'ladang-matahari': 2.3, 'rimba-anggrek': 2.3, 'taman-wijayakusuma': 2.3, 'pasar-malam': 2.3, 'gerbang-cahaya': 2.3, 'kain-sutra': 2.3, 'kebun-senja': 2.3, 'malam-perdana': 2.3, 'rasi-kita': 2.3, 'tinta-pualam': 2.3, 'retak-emas': 2.3, 'taman-kubis': 2.3, 'menara-emas': 2.3, 'ukir-jati': 2.3, 'dinding-bunga': 2.3, 'batik-buketan': 2.3, 'herbarium': 2.3, 'lukisan-lama': 2.3, 'permadani-bunga': 2.3, 'koran-pagi': 2.3, 'obrolan-hp': 2.3, 'kaset-kita': 2.3, 'empat-musim': 2.3, 'laut-dalam': 2.3, 'layang-layang': 2.3, 'lipat-origami': 2.3, 'bunga-garis': 2.3, 'terminal-cinta': 2.3, 'kampung-piksel': 2.3, 'tirai-manik': 2.3, 'neon-hujan': 2.3, 'huruf-besar': 2.3, 'ubin-kinetik': 2.3, 'aurora-utara': 2.3, 'komik-cinta': 2.3, 'taman-pasir': 2.3, 'gelombang-janji': 2.3, 'kota-isometrik': 2.3, 'kartu-pos': 2.3 };
export const rasioPotong = (kode: string): number => RASIO_TEMPLATE[kode] ?? RASIO_POTONG;

/** Kotak yang memuat orangnya, dipangkas bawahnya supaya ukuran kepala di sampul seragam. null = kosong. */
export function kotakOrang(alfa: ArrayLike<number>, l: number, t: number, ambang: number, rasio = RASIO_POTONG): Kotak | null {
  let x0 = l, x1 = -1, y0 = t, y1 = -1;
  const batas = (dari: number, sampai: number) => {
    x0 = l; x1 = -1; y0 = t; y1 = -1;
    for (let y = dari; y < sampai; y++) {
      for (let x = 0; x < l; x++) {
        if (alfa[y * l + x] < ambang) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        y1 = y;
      }
    }
  };
  batas(0, t);
  if (x1 < 0) return null;
  const tinggi = Math.min(y1 - y0 + 1, Math.round((x1 - x0 + 1) * rasio));
  batas(y0, y0 + tinggi);
  return { x: x0, y: y0, l: x1 - x0 + 1, t: y1 - y0 + 1 };
}
