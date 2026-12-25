/* Warna yang meresap turun di kain tiap bagian. Hanya `transform` yang berubah: topeng tepi rembesan ikut turun
   bersama wadahnya, sedangkan isinya digeser balik sehingga kainnya tampak diam. Satu putaran untuk semua kain,
   dan berhenti bila tidak ada kain yang sedang meresap. */
type Kain = { el: HTMLElement; wadah: HTMLElement; isi: HTMLElement; basah: HTMLElement; f: number; rayap: number; h: number; tampak: boolean };
/** Tinggi jari-jari rembesan; sama dengan --jari di dasar.css. */
const JARI = 110;
const semua = new Set<Kain>();
let bingkai = 0;
let lalu = 0;

const taruh = (k: Kain) => {
  const s = k.h + JARI - k.f;
  k.wadah.style.transform = `translate3d(0,${-s}px,0)`;
  k.isi.style.transform = `translate3d(0,${s}px,0)`;
  k.basah.style.transform = `translate3d(0,${k.f - JARI}px,0)`;
};
function usai(k: Kain) {
  semua.delete(k);
  k.el.setAttribute('data-usai', '');
  for (const x of [k.wadah, k.isi, k.basah]) x.style.transform = '';
}
function langkah(t: number) {
  const dt = Math.min(0.05, (t - lalu) / 1000);
  lalu = t;
  const T = window.innerHeight;
  const daftar = [...semua].filter((k) => k.tampak);
  const atas = daftar.map((k) => k.el.getBoundingClientRect().top);
  daftar.forEach((k, i) => {
    /* Batas warnanya sedikit di bawah tengah layar, lalu terus merayap sendiri selama kainnya terlihat. */
    k.rayap += dt * 44;
    const tuju = T * 0.7 - atas[i] + k.rayap;
    if (tuju > k.f) k.f += Math.min(1500, (tuju - k.f) * 3.4 + 24) * dt;
    if (k.f >= k.h + JARI) usai(k); else taruh(k);
  });
  bingkai = [...semua].some((k) => k.tampak) ? requestAnimationFrame(langkah) : 0;
}
const mulai = () => { if (!bingkai) { lalu = performance.now(); bingkai = requestAnimationFrame(langkah); } };

/** Pasang kain; mengembalikan pelepasnya. */
export function pasangKain(el: HTMLElement): () => void {
  const [wadah, isi, basah] = ['.bb-celup', '.bb-warna', '.bb-basah'].map((s) => el.querySelector<HTMLElement>(s));
  if (!wadah || !isi || !basah) return () => {};
  const k: Kain = { el, wadah, isi, basah, f: 0, rayap: 0, h: el.offsetHeight, tampak: false };
  semua.add(k); taruh(k);
  const io = new IntersectionObserver((e) => {
    const x = e[e.length - 1];
    k.tampak = x.isIntersecting && semua.has(k);
    /* Terlewat cepat ke bawah: kainnya langsung dianggap jadi. */
    if (!x.isIntersecting && x.boundingClientRect.bottom < 0 && semua.has(k)) usai(k);
    if (k.tampak) mulai();
  });
  const ro = new ResizeObserver(() => { k.h = el.offsetHeight; if (semua.has(k)) taruh(k); });
  io.observe(el); ro.observe(el);
  return () => { io.disconnect(); ro.disconnect(); semua.delete(k); };
}
