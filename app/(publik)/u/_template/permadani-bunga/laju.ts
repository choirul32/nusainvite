/* Kain tiap bagian yang menenun dirinya turun mengikuti guliran. Hanya `transform` yang berubah: topeng tepi
   tenunan ikut turun bersama wadahnya dan isinya digeser balik, jadi kainnya tampak diam. Teropong menyilang bolak-
   balik di garis tenunnya. Satu putaran untuk semua kain, berhenti bila tidak ada yang sedang ditenun. */
type Kain = { el: HTMLElement; wadah: HTMLElement; isi: HTMLElement; ujung: HTMLElement; alat: HTMLElement; f: number; rayap: number; fase: number; w: number; h: number; tampak: boolean };
/** Tinggi tepi tenunan; sama dengan --tepi di dasar.css. */
const TEPI = 90;
/** Tinggi satu baris pakan (px CSS); tenunan maju per baris, bukan mulus. */
const BARIS = 3;
const semua = new Set<Kain>();
let bingkai = 0;
let lalu = 0;

/** 0..1..0: teropong ke kanan lalu kembali. */
export const bolakBalik = (t: number) => { const p = ((t % 2) + 2) % 2; return p < 1 ? p : 2 - p; };
export const perBaris = (y: number, baris = BARIS) => Math.round(y / baris) * baris;

const taruh = (k: Kain) => {
  const f = perBaris(k.f);
  const s = k.h + TEPI - f;
  k.wadah.style.transform = `translate3d(0,${-s}px,0)`;
  k.isi.style.transform = `translate3d(0,${s}px,0)`;
  k.ujung.style.transform = `translate3d(0,${f - TEPI}px,0)`;
  k.alat.style.transform = `translate3d(${bolakBalik(k.fase) * (k.w + 60) - 170}px,${f - TEPI * 0.5}px,0) rotate(${k.fase % 2 < 1 ? 3 : -3}deg)`;
};
function usai(k: Kain) {
  semua.delete(k);
  k.el.setAttribute('data-usai', '');
  for (const x of [k.wadah, k.isi, k.ujung, k.alat]) x.style.transform = '';
}
function langkah(t: number) {
  const dt = Math.min(0.05, (t - lalu) / 1000);
  lalu = t;
  const T = window.innerHeight;
  const daftar = [...semua].filter((k) => k.tampak);
  const atas = daftar.map((k) => k.el.getBoundingClientRect().top);
  daftar.forEach((k, i) => {
    /* Garis tenun sedikit di bawah tengah layar, lalu terus maju sendiri selama kainnya terlihat. */
    k.rayap += dt * 40;
    const tuju = T * 0.72 - atas[i] + k.rayap;
    const dulu = k.f;
    if (tuju > k.f) k.f += Math.min(1500, (tuju - k.f) * 3.2 + 24) * dt;
    k.fase += dt * Math.min(2.4, 0.75 + (k.f - dulu) / Math.max(dt, 0.004) / 420);
    if (k.f >= k.h + TEPI) usai(k); else taruh(k);
  });
  bingkai = [...semua].some((k) => k.tampak) ? requestAnimationFrame(langkah) : 0;
}
const mulai = () => { if (!bingkai) { lalu = performance.now(); bingkai = requestAnimationFrame(langkah); } };

/** Pasang kain; mengembalikan pelepasnya. */
export function pasangKain(el: HTMLElement): () => void {
  const [wadah, isi, ujung, alat] = ['.pb-tenun', '.pb-warna', '.pb-ujung', '.pb-teropong'].map((s) => el.querySelector<HTMLElement>(s));
  if (!wadah || !isi || !ujung || !alat) return () => {};
  const k: Kain = { el, wadah, isi, ujung, alat, f: 0, rayap: 0, fase: 0, w: el.offsetWidth, h: el.offsetHeight, tampak: false };
  semua.add(k); taruh(k);
  const io = new IntersectionObserver((e) => {
    const x = e[e.length - 1];
    k.tampak = x.isIntersecting && semua.has(k);
    /* Terlewat cepat ke bawah: kainnya langsung dianggap jadi. */
    if (!x.isIntersecting && x.boundingClientRect.bottom < 0 && semua.has(k)) usai(k);
    if (k.tampak) mulai();
  });
  const ro = new ResizeObserver(() => { k.w = el.offsetWidth; k.h = el.offsetHeight; if (semua.has(k)) taruh(k); });
  io.observe(el); ro.observe(el);
  return () => { io.disconnect(); ro.disconnect(); semua.delete(k); };
}
