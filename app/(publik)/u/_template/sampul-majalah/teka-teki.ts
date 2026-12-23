/* Penyusun teka-teki silang kecil dari data undangan. Murni dan selalu menghasilkan susunan yang sama. */

export type Kata = { kata: string; petunjuk: string };
export type Isian = Kata & { no: number; mendatar: boolean; x: number; y: number };
export type TekaTeki = { kolom: number; baris: number; isian: Isian[] };

export const MAKS_KOLOM = 10;
const MAKS_BARIS = 11;
const MAKS_KATA = 8;

/** Huruf A-Z saja; nama depan dipakai bila nama terdiri dari beberapa kata. */
export const rapikan = (s: string) =>
  (s.trim().split(/\s+/)[0] ?? '').normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase();

export const kunciSel = (x: number, y: number) => `${x},${y}`;
export const selIsian = (i: Pick<Isian, 'kata' | 'mendatar' | 'x' | 'y'>) =>
  [...i.kata].map((huruf, n) => ({ huruf, x: i.x + (i.mendatar ? n : 0), y: i.y + (i.mendatar ? 0 : n) }));

type Letak = Kata & { mendatar: boolean; x: number; y: number };

function cocok(peta: Map<string, string>, w: Letak): number {
  const [dx, dy] = w.mendatar ? [1, 0] : [0, 1];
  const n = w.kata.length;
  if (peta.has(kunciSel(w.x - dx, w.y - dy)) || peta.has(kunciSel(w.x + dx * n, w.y + dy * n))) return 0;
  let silang = 0;
  for (const s of selIsian(w)) {
    const ada = peta.get(kunciSel(s.x, s.y));
    if (ada) { if (ada !== s.huruf) return 0; silang++; continue; }
    /* Sel baru tidak boleh menempel ke kata lain di sampingnya. */
    if (peta.has(kunciSel(s.x + dy, s.y + dx)) || peta.has(kunciSel(s.x - dy, s.y - dx))) return 0;
  }
  return silang === n ? 0 : silang;
}

function batas(daftar: Letak[]) {
  const sel = daftar.flatMap(selIsian);
  const x0 = Math.min(...sel.map((s) => s.x));
  const y0 = Math.min(...sel.map((s) => s.y));
  return { x0, y0, kolom: Math.max(...sel.map((s) => s.x)) - x0 + 1, baris: Math.max(...sel.map((s) => s.y)) - y0 + 1 };
}

/** null bila kata yang bisa disilangkan kurang dari empat. */
export function susunTekaTeki(sumber: Kata[]): TekaTeki | null {
  const unik = new Map<string, Kata>();
  for (const k of sumber) {
    const kata = rapikan(k.kata);
    if (kata.length >= 3 && kata.length <= MAKS_KOLOM && !unik.has(kata)) unik.set(kata, { ...k, kata });
  }
  let sisa = [...unik.values()];
  if (sisa.length === 0) return null;
  const peta = new Map<string, string>();
  const jadi: Letak[] = [];
  const pasang = (w: Letak) => {
    jadi.push(w);
    for (const s of selIsian(w)) peta.set(kunciSel(s.x, s.y), s.huruf);
    sisa = sisa.filter((k) => k.kata !== w.kata);
  };
  pasang({ ...sisa[0], mendatar: true, x: 0, y: 0 });

  let maju = true;
  while (maju && jadi.length < MAKS_KATA) {
    maju = false;
    /* Kata diambil sesuai urutan sumber (nama dulu), di letak yang membuat kisi paling ringkas. */
    for (const k of sisa) {
      let pilih: Letak | null = null;
      let nilai = Infinity;
      for (const [kunci, huruf] of peta) {
        const [px, py] = kunci.split(',').map(Number);
        for (let n = 0; n < k.kata.length; n++) {
          if (k.kata[n] !== huruf) continue;
          for (const mendatar of [true, false]) {
            const w: Letak = { ...k, mendatar, x: px - (mendatar ? n : 0), y: py - (mendatar ? 0 : n) };
            const silang = cocok(peta, w);
            if (!silang) continue;
            const b = batas([...jadi, w]);
            if (b.kolom > MAKS_KOLOM || b.baris > MAKS_BARIS) continue;
            const v = b.kolom * b.baris - silang * 6;
            if (v < nilai) { nilai = v; pilih = w; }
          }
        }
      }
      if (pilih) { pasang(pilih); maju = true; break; }
    }
  }
  if (jadi.length < 4) return null;

  const b = batas(jadi);
  const nomor = new Map<string, number>();
  const isian = jadi
    .map((w) => ({ ...w, x: w.x - b.x0, y: w.y - b.y0 }))
    .sort((p, q) => p.y - q.y || p.x - q.x || Number(q.mendatar) - Number(p.mendatar))
    .map((w) => {
      const kunci = kunciSel(w.x, w.y);
      if (!nomor.has(kunci)) nomor.set(kunci, nomor.size + 1);
      return { ...w, no: nomor.get(kunci) ?? 0 };
    });
  return { kolom: b.kolom, baris: b.baris, isian };
}

/** Kata dari data undangan, ditambah beberapa kata umum pernikahan. `tanggal`: "Minggu, 20 Juni 2027". */
export function kataUndangan(d: { nama1: string; nama2: string; tanggal: string; sesi: string[] }): Kata[] {
  const [hari = '', sisa = ''] = d.tanggal.split(', ');
  return [
    { kata: d.nama1, petunjuk: 'Nama pertama di sampul majalah ini' },
    { kata: d.nama2, petunjuk: 'Nama kedua di sampul majalah ini' },
    { kata: sisa.split(' ')[1] ?? '', petunjuk: 'Bulan pernikahan kami' },
    { kata: hari, petunjuk: 'Hari pernikahan kami' },
    ...d.sesi.map((s, i) => ({ kata: s.trim(), petunjuk: `Acara ${['pertama', 'kedua', 'ketiga'][i] ?? 'lain'} kami` })).filter((k) => !/\s/.test(k.kata)).slice(0, 2),
    { kata: 'cincin', petunjuk: 'Dipasang di jari manis' },
    { kata: 'restu', petunjuk: 'Yang kami harapkan dari Anda' },
    { kata: 'bahagia', petunjuk: 'Perasaan kami menjelang hari itu' },
    { kata: 'janji', petunjuk: 'Diucapkan sekali untuk seumur hidup' },
    { kata: 'keluarga', petunjuk: 'Yang bertambah besar setelah menikah' },
  ];
}
