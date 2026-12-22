'use client';

/* Sampul rapor: nama siswa, semester (tanggal), dan nama tamu. Saat dibuka, sampul berputar di
   punggungnya lalu memudar; Kerangka melepasnya setelah animasi selesai. */

type Props = { pasangan: string; tanggal: string; tamu: string; buka: boolean; onBuka: () => void };

export default function Sampul({ pasangan, tanggal, tamu, buka, onBuka }: Props) {
  return (
    <div className={`rc-sampul${buka ? ' rc-hilang' : ''}`} inert={buka}>
      <div className="rc-rapor">
        <svg className="rc-lambang" viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="40" r="36" fill="none" stroke="#d9a520" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="29" fill="none" stroke="#d9a520" strokeWidth="1" strokeDasharray="2 3" />
          <path d="M28 34 C18 26 20 16 28 18 C33 19 36 24 40 30 C44 24 47 19 52 18 C60 16 62 26 52 34 L40 46Z" fill="#d9a520" />
          <path d="M22 54 H58 M26 59 H54" stroke="#d9a520" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <p className="rc-rapor-atas">Laporan Hasil Belajar</p>
        <h1>Rapor Cinta</h1>
        <dl>
          <div><dt>Nama siswa</dt><dd>{pasangan}</dd></div>
          <div><dt>Kelas</dt><dd>Pelaminan</dd></div>
          {tanggal ? <div><dt>Semester</dt><dd>{tanggal}</dd></div> : null}
          <div><dt>Dibagikan untuk</dt><dd className="rc-tamu">{tamu}</dd></div>
        </dl>
        <button className="rc-tombol" type="button" onClick={onBuka}>Buka Rapor</button>
      </div>
    </div>
  );
}
