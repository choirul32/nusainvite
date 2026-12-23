'use client';

import { Fragment, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useKonser } from './konteks';
import { useRsvp } from '../boarding-pass/pakai-rsvp';
import { kurangiGerak } from './pakai-efek';

/* Check-in & fan chant: RSVP per sesi + ucapan (dikirim ke server), daftar ucapan dari database
   sebagai teks LED berjalan dan kartu, serta stub tiket dengan stempel "Checked In". */

export type DataRsvp = {
  sesi: { id: string; nama: string; jawaban: { status: 'hadir' | 'tidak'; jumlah: number } | null }[];
  namaTamu: string | null;
  kuota: number;
  tokenRsvp: string | null;
  tokenUcapan: string | null;
  slug: string | null;
  bisaRsvp: boolean;
  pratinjau: boolean;
  statusRsvp: string | null;
  statusUcapan: string | null;
  batasTeks: string | null;
  nama1: string;
  nama2: string;
  ucapan: { id: string; nama: string; pesan: string; waktu: string }[];
  kodeStub: string;
  qrUrl: string | null;
  penutup: string;
};

const BATAS_TAMPIL = 20;

function pilihanAwal(sesi: DataRsvp['sesi']): string {
  const j = sesi.filter((s) => s.jawaban);
  if (j.length === 0) return 'semua';
  const hadir = j.filter((s) => s.jawaban?.status === 'hadir');
  if (hadir.length === 0) return 'tidak';
  return sesi.length > 1 && hadir.length === 1 ? `sesi:${hadir[0].id}` : 'semua';
}

