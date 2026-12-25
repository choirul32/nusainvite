/* Cahaya jendela. Tiap lembar punya gambar biasa di bawah dan gambar tembus cahaya di atasnya. Yang atas hanya terlihat di
   balik jendela miring yang diam di tengah layar, jadi lembar yang digulir tampak diangkat ke jendela. Yang berubah hanya
   `transform`: wadah bertopeng digeser, isinya digeser balik, sehingga bunganya tetap di tempat. */
type Lembar = { el: HTMLElement; sinar: HTMLElement; isi: HTMLElement; tampak: boolean };
const MIRING = -0.19;
const LERENG = Math.tan(MIRING);
const semua = new Set<Lembar>();
let bingkai = 0;
let ukuran = { l: 0, W: 0, H: 0 };
/* Jari atau tetikus menggeser jendelanya sedikit. */
const arah = { x: 0, y: 0, tx: 0, ty: 0 };

function ukur() {
  const l = window.innerWidth;
  const H = Math.round(window.innerHeight * 0.76);
  /* Bilah alamat HP mengubah tinggi layar terus-menerus; ukuran jendela hanya ikut bila berubah nyata. */
  if (l === ukuran.l && Math.abs(H - ukuran.H) < 130) return;
  ukuran = { l, W: Math.round(l < 700 ? l * 0.9 : Math.min(l * 0.62, 900)), H };
  for (const b of semua) pasangUkuran(b);
}
function pasangUkuran(b: Lembar) { b.sinar.style.width = `${ukuran.W}px`; b.sinar.style.height = `${ukuran.H}px`; }

function gambar() {
  bingkai = 0;
  arah.x += (arah.tx - arah.x) * 0.1; arah.y += (arah.ty - arah.y) * 0.1;
  const { l, W, H } = ukuran;
  const T = window.innerHeight;
  const daftar = [...semua].filter((b) => b.tampak);
  const kotak = daftar.map((b) => b.el.getBoundingClientRect());
  daftar.forEach((b, i) => {
    const X = Math.round((l - W) / 2 + arah.x * l * 0.07 - kotak[i].left);
    const Y = Math.round(T / 2 - H / 2 + arah.y * T * 0.05 - (W / 2) * LERENG - kotak[i].top);
    b.sinar.style.transform = `translate3d(${X}px,${Y}px,0) skewY(${MIRING}rad)`;
    b.isi.style.transform = `skewY(${-MIRING}rad) translate3d(${-X}px,${-Y}px,0)`;
    b.isi.style.height = `${b.el.offsetHeight}px`; b.isi.style.width = `${b.el.offsetWidth}px`;
  });
  if (daftar.length && (Math.abs(arah.tx - arah.x) > 0.01 || Math.abs(arah.ty - arah.y) > 0.01)) minta();
}
const minta = () => { if (!bingkai) bingkai = requestAnimationFrame(gambar); };
const saatUkur = () => { ukur(); minta(); };
const saatJari = (e: PointerEvent) => { arah.tx = (e.clientX / window.innerWidth) * 2 - 1; arah.ty = (e.clientY / window.innerHeight) * 2 - 1; minta(); };

/** Pasang cahaya di satu lembar (.hb-sinar > .hb-terang); mengembalikan pelepasnya. */
export function pasangJendela(el: HTMLElement): () => void {
  const sinar = el.querySelector<HTMLElement>('.hb-sinar');
  const isi = el.querySelector<HTMLElement>('.hb-terang');
  if (!sinar || !isi) return () => {};
  const b: Lembar = { el, sinar, isi, tampak: false };
  if (!semua.size) {
    window.addEventListener('scroll', minta, { passive: true }); window.addEventListener('resize', saatUkur);
    window.addEventListener('pointermove', saatJari, { passive: true }); window.addEventListener('pointerdown', saatJari, { passive: true });
  }
  semua.add(b); ukur(); pasangUkuran(b);
  const io = new IntersectionObserver((e) => { b.tampak = e[e.length - 1].isIntersecting; if (b.tampak) minta(); }, { rootMargin: '8% 0px' });
  const ro = new ResizeObserver(minta);
  io.observe(el); ro.observe(el);
  return () => {
    io.disconnect(); ro.disconnect(); semua.delete(b);
    if (semua.size) return;
    window.removeEventListener('scroll', minta); window.removeEventListener('resize', saatUkur);
    window.removeEventListener('pointermove', saatJari); window.removeEventListener('pointerdown', saatJari);
    cancelAnimationFrame(bingkai); bingkai = 0;
  };
}
