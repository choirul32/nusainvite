'use client';

import { useEffect, useRef } from 'react';
import { pasangPanggung } from './gerak-panggung';

/* Menyambungkan mesin gerak ke markup panggung yang dirender server. Tidak merender apa pun yang
   terlihat; hanya penanda untuk mencari akar template. */

export default function Penggerak() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const akar = ref.current?.closest<HTMLElement>('.pw-akar');
    if (!akar) return;
    return pasangPanggung(akar);
  }, []);
  return <span ref={ref} hidden />;
}
