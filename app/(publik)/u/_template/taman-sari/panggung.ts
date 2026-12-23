import { Air, airCadangan, muatGambar, type Keadaan } from './air';
import { Satwa } from './satwa';
import { buatSinar, gambarLilin } from './lilin';
import { BATAS_DOA, jepit, kurva, kunciDoa, susunLilin, TITIK, type Doa, type Tempat } from './letak';

/* Mesin adegan kolam: posisi scroll menentukan garis air, siang/malam, dan teks yang tampil.
   Penggambaran berhenti saat kolam di luar layar atau tab disembunyikan. Pada `diam`
   (prefers-reduced-motion) air dan lilin tidak bergerak, adegan tetap mengikuti scroll. */

export type Elemen = {
  taman: HTMLElement; kolam: HTMLElement; air: HTMLCanvasElement; lilin: HTMLCanvasElement;
  nama: HTMLElement; acara: HTMLElement; doa: HTMLElement; pesan: HTMLElement; isyarat: HTMLElement;
};
type Lilin = Tempat & { f: number; lahir: number; asal: [number, number] | null; layar: [number, number, number] | null };

const LAMA = -99;

export class Panggung {
  private k: Keadaan = { W: 1, H: 1, rasio: 1, skala: 1, wl: 0, malam: 0, waktu: 0, riak: new Float32Array(18).fill(LAMA) };
  private cx: CanvasRenderingContext2D | null;
  private gl: WebGLRenderingContext | null;
  private air: Air | null = null;
  private istana: HTMLImageElement | null = null;
  private cadangan = false;
  private satwa = new Satwa();
  private koi: HTMLImageElement[] = [];
  private teratai: HTMLImageElement | null = null;
  private jatuh: [number, number] | null = null;
  private usap: { id: number; x: number; y: number; t: number } | null = null;
  private usapTadi = false;
  private sinar = buatSinar();
  private lilin: Lilin[] = [];
  private dipilih: Lilin | null = null;
  private p = 0;
  private tuju = 0;
  private riakKe = 0;
  private hidup = false;
  private mati = false;
  private lalu = 0;
  private mutu = 1.75;
  private berat = 0;
  private bingkai = 0;
  private lepas = new AbortController();
  private pengamat: ResizeObserver;

