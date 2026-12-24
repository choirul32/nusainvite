import test from 'node:test';
import assert from 'node:assert/strict';
import { BANYAK, TITIK, titikLukis, type NamaLukis } from '../app/(publik)/u/_template/taman-kubis/bidang-lukis.ts';
import { datang, halus, kotakPenuh, terbang, wadah } from '../app/(publik)/u/_template/taman-kubis/gerak.ts';

/* Taman Seribu Sudut: bidang lukisan harus tepat menyambung di awal dan akhir gerak. */

const LUKISAN: NamaLukis[] = ['pembuka', 'latar', 'jendela', 'buket', 'burung', 'rumah', 'gitar', 'meja', 'pintu', 'kado', 'senja'];
const luas = (u: Float32Array, i: number) => {
  let a = 0;
  for (let j = 0; j < TITIK; j++) { const [p, q] = [(i * TITIK + j) * 2, (i * TITIK + ((j + 1) % TITIK)) * 2]; a += u[p] * u[q + 1] - u[q] * u[p + 1]; }
  return a / 2;
};

test('tiap lukisan punya 80 bidang searah di dalam kotaknya; lukisan penuh tertutup tanpa celah', () => {
  for (const n of LUKISAN) {
    const u = titikLukis(n);
    assert.equal(u.length, BANYAK * TITIK * 2, n);
    assert.ok(u.every((v) => v >= 0 && v <= 1.0001), n);
    let jumlah = 0;
    for (let i = 0; i < BANYAK; i++) { const a = luas(u, i); assert.ok(a > -1e-5, `${n} bidang ${i} terbalik`); jumlah += a; }
    if (['pembuka', 'latar', 'senja'].includes(n)) assert.ok(Math.abs(jumlah - 1) < 0.01, `${n} ${jumlah}`);
  }
});

test('terbang: di ujung gerak setiap titik tepat di lukisannya', () => {
  const [ka, kb] = [{ x: 10, y: 20, w: 300, h: 330 }, { x: 40, y: 700, w: 280, h: 260 }];
  const o = wadah('jendela', 'buket');
  for (const [t, u, k] of [[0, o.ua, ka], [1, o.ub, kb]] as const) {
    for (let i = 0; i < BANYAK; i++) {
      terbang(o, i, ka, kb, t, 390);
      assert.equal(o.campur, t); assert.ok(o.angkat < 1e-6);
      for (let j = 0; j < TITIK; j++) {
        assert.ok(Math.abs(o.p[j * 2] - (k.x + u[(i * TITIK + j) * 2] * k.w)) < 0.02);
        assert.ok(Math.abs(o.p[j * 2 + 1] - (k.y + u[(i * TITIK + j) * 2 + 1] * k.h)) < 0.02);
      }
    }
  }
});

test('halus tidak pernah lebih dari 1, jadi bidang yang menempel tidak dikira bayangan', () => {
  for (let v = 0.9; v <= 1; v += 0.00001) assert.ok(halus(v) <= 1, String(v));
  for (let e = 1e-16; e < 1e-3; e *= 3) assert.ok(1 - halus(1 - e) >= 0);
});

test('datang: tak terlihat di awal, menempel di akhir; kotakPenuh menutupi layar', () => {
  const k = { x: 0, y: 0, w: 300, h: 300 };
  const o = wadah('kado', 'kado');
  datang(o, 3, k, 0, 390); assert.equal(o.pekat, 0);
  datang(o, 3, k, 1, 390); assert.equal(o.pekat, 1); assert.ok(o.angkat < 1e-6);
  for (const [l, t] of [[390, 844], [1920, 1080], [844, 390]]) {
    const q = kotakPenuh(l, t, 780, 1394, 0.1);
    assert.ok(q.x <= 0.01 && q.y <= 0.01 && q.x + q.w >= l - 0.01 && q.y + q.h >= t - 0.01);
  }
});
