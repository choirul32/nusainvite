/* Fungsi format kecil dashboard (aman dipakai di server component). */

export const namaPasangan = (a: { nama1: string; nama2: string }) =>
  a.nama1 || a.nama2 ? `${a.nama1 || '…'} & ${a.nama2 || '…'}` : '(nama belum diisi)';

export function tanggalPendek(iso: string): string {
  return new Date(iso).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
}
