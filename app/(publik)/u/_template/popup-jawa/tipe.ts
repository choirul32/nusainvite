/* Bentuk data polos tiap bagian template Pop-up Jawa. Diisi oleh susun.ts dari UndanganProps;
   bagian yang datanya kosong bernilai null / daftar kosong dan tidak dirender. */

export type DataSampul = {
  tamu: string;
  tagline: string;
  nama1: string;
  nama2: string;
  /** "13 · 03 · 2027"; kosong bila tanggal tidak terbaca. */
  tanggal: string;
  /** "S·B" untuk segel lilin. */
  inisial: string;
};

export type DataJudul = {
  tagline: string;
  nama1: string;
  nama2: string;
  /** "SABTU · 13 MARET 2027"; kosong bila tidak ada sesi. */
  tanggal: string;
};

export type DataKutipan = { teks: string; sumber: string };

export type DataOrang = {
  nama: string;
  /** "Putri dari Bapak ... & Ibu ..." (apa adanya dari dasbor). */
  ortu: string;
  ig: string;
  /** URL foto; null bila belum diunggah (bingkai memakai inisial). */
  foto: string | null;
  inisial: string;
};

export type DataSesi = {
  id: string;
  nama: string;
  tanggal: string;
  jam: string;
  lokasi: string;
  mulaiIso: string;
  judulKalender: string;
  deskripsiKalender: string;
};

export type DataAcara = {
  sesi: DataSesi[];
  sekarangIso: string;
  mapsUrl: string;
  liveUrl: string;
  catatan: string[];
  dresscode: string;
};

export type DataKisah = { tahun: string; judul: string; teks: string };

export type FotoGaleri = { src: string; ket: string; alt: string };

export type DataUcapan = {
  daftar: { id: string; nama: string; pesan: string; waktu: string; lukisan?: string | null }[];
  namaTamu: string | null;
  tokenUcapan: string | null;
  slug: string | null;
  pratinjau: boolean;
};

export type DataRsvp = {
  sesi: { id: string; nama: string; jam: string; jawaban: { status: 'hadir' | 'tidak'; jumlah: number } | null }[];
  namaTamu: string | null;
  kuota: number;
  tokenRsvp: string | null;
  bisaRsvp: boolean;
  pratinjau: boolean;
  statusRsvp: string | null;
  batasTeks: string | null;
  qrUrl: string | null;
  kode: string;
  pasangan: string;
};

export type DataKado = {
  rekening: { bank: string; nomor: string; atasNama: string } | null;
  qris: string | null;
  alamat: string;
  inisial: string;
};

export type DataPenutup = { kalimat: string; turut: string[]; pasangan: string };

export type DataHalaman = {
  sampul: DataSampul;
  judul: DataJudul;
  kutipan: DataKutipan | null;
  mempelai: [DataOrang, DataOrang];
  acara: DataAcara | null;
  kisah: DataKisah[];
  galeri: FotoGaleri[];
  ucapan: DataUcapan | null;
  rsvp: DataRsvp | null;
  kado: DataKado | null;
  penutup: DataPenutup;
};
