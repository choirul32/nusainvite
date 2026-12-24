/* Jala kain: titik-titik yang diikat jarak (verlet) lalu dihaluskan menjadi permukaan siap gambar.
   Satuan = piksel CSS, y ke bawah, z ke arah mata. */

export type Permukaan = { /** 14 angka per titik: posisi 3, normal 3, serat 3, uv 2, teduh 1, letak cetakan 2. */ titik: Float32Array; urut: Uint16Array; n: number };
export const LANGKAH = 14;

const AKHIR = [0, 0, 1, 0];
/** Bobot Catmull-Rom untuk `f` potongan. */
function bobot(f: number): number[][] {
  return Array.from({ length: f }, (_, i) => {
    const t = i / f;
    return [(-t + 2 * t * t - t ** 3) / 2, (2 - 5 * t * t + 3 * t ** 3) / 2, (t + 4 * t * t - 3 * t ** 3) / 2, (-t * t + t ** 3) / 2];
  });
}

/** Permukaan halus dari kisi `nx` x `ny`; tiap petak dibagi `f`. */
export class Halus {
  readonly mx: number; readonly my: number; readonly p: Permukaan;
  private readonly w: number[][]; private readonly baris: Float32Array; private readonly h: Float32Array;
  constructor(readonly nx: number, readonly ny: number, readonly f: number, uv = true) {
    this.mx = (nx - 1) * f + 1; this.my = (ny - 1) * f + 1;
    const n = this.mx * this.my;
    const urut = new Uint16Array((this.mx - 1) * (this.my - 1) * 6);
    let k = 0;
    for (let j = 0; j < this.my - 1; j++) for (let i = 0; i < this.mx - 1; i++) {
      const a = j * this.mx + i;
      urut[k++] = a; urut[k++] = a + this.mx; urut[k++] = a + 1; urut[k++] = a + 1; urut[k++] = a + this.mx; urut[k++] = a + this.mx + 1;
    }
    this.p = { titik: new Float32Array(n * LANGKAH), urut, n: urut.length };
    if (uv) for (let j = 0; j < this.my; j++) for (let i = 0; i < this.mx; i++) { const o = (j * this.mx + i) * LANGKAH; this.p.titik[o + 9] = i / (this.mx - 1); this.p.titik[o + 10] = j / (this.my - 1); }
    this.w = bobot(f); this.baris = new Float32Array(this.mx * ny * 3); this.h = new Float32Array(n * 3);
  }

  /** Rekam letak titik di layar saat ini sebagai letak cetakan, supaya tulisan terbaca lurus di kain yang
      sudah berlipat dan baru melengkung ketika kainnya ditarik. */
  rekamCetak(W: number, H: number, mata: number) {
    const T = this.p.titik;
    for (let o = 0; o < T.length; o += LANGKAH) { const z = mata / (mata - T[o + 2]); T[o + 12] = ((T[o] - W / 2) * z + W / 2) / W; T[o + 13] = ((T[o + 1] - H / 2) * z + H / 2) / H; }
  }

