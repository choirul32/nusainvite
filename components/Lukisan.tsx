import { bacaLukisan, BIDANG_LUKIS, jalurGoresan, WARNA_LUKIS } from '@/lib/lukisan';

/* Lukisan tamu sebagai SVG. Nilai dibaca ulang lewat bacaLukisan, jadi teks yang tidak sah tidak digambar. */
export default function Lukisan({ teks, label, className }: { teks: string; label: string; className?: string }) {
  const g = bacaLukisan(teks);
  if (!g) return null;
  return (
    <svg className={className} viewBox={`0 0 ${BIDANG_LUKIS.l} ${BIDANG_LUKIS.t}`} role="img" aria-label={label}>
      {g.map((x, i) => <path key={i} d={jalurGoresan(x.titik)} fill="none" stroke={WARNA_LUKIS[x.warna]} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
  );
}
