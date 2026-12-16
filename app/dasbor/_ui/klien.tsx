'use client';

/* Pintu masuk komponen dashboard yang butuh interaksi di browser. Isinya dipecah per
   kelompok; state tingkat modul (toast, penjaga tautan) masing-masing hanya ada di satu
   berkas. Komponen tanpa interaksi ada di ./komponen.tsx (server). */

export { MenuUtama } from './menu';
export { Toast, tampilkanToast, HapusUrungkan } from './toast';
export { TombolKirim, FormNatif, TombolNatif, Konfirmasi } from './form';
export { TolakBukti, FotoBukti } from './bukti';
export { FormSimpan, TombolSalin } from './simpan';
export { Pratinjau, PilihTemplate } from './pratinjau';
