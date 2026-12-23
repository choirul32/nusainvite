/* Kamera lorong: menghitung tampilan tiap lapis kertas menurut jaraknya, lalu menggerakkannya dengan
   pegas lewat requestAnimationFrame. Pegas membawa kecepatan jari dan bisa disela kapan saja. Hanya
   transform, opacity, dan visibility yang diubah. Loop berhenti sendiri bila semuanya sudah diam. */

export type JenisLapis = 'kertas' | 'semak' | 'isi' | 'kabut';
export type Sikap = { mx?: number; my?: number; /** Lentur kertas, -1 sampai 1. */ lentur?: number };

const batas = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Lapis yang lebih jauh dari ini disembunyikan; tertutup kertas adegan di depannya. */
const TERJAUH = -1850;

/** Kepekatan lapis pada jarak `rel` dari kamera (0 = tepat di bidang layar, negatif = lebih jauh). */
export function pekat(jenis: JenisLapis, rel: number): number {
  if (rel > 880 || rel < TERJAUH) return 0;
  let o: number;
  if (jenis === 'kabut') o = rel > -200 ? 0 : Math.min(1, (-rel - 200) / 520) * 0.6;
  else if (jenis === 'isi') o = rel > -60 ? batas(1 - (rel + 60) / 190, 0, 1) : batas(1 - (-rel - 60) / 480, 0, 1);
  else {
    o = rel > 150 ? batas(1 - (rel - 150) / 300, 0, 1) : 1;
    if (rel < TERJAUH + 350) o *= (rel - TERJAUH) / 350;
  }
  return o < 0.004 ? 0 : o;
}

const GESER: Record<JenisLapis, number> = { kertas: 1, semak: 1, isi: 0.45, kabut: 0 };

/** Semua lapis rebah dengan sudut yang sama supaya bidangnya tetap sejajar dan tidak saling memotong. */
export function gayaLapis(jenis: JenisLapis, rel: number, { mx = 0, my = 0, lentur = 0 }: Sikap = {}) {
  const o = pekat(jenis, rel);
  const k = GESER[jenis];
  const rebah = Math.abs(lentur) > 0.002 ? ` rotateX(${(lentur * 2.6).toFixed(2)}deg)` : '';
  const pegas = rebah && jenis === 'semak' ? ` scaleY(${(1 - lentur * 0.07).toFixed(4)})` : '';
  return {
    visibility: o === 0 ? 'hidden' as const : 'visible' as const,
    opacity: o.toFixed(3),
    transform: `translate3d(${(-mx * 26 * k).toFixed(2)}px,${(-my * 18 * k).toFixed(2)}px,${rel.toFixed(1)}px)${rebah}${pegas}`,
  };
}

export type Pegas = { x: number; v: number };

