'use client';

/* Kembali ke awal panggung; gunungan menutup lagi karena gerak mengikuti posisi gulir. */

export default function TombolUlang() {
  return (
    <button className="pw-tbl pw-gelap" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
      Ulangi pagelaran
    </button>
  );
}
