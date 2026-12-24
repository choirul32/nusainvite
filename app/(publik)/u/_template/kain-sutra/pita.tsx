'use client';

import { useEffect, useRef } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { RENDA } from './aset';
import { Halus, LANGKAH } from './jala';
import { daftarkanPita, jam, sutraBersama, useAdaKain } from './kerja';
import { CAHAYA, type Rona } from './sutra';

/* Pita sutra yang menyambung sepanjang halaman. Tiap bagian menggambar potongannya sendiri: menyeberang di
   sambungan atas, turun di satu tepi, lalu menyeberang lagi di sambungan bawah. Bentuk di dekat sambungan
   hanya bergantung pada nomor sambungannya, jadi dua bagian yang bertetangga selalu bertemu. */

const PITA: Rona = { terang: [0.965, 0.935, 0.885], teduh: [0.6, 0.51, 0.42], kilau: 0.8 };
const LANTANG = 13;
const JARAK = 30;
const halus = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Titik di jalur dekat sambungan, `s` = jarak sepanjang pita dari sambungan (negatif = di atasnya). Pita
    menyilang lurus dan miring, lalu berbelok tajam turun di luar tepi layar. */
function dekat(s: number, W: number, R: number, sisi: number) {
  const X = W / 2 + 34; const K = Math.hypot(X, R); const m = Math.sign(s); const r = Math.abs(s);
  const B = 46;
  if (r <= K - B) return { x: W / 2 + (sisi * s * X) / K, y: (s * R) / K, K };
  const lurus = (d: number) => (d <= K ? [(d * X) / K, (d * R) / K] : [X, R + d - K]);
  /* Belokan pendek di sekitar sudut. */
  const t = Math.min(1, (r - (K - B)) / (2 * B)); const [p, q] = [lurus(K - B), lurus(K + B)];
  if (r >= K + B) return { x: W / 2 + sisi * m * X, y: m * (R + r - K), K };
  const c = (i: 0 | 1) => (1 - t) ** 2 * p[i] + 2 * t * (1 - t) * (i ? R : X) + t * t * q[i];
  return { x: W / 2 + sisi * m * c(0), y: m * c(1), K };
}

/** Gelombang yang puncaknya terlipat tajam, seperti lipit yang disetrika. */
const lipit = (x: number) => Math.asin(Math.sin(x) * 0.965) / 1.31;

/** Renda di kedua tepi pita dan wajik di tengahnya; berulang sepanjang pita. */
const POLA = 256;
let renda: HTMLCanvasElement | null = null;
let terunggah = false;
function muatRenda(saatSiap: () => void) {
  if (renda) return;
  renda = document.createElement('canvas'); renda.width = renda.height = POLA;
  const c = renda.getContext('2d'); const g = new Image();
  g.onload = () => {
    if (!c) return;
    for (const m of [1, -1]) for (const i of [0, 1]) {
      c.save(); c.translate(m > 0 ? 4 : POLA - 4, i * 128); c.scale(m, 1);
      /* Gambar renda mendatar diputar supaya rel atasnya menempel di tepi pita. */
      c.transform(0, 1, 1, 0, 0, 0); c.drawImage(g, 0, 0, 128, 62); c.restore();
    }
    saatSiap();
  };
  g.src = RENDA;
}

