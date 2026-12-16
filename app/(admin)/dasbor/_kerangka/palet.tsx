'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { MENU, MENU_LAIN } from './menu';

/* Palet perintah Ctrl+K / Cmd+K. Sekarang: lompat ke layar. Pencarian acara ditambah di R3/R6. */
export function PaletPerintah({ buka, setBuka }: { buka: boolean; setBuka: (b: boolean) => void }) {
  const router = useRouter();

  useEffect(() => {
    function tekan(e: KeyboardEvent) {
      if (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setBuka(!buka);
      }
    }
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  }, [buka, setBuka]);

  function pergi(href: string) {
    setBuka(false);
    router.push(href);
  }

  return (
    <CommandDialog open={buka} onOpenChange={setBuka} title="Cari / perintah" description="Lompat ke layar dasbor">
      <CommandInput placeholder="Ketik nama layar…" />
      <CommandList>
        <CommandEmpty>Tidak ada yang cocok.</CommandEmpty>
        <CommandGroup heading="Buka">
          {[...MENU, ...MENU_LAIN].map((m) => (
            <CommandItem key={m.href} onSelect={() => pergi(m.href)}>
              <m.ikon aria-hidden="true" />
              {m.label}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Akun">
          <CommandItem
            onSelect={() => {
              /* Keluar lewat form POST native supaya cookie sesi dihapus server. */
              const f = document.getElementById('form-keluar') as HTMLFormElement | null;
              f?.requestSubmit();
            }}
          >
            <LogOut aria-hidden="true" />
            Keluar
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
