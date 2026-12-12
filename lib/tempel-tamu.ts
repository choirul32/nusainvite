import { kunciNama } from './nama-tamu.ts';
import { nomorWa } from './pesan-wa.ts';

/* Tempel daftar tamu sekaligus: satu tamu per baris, "Nama | kuota | nomor HP".
   Pemisah boleh "|" atau Tab (hasil salin dari spreadsheet). Kuota dan HP opsional;
   bila kolom kedua berupa nomor HP, kuota dianggap bawaan.
   Modul murni: dipakai browser untuk pratinjau dan server untuk menyimpan (server
   mengurai ulang teks mentah, tidak mempercayai hasil pratinjau). */

export const KUOTA_BAWAAN = 2;
export const MAKS_BARIS = 300;

export type BarisTempel = {
  baris: number;
  nama: string;
  kuota: number;
  hp: string;
  /** Alasan baris dilewati; kosong = akan disimpan. */
  lewat: string;
};

export function bacaTempel(teks: string, namaAda: string[] = []): BarisTempel[] {
  const sudah = new Set(namaAda.map(kunciNama));
  const hasil: BarisTempel[] = [];
  const baris = String(teks ?? '').replace(/\r\n?/g, '\n').split('\n');

  baris.forEach((mentah, i) => {
    if (!mentah.trim()) return;
    const bagian = mentah.split(/\||\t/).map((x) => x.trim());
    const nama = bagian[0].replace(/\s+/g, ' ').replace(/^\d+[.)]\s+/, '').slice(0, 120);
    let kuotaTeks = bagian[1] ?? '';
    let hp = bagian[2] ?? '';
    if (!hp && kuotaTeks.replace(/\D/g, '').length >= 7) {
      hp = kuotaTeks;
      kuotaTeks = '';
    }

    const r: BarisTempel = { baris: i + 1, nama, kuota: KUOTA_BAWAAN, hp: '', lewat: '' };
    if (kuotaTeks) {
      const k = Number(kuotaTeks.replace(/\s*(orang|org|pax)\s*$/i, ''));
      if (Number.isInteger(k) && k >= 1 && k <= 20) r.kuota = k;
      else r.lewat = 'kuota harus 1–20';
    }
    const n = nomorWa(hp);
    if (n === null) r.lewat ||= 'nomor HP tidak valid';
    else r.hp = n;

    const kunci = kunciNama(nama);
    if (nama.length < 2 || kunci.length < 2) r.lewat = 'nama terlalu pendek';
    else if (sudah.has(kunci)) r.lewat ||= 'nama sudah ada';
    if (!r.lewat) sudah.add(kunci);

    if (hasil.length >= MAKS_BARIS) r.lewat = `lebih dari ${MAKS_BARIS} baris`;
    hasil.push(r);
  });
  return hasil;
}
