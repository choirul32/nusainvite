import type { LayarProps } from './tipe';

/* Layar kado: tiap cara memberi menjadi satu label bagasi. */
export default function LayarKado({ v }: LayarProps) {
  const { acara, foto, salinRekening, tersalin } = v;
  const rek = acara.rekening && (acara.rekening.bank || acara.rekening.nomor) ? acara.rekening : null;

  return (
    <article className="lv-kado">
      <header>
        <h2 className="lv-judul-kecil">Titipan bagasi</h2>
        <p className="lv-teks">Kehadiran dan doa restu Anda adalah hadiah terindah. Bila ingin menitipkan tanda kasih, ini alamatnya.</p>
      </header>
      <div className="lv-kado-daftar">
        {rek && (
          <section className="lv-koper lv-koper-bata">
            <span className="lv-lubang" aria-hidden />
            <span className="lv-label">Transfer {rek.bank}</span>
            <strong className="lv-ketik lv-nomor">{rek.nomor}</strong>
            {rek.atasNama && <p className="lv-teks">a.n. {rek.atasNama}</p>}
            {rek.nomor && (
              <button type="button" className="lv-tombol lv-tombol-isi" onClick={() => salinRekening(rek.nomor)}>{tersalin ? '✓ Tersalin' : 'Salin nomor'}</button>
            )}
          </section>
        )}
        {foto.qris && (
          <section className="lv-koper lv-koper-navy">
            <span className="lv-lubang" aria-hidden />
            <span className="lv-label">QRIS</span>
            <img src={foto.qris} alt="Kode QRIS untuk transfer" />
          </section>
        )}
        {acara.kadoAlamat && (
          <section className="lv-koper lv-koper-emas">
            <span className="lv-lubang" aria-hidden />
            <span className="lv-label">Kirim kado</span>
            <p className="lv-alamat">{acara.kadoAlamat}</p>
          </section>
        )}
      </div>
    </article>
  );
}
