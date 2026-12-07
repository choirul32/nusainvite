/* Pembatas laju sederhana per proses (cukup untuk satu instance Vercel/Node).
   Kalau nanti multi-instance, ganti ke Redis/Upstash — antarmuka tetap. */

type Catatan = { sisa: number; reset: number };

export class PembatasLaju {
  private peta = new Map<string, Catatan>();
  private opsi: { batas: number; jendelaMs: number };
  constructor(opsi: { batas: number; jendelaMs: number }) { this.opsi = opsi; }

  coba(kunci: string): { boleh: boolean; sisa: number; detikTunggu: number } {
    const kini = Date.now();
    const c = this.peta.get(kunci);
    if (!c || kini >= c.reset) {
      this.peta.set(kunci, { sisa: this.opsi.batas - 1, reset: kini + this.opsi.jendelaMs });
      return { boleh: true, sisa: this.opsi.batas - 1, detikTunggu: 0 };
    }
    if (c.sisa <= 0) return { boleh: false, sisa: 0, detikTunggu: Math.ceil((c.reset - kini) / 1000) };
    c.sisa -= 1;
    return { boleh: true, sisa: c.sisa, detikTunggu: 0 };
  }

  /* Buang catatan kedaluwarsa supaya memori tidak tumbuh terus. */
  bersihkan(): void {
    const kini = Date.now();
    for (const [k, v] of this.peta) if (kini >= v.reset) this.peta.delete(k);
  }
}

export const pembatas = {
  masuk: new PembatasLaju({ batas: 20, jendelaMs: 60_000 }),
  masukAdmin: new PembatasLaju({ batas: 10, jendelaMs: 60_000 }),
  rsvp: new PembatasLaju({ batas: 12, jendelaMs: 60_000 }),
  /* Ucapan tampil langsung tanpa moderasi, jadi batasnya lebih ketat daripada RSVP. */
  ucapan: new PembatasLaju({ batas: 5, jendelaMs: 60_000 }),
  checkin: new PembatasLaju({ batas: 60, jendelaMs: 60_000 }),
  /* Tautan pratinjau bisa ditebak-tebak; batasi per IP + token. */
  pratinjau: new PembatasLaju({ batas: 10, jendelaMs: 60_000 }),
  telegram: new PembatasLaju({ batas: 120, jendelaMs: 60_000 }),
  unggah: new PembatasLaju({ batas: 20, jendelaMs: 60_000 }),
};

export function kunciIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for') || '';
  return (fwd.split(',')[0] || req.headers.get('x-real-ip') || 'lokal').trim();
}
