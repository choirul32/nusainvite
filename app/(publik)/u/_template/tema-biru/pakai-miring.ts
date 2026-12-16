import { useCallback } from 'react';
import { useMotionValue, useSpring } from 'motion/react';

/* Tilt tiket mengikuti kursor (hanya mouse; sentuhan dipakai untuk geser). */
export function useMiring(kurangi: boolean) {
  const miringX = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const miringY = useSpring(useMotionValue(0), { stiffness: 150, damping: 18 });
  const miringTiket = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (kurangi || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    miringY.set(((e.clientX - r.left) / r.width - 0.5) * 6);
    miringX.set(-((e.clientY - r.top) / r.height - 0.5) * 6);
    /* Kilau mengikuti kursor di atas tiket (CSS memakai dua variabel ini). */
    e.currentTarget.style.setProperty('--tb-sheen-x', `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty('--tb-sheen-y', `${((e.clientY - r.top) / r.height) * 100}%`);
  }, [kurangi, miringX, miringY]);
  const lepasMiring = useCallback(() => {
    miringX.set(0);
    miringY.set(0);
  }, [miringX, miringY]);

  return { miringX, miringY, miringTiket, lepasMiring };
}
