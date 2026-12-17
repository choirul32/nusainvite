'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MotionConfig } from 'motion/react';
import { LogOut, Search } from 'lucide-react';
import { Sidebar, SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar-menu';
import { Toaster } from '@/components/ui/sonner';
import { cn } from '@/components/utils';
import { MENU, MENU_LAIN, aktif } from './menu';
import { PaletPerintah } from './palet';

type Props = { email: string; inisial: string; buktiBaru: number; children: React.ReactNode };

/* Kerangka dasbor v2. Laptop (≥768px): sidebar shadcn yang bisa diciutkan ke ikon.
   HP: bilah atas tipis + menu bawah. Palet Ctrl+K di keduanya. */
export function Kerangka({ email, inisial, buktiBaru, children }: Props) {
  const path = usePathname();
  const [palet, setPalet] = useState(false);
  const lencana = (href: string) => (href === '/dasbor/pesanan' && buktiBaru > 0 ? buktiBaru : 0);

  return (
    <MotionConfig reducedMotion="user">
      <SidebarProvider>
        <Sidebar collapsible="icon" className="hidden md:flex">
          <SidebarHeader className="flex-row items-center justify-between px-3 pt-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
            <Link href="/dasbor" className="text-lg font-bold text-white group-data-[collapsible=icon]:hidden">
              Nusainvite
            </Link>
            <SidebarTrigger aria-label="Ciutkan sidebar" className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-white" />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Cari / perintah (Ctrl K)"
                    onClick={() => setPalet(true)}
                    className="mb-2 h-10 border border-sidebar-border bg-white/5"
                  >
                    <Search aria-hidden="true" />
                    <span className="flex-1">Cari / perintah</span>
                    <kbd className="rounded border border-sidebar-border px-1.5 font-mono text-xs">Ctrl K</kbd>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {[...MENU, ...MENU_LAIN].map((m) => (
                  <SidebarMenuItem key={m.href}>
                    <SidebarMenuButton asChild isActive={aktif(path, m)} tooltip={m.label} className="h-10 text-[15px]">
                      <Link href={m.href}>
                        <m.ikon aria-hidden="true" />
                        <span>{m.label}</span>
                      </Link>
                    </SidebarMenuButton>
                    {lencana(m.href) ? (
                      <SidebarMenuBadge className="bg-primary text-primary-foreground" aria-label={`${buktiBaru} bukti baru`}>
                        {buktiBaru}
                      </SidebarMenuBadge>
                    ) : null}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t border-sidebar-border">
            <div className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground" aria-hidden="true">
                {inisial}
              </span>
              <p className="min-w-0 flex-1 truncate text-sm group-data-[collapsible=icon]:hidden" title={email}>
                {email}
              </p>
              <button
                type="submit"
                form="form-keluar"
                aria-label="Keluar"
                className="flex size-9 items-center justify-center rounded-md hover:bg-sidebar-accent hover:text-white group-data-[collapsible=icon]:hidden"
              >
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </div>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="min-w-0">
          <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-card px-4 md:hidden">
            <Link href="/dasbor" className="text-lg font-bold">
              Nusainvite
            </Link>
            <button
              type="button"
              onClick={() => setPalet(true)}
              aria-label="Cari / perintah"
              className="flex size-11 items-center justify-center rounded-md hover:bg-muted"
            >
              <Search className="size-5" aria-hidden="true" />
            </button>
          </header>
          {/* SidebarInset sudah <main>; pembungkus isi cukup div. */}
          <div className="mx-auto w-full max-w-[1120px] flex-1 px-4 pt-5 pb-[calc(96px+env(safe-area-inset-bottom))] text-[15px] leading-[1.45] min-[900px]:mx-0 min-[900px]:px-8 min-[900px]:pt-7 min-[900px]:pb-15">
            {children}
          </div>
        </SidebarInset>

        <nav
          aria-label="Menu utama"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          {MENU.map((m) => {
            const a = aktif(path, m);
            return (
              <Link
                key={m.href}
                href={m.href}
                aria-current={a ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[13px] font-medium text-muted-foreground',
                  a && 'text-foreground',
                )}
              >
                <m.ikon className={cn('size-5', a && 'text-foreground')} aria-hidden="true" />
                {m.label}
                {lencana(m.href) ? (
                  <span className="absolute top-1.5 left-[calc(50%+6px)] min-w-5 rounded-full bg-primary px-1 text-center text-xs leading-5 font-bold text-primary-foreground" aria-label={`${buktiBaru} bukti baru`}>
                    {buktiBaru}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <form id="form-keluar" action="/api/auth/keluar" method="post" hidden />
        <PaletPerintah buka={palet} setBuka={setPalet} />
        <Toaster position="top-center" />
      </SidebarProvider>
    </MotionConfig>
  );
}
