'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { cariPesanan, tandaiLunas, tandaiBatal } from '@/lib/pesanan';
import { terbitkanDanSapuMusik } from '@/lib/terbit';
import { kirimPesan } from '@/lib/telegram-api';
import { teksLunas, teksDibatalkan } from '@/lib/jualan';
import { catatLog } from '@/lib/log';

/* Aksi pesanan dari dashboard: melunasi, membatalkan, dan menerbitkan undangan klien.
   Semua jalur memberi tahu klien lewat bot bila ID Telegram-nya ada. */

async function siap() {
  const s = await sesiAdminBaru();
  if (!s) redirect('/masuk');
  return s;
}

const ok = (pesan: string) => `ok=${encodeURIComponent(pesan)}`;
const err = (pesan: string) => `err=${encodeURIComponent(pesan)}`;

async function kabari(tgId: number | null, teks: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!tgId || !token) return;
  await kirimPesan(token, { chat_id: tgId, text: teks }).catch(() => undefined);
}

export async function lunasiPesanan(kode: string) {
  const s = await siap();
  const h = await tandaiLunas(s.db, kode, Number(process.env.ADMIN_TG_ID) || 0);
  if (h.ok) {
    await kabari(h.klienTgId, teksLunas(kode.toUpperCase()));
    catatLog('info', 'pesanan.lunas.dasbor', { kode, projectId: h.projectId });
  }
  revalidatePath('/dasbor/pesanan');
  revalidatePath('/dasbor');
  if (h.ok) redirect(`/dasbor/undangan/${h.projectId}?tab=acara&${ok(`${kode.toUpperCase()} lunas. Undangan siap diisi.`)}`);
  redirect(`/dasbor/pesanan?${err(`${kode}: ${h.alasan}`)}`);
}

export async function batalPesanan(kode: string, f: FormData) {
  const s = await siap();
  const alasan = String(f.get('alasan') || 'Dibatalkan admin').slice(0, 200);
  const o = await cariPesanan(s.db, kode);
  const h = await tandaiBatal(s.db, kode, Number(process.env.ADMIN_TG_ID) || 0, alasan);
  if (h.ok) {
    await kabari(o?.tgId ? Number(o.tgId) : null, teksDibatalkan(kode.toUpperCase()));
    catatLog('info', 'pesanan.batal.dasbor', { kode, alasan });
  }
  revalidatePath('/dasbor/pesanan');
  redirect(`/dasbor/pesanan?${h.ok ? ok(`${kode.toUpperCase()} dibatalkan.`) : err(`${kode}: ${h.alasan}`)}`);
}

export async function terbitkanDariPesanan(kode: string) {
  const s = await siap();
  const o = await cariPesanan(s.db, kode);
  if (!o?.projectId) redirect(`/dasbor/pesanan?${err(`${kode} belum punya acara — tandai lunas dulu`)}`);
  const h = await terbitkanDanSapuMusik(s.db, Number(o.projectId), undefined, { olehAdmin: true });
  revalidatePath('/dasbor/pesanan');
  redirect(h.ok
    ? `/dasbor/undangan/${o.projectId}?tab=acara&${ok('Undangan diterbitkan dan siap dibagikan.')}`
    : `/dasbor/undangan/${o.projectId}?tab=acara&${err(h.alasan)}`);
}