/** Satu langkah pegas `dt` detik; w = kekakuan (rad/dtk), z = redaman (1 = tanpa pantulan). */
export function langkahPegas(p: Pegas, tuju: number, dt: number, w: number, z: number): void {
  const n = Math.max(1, Math.ceil(dt * 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    p.v += (w * w * (tuju - p.x) - 2 * z * w * p.v) * h;
    p.x += p.v * h;
  }
}

/** Arah pindah saat jari dilepas: jarak seret (px) atau jentikan (px/dtk). */
export function arahLepas(jarak: number, laju: number): -1 | 0 | 1 {
  if (Math.abs(laju) > 320 && Math.abs(jarak) > 8) return laju > 0 ? 1 : -1;
  if (Math.abs(jarak) > 56 && jarak * laju >= -4000) return jarak > 0 ? 1 : -1;
  return 0;
}

export type Kamera = {
  /** Terbang ke `ke`; `laju` (px/dtk) mewarisi kecepatan jari, tanpa itu kecepatan yang berjalan dipakai. */
  terbang: (ke: number, laju?: number) => void;
  setel: (z: number) => void;
  miring: (x: number, y: number) => void;
  /** Goyang pelan otomatis untuk perangkat tanpa sensor (iPhone); mati begitu ada kemiringan asli. */
  napas: (nyala: boolean) => void;
  posisi: () => number;
  hentikan: () => void;
};

export function buatKamera(lapis: { el: HTMLElement; z: number; jenis: JenisLapis }[], awal: number, minim: boolean): Kamera {
  const semua = lapis.map((l) => ({ ...l, tampak: '', gerak: '', pekat: '' }));
  const cam: Pegas = { x: awal, v: 0 };
  const lentur: Pegas = { x: 0, v: 0 };
  let tuju: number | null = null;
  let raf = 0;
  let dulu = 0;
  let xDulu = awal;
  let mati = false;
  let bernapas = false;
  let detik = 0;
  const kini = { x: 0, y: 0 };
  const arah = { x: 0, y: 0 };

  const gambar = () => {
    const sikap = { mx: kini.x, my: kini.y, lentur: lentur.x };
    for (const l of semua) {
      const rel = l.z + cam.x;
      if (pekat(l.jenis, rel) === 0) {
        if (l.tampak !== 'hidden') { l.el.style.visibility = l.tampak = 'hidden'; l.pekat = ''; l.el.classList.remove('dk-aktif'); }
        continue;
      }
      const g = gayaLapis(l.jenis, rel, sikap);
      if (l.tampak !== 'visible') l.el.style.visibility = l.tampak = 'visible';
      if (g.opacity !== l.pekat) {
        l.el.style.opacity = l.pekat = g.opacity;
        if (l.jenis === 'isi') l.el.classList.toggle('dk-aktif', Number(g.opacity) > 0.6);
      }
      if (g.transform !== l.gerak) l.el.style.transform = l.gerak = g.transform;
    }
  };
  const langkah = (t: number) => {
    raf = 0;
    const dt = Math.min(0.05, dulu ? (t - dulu) / 1000 : 1 / 60);
    dulu = t;
    if (tuju !== null) {
      langkahPegas(cam, tuju, dt, 9, 0.86);
      if (minim || (Math.abs(tuju - cam.x) < 0.3 && Math.abs(cam.v) < 4)) { cam.x = tuju; cam.v = 0; tuju = null; }
    }
    if (!minim && dt) langkahPegas(lentur, batas((cam.x - xDulu) / dt / 3600, -1, 1), dt, 15, 0.32);
    xDulu = cam.x;
    if (bernapas) {
      detik += dt;
      arah.x = Math.sin(detik * 0.75) * 0.55;
      arah.y = Math.sin(detik * 0.52 + 1) * 0.35;
    }
    const ikut = 1 - Math.exp(-dt * 6);
    kini.x += (arah.x - kini.x) * ikut;
    kini.y += (arah.y - kini.y) * ikut;
    const lentik = Math.abs(lentur.x) > 0.002 || Math.abs(lentur.v) > 0.02;
    if (!lentik) lentur.x = lentur.v = 0;
    gambar();
    if (tuju !== null || lentik || bernapas || Math.abs(arah.x - kini.x) > 0.002 || Math.abs(arah.y - kini.y) > 0.002) bangun();
    else dulu = 0;
  };
  const bangun = () => { if (!raf && !mati) raf = requestAnimationFrame(langkah); };

  return {
    terbang: (ke, laju) => { tuju = ke; if (laju !== undefined) cam.v = batas(laju, -5000, 5000); bangun(); },
    setel: (z) => { tuju = null; cam.x = z; cam.v = 0; bangun(); },
    miring: (x, y) => { bernapas = false; arah.x = batas(x, -1, 1); arah.y = batas(y, -1, 1); bangun(); },
    napas: (nyala) => { bernapas = nyala && !minim; bangun(); },
    posisi: () => cam.x,
    hentikan: () => { mati = true; cancelAnimationFrame(raf); },
  };
}
