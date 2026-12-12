'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { cariPesanan, tandaiLunas, tandaiBatal, tolakBukti } from '@/lib/pesanan';
import { terbitkanDanSapuMusik } from '@/lib/terbit';
import { kirimPesan } from '@/lib/telegram-api';
import { teksLunas, teksDibatalkan, teksBuktiDitolak, KB_DITOLAK, ALASAN_TOLAK } from '@/lib/jualan';
import { catatLog } from '@/lib/log';

/* Aksi pesanan dari dashboard (beranda dan halaman Pesanan): melunasi, menolak bukti,
   membatalkan, dan menerbitkan. Semua jalur memberi tahu klien lewat bot bila ID
   Telegram-nya ada. `asal` menentukan halaman tujuan setelah aksi. */

type Asal = 'beranda' | 'pesanan';

async function siap() {
  const s = await sesiAdminBaru();
  if (!s) redirect('/masuk');
  return s;
}

const ok = (pesan: string) => `ok=${encodeURIComponent(pesan)}`;
const err = (pesan: string) => `err=${encodeURIComponent(pesan)}`;
const halaman = (asal: Asal) => (asal === 'beranda' ? '/dasbor' : '/dasbor/pesanan');

/* Teks bot memakai tag HTML (<b>), jadi parse_mode wajib; tanpa itu klien melihat tag mentah. */
async function kabari(tgId: number | null | undefined, teks: string, keyboard?: unknown) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!tgId || !token) return;
  await kirimPesan(token, {
    chat_id: tgId, text: teks, parse_mode: 'HTML', ...(keyboard ? { reply_markup: keyboard } : {}),
  }).catch(() => undefined);
}

function segarkan() {
  revalidatePath('/dasbor', 'layout');
}

export async function lunasiPesanan(kode: string, asal: Asal = 'pesanan') {
  const s = await siap();
  const h = await tandaiLunas(s.db, kode, Number(process.env.ADMIN_TG_ID) || 0);
  if (h.ok) {
    await kabari(h.klienTgId, teksLunas(kode.toUpperCase()));
    catatLog('info', 'pesanan.lunas.dasbor', { kode, projectId: h.projectId });
  }
  segarkan();
  if (!h.ok) redirect(`${halaman(asal)}?${err(`${kode}: ${h.alasan}`)}`);
  if (asal === 'beranda') redirect(`/dasbor?${ok(`${kode.toUpperCase()} lunas. Klien diminta mengirim data.`)}`);
  redirect(`/dasbor/undangan/${h.projectId}?tab=acara&${ok(`${kode.toUpperCase()} lunas. Undangan siap diisi.`)}`);
}

/* Tolak bukti: pesanan kembali "menunggu bayar" supaya klien bisa kirim ulang. */
export async function tolakBuktiPesanan(kode: string, asal: Asal, f: FormData) {
  const s = await siap();
  const pilih = String(f.get('alasan') || '');
  const lain = String(f.get('lainnya') || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  const alasan = pilih === 'lainnya' ? lain : ALASAN_TOLAK[pilih];
  if (!alasan) redirect(`${halaman(asal)}?${err('Pilih atau tulis alasan penolakan')}`);

  const h = await tolakBukti(s.db, kode, Number(process.env.ADMIN_TG_ID) || 0, alasan);
  if (h.ok) {
    await kabari(h.tgId, teksBuktiDitolak(kode.toUpperCase(), alasan), KB_DITOLAK);
    catatLog('info', 'pesanan.tolak.dasbor', { kode, alasan });
  }
  segarkan();
  redirect(`${halaman(asal)}?${h.ok ? ok(`Bukti ${kode.toUpperCase()} ditolak. Klien sudah dikabari.`) : err(`${kode}: ${h.alasan}`)}`);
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
  segarkan();
  redirect(`/dasbor/pesanan?${h.ok ? ok(`${kode.toUpperCase()} dibatalkan.`) : err(`${kode}: ${h.alasan}`)}`);
}

export async function terbitkanDariPesanan(kode: string) {
  const s = await siap();
  const o = await cariPesanan(s.db, kode);
  if (!o?.projectId) redirect(`/dasbor/pesanan?${err(`${kode} belum punya acara — tandai lunas dulu`)}`);
  const h = await terbitkanDanSapuMusik(s.db, Number(o.projectId), undefined, { olehAdmin: true });
  segarkan();
  redirect(h.ok
    ? `/dasbor/undangan/${o.projectId}?tab=acara&${ok('Undangan diterbitkan dan siap dibagikan.')}`
    : `/dasbor/undangan/${o.projectId}?tab=acara&${err(h.alasan)}`);
}

/* Dari kartu "Siap terbit" di beranda: hanya untuk acara yang sudah di-ACC klien,
   jadi gerbang persetujuan tetap berlaku (tanpa olehAdmin). */
export async function terbitkanDariBeranda(projectId: number) {
  const s = await siap();
  const h = await terbitkanDanSapuMusik(s.db, projectId);
  if (h.ok) catatLog('info', 'acara.terbit.beranda', { projectId });
  segarkan();
  redirect(`/dasbor?${h.ok ? ok('Undangan diterbitkan dan siap dibagikan.') : err(h.alasan)}`);
}