  /** `P` = nx*ny*3 posisi. `cahaya` = arah datang cahaya di bidang layar untuk bayangan antar lipatan. */
  hitung(P: Float32Array, cahaya: [number, number, number], jauh = 9): Permukaan {
    const { nx, ny, f, mx, my, w, baris, h } = this;
    const T = this.p.titik;
    for (let i = 0; i < mx; i++) {
      const a = Math.min(nx - 2, Math.floor(i / f)); const b = i - a * f; const q = b === f ? AKHIR : w[b];
      const q0 = q[0]; const q1 = q[1]; const q2 = q[2]; const q3 = q[3]; const a0 = Math.max(0, a - 1); const a3 = Math.min(nx - 1, a + 2);
      for (let j = 0; j < ny; j++) {
        const o = (j * mx + i) * 3; const r = j * nx; const i0 = (r + a0) * 3; const i1 = (r + a) * 3; const i3 = (r + a3) * 3;
        for (let c = 0; c < 3; c++) baris[o + c] = q0 * P[i0 + c] + q1 * P[i1 + c] + q2 * P[i1 + 3 + c] + q3 * P[i3 + c];
      }
    }
    for (let j = 0; j < my; j++) {
      const a = Math.min(ny - 2, Math.floor(j / f)); const b = j - a * f; const q = b === f ? AKHIR : w[b];
      const q0 = q[0]; const q1 = q[1]; const q2 = q[2]; const q3 = q[3];
      const j0 = Math.max(0, a - 1) * mx * 3; const j1 = a * mx * 3; const j2 = (a + 1) * mx * 3; const j3 = Math.min(ny - 1, a + 2) * mx * 3; const o = j * mx * 3;
      for (let i = 0; i < mx * 3; i++) h[o + i] = q0 * baris[j0 + i] + q1 * baris[j1 + i] + q2 * baris[j2 + i] + q3 * baris[j3 + i];
    }
    /* Normal dari selisih tetangga; teduh = cekungan (lebar 2 petak) dan lipatan yang menghalangi cahaya.
       Dihitung ribuan kali per bingkai, jadi tanpa larik sementara. */
    const s = f * 2;
    const sx = -cahaya[0]; const sy = -cahaya[1]; const naik = cahaya[2] / Math.hypot(sx, sy); const total = Math.abs(sx) + Math.abs(sy);
    const gi = Math.sign(sx) * f * 0.5 * Math.min(1, (Math.abs(sx) / total) * 1.6); const gj = Math.sign(sy) * f * 0.5 * Math.min(1, (Math.abs(sy) / total) * 1.6);
    const li = new Int32Array(jauh); const lj = new Int32Array(jauh);
    for (let n = 0; n < jauh; n++) { li[n] = Math.round(gi * (n + 1)); lj[n] = Math.round(gj * (n + 1)); }
    for (let j = 0; j < my; j++) {
      const ju = Math.max(0, j - 1) * mx; const jd = Math.min(my - 1, j + 1) * mx; const jU = Math.max(0, j - s) * mx; const jD = Math.min(my - 1, j + s) * mx; const jj = j * mx;
      for (let i = 0; i < mx; i++) {
        const o = jj + i; const l = (jj + (i > 0 ? i - 1 : 0)) * 3; const r = (jj + (i < mx - 1 ? i + 1 : i)) * 3; const u = (ju + i) * 3; const d = (jd + i) * 3;
        const ax = h[r] - h[l]; const ay = h[r + 1] - h[l + 1]; const az = h[r + 2] - h[l + 2];
        const bx = h[d] - h[u]; const by = h[d + 1] - h[u + 1]; const bz = h[d + 2] - h[u + 2];
        const x = ay * bz - az * by; const y = az * bx - ax * bz; const z = ax * by - ay * bx;
        const g = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); const gb = 1 / (Math.sqrt(bx * bx + by * by + bz * bz) || 1);
        const v = o * LANGKAH; const px = h[o * 3]; const py = h[o * 3 + 1]; const pz = h[o * 3 + 2];
        T[v] = px; T[v + 1] = py; T[v + 2] = pz; T[v + 3] = x * g; T[v + 4] = y * g; T[v + 5] = z * g; T[v + 6] = bx * gb; T[v + 7] = by * gb; T[v + 8] = bz * gb;
        const zL = h[(jj + Math.max(0, i - s)) * 3 + 2]; const zR = h[(jj + Math.min(mx - 1, i + s)) * 3 + 2]; const zU = h[(jU + i) * 3 + 2]; const zD = h[(jD + i) * 3 + 2];
        const cekung = (zL + zR - 2 * pz) * 0.7 + (zU + zD - 2 * pz) * 0.3;
        let gelap = 0;
        for (let n = 0; n < jauh; n++) {
          const ii = i - li[n]; const jn = j - lj[n];
          if (ii < 0 || ii >= mx || jn < 0 || jn >= my) break;
          const c = (jn * mx + ii) * 3; const dz = h[c + 2] - pz;
          if (dz <= 0) continue;
          const qx = h[c] - px; const qy = h[c + 1] - py; const jarak = Math.sqrt(qx * qx + qy * qy);
          const halang = (dz - jarak * naik) / (8 + jarak * 0.28);
          if (halang > gelap) gelap = halang;
        }
        T[v + 11] = Math.max(0.1, Math.min(1, 1 - Math.max(0, cekung) * 0.021)) * (1 - 0.62 * Math.min(1, gelap));
      }
    }
    return this.p;
  }
}

export type OpsiJala = { nx: number; ny: number; /** Jarak antar titik saat rata. */ dx: number; dy: number; gravitasi?: number; putaran?: number; /** Kekakuan tekuk; kecil = mudah berlipat. */ lentur?: number };

