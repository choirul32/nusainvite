'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const IKON = {
  beranda: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  acara: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  pesanan: (
    <>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
};

const MENU = [
  { href: '/dasbor', label: 'Beranda', ikon: IKON.beranda, persis: true },
  { href: '/dasbor/undangan', label: 'Acara', ikon: IKON.acara, persis: false },
  { href: '/dasbor/pesanan', label: 'Pesanan', ikon: IKON.pesanan, persis: false },
];

export function MenuUtama({ buktiBaru }: { buktiBaru: number }) {
  const path = usePathname();
  return (
    <nav className="ds-menu" aria-label="Menu utama">
      {MENU.map((m) => {
        const aktif = m.persis ? path === m.href : path.startsWith(m.href);
        return (
          <Link key={m.href} href={m.href} aria-current={aktif ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
              {m.ikon}
            </svg>
            {m.label}
            {m.href === '/dasbor/pesanan' && buktiBaru > 0 ? (
              <span className="ds-lencana" aria-label={`${buktiBaru} bukti baru`}>{buktiBaru}</span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
