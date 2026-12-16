import type { UndanganProps } from '../../../../lib/undangan-props.ts';

/* Logika layar template boarding pass — murni, tanpa React dan tanpa impor runtime,
   supaya bisa diuji langsung dengan `node --test` (yang hanya men-strip tipe, tidak JSX).

   Aturan penting: layar yang tidak ada isinya TIDAK dirender. Undangan 200 tamu yang
   galerinya kosong tidak boleh menampilkan halaman galeri kosong di tengah geseran. */

export type KunciLayar =
  | 'cover'
  | 'mempelai'
  | 'acara'
  | 'hitung'
  | 'kisah'
  | 'galeri'
  | 'amplop'
  | 'rsvp'
  | 'ucapan';

export type Layar = {
  kunci: KunciLayar;
  /** Label pendek untuk navigasi dan pembaca layar. */
  nama: string;
};

const NAMA: Record<KunciLayar, string> = {
  cover: 'Undangan',
  mempelai: 'Mempelai',
  acara: 'Acara',
  hitung: 'Hitung mundur',
  kisah: 'Kisah',
  galeri: 'Galeri',
  amplop: 'Amplop',
  rsvp: 'RSVP',
  ucapan: 'Ucapan',
};

/** Ada isi amplop bila salah satu dari rekening, QRIS, atau alamat kado terisi. */
export function adaAmplop(a: UndanganProps['acara']): boolean {
  return Boolean(a.rekening?.bank || a.rekening?.nomor || a.qrisPath || a.kadoAlamat);
}

/** Hitung mundur hanya berguna bila masih ada sesi di masa depan. */
export function adaHitungMundur(sesi: UndanganProps['sesi'], sekarang: Date): boolean {
  return sesiTerdekat(sesi, sekarang) !== null;
}

/** Sesi terdekat yang belum lewat — target hitung mundur. null bila semuanya sudah lewat. */
export function sesiTerdekat(sesi: UndanganProps['sesi'], sekarang: Date): UndanganProps['sesi'][number] | null {
  const kandidat = sesi
    .map((s) => ({ s, t: new Date(s.mulai).getTime() }))
    .filter((x) => Number.isFinite(x.t) && x.t > sekarang.getTime())
    .sort((a, b) => a.t - b.t);
  return kandidat[0]?.s ?? null;
}

export function susunLayar(p: UndanganProps, sekarang: Date = new Date()): Layar[] {
  const layar: Layar[] = [{ kunci: 'cover', nama: NAMA.cover }];

  /* Mempelai selalu ada: nama pasangan adalah inti undangan, bahkan bila detail lain kosong. */
  layar.push({ kunci: 'mempelai', nama: NAMA.mempelai });

  if (p.sesi.length > 0) layar.push({ kunci: 'acara', nama: NAMA.acara });
  if (p.sesi.length > 0 && adaHitungMundur(p.sesi, sekarang)) layar.push({ kunci: 'hitung', nama: NAMA.hitung });
  if ((p.acara.kisah ?? []).length > 0) layar.push({ kunci: 'kisah', nama: NAMA.kisah });
  if ((p.acara.galeri ?? []).length > 0) layar.push({ kunci: 'galeri', nama: NAMA.galeri });
  if (adaAmplop(p.acara)) layar.push({ kunci: 'amplop', nama: NAMA.amplop });
  if (p.sesi.length > 0) layar.push({ kunci: 'rsvp', nama: NAMA.rsvp });
  /* Layar ucapan tampil bila sudah ada ucapan ATAU tamu bisa mengirim satu.
     Kalau hanya bergantung pada "sudah ada ucapan", undangan baru tidak akan pernah
     mendapat ucapan pertama — tamu tidak punya tempat menulisnya. */
  if (p.ucapan.length > 0 || (p.tamu && p.aksiUcapan)) layar.push({ kunci: 'ucapan', nama: NAMA.ucapan });

  return layar;
}

/** Cover tidak muncul di navigasi: tamu masuk lewat cover, bukan melompat ke sana. */
export function navigasi(layar: Layar[]): Layar[] {
  return layar.filter((l) => l.kunci !== 'cover');
}

export function teksNomorMeja(p: UndanganProps): string | null {
  const meja = p.tamu?.nomorMeja?.trim();
  return meja ? meja : null;
}
