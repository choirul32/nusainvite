import { kurangiGerak } from '../popup-jawa/gerak';

/* Taburan kelopak kertas sekali jalan. Tiap kelopak hanya menganimasikan transform dan opacity lewat
   Web Animations, lalu dibuang. Tidak ada apa-apa bila tamu meminta gerak dikurangi. */

const WARNA = ['#c9765a', '#e0a487', '#f2d3bf', '#b58642', '#8a9b80'];
const acak = (a: number, b: number) => a + Math.random() * (b - a);

/** Tabur dari atas layar; `induk` harus di dalam .dk-akar supaya gayanya terbaca. */
export function tabur(induk: HTMLElement, jumlah = 14): void {
  if (kurangiGerak() || !('animate' in induk)) return;
  const wadah = document.createElement('div');
  wadah.className = 'dk-kelopak';
  wadah.setAttribute('aria-hidden', 'true');
  induk.appendChild(wadah);
  const tinggi = window.innerHeight;
  const semua = Array.from({ length: jumlah }, (_, i) => {
    const el = document.createElement('i');
    const u = acak(9, 16);
    el.style.cssText = `width:${u}px;height:${u * 1.3}px;background:${WARNA[i % WARNA.length]};left:${acak(12, 88)}%`;
    wadah.appendChild(el);
    const [x, putar] = [acak(-70, 70), acak(-260, 260)];
    const y = tinggi * acak(0.55, 0.95);
    return el.animate([
      { transform: `translate3d(0,0,0) rotate(${acak(0, 360)}deg) scale(.4)`, opacity: 0 },
      { transform: `translate3d(${-x * 0.6}px,${y * 0.22}px,0) rotate3d(1,.6,.3,${putar * 0.4}deg)`, opacity: 1, offset: 0.22 },
      { transform: `translate3d(${x * 0.5}px,${y * 0.62}px,0) rotate3d(1,.6,.3,${putar * 0.8}deg)`, opacity: 1, offset: 0.65 },
      { transform: `translate3d(${x}px,${y}px,0) rotate3d(1,.6,.3,${putar}deg)`, opacity: 0 },
    ], { duration: acak(1300, 2300), delay: acak(0, 220), easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'both' }).finished;
  });
  void Promise.allSettled(semua).then(() => wadah.remove());
}