/** Kain yang jatuh, ditarik, dan berlipat. */
export class Jala {
  readonly P: Float32Array; readonly L: Float32Array; readonly m: Float32Array; readonly n: number;
  private readonly ikat: Uint16Array; private readonly panjang: Float32Array; private readonly kaku: Float32Array;
  gravitasi: number; putaran: number; angin: [number, number, number] = [0, 0, 0]; hambat = 0.012; t = 0;
  pegang: { i: number; w: number; dx: number; dy: number }[] = []; tujuan: [number, number, number] = [0, 0, 0];
  constructor(readonly o: OpsiJala) {
    const { nx, ny, dx, dy, lentur = 0.1 } = o;
    this.n = nx * ny; this.P = new Float32Array(this.n * 3); this.L = new Float32Array(this.n * 3); this.m = new Float32Array(this.n).fill(1);
    this.gravitasi = o.gravitasi ?? 1500; this.putaran = o.putaran ?? 7;
    const e: [number, number, number, number][] = [];
    const d = Math.hypot(dx, dy);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = j * nx + i;
      if (j < ny - 1) e.push([a, a + nx, dy, 1]);
      if (i < nx - 1) e.push([a, a + 1, dx, 1]);
      if (i < nx - 1 && j < ny - 1) { e.push([a, a + nx + 1, d, 0.18]); e.push([a + 1, a + nx, d, 0.18]); }
      if (i < nx - 2) e.push([a, a + 2, dx * 2, lentur]);
      if (j < ny - 2) e.push([a, a + nx * 2, dy * 2, lentur]);
    }
    this.ikat = new Uint16Array(e.length * 2); this.panjang = new Float32Array(e.length); this.kaku = new Float32Array(e.length);
    e.forEach(([a, b, p, k], i) => { this.ikat[i * 2] = a; this.ikat[i * 2 + 1] = b; this.panjang[i] = p; this.kaku[i] = k; });
  }
  taruh(i: number, x: number, y: number, z: number) { const o = i * 3; this.P[o] = this.L[o] = x; this.P[o + 1] = this.L[o + 1] = y; this.P[o + 2] = this.L[o + 2] = z; }

  langkah(dt: number) {
    const { P, L, m, ikat, panjang, kaku, n } = this; const { nx, ny } = this.o;
    this.t += dt;
    const g = this.gravitasi * dt * dt; const rem = 1 - this.hambat;
    const wx = this.angin[0] * dt; const wy = this.angin[1] * dt; const wz = this.angin[2] * dt; const T = this.t * 1.3;
    for (let i = 0; i < n; i++) {
      if (m[i] === 0) continue;
      const o = i * 3; const kolom = i % nx; const baris = (i / nx) | 0;
      let vx = (P[o] - L[o]) * rem; let vy = (P[o + 1] - L[o + 1]) * rem; let vz = (P[o + 2] - L[o + 2]) * rem;
      /* Hambatan udara hanya melawan gerak tegak lurus kain; inilah yang membuatnya berkibar saat jatuh. */
      const a = kolom > 0 ? o - 3 : o; const b = kolom < nx - 1 ? o + 3 : o; const c = baris > 0 ? o - nx * 3 : o; const d = baris < ny - 1 ? o + nx * 3 : o;
      const ax = P[b] - P[a]; const ay = P[b + 1] - P[a + 1]; const az = P[b + 2] - P[a + 2]; const bx = P[d] - P[c]; const by = P[d + 1] - P[c + 1]; const bz = P[d + 2] - P[c + 2];
      let x = ay * bz - az * by; let y = az * bx - ax * bz; let z = ax * by - ay * bx; const q = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); x *= q; y *= q; z *= q;
      const w = Math.sin(T + P[o] * 0.011 + P[o + 1] * 0.006) * 0.6 + 0.6;
      const tegak = ((wx * w - vx) * x + (wy * w - vy) * y + (wz * w - vz) * z) * 0.05;
      vx += x * tegak; vy += y * tegak; vz += z * tegak;
      L[o] = P[o]; L[o + 1] = P[o + 1]; L[o + 2] = P[o + 2];
      P[o] += vx; P[o + 1] += vy + g; P[o + 2] += vz;
    }
    const banyak = panjang.length; const tx = this.tujuan[0]; const ty = this.tujuan[1]; const tz = this.tujuan[2];
    for (let k = 0; k < this.putaran; k++) {
      for (const q of this.pegang) { const o = q.i * 3; const w = q.w * 0.5; P[o] += (tx + q.dx - P[o]) * w; P[o + 1] += (ty + q.dy - P[o + 1]) * w; P[o + 2] += (tz - P[o + 2]) * w * 0.5; }
      for (let e = 0; e < banyak; e++) {
        const a = ikat[e * 2]; const b = ikat[e * 2 + 1]; const mA = m[a]; const mB = m[b];
        if (mA + mB === 0) continue;
        const p = a * 3; const s = b * 3; const x = P[s] - P[p]; const y = P[s + 1] - P[p + 1]; const z = P[s + 2] - P[p + 2];
        const d = Math.sqrt(x * x + y * y + z * z) || 1e-6; const u = (((d - panjang[e]) / d) * kaku[e]) / (mA + mB); const ma = u * mA; const mb = u * mB;
        P[p] += x * ma; P[p + 1] += y * ma; P[p + 2] += z * ma; P[s] -= x * mb; P[s + 1] -= y * mb; P[s + 2] -= z * mb;
      }
    }
  }
}
