import test from 'node:test';
import assert from 'node:assert/strict';
import { cariBatas, diDalam, pecahkan, potongJalur, type Titik } from '../app/(publik)/u/_template/retak-emas/retak.ts';

test('retak emas: keping menutup seluruh bidang dan tiap belahan punya satu jalur emas', () => {
  for (const benih of [1, 2, 5, 9]) {
    const p = pecahkan({ w: 400, h: 800, n: 16, benih, rata: true });
    assert.equal(p.keping.length, 16);
    assert.equal(p.jalur.length, 15);
    const luas = p.keping.reduce((s, k) => s + k.luas, 0);
    assert.ok(Math.abs(luas - 320000) < 3200, `luas ${luas}`);
    assert.ok(p.jalur.every((j) => j.mulai + j.panjang <= p.total + 1e-6));
    /* Tiap keping bersentuhan dengan sedikitnya satu keping lain. */
    const batas = cariBatas(p.keping);
    p.keping.forEach((_, i) => assert.ok(batas.some((b) => b.a === i || b.b === i), `keping ${i} sendirian`));
  }
});

test('retak emas: benih yang sama menghasilkan pecahan yang sama', () => {
  const o = { w: 390, h: 844, n: 14, benih: 3 };
  assert.deepEqual(pecahkan(o), pecahkan(o));
});

test('retak emas: jalur tidak melewati jendela foto', () => {
  const lubang: Titik[] = [[80, 80], [320, 80], [320, 320], [80, 320]];
  const jalur = potongJalur(pecahkan({ w: 400, h: 400, n: 12, benih: 4 }).jalur, lubang);
  assert.ok(jalur.length > 0);
  assert.ok(jalur.every((j) => j.t.every((t) => !diDalam(lubang, ...t))));
});