export default function Rsvp({ d }: { d: DataRsvp }) {
  const { toast, cek, setCek, encore } = useKonser();
  const router = useRouter();
  const bisaUcapan = Boolean(d.tokenUcapan) && !d.pratinjau;
  const bolehForm = (d.bisaRsvp && Boolean(d.tokenRsvp)) || d.pratinjau;
  const { kirim, hasilRsvp, kirimRsvp, pesta } = useRsvp(d.statusRsvp ?? undefined, d.pratinjau);
  const [pilihan, setPilihan] = useState(() => pilihanAwal(d.sesi));
  const [jumlah, setJumlah] = useState(() => d.sesi.find((s) => s.jawaban)?.jawaban?.jumlah ?? Math.min(2, d.kuota));
  const [nama, setNama] = useState(d.namaTamu ?? '');
  const [pesan, setPesan] = useState('');
  const [kirimUcapan, setKirimUcapan] = useState(false);
  const [semua, setSemua] = useState(false);
  const [stempel, setStempel] = useState(0);
  const terakhir = useRef({ nama: '', absen: false });
  const lencana = useRef<HTMLDivElement>(null);

  const statusSesi = (id: string) => (pilihan === 'tidak' ? 'tidak' : pilihan.startsWith('sesi:') && pilihan !== `sesi:${id}` ? 'tidak' : 'hadir');

  const cap = (n: string, absen: boolean) => {
    setCek({ nama: n, absen });
    setStempel((k) => k + 1);
    navigator.vibrate?.(25);
    setTimeout(() => lencana.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' }), 150);
    if (!absen) setTimeout(encore, 1100); // beri waktu stempel terlihat dulu
    toast(absen ? 'Doa restu Anda terkirim. Terima kasih!' : 'Check-in berhasil! Sampai jumpa di venue.');
  };

  /* RSVP sukses (hook menaikkan `pesta`) → stempel check-in. */
  useEffect(() => {
    if (pesta > 0) cap(terakhir.current.nama, terakhir.current.absen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pesta]);
  useEffect(() => {
    if (hasilRsvp && !hasilRsvp.ok) toast(hasilRsvp.teks);
  }, [hasilRsvp, toast]);
  useEffect(() => {
    if (d.statusUcapan && d.statusUcapan !== 'ok') toast(d.statusUcapan);
  }, [d.statusUcapan, toast]);

  const kirimUcapanKeServer = async (teks: string, namaCap: string, absen: boolean, hanyaUcapan: boolean) => {
    setKirimUcapan(true);
    try {
      const fd = new FormData();
      fd.set('token', d.tokenUcapan ?? '');
      fd.set('slug', d.slug ?? '');
      fd.set('pesan', teks);
      const r = await fetch('/api/ucapan', { method: 'POST', body: fd, headers: { 'x-ucapan-json': '1' } });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; galat?: string; alasan?: string };
      if (j.ok) {
        setPesan('');
        router.refresh();
        if (hanyaUcapan) cap(namaCap, absen);
      } else {
        toast(j.galat || j.alasan || 'Ucapan gagal dikirim. Coba lagi.');
      }
    } catch {
      toast('Koneksi bermasalah. Coba lagi.');
    } finally {
      setKirimUcapan(false);
    }
  };

  const kirimForm = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const teks = pesan.trim();
    const namaCap = (nama || d.namaTamu || 'Tamu').trim();
    const absen = pilihan === 'tidak';
    terakhir.current = { nama: namaCap, absen };
    const adaRsvp = d.bisaRsvp && Boolean(d.tokenRsvp);
    if (!adaRsvp && !teks) return;
    if (adaRsvp || d.pratinjau) void kirimRsvp(e);
    if (teks && bisaUcapan) void kirimUcapanKeServer(teks, namaCap, absen, !adaRsvp);
  };

  const baris = d.ucapan.map((u) => `♥ ${u.nama.toUpperCase()}: ${u.pesan}`).slice(0, 8);
  const tampil = semua ? d.ucapan : d.ucapan.slice(0, BATAS_TAMPIL);

  return (
    <section className="tk-ticket-sheet tk-reveal" id="tk-sec-rsvp">
      <div className="tk-sec-pad">
        <h3 className="tk-sec-heading">Konfirmasi Kehadiran</h3>
        <p className="tk-sec-desc">
          Silakan lakukan check-in tiket Anda dan tinggalkan doa restu untuk kedua mempelai.
          {d.batasTeks ? ` Jawaban dapat diubah sampai ${d.batasTeks}.` : ''}
        </p>

        {bolehForm || bisaUcapan ? (
          <form action="/api/rsvp" method="post" onSubmit={kirimForm}>
            {d.tokenRsvp ? <input type="hidden" name="token" value={d.tokenRsvp} /> : null}
            {bolehForm && d.sesi.map((s) => (
              <Fragment key={s.id}>
                <input type="hidden" name={`session_${s.id}`} value={s.id} />
                <input type="hidden" name={`status_${s.id}`} value={statusSesi(s.id)} />
                <input type="hidden" name={`jumlah_${s.id}`} value={jumlah} />
              </Fragment>
            ))}
            <div className="tk-form-group">
              <label className="tk-form-label" htmlFor="tk-nama-tamu">Nama Lengkap Tamu</label>
              <input
                className="tk-form-input" id="tk-nama-tamu" type="text" value={nama}
                readOnly={Boolean(d.namaTamu)} onChange={(e) => setNama(e.target.value)}
                placeholder="Nama Anda"
              />
            </div>
            {bolehForm ? (
              <div className="tk-form-group">
                <label className="tk-form-label" htmlFor="tk-status-hadir">Status Kehadiran</label>
                <select className="tk-form-select" id="tk-status-hadir" value={pilihan} onChange={(e) => setPilihan(e.target.value)}>
                  <option value="semua">{d.sesi.length > 1 ? 'Hadir di semua acara' : 'Hadir'}</option>
                  {d.sesi.length > 1 ? d.sesi.map((s) => <option key={s.id} value={`sesi:${s.id}`}>Hadir di {s.nama} saja</option>) : null}
                  <option value="tidak">Maaf, berhalangan hadir</option>
                </select>
              </div>
            ) : null}
            {bolehForm && d.kuota > 1 ? (
              <div className="tk-form-group">
                <label className="tk-form-label" htmlFor="tk-jumlah">Jumlah Orang</label>
                <select className="tk-form-select" id="tk-jumlah" value={jumlah} onChange={(e) => setJumlah(Number(e.target.value))}>
                  {Array.from({ length: d.kuota }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} orang</option>)}
                </select>
              </div>
            ) : null}
            {bisaUcapan || d.pratinjau ? (
              <div className="tk-form-group">
                <label className="tk-form-label" htmlFor="tk-ucapan-tamu">Ucapan &amp; Doa Restu</label>
                <textarea
                  className="tk-form-textarea" id="tk-ucapan-tamu" name="pesan" value={pesan} maxLength={500}
                  onChange={(e) => setPesan(e.target.value)}
                  placeholder={`Tulis pesan hangat dan doa terbaik untuk ${d.nama1} & ${d.nama2}...`}
                />
              </div>
            ) : null}
            <button className="tk-btn-submit" type="submit" disabled={kirim || kirimUcapan}>
              {kirim || kirimUcapan ? 'Mengirim…' : 'Kirim Konfirmasi & Ucapan'}
            </button>
          </form>
        ) : (
          <p className="tk-sec-desc">
            {d.namaTamu
              ? 'Batas perubahan jawaban sudah lewat. Hubungi tuan rumah untuk perubahan.'
              : 'Konfirmasi hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.'}
          </p>
        )}

        {baris.length > 0 ? (
          <div className="tk-chant-led" aria-hidden="true">
            <div className="tk-chant-track" style={{ ['--dur' as string]: `${Math.max(24, baris.join('').length * 0.12)}s` } as CSSProperties}>
              {[...baris, ...baris].map((t, i) => <span key={i}>{t}</span>)}
            </div>
          </div>
        ) : null}
        <div className="tk-wishes-list">
          {tampil.map((u) => (
            <div className="tk-wish-item" key={u.id}>
              <div className="tk-wish-top">
                <span className="tk-wish-author">{u.nama}</span>
                <span className="tk-wish-status">{u.waktu}</span>
              </div>
              <p className="tk-wish-msg">{u.pesan}</p>
            </div>
          ))}
        </div>
        {d.ucapan.length > BATAS_TAMPIL ? (
          <button type="button" className="tk-btn-mini tk-lihat-semua" onClick={() => setSemua((s) => !s)}>
            {semua ? 'Tampilkan lebih sedikit' : `Lihat semua (${d.ucapan.length})`}
          </button>
        ) : null}
        {d.penutup ? <p className="tk-sec-desc tk-penutup">{d.penutup}</p> : null}
      </div>

      <div className="tk-perforation"><div className="tk-perforation-line" /></div>

      <div className="tk-ticket-stub-footer">
        {d.qrUrl ? (
          <div className="tk-stub-qr">
            <img src={d.qrUrl} alt="Kode QR tamu" width={120} height={120} />
            <span>Tunjukkan saat masuk</span>
          </div>
        ) : null}
        {/* Stempel hanya menimpa barcode hiasan, jangan sampai menutup QR tamu yang dipindai. */}
        <div className="tk-stub-cap">
          <div key={stempel} ref={lencana} className={`tk-checkin-stamp${cek ? ' tk-stamped' : ''}`} aria-hidden="true">
            {cek?.absen ? 'Doa Terkirim' : 'Checked In'}<small>{cek ? cek.nama.toUpperCase() : ''}</small>
          </div>
          <div className="tk-barcode-bars" aria-hidden="true" />
          <div className="tk-stub-code">{d.kodeStub}</div>
        </div>
      </div>
    </section>
  );
}
