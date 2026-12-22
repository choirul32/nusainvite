import type { JenisStiker } from '../../../../../lib/stiker.ts';

/* Gambar satu stiker. Nilai "100" berupa SVG, sisanya ilustrasi WebP. */

export default function GambarStiker({ jenis }: { jenis: JenisStiker }) {
  if (jenis === 'seratus') {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <ellipse cx="32" cy="32" rx="28" ry="22" fill="#fff" stroke="#c8323a" strokeWidth="3" />
        <text x="32" y="40" textAnchor="middle" fontWeight="700" fontSize="24" fill="#c8323a">100</text>
        <path d="M12 48 q20 8 40 0" fill="none" stroke="#c8323a" strokeWidth="2.5" />
      </svg>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/rapor-cinta/gambar/st-${jenis}.webp`} alt="" draggable={false} loading="lazy" />;
}