export default function Pita({ ke, ujung = false }: { /** Nomor sambungan di atas bagian ini. */ ke: number; /** Bagian terakhir: pita keluar dari layar. */ ujung?: boolean }) {
  const el = useRef<HTMLCanvasElement>(null);
  const bisa = useAdaKain();
  useEffect(() => {
    const kanvas = el.current; const wadah = kanvas?.parentElement; const c = kanvas?.getContext('2d');
    if (!bisa || !kanvas || !wadah || !c) return;
    let [W, H, skala] = [0, 0, 1]; let lepas: (() => void) | null = null;
    let h: Halus | null = null; let P = new Float32Array(0); let [ny, S] = [0, 0];
    const ukur = () => {
      const [w, tinggi] = [wadah.clientWidth, wadah.clientHeight];
      if (w === W && tinggi === H) return;
      W = w; H = tinggi; skala = Math.min(window.devicePixelRatio || 1, 1.5, 1700 / H, 2100 / W);
      kanvas.width = Math.round(W * skala); kanvas.height = Math.round(H * skala);
      const R = Math.min(128, H * 0.25); const { K } = dekat(0, W, R, 1);
      S = 2 * K + (H - 2 * R); ny = Math.ceil((S + 2 * K) / JARAK) + 1;
      h = new Halus(LANTANG, ny, 2); P = new Float32Array(LANTANG * ny * 3);
      if (lepas) gambar(jam.t, 0);
    };
    const gambar = (t: number, laju: number) => {
      const mesin = sutraBersama();
      if (!mesin || !h) return;
      const R = Math.min(128, H * 0.25); const K = dekat(0, W, R, 1).K;
      const lebar = Math.min(100, 48 + W * 0.045); const sisi = ke % 2 ? -1 : 1;
      const jalur = (s: number) => {
        if (ujung) { const q = dekat(s, W, R, sisi); return { ...q, x: q.x + sisi * halus(K * 0.5, K * 1.5, s) * 220 }; }
        if (s < S / 2) return dekat(s, W, R, sisi);
        const b = dekat(s - S, W, R, -sisi); return { x: b.x, y: b.y + H, K };
      };
      for (let j = 0; j < ny; j++) {
        const s = -K * 0.75 + (j / (ny - 1)) * (S + K * 1.5);
        const [a, b] = [jalur(s - 3), jalur(s + 3)]; const p = jalur(s);
        const g = Math.hypot(b.x - a.x, b.y - a.y) || 1; const [nx, nyy] = [-(b.y - a.y) / g, (b.x - a.x) / g];
        /* Bobot antara pola sambungan atas dan bawah. */
        const w = halus(S * 0.35, S * 0.65, s);
        /* Tiap ujung memakai jarak dari sambungannya sendiri; di tengah keduanya melebur. */
        const campur = (g: (k: number, r: number) => number) => g(ke, s) * (1 - w) + g(ke + 1, s - S) * w;
        const redup = 1 - 4 * w * (1 - w) * 0.35;
        const sempit = campur((k, r) => 0.78 + 0.2 * Math.sin((r + k * 300) * 0.0062 + t * 0.2));
        const goyang = campur((k, r) => Math.sin(r * 0.0075 - t * 0.8 + k)) * (5 + Math.min(12, Math.abs(laju) * 9));
        const fase = campur((k, r) => k * 2.4 + r * 0.0042 + Math.sin(r * 0.003 + k) * 0.7) + t * 0.55;
        const kecil = campur((k, r) => k + r * 0.006) + t * 0.4;
        for (let i = 0; i < LANTANG; i++) {
          const u = (i / (LANTANG - 1)) * 2 - 1; const o = (j * LANTANG + i) * 3;
          const d = u * lebar * sempit + goyang;
          P[o] = p.x + nx * d; P[o + 1] = p.y + nyy * d; P[o + 2] = (lipit(u * 3.3 + fase) * 24 + lipit(u * 7.2 + kecil) * 7) * redup;
        }
      }
      const [a, b] = mesin.ukuran(W, H, skala, true);
      const p = h.hitung(P, CAHAYA, 6);
      /* Jumlah ulangan bulat, supaya renda bertemu di sambungan bagian. */
      const ulang = Math.round(S / 150); const mulai = (-K * 0.75) / S; const panjang = (S + K * 1.5) / S;
      for (let y = 0; y < h.my; y++) for (let x = 0; x < h.mx; x++) { const o = (y * h.mx + x) * LANGKAH; p.titik[o + 12] = x / (h.mx - 1); p.titik[o + 13] = (mulai + (y / (h.my - 1)) * panjang) * ulang; }
      mesin.pakaiMotif(terunggah); mesin.bersih();
      mesin.gambar(p, { rona: PITA, kain: [lebar * 2, S], bayang: 0.4, lunak: [0.45, 0.02], kerut: 0 });
      c.clearRect(0, 0, a, b); c.drawImage(mesin.el, 0, 0, a, b, 0, 0, a, b);
    };
    muatRenda(() => { if (renda) { sutraBersama()?.motif(renda, true); terunggah = true; } if (lepas) gambar(jam.t, 0); });
    const ro = new ResizeObserver(ukur);
    const io = new IntersectionObserver((e) => {
      if (e[e.length - 1].isIntersecting) { if (!lepas) { gambar(jam.t, 0); lepas = kurangiGerak() ? () => {} : daftarkanPita(gambar); } } else { lepas?.(); lepas = null; }
    }, { rootMargin: '8% 0px' });
    ro.observe(wadah); io.observe(kanvas);
    return () => { ro.disconnect(); io.disconnect(); lepas?.(); };
  }, [bisa, ke, ujung]);
  return <canvas ref={el} className="ks-pita" aria-hidden="true" />;
}
