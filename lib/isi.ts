import type { Db } from './db.ts';
import { MAKS_FOTO } from './unggah.ts';

/* Isi undangan yang diisi pemilik dari dashboard. Semua nilai masuk ke draft_config dengan kunci
   yang sama dengan yang dibaca lib/undangan.ts (susunAcara). Tamu baru melihatnya setelah terbit. */

export type HasilIsi =
  | { ok: true; set: Record<string, unknown>; hapus: string[]; dibuang: string[] }
  | { ok: false; alasan: string };

/* Foto tunggal: sampul, satu foto per mempelai, potongan tanpa latarnya (p1/p2), dan QRIS amplop digital.
   Kunci config -> slot di URL (/{slug}/to/{token}/foto/<slot>). */
export const SLOT_FOTO = { sampul: 'foto_sampul', m1: 'foto_mempelai1', m2: 'foto_mempelai2', p1: 'potong_mempelai1', p2: 'potong_mempelai2', qris: 'qris_path' } as const;
export type SlotFoto = keyof typeof SLOT_FOTO;
export const DAFTAR_SLOT = Object.keys(SLOT_FOTO) as SlotFoto[];
export type FotoTunggal = { lama: Partial<Record<SlotFoto, string>>; baru: Partial<Record<SlotFoto, string>> };

/* Kunci draft yang dikelola tiap kelompok formulir. Menyimpan satu tab hanya boleh
   menimpa kuncinya sendiri — ini yang mencegah isi tab lain (amplop, galeri, teks)
   terhapus saat user menekan Simpan di tab yang tidak memuat kolom tersebut. */
export const KUNCI_TEKS = [
  'tagline', 'quote_teks', 'quote_sumber', 'dresscode', 'protokol', 'parkir', 'in_flight',
  'quote_penutup', 'maps_url', 'live_url', 'mempelai1', 'mempelai2', 'turut', 'kisah',
] as const;
export const KUNCI_FOTO = ['galeri', 'galeri_keterangan', ...DAFTAR_SLOT.map((s) => SLOT_FOTO[s])] as const;

/* Ambil hanya kunci yang menjadi hak formulir pemanggil. `dibuang` (berkas yang perlu
   dihapus dari storage) tetap utuh karena mengacu ke foto yang benar-benar diganti. */
export function batasiIsi(
  isi: { set: Record<string, unknown>; hapus: string[]; dibuang: string[] },
  kunci: readonly string[],
): { set: Record<string, unknown>; hapus: string[]; dibuang: string[] } {
  const izin = new Set(kunci);
  return {
    set: Object.fromEntries(Object.entries(isi.set).filter(([k]) => izin.has(k))),
    hapus: isi.hapus.filter((k) => izin.has(k)),
    dibuang: isi.dibuang,
  };
}

const satuBaris = (v: unknown, maks: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, maks);
const banyakBaris = (v: unknown, maks: number) =>
  String(v ?? '').replace(/\r\n?/g, '\n').split('\n').map((l) => l.trimEnd()).join('\n').trim().slice(0, maks);

/* Tautan hanya boleh https:// (menolak javascript:, data:, http:). '' = kosong, null = tidak sah. */
function tautan(v: unknown, maks = 300): string | null {
  const s = String(v ?? '').trim();
  if (!s) return '';
  if (s.length > maks) return null;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' ? u.href : null;
  } catch {
    return null;
  }
}

const INSTAGRAM = /^@?[A-Za-z0-9._]{1,30}$/;
const NOMOR_REKENING = /^[0-9][0-9 .-]{3,29}$/;

/* Indeks foto yang dicentang untuk dihapus (hanya yang masih ada di daftar). */
export function indeksHapusFoto(f: FormData, jumlah: number): number[] {
  const ada = new Set<number>();
  for (const v of f.getAll('hapus_foto')) {
    const n = Number(v);
    if (Number.isInteger(n) && n >= 0 && n < jumlah) ada.add(n);
  }
  return [...ada];
}

/* Rakit perubahan dari formulir "Isi undangan". `fotoBaruPath` = path foto yang baru diunggah
   (atau null). Murni, tanpa jaringan/DB, supaya mudah diuji. */
