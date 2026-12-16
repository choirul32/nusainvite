import { CalendarDays, House, LayoutTemplate, ReceiptText, type LucideIcon } from 'lucide-react';

export type ItemMenu = { href: string; label: string; ikon: LucideIcon; persis: boolean };

/* Menu utama: sama untuk sidebar laptop, menu bawah HP, dan palet Ctrl+K. */
export const MENU: ItemMenu[] = [
  { href: '/dasbor', label: 'Beranda', ikon: House, persis: true },
  { href: '/dasbor/undangan', label: 'Acara', ikon: CalendarDays, persis: false },
  { href: '/dasbor/pesanan', label: 'Pesanan', ikon: ReceiptText, persis: false },
];

export const MENU_LAIN: ItemMenu[] = [
  { href: '/dasbor/template', label: 'Template', ikon: LayoutTemplate, persis: false },
];

export function aktif(path: string, m: ItemMenu) {
  return m.persis ? path === m.href : path === m.href || path.startsWith(m.href + '/');
}
