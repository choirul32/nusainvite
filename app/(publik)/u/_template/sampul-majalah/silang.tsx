'use client';

import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { getar } from '../popup-jawa/gerak';
import { suaraBenar, suaraCap } from './bunyi';
import { kunciSel, selIsian, type Isian, type TekaTeki } from './teka-teki';

/* Teka-teki silang. Kata yang benar berubah biru; semua benar = selesai. Tidak ada yang dikirim ke server. */

export default function Silang({ d }: { d: TekaTeki }) {
  const [huruf, setHuruf] = useState<Record<string, string>>({});
  const [aktif, setAktif] = useState(0);
  const kisi = useRef<HTMLDivElement>(null);
  const sel = useMemo(() => {
    const m = new Map<string, { x: number; y: number; huruf: string; no: number | null; kata: number[] }>();
    d.isian.forEach((w, i) => selIsian(w).forEach((s, n) => {
      const k = kunciSel(s.x, s.y);
      const ada = m.get(k) ?? { ...s, no: null, kata: [] };
      m.set(k, { ...ada, no: n === 0 ? w.no : ada.no, kata: [...ada.kata, i] });
    }));
    return [...m.values()].sort((a, b) => a.y - b.y || a.x - b.x);
  }, [d]);

  const benar = (w: Isian, h = huruf) => selIsian(w).every((s) => h[kunciSel(s.x, s.y)] === s.huruf);
  const beres = d.isian.filter((w) => benar(w)).length;
  const kata = d.isian[aktif];
  const isiAktif = new Set(selIsian(kata).map((s) => kunciSel(s.x, s.y)));

  const fokus = (k: string) => kisi.current?.querySelector<HTMLInputElement>(`[data-k="${k}"]`)?.focus({ preventScroll: true });
  const geser = (dari: string, langkah: number, w = kata) => {
    const daftar = selIsian(w).map((s) => kunciSel(s.x, s.y));
    const t = daftar[daftar.indexOf(dari) + langkah];
    if (t) fokus(t);
  };
  const isi = (k: string, v: string) => {
    const baru = { ...huruf, [k]: v };
    setHuruf(baru);
    const jadi = d.isian.filter((w) => benar(w, baru)).length;
    if (jadi > beres) { if (jadi === d.isian.length) suaraCap(); else suaraBenar(); getar(jadi === d.isian.length ? [20, 50, 30] : 12); }
  };
  const tombol = (e: KeyboardEvent<HTMLInputElement>, s: { x: number; y: number }) => {
    const k = kunciSel(s.x, s.y);
    if (e.key === 'Backspace' && !huruf[k]) { e.preventDefault(); geser(k, -1); return; }
    const arah = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (arah) { e.preventDefault(); fokus(kunciSel(s.x + arah[0], s.y + arah[1])); }
  };
  const pilih = (i: number) => {
    setAktif(i);
    const s = selIsian(d.isian[i]);
    const kosong = s.find((x) => !huruf[kunciSel(x.x, x.y)]) ?? s[0];
    fokus(kunciSel(kosong.x, kosong.y));
  };
  const bantu = () => {
    const w = benar(kata) ? d.isian.find((x) => !benar(x)) : kata;
    if (!w) return;
    setAktif(d.isian.indexOf(w));
    const s = selIsian(w).find((x) => huruf[kunciSel(x.x, x.y)] !== x.huruf);
    if (s) isi(kunciSel(s.x, s.y), s.huruf);
  };

  return (
    <>
      <h2>Teka-teki silang</h2>
      <p className="mj-pengantar">Seberapa kenal Anda dengan kami? Sebagian jawabannya ada di majalah ini.</p>
      <div className="mj-kisi" ref={kisi} style={{ '--kolom': d.kolom, '--baris': d.baris } as CSSProperties}>
        {sel.map((s) => {
          const k = kunciSel(s.x, s.y);
          return (
            <label
              key={k} style={{ gridColumn: s.x + 1, gridRow: s.y + 1 }}
              className={`${isiAktif.has(k) ? 'mj-aktif' : ''}${s.kata.some((i) => benar(d.isian[i])) ? ' mj-benar' : ''}`}
            >
              {s.no ? <small aria-hidden="true">{s.no}</small> : null}
              <input
                data-k={k} value={huruf[k] ?? ''} inputMode="text" autoComplete="off" autoCorrect="off" autoCapitalize="characters" spellCheck={false}
                aria-label={`Baris ${s.y + 1}, kolom ${s.x + 1}`} onKeyDown={(e) => tombol(e, s)}
                onPointerDown={() => {
                  /* Ketuk sel persilangan yang sedang dipilih: ganti arah kata. */
                  const lain = s.kata.find((i) => i !== aktif);
                  if (!s.kata.includes(aktif) || (document.activeElement?.getAttribute('data-k') === k && lain !== undefined)) setAktif(lain ?? s.kata[0]);
                }}
                onFocus={(e) => { if (!s.kata.includes(aktif)) setAktif(s.kata[0]); e.currentTarget.select(); }}
                onChange={(e) => { const v = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(-1); isi(k, v); if (v) geser(k, 1); }}
              />
            </label>
          );
        })}
      </div>
      <p className="mj-status" role="status">{beres === d.isian.length ? 'Lengkap! Anda pembaca setia kami.' : `${beres} dari ${d.isian.length} kata terjawab.`}</p>
      {beres < d.isian.length ? <button className="mj-tautan" type="button" onClick={bantu}>Bantu satu huruf</button> : null}
      <div className="mj-petunjuk">
        {[true, false].map((mendatar) => d.isian.some((w) => w.mendatar === mendatar) ? (
          <div key={String(mendatar)}>
            <h3>{mendatar ? 'Mendatar' : 'Menurun'}</h3>
            <ul>
              {d.isian.map((w, i) => w.mendatar === mendatar ? (
                <li key={w.kata}><button type="button" aria-pressed={i === aktif} className={benar(w) ? 'mj-beres' : ''} onClick={() => pilih(i)}><b>{w.no}</b><span>{w.petunjuk} ({w.kata.length})</span></button></li>
              ) : null)}
            </ul>
          </div>
        ) : null)}
      </div>
    </>
  );
}
