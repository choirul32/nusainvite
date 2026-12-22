import { Halaman, Stabilo } from './umum';

/* Daftar absen = turut mengundang. */

export default function Absen({ turut }: { turut: string[] }) {
  return (
    <Halaman id="absen" label="Daftar Absen" judul={<>Turut <Stabilo>mengundang</Stabilo></>}>
      <table className="rc-absen">
        <thead><tr><th>No</th><th>Nama</th><th>Hadir</th></tr></thead>
        <tbody>
          {turut.map((nama, i) => (
            <tr key={i}><td>{String(i + 1).padStart(2, '0')}</td><td>{nama}</td><td>✓</td></tr>
          ))}
        </tbody>
      </table>
    </Halaman>
  );
}
