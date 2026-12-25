'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { KUAS, SEMBUR } from './aset';
import { denting, lorod as bunyiLorod, petik, tetes } from './bunyi';
import { Colet as Kain, PEWARNA, SISI, USUL } from './kain-colet';

/** Permainan: tamu mencolet buketnya bidang demi bidang, melorod malamnya, lalu boleh menyimpan kainnya. */
export default function Colet({ nama }: { nama: string }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const kuas = useRef<HTMLImageElement>(null);
  const m = useRef({ k: null as Kain | null, jalan: new Set<number>(), jam: [] as ReturnType<typeof setTimeout>[] });
  const [siap, setSiap] = useState(false);
  const [warna, setWarna] = useState(0);
  const [terisi, setTerisi] = useState(0);
  const [luruh, setLuruh] = useState(false);
  const [hasil, setHasil] = useState<string | null>(null);

  useEffect(() => {
    const [el, q] = [kanvas.current, m.current];
    if (!el) return;
    let ada = true;
    const io = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      io.disconnect();
      const im = new Image(); im.src = '/batik-buketan/colet.webp';
      im.decode().then(async () => { const c = el.getContext('2d'); if (!ada || !c) return; const k = await Kain.buat(c, im); if (ada) { q.k = k; setSiap(true); } }).catch(() => {});
    }, { rootMargin: '60% 0px' });
    io.observe(el);
    return () => { ada = false; io.disconnect(); q.jam.forEach(clearTimeout); q.jalan.forEach(cancelAnimationFrame); q.jalan.clear(); q.jam = []; q.k = null; };
  }, []);

  const jalankan = useCallback((ms: number, langkah: (p: number) => void) => {
    if (kurangiGerak()) { langkah(1); return; }
    const q = m.current; const t0 = performance.now(); let id = 0;
    const satu = (t: number) => { q.jalan.delete(id); const p = Math.min(1, Math.max(0, (t - t0) / ms)); langkah(p); if (p < 1) { id = requestAnimationFrame(satu); q.jalan.add(id); } };
    id = requestAnimationFrame(satu); q.jalan.add(id);
  }, []);

  const colet = useCallback((n: number, w: number, x: number, y: number) => {
    const k = m.current.k;
    if (!k || n < 0) return;
    const l = k.warnai(n, w, x, y);
    jalankan(n === 0 ? 1100 : 480, (p) => l(1 - (1 - p) ** 2));
    const g = kuas.current;
    if (g) { g.style.left = `${(x / SISI) * 100}%`; g.style.top = `${(y / SISI) * 100}%`; g.getAnimations().forEach((a) => a.cancel()); if (!kurangiGerak()) g.animate([{ opacity: 0, transform: 'translate(-50%,-92%) rotate(34deg)' }, { opacity: 1, transform: 'translate(-50%,-100%) rotate(20deg)', offset: 0.25 }, { opacity: 1, transform: 'translate(-34%,-98%) rotate(28deg)', offset: 0.7 }, { opacity: 0, transform: 'translate(-20%,-120%) rotate(30deg)' }], { duration: 620 }); }
    setTerisi(k.isi.filter((i) => i >= 0).length); setHasil(null);
  }, [jalankan]);

  const ketuk = (e: MouseEvent<HTMLCanvasElement>) => {
    const k = m.current.k; const r = e.currentTarget.getBoundingClientRect();
    if (!k || luruh) return;
    const [x, y] = [((e.clientX - r.left) / r.width) * SISI, ((e.clientY - r.top) / r.height) * SISI];
    tetes(warna); getar(6); colet(k.di(x, y), warna, x, y);
  };
  const satuLagi = () => { const k = m.current.k; const n = k?.isi.findIndex((x, i) => x < 0 && i > 0) ?? -1; const i = n > 0 ? n : k?.isi[0] === -1 ? 0 : -1; if (!k || i < 0) return; const [x, y] = k.tengah(i); tetes(warna); colet(i, warna, x, y); };
  const lengkapi = () => {
    const [k, q] = [m.current.k, m.current];
    if (!k) return;
    q.jam.forEach(clearTimeout); q.jam = [];
    const sisa = k.isi.map((x, i) => (x < 0 ? i : -1)).filter((i) => i >= 0).reverse();
    sisa.forEach((n, j) => q.jam.push(setTimeout(() => { const [x, y] = k.tengah(n); if (j % 4 === 0) tetes(j); colet(n, USUL[n] ?? 0, x, y); }, kurangiGerak() ? 0 : j * 34)));
  };
  const melorod = () => {
    const k = m.current.k;
    if (!k) return;
    bunyiLorod(); getar([10, 30, 20]); setLuruh(true);
    jalankan(900, (p) => { k.lorod = p; k.semua(); });
    m.current.jam.push(setTimeout(() => { denting(2); sembur(kanvas.current?.parentElement ?? null, SEMBUR, { x: 50, y: 40, n: 18, jauh: 170 }); }, 900));
  };
  const baru = () => { const q = m.current; q.jam.forEach(clearTimeout); q.jam = []; q.k?.kosongkan(); setTerisi(0); setLuruh(false); setHasil(null); petik(1); };
  const simpan = () => {
    const k = kanvas.current;
    if (!k) return;
    const o = document.createElement('canvas'); o.width = 1080; o.height = 1260;
    const c = o.getContext('2d');
    if (!c) return;
    c.fillStyle = '#fbf5e6'; c.fillRect(0, 0, 1080, 1260);
    c.fillStyle = '#a32b35';
    for (let x = 0; x < 1080; x += 60) for (const [y, s] of [[0, 1], [1260, -1]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 60, y); c.lineTo(x + 30, y + 42 * s); c.fill(); }
    c.imageSmoothingQuality = 'high'; c.drawImage(k, 70, 70, 940, 940);
    c.textAlign = 'center'; c.font = "400 58px 'BB Simonetta', Georgia, serif"; c.fillText(`Coletan ${nama}`, 540, 1112, 940);
    c.fillStyle = '#3a2416'; c.font = "400 32px 'BB Puritan', sans-serif"; c.fillText('Kain dari undangan kami', 540, 1166);
    setHasil(o.toDataURL('image/jpeg', 0.9)); denting(3);
  };

  const semua = terisi > 0 && terisi >= (USUL.length);
  const kata = !siap ? 'Kainnya sedang dibentangkan.' : luruh ? 'Malamnya sudah luruh. Kain Anda jadi, boleh disimpan.' : semua ? 'Semua bidang berwarna. Sekarang lorod malamnya.' : terisi ? `${terisi} bidang sudah berwarna. Ganti warna kapan saja.` : 'Pilih warna, lalu ketuk bidang yang ingin dicolet.';
  return (
    <div className="bb-colet">
      <div className="bb-bentang tm-tanpa-ketuk">
        <canvas ref={kanvas} width={SISI} height={SISI} role="img" aria-label="Kain bergambar buket, burung, dan kupu-kupu yang bisa diwarnai" onClick={ketuk} />
        <img ref={kuas} className="bb-kuas" src={KUAS.src} alt="" width={KUAS.w} height={KUAS.h} loading="lazy" draggable={false} />
      </div>
      <div className="bb-mori bb-toska bb-meja">
        <ul aria-label="Warna">{PEWARNA.map((p, i) => <li key={p.nama}><button type="button" aria-pressed={i === warna} aria-label={p.nama} disabled={luruh} style={{ '--c': `rgb(${p.w.join()})` } as CSSProperties} onClick={() => { setWarna(i); petik(i); }}><i /></button></li>)}</ul>
        <p className="tm-ket" role="status">{kata}</p>
        <div className="ad-baris">
          {luruh ? <button key="simpan" className="ad-tombol ad-utama" type="button" onClick={simpan}>Simpan kainnya</button> : <button key="lorod" className="ad-tombol ad-utama" type="button" disabled={!terisi} onClick={melorod}>Lorod malamnya</button>}
          {luruh || semua ? null : <button className="ad-tombol" type="button" disabled={!siap} onClick={satuLagi}>Colet satu bidang</button>}
          {luruh || semua ? null : <button className="ad-tombol" type="button" disabled={!siap} onClick={lengkapi}>Selesaikan</button>}
          {terisi ? <button className="ad-tombol" type="button" onClick={baru}>Kain baru</button> : null}
        </div>
        {hasil ? <figure className="bb-hasil"><img src={hasil} alt={`Kain coletan ${nama}`} /><a className="ad-tombol ad-utama" href={hasil} download="kain-colet.jpg">Unduh gambarnya</a></figure> : null}
      </div>
    </div>
  );
}
