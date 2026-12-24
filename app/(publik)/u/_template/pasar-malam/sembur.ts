import { kurangiGerak } from '../popup-jawa/gerak';
import { BUNGA, KELOPAK } from './aset';

/** Bunga dan kelopak tersembur dari satu titik di dalam `el` (persen kotaknya), lalu jatuh dan hilang. */
export function sembur(el: Element | null, x = 50, y = 40, n = 14, jauh = 120): void {
  if (!el || kurangiGerak()) return;
  for (let i = 0; i < n; i++) {
    const im = document.createElement('img');
    im.src = i % 3 ? KELOPAK.src : BUNGA[(i / 3) % BUNGA.length | 0].src;
    im.alt = '';
    const u = i % 3 ? 14 : 26;
    im.style.cssText = `position:absolute;z-index:9;left:${x}%;top:${y}%;width:${u}px;height:${u}px;margin:${-u / 2}px;object-fit:contain;max-width:none;pointer-events:none`;
    el.append(im);
    const a = -1.57 + ((i + 0.5) / n - 0.5) * 4.6;
    const s = jauh * (0.55 + ((i * 37) % 10) / 16);
    const [dx, dy] = [Math.cos(a) * s, Math.sin(a) * s];
    im.animate([
      { transform: 'scale(.2)', opacity: 1, easing: 'cubic-bezier(.12,.8,.4,1)' },
      { transform: `translate(${dx}px,${dy}px) rotate(${dx * 2}deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' },
      { transform: `translate(${dx * 1.25}px,${dy + jauh * 1.5}px) rotate(${dx * 4}deg)`, opacity: 0 },
    ], { duration: 1250 + (i % 5) * 110 }).onfinish = () => im.remove();
  }
}
