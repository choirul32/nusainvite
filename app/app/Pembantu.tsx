'use client';

import { useEffect } from 'react';

/* Perilaku kecil untuk semua form dashboard (tanpa mengubah form jadi komponen klien):
   - data-konfirmasi="…" pada <form>: minta konfirmasi dulu (dialog Telegram bila ada).
   - Saat dikirim: tombol jadi "Menyimpan…" dan posisi kartu diingat; setelah halaman
     dimuat ulang, layar kembali ke kartu itu (tidak melompat ke atas).
   - Chip sub-bagian: [data-bagian-wrap] berisi [data-chip] dan [data-bagian]; pilihan
     disimpan di #b=… supaya tetap sama setelah simpan. Tanpa JS semua bagian tampil.
   - Notifikasi .nx-toast hilang sendiri dan ok/err dibuang dari URL. */

type TgWebApp = { showConfirm?: (pesan: string, cb: (ok: boolean) => void) => void; isVersionAtLeast?: (v: string) => boolean };
const KUNCI = 'nx-kembali';

function konfirmasi(pesan: string): Promise<boolean> {
  const tg = (window as unknown as { Telegram?: { WebApp?: TgWebApp } }).Telegram?.WebApp;
  if (tg?.showConfirm && tg.isVersionAtLeast?.('6.2')) {
    return new Promise((ok) => tg.showConfirm!(pesan, ok));
  }
  return Promise.resolve(window.confirm(pesan));
}

function bagianDariHash(): string | null {
  const m = /(?:^#|&)b=([a-z]+)/.exec(location.hash);
  return m ? m[1] : null;
}

function pilihBagian(nama: string | null, simpanHash: boolean) {
  const wrap = document.querySelector<HTMLElement>('[data-bagian-wrap]');
  if (!wrap) return;
  const ada = Array.from(wrap.querySelectorAll<HTMLElement>('[data-chip]')).map((c) => c.dataset.chip!);
  const aktif = nama && ada.includes(nama) ? nama : ada[0];
  wrap.dataset.aktif = aktif;
  wrap.querySelectorAll<HTMLElement>('[data-chip]').forEach((c) => {
    c.classList.toggle('nx-pill-on', c.dataset.chip === aktif);
    c.setAttribute('aria-selected', String(c.dataset.chip === aktif));
  });
  if (simpanHash) history.replaceState(null, '', `${location.pathname}${location.search}#b=${aktif}`);
}

export default function Pembantu() {
  useEffect(() => {
    /* 1. Pulihkan bagian dan posisi setelah form dikirim. */
    let kembali: { path: string; id?: string; bagian?: string } | null = null;
    try { kembali = JSON.parse(sessionStorage.getItem(KUNCI) || 'null'); sessionStorage.removeItem(KUNCI); } catch { /* abaikan */ }
    const pulih = kembali && kembali.path === location.pathname ? kembali : null;
    pilihBagian(bagianDariHash() ?? pulih?.bagian ?? null, false);
    if (pulih?.id) {
      const el = document.getElementById(pulih.id);
      if (el) {
        el.scrollIntoView({ block: 'start' });
        el.classList.add('nx-sorot');
        setTimeout(() => el.classList.remove('nx-sorot'), 1600);
      }
    }

    /* 2. Notifikasi hilang sendiri; ok/err dibuang dari URL supaya muat ulang tidak menampilkannya lagi. */
    const toast = document.querySelector<HTMLElement>('.nx-toast');
    const jamToast = toast ? setTimeout(() => toast.classList.add('nx-toast-pergi'), 4500) : undefined;
    const url = new URL(location.href);
    if (url.searchParams.has('ok') || url.searchParams.has('err')) {
      url.searchParams.delete('ok'); url.searchParams.delete('err');
      history.replaceState(null, '', url.toString());
    }

    /* 3. Chip sub-bagian. */
    const klik = (e: MouseEvent) => {
      const chip = (e.target as HTMLElement).closest<HTMLElement>('[data-chip]');
      if (!chip) return;
      e.preventDefault();
      pilihBagian(chip.dataset.chip!, true);
      document.querySelector('[data-bagian-wrap]')?.scrollIntoView({ block: 'start' });
    };
    const ubahHash = () => pilihBagian(bagianDariHash(), false);

    /* 4. Konfirmasi + "Menyimpan…" + ingat posisi. */
    const kirim = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      if ((form.method || '').toLowerCase() !== 'post') return;
      const pesan = form.dataset.konfirmasi;
      if (pesan && form.dataset.sudahYakin !== '1') {
        e.preventDefault();
        const tombol = e.submitter as HTMLButtonElement | null;
        void konfirmasi(pesan).then((ya) => {
          if (!ya) return;
          form.dataset.sudahYakin = '1';
          form.requestSubmit(tombol ?? undefined);
        });
        return;
      }
      const wadah = form.closest<HTMLElement>('[id]');
      const wrap = document.querySelector<HTMLElement>('[data-bagian-wrap]');
      try {
        sessionStorage.setItem(KUNCI, JSON.stringify({ path: location.pathname, id: wadah?.id, bagian: wrap?.dataset.aktif }));
      } catch { /* abaikan */ }
      const tombol = (e.submitter as HTMLButtonElement | null) ?? form.querySelector<HTMLButtonElement>('button[type=submit]');
      if (tombol) {
        // Ditunda supaya nilai tombol tetap ikut terkirim, lalu cegah kirim dobel.
        setTimeout(() => {
          tombol.disabled = true;
          // Tombol berisi elemen (mis. baris acara) cukup diredupkan, teksnya tidak diganti.
          if (tombol.childElementCount === 0) {
            tombol.dataset.teksAsli = tombol.textContent || '';
            tombol.textContent = tombol.dataset.memuat || 'Menyimpan…';
          }
        }, 0);
      }
    };

    /* Kembali dari cache (tombol back): pulihkan tombol yang terkunci. */
    const tampil = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      document.querySelectorAll<HTMLButtonElement>('button[data-teks-asli]').forEach((b) => { b.disabled = false; b.textContent = b.dataset.teksAsli || b.textContent; });
      document.querySelectorAll<HTMLFormElement>('form[data-sudah-yakin]').forEach((f) => { delete f.dataset.sudahYakin; });
    };

    document.addEventListener('click', klik);
    document.addEventListener('submit', kirim, true);
    window.addEventListener('hashchange', ubahHash);
    window.addEventListener('pageshow', tampil);
    return () => {
      clearTimeout(jamToast);
      document.removeEventListener('click', klik);
      document.removeEventListener('submit', kirim, true);
      window.removeEventListener('hashchange', ubahHash);
      window.removeEventListener('pageshow', tampil);
    };
  }, []);
  return null;
}
