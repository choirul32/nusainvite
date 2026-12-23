import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { TEMPLATE } from '../app/(publik)/katalog.ts';
import { alamatDemo, KELOMPOK_DESAIN, layarHp, NAMA_CONTOH, PULAU } from '../app/(publik)/_landing/isi.ts';
import { dermaga, letakPulau, perjalanan, type Ukuran } from '../app/(publik)/_landing/rute.ts';

const ada = (src: string) => fs.existsSync(new URL(`../public${src}`, import.meta.url));

test('setiap template punya kelompok saringan', () => {
  for (const t of TEMPLATE) assert.ok(KELOMPOK_DESAIN[t.kode], `${t.kode} belum punya kelompok`);
});

test('pulau di peta menunjuk template dan gambar yang ada', () => {
  for (const p of PULAU) {
    assert.ok(TEMPLATE.some((t) => t.kode === p.kode), p.kode);
    for (const src of [`/landing/pulau-${p.kode}.webp`, ...layarHp(p.kode)]) assert.ok(ada(src), src);
  }
});

test('nama tamu di tautan demo di-escape, kosong memakai nama contoh', () => {
  assert.equal(alamatDemo('bunga', ' Ayu & Budi '), '/demo/bunga?to=Ayu%20%26%20Budi');
  assert.equal(alamatDemo('bunga', '  '), `/demo/bunga?to=${NAMA_CONTOH}`);
});

test('kamera dan kapal tepat di pulau saat berhenti, tanpa loncatan di antaranya', () => {
  for (const u of [{ W: 360, H: 676, lebar: false }, { W: 1440, H: 836, lebar: true }] satisfies Ukuran[]) {
    const n = PULAU.length;
    for (let i = 0; i < n; i++) {
      const j = perjalanan(i, u, n);
      assert.equal(j.aktif, i);
      j.kamera.forEach((v, k) => assert.ok(Math.abs(v - letakPulau(i, u)[k]) < 1e-6));
      j.kapal.forEach((v, k) => assert.ok(Math.abs(v - dermaga(i, u, n)[k]) < 1e-6));
    }
    let lalu = perjalanan(0, u, n);
    for (let p = 0.01; p <= n - 1; p += 0.01) {
      const j = perjalanan(p, u, n);
      assert.ok(Math.hypot(j.kamera[0] - lalu.kamera[0], j.kamera[1] - lalu.kamera[1]) < u.H * 0.05, `p=${p}`);
      lalu = j;
    }
  }
});
