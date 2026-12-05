import type { Db } from './db';
import { daftarAcaraAdmin } from './admin.ts';
import { faktaAcara, hitungMundur, statusAcara, wajibLengkap, type FaktaAcara } from './langkah-acara.ts';

/* Beranda admin: setiap acara dengan status, hitung mundur, dan satu "aksi berikutnya",
   diurutkan dari yang paling mendesak. */
export type BarisBeranda = {
  projectId: number;
  nama: string;
  kodePesanan: string | null;
  status: ReturnType<typeof statusAcara>;
  mundur: string;
  hari: number | null;
  aksi: string;
  bagian: string;     // tujuan setelah memilih acara, lihat tautanBagian()
  prioritas: number;  // 0 = paling mendesak
  jumlahTamu: number;
};

export function aksiBerikutnya(f: FaktaAcara, kini = new Date()): { aksi: string; bagian: string; prioritas: number } {
  const m = hitungMundur(f.sesi, kini);
  if (f.terbit && m.hari !== null && m.hari < 0) return { aksi: 'Acara sudah lewat', bagian: 'ringkasan', prioritas: 9 };
  if (f.status === 'revisi') return { aksi: 'Kerjakan revisi, lalu kirim pratinjau baru', bagian: 'acara:isi', prioritas: 0 };
  if (f.status === 'disetujui' && !f.terbit) return { aksi: 'Terbitkan undangan', bagian: 'acara:terbit', prioritas: 1 };
  const dekat = m.hari !== null && m.hari >= 0 && m.hari <= 7;
  const w = wajibLengkap(f);
  if (dekat && !f.terbit) {
    return { aksi: w.ok ? 'Hari H dekat: selesaikan persetujuan & terbit' : `Hari H dekat: lengkapi ${w.kurang.join(', ')}`, bagian: w.ok ? 'acara:terbit' : 'acara:detail', prioritas: 2 };
  }
  if (dekat && f.terbit) return { aksi: 'Siapkan check-in hari H', bagian: 'checkin', prioritas: 2 };
  if (!w.ok) return { aksi: `Lengkapi ${w.kurang.join(', ')}`, bagian: w.kurang.includes('minimal 1 tamu') && w.kurang.length === 1 ? 'tamu' : 'acara:detail', prioritas: 3 };
  if (f.status === 'belum' || f.status === 'berubah') {
    return { aksi: f.status === 'berubah' ? 'Draft berubah: kirim pratinjau baru' : 'Kirim pratinjau ke klien', bagian: 'acara:terbit', prioritas: 3 };
  }
  if (f.status === 'menunggu') return { aksi: 'Menunggu klien menyetujui pratinjau', bagian: 'acara:terbit', prioritas: 4 };
  return { aksi: 'Pantau RSVP tamu', bagian: 'ringkasan', prioritas: 5 };
}

export async function daftarBeranda(db: Db, kini = new Date()): Promise<BarisBeranda[]> {
  const acara = await daftarAcaraAdmin(db);
  const hasil: BarisBeranda[] = [];
  for (const a of acara) {
    const f = await faktaAcara(db, a.projectId);
    if (!f) continue;
    const m = hitungMundur(f.sesi, kini);
    const nama = [f.nama1, f.nama2].filter(Boolean).join(' & ') || '(nama belum diisi)';
    hasil.push({
      projectId: a.projectId, nama, kodePesanan: a.kodePesanan,
      status: statusAcara(f, kini), mundur: m.label, hari: m.hari, jumlahTamu: f.jumlahTamu,
      ...aksiBerikutnya(f, kini),
    });
  }
  const urutHari = (h: number | null) => (h === null ? Number.MAX_SAFE_INTEGER : h < 0 ? Number.MAX_SAFE_INTEGER - 1 : h);
  return hasil.sort((x, y) => x.prioritas - y.prioritas || urutHari(x.hari) - urutHari(y.hari) || y.projectId - x.projectId);
}