  constructor(private el: Elemen, private diam: boolean) {
    this.cx = el.lilin.getContext('2d');
    this.gl = el.air.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (diam) this.k.waktu = 10;
    const o = { signal: this.lepas.signal };
    window.addEventListener('scroll', () => { this.baca(); if (this.diam || !this.hidup) this.bangun(); }, { ...o, passive: true });
    document.addEventListener('visibilitychange', () => { this.hidup = false; this.bangun(); }, o);
    el.lilin.addEventListener('click', (e) => this.ketuk(e), o);
    el.lilin.addEventListener('pointerdown', (e) => { this.usapTadi = false; this.usap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }; }, o);
    window.addEventListener('pointermove', (e) => this.tabur(e), { ...o, passive: true });
    for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => { this.usap = null; }, o);
    el.pesan.addEventListener('click', () => this.pilih(null), o);
    el.air.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (this.air) this.air.siap = false; this.cadangan = true; }, o);
    el.air.addEventListener('webglcontextrestored', () => void this.susunAir(), o);
    this.pengamat = new ResizeObserver(() => { this.ukur(); this.baca(); this.lukis(); });
    this.pengamat.observe(el.kolam);
    this.pengamat.observe(el.nama);
    this.ukur();
    this.baca();
    this.p = this.tuju;
    void this.susunAir();
    void this.muatIsi();
    this.bangun();
  }

  private async muatIsi(): Promise<void> {
    const g = '/taman-sari/gambar/';
    const muat = (n: string) => muatGambar(`${g}${n}.webp`).catch(() => null);
    const [teratai, merah, emas] = await Promise.all(['teratai', 'koi-merah', 'koi-emas'].map(muat));
    if (this.mati) return;
    this.teratai = teratai;
    if (merah && emas) this.koi = [merah, emas];
    this.lukis();
  }

  hancur(): void {
    this.mati = true;
    this.hidup = false;
    this.lepas.abort();
    this.pengamat.disconnect();
  }

  private async susunAir(): Promise<void> {
    try {
      this.istana ??= await muatGambar('/taman-sari/gambar/istana.webp');
      if (this.mati) return;
      if (!this.gl) throw new Error('Tanpa WebGL');
      const air = new Air(this.gl);
      air.susun(this.istana);
      this.air = air;
      this.cadangan = false;
    } catch {
      this.cadangan = true;
    }
    if (!this.mati) { this.lukis(); this.bangun(); }
  }

  /** Ganti isi lilin. `soroti` = doa yang baru dikirim: hanyut dari tepi lalu isinya terbuka. */
  setDoa(daftar: Doa[], soroti: Doa | null = null): void {
    const awal = this.lilin.length === 0;
    const lama = new Map(this.lilin.map((l) => [l.kunci, l]));
    this.lilin = susunLilin(daftar, this.lilin)
      .map((t) => lama.get(t.kunci) ?? { ...t, f: t.titik * 1.7, lahir: awal || this.diam ? LAMA : this.k.waktu, asal: soroti && t.kunci === kunciDoa(soroti) ? this.jatuh : null, layar: null })
      .sort((a, b) => TITIK[a.titik][1] - TITIK[b.titik][1]);
    if (this.dipilih && !this.lilin.includes(this.dipilih)) this.pilih(null);
    if (soroti) {
      const l = this.lilin.find((x) => x.kunci === kunciDoa(soroti));
      const [jx, jy] = this.jatuh ?? [this.k.W / 2, this.k.H * 0.96];
      this.jatuh = null;
      this.beriak(jx, jy);
      if (l) setTimeout(() => { if (!this.mati && this.p > BATAS_DOA) { this.pilih(l); if (this.diam) this.lukis(); } }, this.diam ? 0 : 4600);
    }
    this.lukis();
  }

  /** Lilin dilepas tamu di titik layar ini. Benar bila jatuh di air; doa berikutnya hanyut dari sini. */
  lepasLilin(clientX: number, clientY: number): boolean {
    const r = this.el.lilin.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;
    if (x < 0 || y < Math.max(0, this.k.wl) || x > r.width || y > r.height) return false;
    this.jatuh = [x, y];
    this.beriak(x, y);
    return true;
  }

  pilih(l: Lilin | null): void {
    this.dipilih = l;
    const b = this.el.pesan;
    b.classList.toggle('ts-ada', l !== null);
    if (!l?.doa) return;
    const isi = document.createElement('p');
    const nama = document.createElement('b');
    isi.textContent = l.doa.pesan;
    nama.textContent = l.doa.nama;
    b.replaceChildren(isi, nama);
  }

  private beriak(x: number, y: number): void {
    const { rasio, waktu, riak } = this.k;
    riak.set([x * rasio, y * rasio, waktu], this.riakKe * 3);
    this.riakKe = (this.riakKe + 1) % 6;
  }

  /* Usapan menyamping menabur melati. Usapan vertikal tetap scroll (touch-action: pan-y). */
  private tabur(e: PointerEvent): void {
    const u = this.usap;
    if (!u || u.id !== e.pointerId || this.diam) return;
    const dx = e.clientX - u.x;
    const dy = e.clientY - u.y;
    if (Math.hypot(dx, dy) < 16) return;
    this.usapTadi = true;
    const r = this.el.lilin.getBoundingClientRect();
    const s = Math.max(0.016, (e.timeStamp - u.t) / 1000);
    const y = e.clientY - r.top;
    if (y > this.k.wl) this.satwa.tabur(e.clientX - r.left, y, dx / s, dy / s, this.k.waktu);
    this.usap = { id: u.id, x: e.clientX, y: e.clientY, t: e.timeStamp };
  }

  private ketuk(e: MouseEvent): void {
    if (this.usapTadi) { this.usapTadi = false; return; }
    const r = this.el.lilin.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    let dekat: Lilin | null = null;
    let jarak = 46;
    if (this.p > BATAS_DOA) {
      for (const l of this.lilin) {
        if (!l.layar || !l.doa) continue;
        const j = Math.hypot(l.layar[0] - x, l.layar[1] - 12 * l.layar[2] - y);
        if (j < jarak) { jarak = j; dekat = l; }
      }
    }
    this.pilih(dekat === this.dipilih ? null : dekat);
    if (y > this.k.wl) { this.beriak(x, y); if (!dekat) this.satwa.panggil(x, y, this.k.waktu); }
    if (this.diam) this.lukis();
  }

  private baca(): void {
    const r = this.el.taman.getBoundingClientRect();
    this.tuju = jepit(-r.top / Math.max(1, r.height - this.k.H));
  }

  private ukur(): void {
    const { kolam, nama, air, lilin } = this.el;
    const W = Math.max(1, kolam.clientWidth);
    const H = Math.max(1, kolam.clientHeight);
    const bawahNama = nama.offsetTop + nama.offsetHeight;
    const rasio = Math.min(window.devicePixelRatio || 1, this.mutu);
    Object.assign(this.k, { W, H, rasio, skala: Math.min(W / 700, (H * 0.4) / 609, Math.max((H * 0.26) / 609, (H * 0.63 - bawahNama) / 609)) });
    this.satwa.ukur(W, H);
    for (const c of [air, lilin]) { c.width = Math.round(W * rasio); c.height = Math.round(H * rasio); }
  }

  private letak(l: Lilin): [number, number, number] {
    const { W, H, wl, waktu } = this.k;
    const [tx, tz] = TITIK[l.titik];
    const e = 1 - (1 - jepit((waktu - l.lahir) / 4.5)) ** 3;
    const z = 1.12 + (tz - 1.12) * e;
    const x = 0.5 + (tx - 0.5) * (0.3 + 0.7 * e);
    const atas = wl + kurva(this.p, [0.62, 0], [0.8, 0.28]) * H;
    const s = (0.42 + 0.75 * z) * Math.min(1.25, Math.max(0.85, H / 800));
    const lx = W / 2 + (x - 0.5) * Math.min(W, H * 1.25) * (0.55 + 0.5 * z);
    const ly = atas + z * Math.max(H * 0.4, (H - atas) * 0.97);
    const [ax, ay] = l.asal ?? [lx, ly];
    return [ax + (lx - ax) * e + Math.sin(waktu * 0.35 + l.f) * 7 * s, ay + (ly - ay) * e + Math.sin(waktu * 0.9 + l.f) * 2.2 * s, s];
  }

  private lukisLilin(): void {
    const { cx, k } = this;
    if (!cx) return;
    cx.setTransform(k.rasio, 0, 0, k.rasio, 0, 0);
    cx.clearRect(0, 0, k.W, k.H);
    if (this.cadangan) airCadangan(cx, this.istana, k);
    const ada = kurva(this.p, [0.02, 0], [0.16, 1]);
    this.satwa.gambarKoi(cx, this.koi, kurva(this.p, [0.7, 0], [0.8, 1]));
    this.satwa.gambarMelati(cx, k.waktu);
    this.lilin.forEach((l, i) => {
      const [x, y, s] = this.letak(l);
      const muncul = l.lahir > LAMA ? 1 : jepit(ada * 2.2 - i * 0.1);
      l.layar = muncul > 0.5 && y < k.H ? [x, y, s] : null;
      if (muncul > 0) gambarLilin(cx, this.sinar, this.teratai, { x, y, s, f: l.f, k: muncul, waktu: k.waktu, malam: k.malam });
    });
    this.satwa.gambarKunang(cx, this.sinar, k.malam, k.waktu);
    if (this.dipilih) this.taruhPesan(this.dipilih);
  }

  private taruhPesan(l: Lilin): void {
    if (this.p < BATAS_DOA) { this.pilih(null); return; }
    const { W, H } = this.k;
    const [x, y, s] = this.letak(l);
    const b = this.el.pesan;
    const tinggi = b.offsetHeight;
    const paruh = b.offsetWidth / 2 + 10;
    const atas = y - 60 * s - tinggi;
    const ty = atas < 70 ? Math.max(12, Math.min(y + 26 * s, H - tinggi - 12)) : atas;
    b.style.transform = `translate(${(Math.min(W - paruh, Math.max(paruh, x)) - W / 2).toFixed(1)}px,${ty.toFixed(1)}px)`;
  }

  private lukis(): void {
    const { k, p, el } = this;
    k.wl = k.H * kurva(p, [0.16, 0.63], [0.32, 0.75], [0.58, 0.75], [0.8, -0.05]);
    k.malam = kurva(p, [0.06, 0], [0.5, 1]);
    const teks = (e: HTMLElement, o: number) => {
      e.style.opacity = String(o);
      e.style.visibility = o > 0.02 ? 'visible' : 'hidden';
    };
    teks(el.nama, kurva(p, [0.14, 1], [0.23, 0]));
    teks(el.acara, kurva(p, [0.26, 0], [0.35, 1], [0.55, 1], [0.63, 0]));
    teks(el.doa, kurva(p, [0.72, 0], [0.82, 1]));
    el.isyarat.style.opacity = String(jepit(1 - p * 25));
    this.air?.gambar(k);
    this.lukisLilin();
  }

  private lewat(): boolean {
    return this.el.taman.getBoundingClientRect().bottom < 0;
  }

  /** HP yang tidak sanggup 30 bingkai/detik mendapat resolusi lebih rendah. */
  private jagaMutu(ms: number): void {
    if (ms > 200) return;
    this.berat += ms;
    if (++this.bingkai < 40) return;
    const lambat = this.berat / this.bingkai > 30;
    this.berat = this.bingkai = 0;
    if (lambat && this.mutu > 0.8) { this.mutu = Math.min(this.k.rasio, this.mutu) * 0.75; this.ukur(); }
  }

  private tik = (s: number): void => {
    if (!this.hidup || this.mati) return;
    if (this.lewat()) { this.hidup = false; return; }
    const ms = s - this.lalu;
    this.lalu = s;
    this.jagaMutu(ms);
    const dt = Math.min(0.05, Math.max(0, ms) / 1000);
    this.k.waktu += dt;
    this.satwa.langkah(dt, this.k.waktu);
    this.p += (this.tuju - this.p) * (1 - Math.exp(-dt * 7.7));
    this.lukis();
    requestAnimationFrame(this.tik);
  };

  private bangun(): void {
    if (this.mati) return;
    if (this.diam) { this.p = this.tuju; this.lukis(); return; }
    if (this.hidup || document.hidden || this.lewat()) return;
    this.hidup = true;
    this.lalu = performance.now();
    requestAnimationFrame(this.tik);
  }
}
