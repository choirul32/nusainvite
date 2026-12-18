import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { WARNA_BABAK } from './format';

/* Efek halaman: babak/lampu panggung, dock aktif, reveal saat scroll, dan konfeti. */

export function kurangiGerak(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Lampu panggung per babak + penanda dock aktif. Mengembalikan id dock aktif dan pengubah warna lampu. */
export function useBabak(cahaya: RefObject<HTMLElement | null>, idDock: string[]) {
  const [aktif, setAktif] = useState(idDock[0] ?? '');
  const babak = useRef('tk-sec-tiket');
  const kunciDock = idDock.join('|');

  useEffect(() => {
    const ids = kunciDock.split('|').filter(Boolean);
    const babakEl = Object.keys(WARNA_BABAK).map((id) => document.getElementById(id)).filter((e): e is HTMLElement => Boolean(e));
    const dockEl = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => Boolean(e));
    const perbarui = () => {
      let dock = ids[0] ?? '';
      dockEl.forEach((s) => { if (window.scrollY >= s.getBoundingClientRect().top + window.scrollY - 220) dock = s.id; });
      setAktif(dock);
      const tengah = window.innerHeight * 0.45;
      let cur = 'tk-sec-tiket';
      babakEl.forEach((s) => { if (s.getBoundingClientRect().top < tengah) cur = s.id; });
      if (cur === babak.current) return;
      babak.current = cur;
      cahaya.current?.style.setProperty('--babak', WARNA_BABAK[cur]);
    };
    window.addEventListener('scroll', perbarui, { passive: true });
    perbarui();
    return () => window.removeEventListener('scroll', perbarui);
  }, [kunciDock, cahaya]);

  const warnaLampu = useCallback((warna: string | null) => {
    cahaya.current?.style.setProperty('--babak', warna ?? WARNA_BABAK[babak.current] ?? '#ffb43a');
  }, [cahaya]);
  return { aktif, warnaLampu };
}

/** Bagian muncul halus saat masuk layar (kelas tk-visible). */
export function useReveal(akar: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const daftar = [...(akar.current?.querySelectorAll('.tk-reveal') ?? [])];
    if (typeof IntersectionObserver === 'undefined') {
      daftar.forEach((e) => e.classList.add('tk-visible'));
      return;
    }
    const io = new IntersectionObserver((entri) => {
      entri.forEach((e) => { if (e.isIntersecting) e.target.classList.add('tk-visible'); });
    }, { threshold: 0.12 });
    daftar.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [akar]);
}

const WARNA_KONFETI = ['#ffb43a', '#ff5c86', '#5cc8ff', '#fff1d0', '#8a5cff'];

/** Letupan konfeti kecil di dalam akar template (koordinat layar). */
export function ledakKonfeti(akar: HTMLElement | null, x: number, y: number, jumlah = 22, sebar = 140) {
  if (!akar || kurangiGerak()) return;
  for (let i = 0; i < jumlah; i++) {
    const c = document.createElement('span');
    c.className = 'tk-confetti';
    const sudut = ((-90 + (Math.random() * 140 - 70)) * Math.PI) / 180;
    const jarak = sebar * (0.45 + Math.random() * 0.8);
    c.style.left = `${x}px`;
    c.style.top = `${y}px`;
    c.style.background = WARNA_KONFETI[i % WARNA_KONFETI.length];
    c.style.setProperty('--x', `${(Math.cos(sudut) * jarak).toFixed(0)}px`);
    c.style.setProperty('--y', `${(Math.sin(sudut) * jarak + sebar * 0.9).toFixed(0)}px`);
    c.style.setProperty('--r', `${(Math.random() * 900 - 450).toFixed(0)}deg`);
    c.style.setProperty('--t', `${(0.9 + Math.random() * 0.7).toFixed(2)}s`);
    akar.appendChild(c);
    setTimeout(() => c.remove(), 1700);
  }
}
