/* Panggung animasi kirim balasan: surat dilipat, masuk amplop, lalu amplop terbang. Tahap 1-5 ditandai
   kelas sc-s1..sc-s5 yang menumpuk (sama seperti demo). Murni tampilan; urutan waktu diatur rsvp.tsx. */

export default function RsvpAnimasi({ tahap }: { tahap: number }) {
  const kelas = Array.from({ length: tahap }, (_, i) => `sc-s${i + 1}`).join(' ');
  return (
    <div className={`sc-panggung-kirim ${kelas}`} aria-hidden="true" hidden={tahap === 0}>
      <div className="sc-lipat"><i className="sc-l-atas" /><i className="sc-l-bawah" /></div>
      <div className="sc-amplop-kirim">
        <i className="sc-ak-belakang" /><i className="sc-ak-depan" /><i className="sc-ak-tutup" />
        <svg className="sc-ak-segel" viewBox="0 0 100 100"><use href="#sc-segel" /></svg>
      </div>
    </div>
  );
}
