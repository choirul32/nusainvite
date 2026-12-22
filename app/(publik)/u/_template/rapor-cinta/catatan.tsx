import type { DataKutipan } from '../popup-jawa/tipe';
import { Halaman } from './umum';

/* Catatan wali kelas berpulpen merah: kutipan dasbor, atau kalimat netral bila kosong. */

const UMUM = 'Dua siswa ini sudah lama belajar saling mengerti. Mohon doa restu agar keduanya naik ke kelas berikutnya: berumah tangga.';

export default function Catatan({ d }: { d: DataKutipan | null }) {
  const penulis = d ? d.sumber : 'Wali kelas, dengan pulpen merah';
  return (
    <Halaman id="catatan" label="Catatan Wali Kelas">
      <blockquote className="rc-catatan">
        <p>“{d?.teks ?? UMUM}”</p>
        {penulis ? <footer>— {penulis}</footer> : null}
      </blockquote>
    </Halaman>
  );
}
