import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, sep } from 'node:path';
import { TEMPLATE } from '../app/(publik)/katalog.ts';
import { KODE_ADAT, KODE_LARIS, KODE_PESTA, KODE_TAMAN, propsDemoAdat } from '../app/(publik)/u/_template/adat/demo.ts';
import { tangga } from '../app/(publik)/u/_template/adat/bunyi.ts';
import { MUSIK_DEMO } from '../app/(publik)/u/_template/contoh.ts';
import { rasioPotong } from '../lib/potong-foto.ts';

/* Seri adat, taman, pesta, dan laris (docs/product/seri-*.md): aset, demo, dan batas ukuran tiap template. */

const DASAR = 'app/(publik)/u/_template';

/** Semua path /<kode>/... yang disebut di kode dan CSS template. */
function asetDipakai(kode: string): string[] {
  const berkas = [`${DASAR}/${kode}.tsx`, ...readdirSync(`${DASAR}/${kode}`).map((f) => `${DASAR}/${kode}/${f}`)];
  const teks = berkas.map((f) => readFileSync(f, 'utf8')).join('\n');
  return [...new Set(teks.match(new RegExp(`/${kode}/[a-z0-9/-]+\\.(?:webp|woff2)`, 'g')) ?? [])];
}

const SEMUA = [...KODE_ADAT, ...KODE_TAMAN, ...KODE_PESTA, ...KODE_LARIS];
for (const kode of SEMUA) {
  test(`${kode}: foto demo, kartu katalog, dan aset yang disebut di kode tersedia`, () => {
    const { tautan, acara, pratinjau } = propsDemoAdat(kode);
    const foto = [...['p1', 'p2', 'm1', 'm2', 'sampul'].map((s) => tautan.foto(s)), ...acara.galeri.map((_, i) => tautan.foto('galeri', i))];
    for (const f of [...foto, ...asetDipakai(kode)]) assert.ok(existsSync(`public${f}`), f);
    assert.equal(tautan.musik, MUSIK_DEMO);
    assert.equal(pratinjau, true);
    assert.equal(TEMPLATE.find((t) => t.kode === kode)?.demo, `/demo/${kode}`);
    assert.equal(rasioPotong(kode), 2.3);
  });

  /* Impor langsung membuat CSS dan JS-nya terunduh di undangan semua template (Turbopack menautkan semua
     bagian klien sebuah rute). Berkas server hanya boleh memakai bagian klien lewat pulau.ts. */
  test(`${kode}: CSS dan bagian klien hanya dimuat lewat pulau.ts`, () => {
    const klien = (f: string) => /^\s*'use client'/.test(readFileSync(f, 'utf8'));
    const cari = (dari: string, ke: string) => [`${ke}.tsx`, `${ke}.ts`, ke].map((x) => join(dirname(dari), x)).find((x) => existsSync(x));
    const server = [`${DASAR}/${kode}.tsx`, ...readdirSync(`${DASAR}/${kode}`).filter((f) => f.endsWith('.tsx')).map((f) => `${DASAR}/${kode}/${f}`)].filter((f) => !klien(f));
    for (const f of server) {
      const teks = readFileSync(f, 'utf8');
      assert.doesNotMatch(teks, /^import '[^']+\.css'/m, f);
      for (const [, modul] of teks.matchAll(/^import (?!type )[^;]*? from '(\.[^']+)'/gm)) {
        const tujuan = cari(f, modul);
        const milikSeri = tujuan && ['adat', 'taman', ...SEMUA].includes(relative(DASAR, tujuan).split(sep)[0]);
        if (milikSeri && basename(tujuan) !== 'pulau.ts') assert.ok(!klien(tujuan), `${f} mengimpor ${modul} langsung`);
      }
    }
  });

  test(`${kode}: gambar tidak lebih dari 200 KB per berkas dan 3 MB seluruhnya`, () => {
    const ukuran = readdirSync(`public/${kode}`).filter((f) => f.endsWith('.webp')).map((f) => [f, statSync(`public/${kode}/${f}`).size] as const);
    for (const [f, n] of ukuran) assert.ok(n <= 200 * 1024, `${f} ${Math.round(n / 1024)} KB`);
    assert.ok(ukuran.reduce((a, [, n]) => a + n, 0) <= 3 * 1024 * 1024);
  });
}

test('tangga nada: oktaf naik dan turun, nada negatif tetap terdefinisi', () => {
  const n = tangga(200, [0, 400, 700]);
  assert.equal(n(0), 200);
  assert.equal(n(3), 400);
  assert.equal(n(-3), 100);
  assert.ok(n(-1) < n(0) && n(1) > n(0));
});

test('suntiang: tujuh tingkat, setangkup kiri-kanan, semua bunga di dalam kanvas', async () => {
  const { RASIO, susunSuntiang, TINGKAT } = await import('../app/(publik)/u/_template/suntiang/susunan.ts');
  const s = susunSuntiang();
  assert.equal(TINGKAT.length, 7);
  assert.equal(s.length, TINGKAT.reduce((a, t) => a + t.n, 0));
  for (const t of TINGKAT) assert.equal(t.n % 2, 1, 'jumlah ganjil supaya ada bunga di tengah');
  for (const b of s) {
    assert.ok(b.x > 0 && b.x < 1 && b.y > 0 && b.y < RASIO);
    assert.ok(s.some((l) => l.baris === b.baris && Math.abs(l.x - (1 - b.x)) < 1e-9 && Math.abs(l.y - b.y) < 1e-9));
  }
});

test('palang pintu: pantun bersajak a-b-a-b, balasan bersajak a-a', async () => {
  const { JAWABAN, PANTUN_JAWARA, PANTUN_PENUTUP } = await import('../app/(publik)/u/_template/palang-pintu/aset.ts');
  const akhir = (b: string, n: number) => b.toLowerCase().replace(/[^a-z]/g, '').slice(-n);
  for (const p of [PANTUN_JAWARA, PANTUN_PENUTUP]) {
    assert.equal(p.length, 4);
    assert.equal(akhir(p[0], 1), akhir(p[2], 1), p[0]);
    assert.equal(akhir(p[1], 1), akhir(p[3], 1), p[1]);
  }
  for (const j of JAWABAN) assert.equal(akhir(j.sampiran, 2), akhir(j.isi, 2), j.isi);
});

test('layar pinisi: tujuh layar berporos di dalam bidangnya, nama panji terbagi rata', async () => {
  const { LAYAR } = await import('../app/(publik)/u/_template/layar-pinisi/aset.ts');
  const { barisNama } = await import('../app/(publik)/u/_template/taman/baris-nama.ts');
  assert.equal(LAYAR.length, 7);
  for (const { poros: [x, y] } of LAYAR) assert.ok(x >= 0 && x <= 1501 && y >= 0 && y <= 920);
  assert.deepEqual(barisNama('Budi Santoso'), ['Budi Santoso']);
  for (const nama of ['Bapak H. Muhammad Abdurrahman Kusumanegara & Keluarga', 'Keluarga Besar Bapak Surya', 'Ani']) {
    const b = barisNama(nama);
    assert.equal(b.join(' '), nama);
    assert.ok(b.length <= 3 && b.every((x) => x.length > 0 && x.length <= nama.length * 0.72 + 1 || b.length === 1), b.join(' | '));
  }
});