export function rakitIsi(
  f: FormData,
  galeriLama: string[],
  fotoBaruPath: string | null,
  tunggal: FotoTunggal = { lama: {}, baru: {} },
  ketLama: string[] = [],
): HasilIsi {
  const set: Record<string, unknown> = {};
  const hapus: string[] = [];
  const taruh = (kunci: string, nilai: unknown) => {
    const kosong = nilai === '' || nilai == null || (Array.isArray(nilai) && nilai.length === 0);
    if (kosong) hapus.push(kunci);
    else set[kunci] = nilai;
  };

  taruh('tagline', satuBaris(f.get('tagline'), 60));
  taruh('quote_teks', banyakBaris(f.get('quote_teks'), 300));
  taruh('quote_sumber', satuBaris(f.get('quote_sumber'), 80));
  taruh('dresscode', satuBaris(f.get('dresscode'), 80));
  taruh('protokol', banyakBaris(f.get('protokol'), 400));
  taruh('parkir', banyakBaris(f.get('parkir'), 200));
  taruh('in_flight', satuBaris(f.get('in_flight'), 40));
  taruh('quote_penutup', banyakBaris(f.get('quote_penutup'), 200));
  taruh('kado_alamat', banyakBaris(f.get('kado_alamat'), 240));

  for (const [kunci, label] of [['maps_url', 'Tautan Google Maps'], ['live_url', 'Tautan siaran langsung']] as const) {
    const t = tautan(f.get(kunci));
    if (t === null) return { ok: false, alasan: `${label} harus berupa alamat https:// yang sah` };
    taruh(kunci, t);
  }

  for (const [no, kunci] of [[1, 'mempelai1'], [2, 'mempelai2']] as const) {
    const nama = satuBaris(f.get(`m${no}_nama`), 80);
    const ortu = satuBaris(f.get(`m${no}_ortu`), 120);
    let ig = satuBaris(f.get(`m${no}_ig`), 40);
    if (ig && !INSTAGRAM.test(ig)) return { ok: false, alasan: `Instagram mempelai ${no}: hanya huruf, angka, titik, dan garis bawah` };
    if (ig && !ig.startsWith('@')) ig = `@${ig}`;
    taruh(kunci, nama || ortu || ig ? { nama, ortu, ig } : '');
  }

  const turut = String(f.get('turut') ?? '').split(/\r?\n/).map((l) => satuBaris(l, 80)).filter(Boolean);
  if (turut.length > 10) return { ok: false, alasan: 'Turut mengundang maksimal 10 baris' };
  taruh('turut', turut);

  const kisah: { tahun: string; judul: string; teks: string }[] = [];
  for (let i = 0; i < 4; i++) {
    const tahun = satuBaris(f.get(`kisah_tahun_${i}`), 10);
    const judul = satuBaris(f.get(`kisah_judul_${i}`), 60);
    const teks = banyakBaris(f.get(`kisah_teks_${i}`), 240);
    if (!tahun && !judul && !teks) continue;
    if (!judul) return { ok: false, alasan: `Kisah ${i + 1} perlu judul` };
    kisah.push({ tahun, judul, teks });
  }
  taruh('kisah', kisah);

  const bank = satuBaris(f.get('bank'), 30);
  const nomor = satuBaris(f.get('nomor'), 30);
  const atasNama = satuBaris(f.get('atas_nama'), 60);
  if (bank || nomor || atasNama) {
    if (!nomor || !NOMOR_REKENING.test(nomor)) return { ok: false, alasan: 'Nomor rekening hanya boleh angka, spasi, titik, atau strip (4–30 karakter)' };
    if (!bank) return { ok: false, alasan: 'Nama bank wajib diisi bila ada nomor rekening' };
    taruh('rekening', { bank, nomor, atasNama });
  } else {
    taruh('rekening', '');
  }

  /* Galeri: hapus yang dicentang, perbarui keterangan, tambahkan foto baru di akhir. */
  const buang = new Set(indeksHapusFoto(f, galeriLama.length));
  const galeri: string[] = [];
  const ket: string[] = [];
  const dibuang: string[] = [];
  galeriLama.forEach((src, i) => {
    if (buang.has(i)) {
      dibuang.push(src);
      return;
    }
    galeri.push(src);
    /* Keterangan hanya diubah bila formulir ini memang membawa kolom ket_i.
       Tanpa itu, keterangan lama tetap utuh (mis. saat menambah satu foto baru). */
    ket.push(f.has(`ket_${i}`) ? satuBaris(f.get(`ket_${i}`), 60) : ketLama[i] || '');
  });
  if (fotoBaruPath) {
    if (galeri.length >= MAKS_FOTO) return { ok: false, alasan: `Galeri maksimal ${MAKS_FOTO} foto. Hapus satu dulu.` };
    galeri.push(fotoBaruPath);
    ket.push(satuBaris(f.get('ket_baru'), 60));
  }
  taruh('galeri', galeri);
  taruh('galeri_keterangan', ket.some(Boolean) ? ket : []);

  /* Foto tunggal: yang baru menggantikan, yang dicentang dihapus, sisanya dibiarkan apa adanya. */
  for (const slot of DAFTAR_SLOT) {
    const kunci = SLOT_FOTO[slot];
    const lama = tunggal.lama[slot];
    const baru = tunggal.baru[slot];
    if (baru) {
      set[kunci] = baru;
      if (lama && lama !== baru) dibuang.push(lama);
    } else if (f.get(`hapus_${slot}`)) {
      hapus.push(kunci);
      if (lama) dibuang.push(lama);
    }
  }

  /* Potongan tanpa latar dibuat dari foto mempelai; begitu fotonya diganti atau dihapus, potongan lama ikut dibuang. */
  for (const [foto, potong] of [['m1', 'p1'], ['m2', 'p2']] as const) {
    const lama = tunggal.lama[potong];
    if (!lama || tunggal.baru[potong] || hapus.includes(SLOT_FOTO[potong])) continue;
    if (tunggal.baru[foto] || hapus.includes(SLOT_FOTO[foto])) { hapus.push(SLOT_FOTO[potong]); dibuang.push(lama); }
  }

  return { ok: true, set, hapus, dibuang };
}

export async function simpanIsi(db: Db, projectId: number, isi: { set: Record<string, unknown>; hapus: string[] }): Promise<{ ok: boolean; alasan?: string }> {
  const [p] = await db.query<{ id: string }>(`select id::text from projects where id = $1`, [projectId]);
  if (!p) return { ok: false, alasan: 'acara tidak ditemukan' };
  await db.query(
    `update projects
        set draft_config = (coalesce(draft_config, '{}'::jsonb) || $2::text::jsonb)
                           - ARRAY(select jsonb_array_elements_text($3::text::jsonb))
      where id = $1`,
    [projectId, JSON.stringify(isi.set), JSON.stringify(isi.hapus)],
  );
  await db.query(`insert into audit (project_id, aksi, entitas, entitas_id) values ($1::bigint, 'isi.simpan', 'projects', ($1::bigint)::text)`, [projectId]);
  return { ok: true };
}
