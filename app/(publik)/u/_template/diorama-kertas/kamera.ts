/* Kamera lorong: menghitung tampilan tiap lapis kertas menurut jaraknya, lalu menggerakkannya lewat
   requestAnimationFrame. Hanya transform, opacity, dan visibility yang diubah. Loop berhenti sendiri
   bila tidak ada animasi atau kemiringan yang berubah. */

export type JenisLapis = 'kertas' | 'isi' | 'kabut';

const batas = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Kepekatan lapis pada jarak `rel` dari kamera (0 = tepat di bidang layar, negatif = lebih jauh). */
export function pekat(jenis: JenisLapis, rel: number): number {
  if (rel > 880) return 0;
  let o: number;
  if (jenis === 'kabut') o = rel > -200 ? 0 : Math.min(1, (-rel - 200) / 520) * 0.6;
  else if (jenis === 'isi') o = rel > -60 ? batas(1 - (rel + 60) / 190, 0, 1) : batas(1 - (-rel - 60) / 380, 0, 1);
  else {
    o = rel > 150 ? batas(1 - (rel - 150) / 300, 0, 1) : 1;
    if (rel < -1900) o *= batas((2300 + rel) / 400, 0, 1);
  }
  return o < 0.004 ? 0 : o;
}

const GESER: Record<JenisLapis, number> = { kertas: 1, isi: 0.45, kabut: 0 };

export function gayaLapis(jenis: JenisLapis, rel: number, mx = 0, my = 0) {
  const o = pekat(jenis, rel);
  const k = GESER[jenis];
  return {
    visibility: o === 0 ? 'hidden' as const : 'visible' as const,
    opacity: o.toFixed(3),
    transform: `translate3d(${(-mx * 26 * k).toFixed(2)}px,${(-my * 18 * k).toFixed(2)}px,${rel.toFixed(1)}px)`,
  };
}

const lembut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);

export type Kamera = {
  terbang: (ke: number, durasi: number) => void;
  setel: (z: number) => void;
  miring: (x: number, y: number) => void;
  bergerak: () => boolean;
  hentikan: () => void;
};

export function buatKamera(lapis: { el: HTMLElement; z: number; jenis: JenisLapis }[], awal: number, minim: boolean): Kamera {
  const semua = lapis.map((l) => ({ ...l, tampak: '', gerak: '', pekat: '' }));
  let cam = awal;
  let anim: { dari: number; ke: number; t0: number; durasi: number } | null = null;
  let raf = 0;
  let mati = false;
  const kini = { x: 0, y: 0 };
  const tuju = { x: 0, y: 0 };

  const gambar = () => {
    for (const l of semua) {
      const g = gayaLapis(l.jenis, l.z + cam, kini.x, kini.y);
      if (g.visibility !== l.tampak) { l.el.style.visibility = l.tampak = g.visibility; }
      if (g.visibility === 'hidden') { l.pekat = ''; l.el.classList.remove('dk-aktif'); continue; }
      if (g.opacity !== l.pekat) {
        l.el.style.opacity = l.pekat = g.opacity;
        if (l.jenis === 'isi') l.el.classList.toggle('dk-aktif', Number(g.opacity) > 0.9);
      }
      if (g.transform !== l.gerak) { l.el.style.transform = l.gerak = g.transform; }
    }
  };
  const langkah = (t: number) => {
    raf = 0;
    if (anim) {
      const p = anim.durasi ? batas((t - anim.t0) / anim.durasi, 0, 1) : 1;
      cam = anim.dari + (anim.ke - anim.dari) * lembut(p);
      if (p === 1) anim = null;
    }
    kini.x += (tuju.x - kini.x) * 0.08;
    kini.y += (tuju.y - kini.y) * 0.08;
    gambar();
    if (anim || Math.abs(tuju.x - kini.x) > 0.002 || Math.abs(tuju.y - kini.y) > 0.002) bangun();
  };
  const bangun = () => { if (!raf && !mati) raf = requestAnimationFrame(langkah); };

  return {
    terbang: (ke, durasi) => { anim = { dari: cam, ke, t0: performance.now(), durasi: minim ? 0 : durasi }; bangun(); },
    setel: (z) => { cam = z; bangun(); },
    miring: (x, y) => { tuju.x = batas(x, -1, 1); tuju.y = batas(y, -1, 1); bangun(); },
    bergerak: () => anim !== null,
    hentikan: () => { mati = true; cancelAnimationFrame(raf); },
  };
}
