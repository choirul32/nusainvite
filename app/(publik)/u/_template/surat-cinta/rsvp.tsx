'use client';

import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Kepala, Ikon } from './umum';
import RsvpAnimasi from './rsvp-animasi';
import KartuCheckin, { type Ringkasan } from './kartu-checkin';
import { useSurat } from './konteks';
import { desis, getar, siapkanBunyi, suaraCap, suaraKertas, suaraWhoosh } from './bunyi';
import { kurangiGerak } from './pakai-efek';

/* RSVP "Balas Surat": pilihan hadir/berhalangan per sesi + jumlah tamu, dikirim ke /api/rsvp.
   Animasi demo tetap: segel ditekan, surat dilipat, masuk amplop, terbang, kartu dicap TERBALAS.
   Tanpa tamu (tanpa token) form disembunyikan; saat pratinjau form tampil tetapi tidak dikirim. */

export type DataRsvp = {
  sesi: { id: string; nama: string; jam: string; jawaban: { status: 'hadir' | 'tidak'; jumlah: number } | null }[];
  namaTamu: string | null;
  kuota: number;
  tokenRsvp: string | null;
  bisaRsvp: boolean;
  pratinjau: boolean;
  statusRsvp: string | null;
  batasTeks: string | null;
  qrUrl: string | null;
  kode: string;
};

type Pilihan = 'hadir' | 'tidak';

function ringkasan(d: DataRsvp, nama: string, jumlah: number, pilih: Record<string, Pilihan>): Ringkasan {
  return {
    nama, jumlah,
    sesi: d.sesi.map((s) => `${s.nama}: ${pilih[s.id] === 'tidak' ? 'Berhalangan' : 'Hadir'}`).join(' · '),
  };
}

async function kirimKeServer(form: HTMLFormElement): Promise<{ ok: boolean; teks: string }> {
  try {
    const r = await fetch('/api/rsvp', { method: 'POST', body: new FormData(form), headers: { 'x-rsvp-json': '1' } });
    const j = (await r.json().catch(() => ({}))) as { ok?: boolean; galat?: string };
    return j.ok ? { ok: true, teks: '' } : { ok: false, teks: j.galat || 'Gagal menyimpan. Coba lagi.' };
  } catch {
    return { ok: false, teks: 'Koneksi bermasalah. Coba lagi.' };
  }
}

