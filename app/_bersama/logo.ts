/* Lambang Nusainvite: perahu layar. Dipakai landing page, favicon, ikon PWA, dan gambar Open Graph. */
export const WARNA = { tinta: '#0E3B4A', koral: '#F2684A', kuning: '#F7B23B', pasir: '#FFF4E2' };

const LAYAR = `<path d="M30 6V42H8Z" fill="${WARNA.koral}"/><path d="M34 14V42H55Z" fill="${WARNA.kuning}"/>`;
const LAMBUNG = 'M6 47H58C55 55 48 59 40 59H24C16 59 9 55 6 47Z';

export const logoSvg = (lambung: string = WARNA.tinta) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">${LAYAR}<path d="${LAMBUNG}" fill="${lambung}"/></svg>`;

/** Untuk `<img src>`, termasuk di dalam ImageResponse. */
export const logoData = (lambung?: string) => `data:image/svg+xml,${encodeURIComponent(logoSvg(lambung))}`;
