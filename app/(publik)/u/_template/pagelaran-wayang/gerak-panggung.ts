/* Mesin gerak panggung Pagelaran Wayang, diport dari demo public/pagelaran-wayang/index.html.
   Semua gerak adalah fungsi dari posisi gulir P (0..1) di dalam #pw-lakon, jadi bisa maju-mundur.
   Waktu panggung T = P * 1.36: 0-.66 pembuka & babak 1, .66-1.02 babak 2 & 3 (hujan, lamaran),
   sisanya surup dan pendopo. Elemen dicari di dalam akar template; dipanggil hanya di klien. */

const jepit = (x: number) => Math.min(1, Math.max(0, x));
const alus = (x: number) => x * x * (3 - 2 * x);

/** Interpolasi halus antar pasangan [posisi, nilai]. */
export function kf(p: number, ...t: [number, number][]): number {
  if (p <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    if (p <= t[i][0]) {
      const [a, u] = t[i - 1];
      const [b, v] = t[i];
      return u + (v - u) * alus((p - a) / (b - a));
    }
  }
  return t[t.length - 1][1];
}

export function pasangPanggung(akar: HTMLElement): () => void {
  const $ = <T extends Element = HTMLElement>(id: string) => akar.querySelector(`#pw-${id}`) as T;
  const lakon = $('lakon');
  const kelir = $('kelir');
  const lentera = [...akar.querySelectorAll<SVGGElement>('#pw-lentera .pw-nyala')];
  let W = 0, H = 0, hr = 0, lr = 0, hg = 0, lg = 0, hp = 0, lp = 0, dasar = 0, atas = 0;

  const ukur = () => {
    const r = kelir.getBoundingClientRect();
    W = r.width; H = r.height; dasar = H * 0.91;
    atas = lakon.getBoundingClientRect().top + window.scrollY;
    const acara = $('acara');
    hr = Math.max(80, Math.min(H * 0.56, W * 0.92, dasar - H * 0.19 - 160)); lr = (hr * 240) / 446;
    hg = Math.min(H * 0.74, W * 1.45); lg = (hg * 400) / 520;
    lp = Math.max(200, Math.min(W * 1.16, H * 0.86, 900, (dasar - acara.offsetTop - acara.offsetHeight) * 1.2 * 1.6));
    hp = (lp * 500) / 800;
    const ukuran: [string, number, number][] = [
      ['rp', lr, (hr * 520) / 446], ['rw', lr, (hr * 520) / 446], ['pyg', (hr * 400) / 520, hr],
      ['gk', lg, (hg * 640) / 520], ['gt', lg, (hg * 640) / 520], ['pdp', lp, hp],
    ];
    for (const [id, w, h] of ukuran) { $(id).style.width = `${w}px`; $(id).style.height = `${h}px`; }
  };

  const taruh = (id: string, x: number, y: number, r = 0, s = 1) => {
    $(id).style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${s})`;
  };
  const lengan = (k: string, a: number, b: number) => {
    $<SVGGElement>(`${k}a`).setAttribute('transform', `rotate(${a.toFixed(1)})`);
    $<SVGGElement>(`${k}b`).setAttribute('transform', `translate(0 80) rotate(${b.toFixed(1)})`);
  };
  /* Tongkat tangan mengikuti telapak. */
  const gapit = (id: string, sx: number, sy: number, a: number, b: number) => {
    const A = (a * Math.PI) / 180, B = ((a + b) * Math.PI) / 180;
    const x = sx - 80 * Math.sin(A) - 84 * Math.sin(B), y = sy + 80 * Math.cos(A) + 84 * Math.cos(B);
    const l = $<SVGLineElement>(id);
    l.setAttribute('x1', String(x)); l.setAttribute('y1', String(y));
    l.setAttribute('x2', String(120 + (x - 120) * 0.45)); l.setAttribute('y2', '520');
  };
  const teks = (id: string, o: number) => {
    const e = $(id);
    e.style.opacity = String(o);
    e.style.visibility = o > 0.02 ? 'visible' : 'hidden';
    e.style.transform = `translateY(${((1 - o) * 18).toFixed(1)}px)`;
  };
  const kabut = (id: string, o: number) => { $(id).style.opacity = String(o); $(id).style.visibility = o > 0.02 ? 'visible' : 'hidden'; };

  const gambar = (P: number) => {
    const T = P * 1.36, p = T < 0.66 ? T : T < 1.02 ? 0.66 : T - 0.36;
    const udan = kf(T, [0.68, 0], [0.73, 1], [0.81, 1], [0.85, 0]), lamar = kf(T, [0.86, 0], [0.91, 1], [1.01, 1], [1.05, 0]);
    const cilik = 1 - 0.15 * udan, hp2 = hr, wp = (hp2 * 400) / 520;
    taruh('pyg', W / 2 - wp / 2, dasar - hp2 + (1 - udan) * hp2 * 1.15);
    $('pyg').style.visibility = udan > 0.01 ? 'visible' : 'hidden';
    kabut('udan', udan); kabut('melati', lamar);
    teks('c3', kf(T, [0.7, 0], [0.74, 1], [0.8, 1], [0.84, 0]));
    teks('c4', kf(T, [0.87, 0], [0.91, 1], [0.99, 1], [1.02, 0]));
    // gunungan: tertutup, terangkat, menyibak, lalu jadi bingkai di tepi
    const buka = kf(p, [0.02, 0], [0.17, 1]), angkat = kf(p, [0, 0], [0.06, 1], [0.17, 0]) * H * 0.05, jauh = kf(p, [0.26, 0], [0.34, 1]);
    const geser = buka * (W * 0.5 + lg * 0.25) + jauh * lg * 0.6;
    taruh('gk', W / 2 - lg / 2 - geser, dasar - hg - angkat, -buka * 9);
    taruh('gt', W / 2 - lg / 2 + geser, dasar - hg - angkat, buka * 9);
    teks('asma', kf(p, [0.1, 0], [0.17, 1], [0.25, 1], [0.3, 0]));
    // dua wayang masuk, bertemu, lalu menepi
    const masuk = kf(p, [0.29, 0], [0.42, 1]), dekat = kf(p, [0.48, 0], [0.57, 1]), pamit = kf(p, [0.68, 0], [0.77, 1]);
    const jarak = W / 2 + lr + 20, tuju = Math.min(W * 0.28, lr * 0.9);
    const x = jarak + (tuju - jarak) * masuk - dekat * lr * 0.1 + pamit * (jarak - tuju + lr * 0.2);
    const ayun = Math.sin(masuk * Math.PI * 5) * (1 - masuk) * 5 + Math.sin(pamit * Math.PI * 4) * 3;
    const lonjak = Math.abs(Math.sin(masuk * Math.PI * 5)) * (1 - masuk) * H * 0.02;
    taruh('rp', W / 2 - x - lr / 2, dasar - hr - lonjak, ayun + dekat * (1 - pamit) * 3 + lamar * 4, cilik);
    taruh('rw', W / 2 + x - lr / 2, dasar - hr - lonjak, -ayun - kf(p, [0.58, 0], [0.64, 1], [0.68, 0]) * 4 - lamar * 5, cilik);
    const pa = kf(p, [0.3, -10], [0.38, -20], [0.44, -48], [0.5, -38], [0.58, -62], [0.68, -30]) - udan * 22 - lamar * 18;
    const pb = kf(p, [0.3, -30], [0.44, -40], [0.52, -78], [0.58, -34], [0.68, -70]) - udan * 24 - lamar * 62;
    const wa = kf(p, [0.3, -8], [0.4, -14], [0.45, -44], [0.52, -20], [0.6, -40], [0.68, -16]) - udan * 6 + lamar * 14;
    const wb = kf(p, [0.3, -40], [0.45, -38], [0.52, -112], [0.6, -70], [0.68, -100]) - udan * 40 - lamar * 30;
    lengan('pd', pa, pb); lengan('pk', kf(p, [0.3, 16], [0.45, 26], [0.6, 10]), kf(p, [0.3, -20], [0.45, -50], [0.6, -30]));
    lengan('wd', wa, wb); lengan('wk', kf(p, [0.3, 10], [0.5, 16], [0.62, -14]), kf(p, [0.3, -24], [0.5, -46], [0.62, -110]));
    gapit('rpg', 164, 138, pa, pb); gapit('rwg', 156, 138, wa, wb);
    teks('c1', kf(p, [0.33, 0], [0.39, 1], [0.46, 1], [0.5, 0]));
    teks('c2', kf(T, [0.51, 0], [0.56, 1], [0.64, 1], [0.68, 0]));
    // surup, pendopo naik, lentera menyala satu per satu
    $('senja').style.opacity = String(kf(p, [0.67, 0], [0.74, 1]));
    $('surup').style.opacity = String(kf(p, [0.72, 0], [0.82, 1]));
    taruh('pdp', W / 2 - lp / 2, dasar - hp * 0.985 + (1 - kf(p, [0.69, 0], [0.81, 1])) * hp * 1.25);
    lentera.forEach((n, i) => n.setAttribute('opacity', String(kf(p, [0.83 + i * 0.02, 0], [0.85 + i * 0.02, 1]))));
    teks('acara', kf(p, [0.84, 0], [0.91, 1]));
    $('tuntun').style.opacity = String(jepit(1 - P * 80));
    $('tuntun').style.visibility = P > 0.0125 ? 'hidden' : 'visible';
  };

  let p = 0, tuju = 0, jalan = false, bingkai = 0;
  const diam = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tik = () => {
    p += (tuju - p) * (diam ? 1 : 0.14);
    if (Math.abs(tuju - p) < 0.0004) { p = tuju; jalan = false; }
    gambar(p);
    if (jalan) bingkai = requestAnimationFrame(tik);
  };
  const baca = () => {
    kelir.classList.toggle('pw-leren', window.scrollY > atas + lakon.offsetHeight);
    tuju = jepit((window.scrollY - atas) / Math.max(1, lakon.offsetHeight - H));
    if (!jalan) { jalan = true; bingkai = requestAnimationFrame(tik); }
  };
  const ubahUkuran = () => { ukur(); baca(); gambar(p); };
  const langsung = () => window.scrollTo({ top: atas + lakon.offsetHeight - H, behavior: 'instant' });
  const tombol = $('langsung');

  window.addEventListener('scroll', baca, { passive: true });
  window.addEventListener('resize', ubahUkuran);
  tombol.addEventListener('click', langsung);
  ukur(); gambar(0); baca();
  return () => {
    window.removeEventListener('scroll', baca);
    window.removeEventListener('resize', ubahUkuran);
    tombol.removeEventListener('click', langsung);
    cancelAnimationFrame(bingkai);
  };
}