export default function Rsvp({ d }: { d: DataRsvp }) {
  const { toast } = useSurat();
  const router = useRouter();
  const bolehForm = (d.bisaRsvp && Boolean(d.tokenRsvp)) || d.pratinjau;
  const sudahJawab = d.sesi.some((s) => s.jawaban);
  const form = useRef<HTMLFormElement>(null);
  const kartu = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [pilih, setPilih] = useState<Record<string, Pilihan>>(() => Object.fromEntries(d.sesi.map((s) => [s.id, s.jawaban?.status ?? 'hadir'])));
  const [jumlah, setJumlah] = useState(() => d.sesi.find((s) => s.jawaban)?.jawaban?.jumlah ?? Math.min(2, d.kuota));
  const [berubah, setBerubah] = useState(false);
  const [nama, setNama] = useState(d.namaTamu ?? '');
  const [kirim, setKirim] = useState(false);
  const [menyegel, setMenyegel] = useState(false);
  const [pergi, setPergi] = useState(false);
  const [tahap, setTahap] = useState(0);
  const [terkirim, setTerkirim] = useState<{ anim: 'datang' | 'tetap'; ringkas: Ringkasan } | null>(
    () => (sudahJawab ? { anim: 'tetap', ringkas: ringkasan(d, d.namaTamu ?? 'Tamu', d.sesi.find((s) => s.jawaban)?.jawaban?.jumlah ?? 1, Object.fromEntries(d.sesi.map((s) => [s.id, s.jawaban?.status ?? 'hadir']))) } : null),
  );

  useEffect(() => {
    const daftar = timer.current;
    return () => daftar.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    if (d.statusRsvp && d.statusRsvp !== 'ok') toast(decodeURIComponent(d.statusRsvp));
  }, [d.statusRsvp, toast]);

  const ubahJumlah = (n: number) => { setJumlah(Math.min(d.kuota, Math.max(1, n))); setBerubah(true); };
  const jadwal = (ms: number, fn: () => void) => { timer.current.push(setTimeout(fn, ms)); };

  const selesai = (hasil: { ok: boolean; teks: string }, r: Ringkasan) => {
    setTahap(0); setPergi(false); setMenyegel(false); setKirim(false);
    if (!hasil.ok) { toast(hasil.teks); return; }
    setTerkirim({ anim: 'datang', ringkas: r });
    toast(d.pratinjau ? 'Pratinjau: balasan tidak dikirim.' : 'Balasan terkirim. Kartu check-in siap.');
    jadwal(50, () => kartu.current?.focus({ preventScroll: true }));
    if (!d.pratinjau) router.refresh();
  };

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (kirim || !form.current) return;
    setKirim(true);
    siapkanBunyi();
    const namaCap = (nama || d.namaTamu || 'Tamu').trim();
    const r = ringkasan(d, namaCap, jumlah, pilih);
    const janji: Promise<{ ok: boolean; teks: string }> = d.pratinjau ? Promise.resolve({ ok: true, teks: '' }) : kirimKeServer(form.current);
    if (kurangiGerak()) { selesai(await janji, r); return; }
    setMenyegel(true);
    jadwal(420, () => { suaraCap(); getar(20); });
    jadwal(850, () => { setTahap(1); setPergi(true); setMenyegel(false); });
    jadwal(950, () => { setTahap(2); suaraKertas(); });
    jadwal(1650, () => setTahap(3));
    jadwal(2300, () => { setTahap(4); desis(0.12, 1500, 1, 0.2); });
    jadwal(2900, () => { setTahap(5); suaraWhoosh(); });
    jadwal(3800, () => { void janji.then((h) => selesai(h, r)); });
  };

  const ubah = () => { setTerkirim(null); jadwal(0, () => form.current?.querySelector('input')?.focus({ preventScroll: true })); };

  return (
    <section className="sc-kertas sc-m-kanan" style={{ ['--r' as string]: '.6deg' }}>
      <div className="sc-isi sc-balas">
        <Kepala label="Konfirmasi Kehadiran" judul="Balas Surat" />
        <p className="sc-pengantar sc-muncul">
          {d.batasTeks ? <>Mohon kirimkan balasan sebelum <b>{d.batasTeks}</b>.</> : 'Mohon kirimkan balasan kehadiran Anda.'}
        </p>
        {!d.tokenRsvp && !d.pratinjau ? (
          <div className="sc-pemberitahuan">
            <Ikon id="kunci" />
            <p>Anda sedang melihat undangan umum tanpa nama tamu. Gunakan tautan pribadi dari tuan rumah untuk membalas surat.</p>
          </div>
        ) : null}
        {!bolehForm && d.tokenRsvp && !terkirim ? (
          <div className="sc-pemberitahuan"><Ikon id="kunci" /><p>Batas perubahan jawaban sudah lewat. Hubungi tuan rumah untuk perubahan.</p></div>
        ) : null}
        {bolehForm || terkirim ? (
          <div className="sc-balas-wrap sc-muncul">
            {terkirim ? null : (
              <form ref={form} className={`sc-kartu-balas${pergi ? ' sc-pergi' : ''}${menyegel ? ' sc-menyegel' : ''}`} onSubmit={saatKirim}>
                {d.tokenRsvp ? <input type="hidden" name="token" value={d.tokenRsvp} /> : null}
                {d.sesi.map((s) => (
                  <Fragment key={s.id}>
                    <input type="hidden" name={`session_${s.id}`} value={s.id} />
                    <input type="hidden" name={`status_${s.id}`} value={pilih[s.id]} />
                    <input type="hidden" name={`jumlah_${s.id}`} value={jumlah} />
                  </Fragment>
                ))}
                <p className="sc-rsvp">R.S.V.P.</p>
                <label className="sc-isian">
                  <span>Nama Tamu</span>
                  <input type="text" value={nama} readOnly={Boolean(d.namaTamu)} required maxLength={80} autoComplete="name" onChange={(e) => setNama(e.target.value)} />
                </label>
                <fieldset style={{ border: 0 }}>
                  <legend className="sc-legenda">Kehadiran per sesi</legend>
                  {d.sesi.map((s) => (
                    <div className="sc-sesi" key={s.id}>
                      <span>{s.nama}<small>{s.jam}</small></span>
                      <div className="sc-pilih">
                        {(['hadir', 'tidak'] as const).map((v) => (
                          <Fragment key={v}>
                            <input
                              type="radio" id={`sc-rsvp-${s.id}-${v}`} name={`pilih-${s.id}`} value={v}
                              checked={pilih[s.id] === v} onChange={() => setPilih((p) => ({ ...p, [s.id]: v }))}
                            />
                            <label htmlFor={`sc-rsvp-${s.id}-${v}`}>{v === 'hadir' ? 'Hadir' : 'Berhalangan'}</label>
                          </Fragment>
                        ))}
                      </div>
                    </div>
                  ))}
                </fieldset>
                {d.kuota > 1 ? (
                  <div className="sc-jumlah">
                    <span className="sc-legenda" style={{ margin: 0 }}>Jumlah tamu</span>
                    <div className="sc-stepper">
                      <button type="button" aria-label="Kurangi jumlah tamu" onClick={() => ubahJumlah(jumlah - 1)}>−</button>
                      <output key={jumlah} className={berubah ? 'sc-loncat' : undefined} aria-live="polite">{jumlah}</output>
                      <button type="button" aria-label="Tambah jumlah tamu" onClick={() => ubahJumlah(jumlah + 1)}>+</button>
                    </div>
                  </div>
                ) : null}
                <div className="sc-segel-kirim-wrap">
                  <button className="sc-segel-kirim" type="submit" disabled={kirim} aria-label="Tekan segel lilin untuk mengirim balasan">
                    <svg className="sc-stempel" viewBox="0 0 54 90" aria-hidden="true"><use href="#sc-stempel" /></svg>
                    <svg className="sc-polos" viewBox="0 0 100 100" aria-hidden="true"><use href="#sc-lilin" /></svg>
                    <svg className="sc-cetak" viewBox="0 0 100 100" aria-hidden="true"><use href="#sc-segel" /></svg>
                  </button>
                  <span>{d.pratinjau ? 'Pratinjau: balasan tidak dikirim' : 'Tekan segel untuk menyegel & mengirim'}</span>
                </div>
              </form>
            )}
            <RsvpAnimasi tahap={tahap} />
            {terkirim ? (
              <KartuCheckin
                ringkas={terkirim.ringkas} qrUrl={d.qrUrl} kode={d.kode} anim={terkirim.anim}
                bolehUbah={bolehForm} onUbah={ubah} refKartu={kartu}
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
