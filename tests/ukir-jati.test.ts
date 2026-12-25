import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

/* Peta tinggi Ukir Jati dimuat lewat nama yang disusun di kode, jadi tidak terlihat oleh seri-adat.test.ts. */
const DASAR = 'app/(publik)/u/_template/ukir-jati';
const baca = (f: string) => readFileSync(`${DASAR}/${f}`, 'utf8');

test('ukir-jati: semua peta tinggi yang dimuat kode tersedia', () => {
  const nama = [...['motif.ts', 'percetakan.ts', 'pintu.tsx'].map(baca).join('\n').matchAll(/muat\('([\w-]+)'\)|'([tc]-gebyok)'/g)].map((m) => m[1] ?? m[2]);
  const kisah = JSON.parse(/KISAH = (\[[^\]]+\])/.exec(baca('aset.ts'))?.[1] ?? '[]') as number[];
  assert.equal(new Set(kisah).size, 6);
  const semua = new Set([...nama, ...kisah.map((i) => `t-kisah-${i}`)]);
  for (const n of ['kayu', 't-keping', 't-pita', 't-gebyok', 'c-gebyok']) assert.ok(semua.has(n), `${n} tidak dimuat`);
  for (const n of semua) assert.ok(existsSync(`public/ukir-jati/${n}.webp`), n);
});

test('ukir-jati: jadwal pembuka di kode selesai sebelum mempelai muncul di CSS', () => {
  const jadi = (n: string) => Number(new RegExp(`${n} = \\{[^}]*jadi: (\\d+)`).exec(baca('pintu.tsx'))?.[1]) / 1000;
  const css = [...baca('dasar.css').matchAll(/--t-hadir: ([\d.]+)s/g)].map((m) => Number(m[1]));
  assert.equal(css.length, 2);
  assert.ok(jadi('PENUH') < css[0] && jadi('SINGKAT') < css[1]);
});
